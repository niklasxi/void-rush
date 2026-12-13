// Both street ramps lead to the same four physical spaces. Bay numbers
// and actual wheel positions survive a save, independently of array order.
const garageBays=[102,194,306,398].map((x,i)=>({x,y:99,i}));
const garageWalls=[
 [0,0,500,49],[0,0,21,288],[479,0,21,288],
 [0,246,204,42],[296,246,204,42],[204,286,92,2],
 [21,158,29,60],[450,158,29,60],[244,49,12,71],
 [56,49,8,56],[436,49,8,56]
].map(([x,y,w,h])=>({x,y,w,h}));
function garageList(){
 const list=afterHoursSave().parking;
 // Legacy saves contain just the paint and model.
 for(const v of list)if(v.slot==null){
  const b=garageBays.find(b=>!list.some(u=>u.slot===b.i));
  Object.assign(v,{slot:b.i,x:b.x,y:b.y,a:-Math.PI/2,hull:6,damage:0})
 }
 return list
}
function garageEntry(){
 if(heat)return notify('GARAGE LOCKED DURING PURSUIT');
 const from=car;
 if(from){from.speed=from.dx=from.dy=0;car=null}
 garageList();openRoom('garage');
 Object.assign(room,{x:250,y:226,from,drive:null,source:null});
 if(from)takeWheel(from,true);
 if(pin?.point?.title==='P / GARAGE')clearDestination(pin.point);
 noticeTime=0
}
function streetRamp(){
 if(!car||heat||transition||car.dy>=-6)return false;
 const ramp=cityLinks.find(p=>p.title==='P / GARAGE'&&abs(p.x-car.x)<23&&car.y<=p.y+42&&car.y>p.y-23);
 if(!ramp)return false;
 garageEntry();return true
}
function carSpec(v){
 return {model:v.model,color:v.color,trim:v.trim||0,power:v.power||0,hull:v.hull??6,damage:v.damage||0}
}
function takeWheel(v,entering=false){
 const r=room;
 r.source=entering?null:v;
 r.drive={...carSpec(v),x:entering?250:v.x,y:entering?221:v.y,a:entering?-Math.PI/2:v.a,speed:0};
 clearInput();deck.fx('swap');noticeTime=0
}
function garageCars(){return afterHoursSave().parking.filter(o=>o!==room.source)}
function tuneCar(v){
 if(!v)return;
 const apply=()=>{
  if(room.source)Object.assign(room.source,carSpec(v));
  save();tuneCar(v)
 };
 devicePage(v.model+' / WORKSHOP','Condition '+v.hull+' of 6. '+(v.power?'Acceleration tuned.':'The tune adds 22% acceleration.')+'\nPark inside the lines and get out to save the car.',[
  ['NEXT PAINT',()=>{v.color=dyes[wrap(dyes.indexOf(v.color)+1,dyes.length)];apply()}],
  ['UNDERGLOW',()=>{v.trim=((v.trim||0)+1)%7;apply()},v.trim?'ON':'OFF'],
  ['TUNE  /  18 CR',()=>v.power?notify('ALREADY TUNED'):pay(18,()=>{v.power=1;apply()})],
  ['REPAIR  /  5 CR',()=>v.hull===6?notify('ALREADY REPAIRED'):pay(5,()=>{v.hull=6;apply()})],
  ['BACK TO THE FLOOR',()=>{}]
 ],null,'workshop');
 device.vehicle=v
}
function workshop(){
 if(room.drive)return tuneCar(room.drive);
 const cars=garageList();
 if(!cars.length)return notify('BRING A VEHICLE TO THE RAMP');
 devicePage('PAINT SHOP','Pick a bay for the workshop.',cars.map(v=>['B'+(v.slot+1)+'   /   '+v.model,()=>tuneCar(v)]),null)
}
// Project the full oriented chassis onto the parking space, including bumpers.
function garageExtents(v){
 const a=abs(cos(v.a)),b=abs(sin(v.a));
 return [nose*a+side*b,nose*b+side*a]
}
function parkedBay(v){
 const [dx,dy]=garageExtents(v);
 return garageBays.find(b=>abs(v.x-b.x)+dx<=32&&abs(v.y-b.y)+dy<=41&&
  !garageCars().some(o=>o.slot===b.i))
}
function garageClear(v){
 const [dx,dy]=garageExtents(v);
 return !garageWalls.some(b=>abs(v.x-b.x-b.w/2)<dx+b.w/2&&abs(v.y-b.y-b.h/2)<dy+b.h/2)&&
  !garageCars().some(o=>contactNormal(v,o))
}
function garageFoot(p){
 return !garageWalls.some(b=>inside(p,b,8))&&!garageCars().some(v=>footprint(v,p.x,p.y,8))
}
function parkCar(){
 const r=room,v=r.drive,b=v&&parkedBay(v);
 if(!b||abs(v.speed)>16)return notify('STOP INSIDE AN EMPTY BAY');
 let door;
 for(const d of [1,-1])for(const offset of [26,35]){
  const p={x:v.x-d*sin(v.a)*offset,y:v.y+d*cos(v.a)*offset};
  if(!door&&garageFoot(p)&&garageFoot({x:(p.x+v.x)/2,y:(p.y+v.y)/2}))door=p
 }
 if(!door)return notify('DOOR BLOCKED   /   LEAVE MORE SPACE');
 const spec={...carSpec(v),slot:b.i,x:v.x,y:v.y,a:v.a};
 if(r.source)Object.assign(r.source,spec);
 else{
  afterHoursSave().parking.push(spec);
  Object.assign(r.from,{stored:true,x:west-990,y:north-990,cruise:0,speed:0,dx:0,dy:0});
  r.from=null
 }
 Object.assign(r,door,{drive:null,source:null,a:angle(door,v)});
 deck.fx('door');save();stepDone(v.model,'B'+(b.i+1)+'   /   SAVED','PARKED')
}
function driveOut(){
 const r=room,v=r.drive;
 // Reserve an unoccupied street position before releasing a saved slot.
 let point;
 for(let d=0;d<144&&!point;d+=24)for(let j=0;j<12;j++){
  const p={x:hero.x+d*cos(j*TAU/12),y:hero.y+d*sin(j*TAU/12),a:Math.PI/2};
  if(roadClear(p)&&!fleet.some(o=>o!==r.from&&contactNormal(p,o))&&
     ![...people,...enemies].some(n=>n.hp>0&&footprint(p,n.x,n.y,7))){point=p;break}
 }
 if(!point){v.y=222;v.speed=0;return notify('STREET BLOCKED   /   TRY AGAIN')}
 let out=r.from||fleet.find(o=>o.stored);
 if(!out){out={id:fleet.length};fleet.push(out)}
 Object.assign(out,carSpec(v),point,{dx:0,dy:0,spin:0,speed:0,impact:0,cruise:0,braking:false,stored:false,parked:true,mark:null});
 if(r.source)afterHoursSave().parking.splice(afterHoursSave().parking.indexOf(r.source),1);
 leaveRoom();enterCar(out);hero.a=out.a;moveCamera(1);clearInput();save()
}
function garageAction(){
 const r=room,v=r.drive;
 if(v){
  if(v.y>227&&abs(v.x-250)<34)return ['DRIVE OUT',driveOut];
  if(parkedBay(v))return abs(v.speed)>16?['BRAKE TO PARK',()=>{v.speed=0}]:['PARK + GET OUT',parkCar];
  if(v.x<99&&abs(v.y-185)<40)return ['PAINT SHOP',workshop];
  return null
 }
 if(r.y>219&&abs(r.x-250)<42)return ['STREET',leaveRoom];
 if(r.x<76&&abs(r.y-185)<45)return ['PAINT SHOP',workshop];
 if(r.x>424&&abs(r.y-185)<45)return ['DISPATCH',jobBoard];
 const o=garageCars().filter(v=>footprint(v,r.x,r.y,22)).sort((a,b)=>dist(r,a)-dist(r,b))[0];
 if(o)return ['DRIVE '+o.model,()=>takeWheel(o)]
}
function facilityWalk(r,dt,clear){
 const {x,y}=vec();
 if(!x&&!y)return;
 r.a=atan2(y,x);r.walk+=14*dt;
 for(const [k,d] of [['x',x],['y',y]]){
  const next=r[k]+d*116*dt;
  if(d&&clear({x:k==='x'?next:r.x,y:k==='y'?next:r.y}))r[k]=next
 }
}
function garageTick(dt){
 const v=room.drive;
 if(!v)return facilityWalk(room,dt,garageFoot);
 const {x,y}=vec();
 let throttle=0;
 if((x||y)&&!keys.Space){
  let d=atan2(y,x)-v.a;
  const reverse=cos(d)<-.55;
  if(reverse)d+=Math.PI;
  d=atan2(sin(d),cos(d));
  const a=v.a+clamp(d,-5*dt,5*dt);
  if(garageClear({...v,a}))v.a=a;
  if(abs(d)<.48)throttle=(reverse?-68:99)*(v.hull?1:.27)
 }
 const force=keys.Space?780:!throttle?440:v.power?340:278;
 v.speed+=clamp(throttle-v.speed,-force*dt,force*dt);
 v.braking=!!keys.Space||!throttle;
 const x1=v.x+cos(v.a)*dt*v.speed,y1=v.y+sin(v.a)*dt*v.speed;
 if(garageClear({...v,x:x1,y:y1})){v.x=x1;v.y=y1}
 else if(v.speed){
  if(abs(v.speed)>30){deck.fx('tap');notify('BUMPER   /   BACK UP',.74)}
  v.speed=0
 }
 if(v.y>252&&abs(v.x-250)<34)driveOut()
}
