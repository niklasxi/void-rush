// All cars share the same body, including traffic stopped at a junction.
// Angles point along the long axis. Pixel dimensions include the bumpers.
const fleet=[],skids=[];
const nose=22,side=12;
function initFleet(){
 for(const v of [...vehicles,...traffic]){
  const cruise=hypot(v.vx||0,v.vy||0);
  Object.assign(v,{id:fleet.length,cruise,speed:cruise,hull:6,dx:0,dy:0,spin:0,braking:false,impact:0});
  fleet.push(v)
 }
 // A pedestrian's procedural starting point may coincide with a parking bay.
 for(const p of people){
  const v=touchingAuto(p.x,p.y,7);
  if(!v)continue;
  const spot=outsideDoor(v);
  if(spot){Object.assign(p,spot);p.home=spot}
 }
}
function footprint(v,x,y,pad=0){
 const u=x-v.x,w=y-v.y;
 if(abs(u)>26+pad||abs(w)>26+pad)return false;
 const a=cos(v.a),b=sin(v.a);
 return abs(u*a+w*b)<nose+pad&&abs(w*a-u*b)<side+pad
}
function touchingAuto(x,y,r,ignore=null){
 if(floorNow)return null;
 for(const v of fleet)if(v!==ignore&&footprint(v,x,y,r))return v;
 return null
}
// Separating-axis test. Return the shallowest contact normal, pointing from
// the second body towards the first, for both corner hits and glancing blows.
function contactNormal(v,o){
 let x=v.x-o.x,y=v.y-o.y;
 if(abs(x)>51||abs(y)>51)return null;
 const vx=cos(v.a),vy=sin(v.a),ox=cos(o.a),oy=sin(o.a);
 let best=Infinity,normal;
 for(const [a,b] of [[vx,vy],[-vy,vx],[ox,oy],[-oy,ox]]){
  const k=x*a+y*b;
  const depth=nose*(abs(a*vx+b*vy)+abs(a*ox+b*oy))+side*(abs(a*vy-b*vx)+abs(a*oy-b*ox))-abs(k);
  if(depth<=0)return null;
  if(depth<best){best=depth;normal={x:k<0?-a:a,y:k<0?-b:b,depth}}
 }
 return normal
}
function roadClear(v){
 if(inside(v,terminalBox,23)||place(v)||!fits(v.x,v.y,11))return false;
 for(const d of [-1,1])if(!fits(v.x+11*d*cos(v.a),v.y+11*d*sin(v.a),11))return false;
 return true
}
function outsideDoor(v,avoidHero=false){
 for(const radius of [26,35,47])for(let n=0;n<16;n++){
  const a=v.a+Math.PI/2+n*TAU/16,x=v.x+cos(a)*radius,y=v.y+sin(a)*radius;
  if(fits(x,y)&&!touchingAuto(x,y,7)&&!occupiedByActor(x,y)&&clearLine(v,{x,y},7)&&clearGateLine(v,{x,y})&&(!avoidHero||!near(hero,{x,y},19)))return {x,y}
 }
}
function evacuate(v){
 if(!v.cruise)return;
 traffic.splice(traffic.indexOf(v),1);vehicles.push(v);
 v.shuttle=false;v.cruise=0;v.braking=false;v.speed=v.vx=v.vy=0;
 const p=outsideDoor(v,true);
 if(!p)return;
 const n=resident({...p,look:v.id%8,name:handles[v.id%handles.length],walk:0,a:angle(v,p),line:v.id%8,home:p,dest:{x:p.x,y:p.y+60},wait:0});
 frighten(n,v,4);note(n,'HEY!',gold)
}
function takeAuto(v){
 if(car||rail||!near(hero,v,49)||!clearGateLine(hero,v))return;
 if(v.hull<=0){
  v.hull=6;v.dx=v.dy=v.spin=0;v.damage=0;
  deck.fx('swap');notify('ENGINE REPAIRED   /   USE AGAIN TO DRIVE');return
 }
 const occupied=v.cruise>0;
 if(occupied){evacuate(v);incident(v)}
 enterCar(v);
 if(occupied)notify('CAR TAKEN   /   DRIVER DISPLACED')
}
function nearbyAuto(){
 if(rail||car||floorNow)return null;
 let best=null,dd=48;
 for(const v of fleet)if(near(v,hero,dd)&&clearLine(hero,v)&&clearGateLine(hero,v)){
  best=v;dd=dist(v,hero)
 }
 return best
}
function autoAction(v){
 return {text:v.hull<=0?'REPAIR CAR':v.cruise?'TAKE CAR':'DRIVE',act:()=>takeAuto(v)}
}
function redLight(x,y,horizontal){
 const phase=wrap(lineTime+(floor(x/DX)*3+floor(y/DY))*1.91,12);
 return horizontal?phase>=5:phase<6||phase>=11
}
function laneRoom(v){
 const east=v.vx!==0,sign=Math.sign(east?v.vx:v.vy),width=v.lineEnd?v.lineEnd-v.lineStart:east?WX:WY;
 const axis=east?v.x:v.y,cross=east?v.y:v.x;
 let gap=245;
 const limit=(p,front,breadth)=>{
  if(abs((east?p.y:p.x)-cross)>=side+breadth+2)return;
  let d=sign*((east?p.x:p.y)-axis);
  if(d< -width/2)d+=width;
  if(d>0&&d<=gap+front+nose)gap=min(gap,d-front-nose)
 };
 if(!rail&&!car)limit(hero,15,8);
 for(const o of fleet){
  if(v===o||abs((east?o.y:o.x)-cross)>42)continue;
  const a=o.a-(east?0:Math.PI*.5),u=abs(cos(a)),w=abs(sin(a));
  limit(o,7+nose*u+side*w,side*u+nose*w)
 }
 for(const p of people)if(abs(p.x-v.x)<190&&abs(p.y-v.y)<190)limit(p,12,7);
 for(const e of enemies)if(e.hp>0&&abs(e.x-v.x)<190&&abs(e.y-v.y)<190)limit(e,12,7);
 const j=floor(axis/(east?DX:DY))*(east?DX:DY)+(east?480:700);
 const d=(j-axis)*sign;
 // Do not enter a junction unless there is also room to leave it.
 if(!v.lineEnd&&d>=76&&d<213&&(redLight(east?j:v.x,east?v.y:j,east)||gap<d+68))gap=min(gap,d-76);
 return max(0,gap)
}
function trafficStep(dt){
 for(const v of traffic){
  // Recheck local traffic at simulation rate. Empty distant lanes need fewer scans.
  const close=!rail&&near(hero,v,360);
  if(v.review==null||v.review<=0||close&&v.review>.034){
   v.review=close ? .032 : .165;v.gap=laneRoom(v)
  }
  v.review-=dt;
  const target=v.accident?0:min(v.cruise,sqrt(2*152*v.gap));
  const old=v.speed;
  v.speed=clamp(target,max(0,old-280*dt),old+72*dt);
  const step=min(v.gap,v.speed*dt);
  v.gap-=step;
  if(step<.0001)v.speed=0;
  v.braking=v.speed<old-.001||v.speed<3;
  const cycle=n=>v.lineStart+wrap(n-v.lineStart,v.lineEnd-v.lineStart);
  let x=v.x+step*Math.sign(v.vx),y=v.y+step*Math.sign(v.vy);
  if(v.lineEnd){if(v.vx)x=cycle(x);else y=cycle(y)}
  else{x=wrap(x,WX);y=wrap(y,WY)}
  if((abs(x-v.x)>80||abs(y-v.y)>80)&&fleet.some(o=>o!==v&&abs(o.x-x)<49&&abs(o.y-y)<28)){v.speed=0;continue}
  if(!rail&&!car&&abs(hero.x-x)<34&&abs(hero.y-y)<34&&footprint({x,y,a:v.a},hero.x,hero.y,8)){
   v.speed=0;v.braking=true;continue
  }
  v.x=x;v.y=y
 }
 for(const v of fleet){
  v.impact=max(0,v.impact-dt);
  if(!v.cruise&&v!==car&&abs(v.dx)+abs(v.dy)+abs(v.spin)>.5){
   travelBody(v,dt);
   const k=Math.exp(-4.2*dt);v.dx*=k;v.dy*=k;v.spin*=k
  }
 }
 for(const p of skids)p.t-=dt;
 while(skids.length&&(skids[0].t<=0||skids.length>156))skids.shift()
}
function carHit(v,strength,at){
 if(v.impact>0||strength<58||!v.hull)return;
 v.impact=.22;v.hull=max(0,v.hull-(strength>300?3:strength>165?2:1));
 v.damage=angle(v,at)-v.a;
 if(v.cruise)evacuate(v);
 if(near(v,hero,310)){
  shock=max(shock,clamp(strength*.022,1,8));sparks(at,min(26,round(strength*.069)));
  deck.fx('crash');scareStreet(at,116)
 }
 if(!v.hull){
  v.dx*=.32;v.dy*=.32;v.speed=0;
  if(v===car){leaveCar();notify('ENGINE DOWN   /   E TO REPAIR')}
 }
}
function impactBodies(v,o,n){
 const ovx=o.cruise?o.speed*cos(o.a):o.dx,ovy=o.cruise?o.speed*sin(o.a):o.dy;
 const closing=(ovx-v.dx)*n.x+(ovy-v.dy)*n.y;
 if(closing<=0)return;
 const impulse=closing*.66,at={x:(v.x+o.x)*.5,y:(v.y+o.y)*.5};
 v.dx+=n.x*impulse;v.dy+=n.y*impulse;
 const lever=(v.x-o.x)*n.y-(v.y-o.y)*n.x;
 const spin=clamp(lever*impulse/1600,-3.6,3.6);
 v.spin-=spin;
 if(closing>58){
  carHit(o,closing,at);
  if(!o.cruise){
   o.dx=ovx-n.x*impulse;o.dy=ovy-n.y*impulse;o.spin-=spin
  }
  carHit(v,closing,at)
 }
}
function travelBody(v,dt){
 const x=v.x,y=v.y,a=v.a;
 v.a+=v.spin*dt;
 v.x+=v.dx*dt;
 if(!roadClear(v)){
  v.x=x;v.a=a;
  carHit(v,abs(v.dx),{x:x+Math.sign(v.dx)*18,y});v.dx*=-.34;v.spin*=.48
 }
 v.y+=v.dy*dt;
 strikeBoom(v);
 if(!roadClear(v)){
  v.y=y;v.a=a;
  carHit(v,abs(v.dy),{x,y:y+Math.sign(v.dy)*18});v.dy*=-.34;v.spin*=.48
 }
 for(const o of fleet)if(v!==o){
  const n=contactNormal(v,o);
  if(n){
   v.x=x;v.y=y;v.a=a;
   impactBodies(v,o,n);break
  }
 }
 if(!car&&!rail&&footprint(v,hero.x,hero.y,7)){
  v.x=x;v.y=y;v.a=a;v.dx=v.dy=v.spin=0
 }
}
function drive(dt){
 const v=car,{x,y}=vec(),throttle=(x||y)&&!keys.Space&&v.hull>0;
 const before=v.a,turn=v.model==='BIKE'?8:v.model==='TRUCK'||v.model==='BUS'?3.9:6;
 let direction=1;
 if(x||y){
  const d=atan2(y,x)-v.a;
  v.a+=clamp(atan2(sin(d),cos(d)),-turn*dt,turn*dt);
  if(!roadClear(v)||fleet.some(o=>o!==v&&contactNormal(v,o))){
   // Back out when a wall or another bumper blocks the turning circle.
   v.a=before;direction=cos(d)<.15?-1:1
  }
 }
 v.spin*=Math.exp(-5*dt);
 const ux=cos(v.a),uy=sin(v.a),slip=-v.dx*uy+v.dy*ux;
 const grip=1-Math.exp(-dt*(keys.Space?3.5:9));
 v.dx+=slip*uy*grip;v.dy-=slip*ux*grip;
 v.lean=((v.lean||0)+clamp((v.a-before)/dt,-6,6)*dt*12)/(1+dt*12);
 const accel=(turn===8?488:turn<5?263:370)*(v.power?1.22:1);
 if(throttle){v.dx+=ux*dt*accel*direction;v.dy+=uy*dt*accel*direction}
 const sp=hypot(v.dx,v.dy);
 // The last section of the airport forecourt is a slow drop-off zone.
 const limit=v.dx>0&&v.x>AX-754&&v.x<AX-390&&abs(v.y-1980)<63?clamp((AX-443-v.x)*1.66,35,415):turn===8?481:turn<5?300:415;
 const scale=sp?clamp(sp-(throttle?0:dt*(keys.Space?910:282)),0,limit)/sp:0;
 v.dx*=scale;v.dy*=scale;
 if(sp>110&&(keys.Space||abs(slip)>88)&&(!v.mark||dist(v,v.mark)>4)){
  if(v.mark&&dist(v,v.mark)<16)for(const d of [-8,8]){
   const ox=d*uy,oy=-d*ux;skids.push({x:v.mark.x+ox,y:v.mark.y+oy,u:v.x+ox,w:v.y+oy,t:4})
  }
  v.mark={x:v.x,y:v.y}
 }else if(!keys.Space&&abs(slip)<=88)v.mark=null;
 travelBody(v,dt);
 if(!car)return;
 v.speed=hypot(v.dx,v.dy);v.braking=!!keys.Space;
 Object.assign(hero,{x:v.x,y:v.y,a:v.a});
 for(const e of enemies)if(e.hp>0&&v.speed>135&&e.stun<=0&&footprint(v,e.x,e.y,7)&&clearLine(v,e)){
  damage(e,v.a,'RUSH');v.dx*=.73;v.dy*=.73
 }
 for(const n of people)if(!n.down&&footprint(v,n.x,n.y,7)&&clearLine(v,n)){
  if(v.speed>93&&!n.flinch){hitResident(n,angle(v,n),'car');v.dx*=.69;v.dy*=.69}
  else if(v.speed>0){const a=angle(v,n);move(n,cos(a)*2,sin(a)*2,6);frighten(n,v,1)}
 }
}
function leaveCar(){
 const p=outsideDoor(car);
 if(!p){
  if(car.hull===0){car.hull=2;notify('EMERGENCY RESTART');return}
  notify('MOVE INTO OPEN SPACE');return
 }
 Object.assign(hero,{...p,inv:1});car.speed=car.dx=car.dy=car.spin=0;car.braking=false;
 car=null;dashView=false;deck.fx('swap');guidance=0
}
