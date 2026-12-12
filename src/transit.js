// U1 is a closed loop with four equally spaced trains. The platform and the
// moving carriage project the same timetable into different camera frames.
const waitAtStop=6.8,travel=5.2,interval=waitAtStop+travel,spacing=2460;
let lineTime=0,ride=null,transition=0;
const wrap=(n,m)=>(n%m+m)%m;
function timetable(i){
 const t=wrap(lineTime-i*interval+interval-waitAtStop/2,interval*2)-interval+waitAtStop/2;
 return service(i,t)
}
function service(i,t){
 const travelPhase=clamp((t<0?t+travel:t-waitAtStop)/travel,0,1);
 const pos=travelPhase*travelPhase*(3-2*travelPhase);
 const offset=t<0?(pos-1)*spacing:t>waitAtStop?pos*spacing:0;
 const gap=clamp(min(t,waitAtStop-t)*3,0,1);
 const eta=t<0?-t:t<=waitAtStop?waitAtStop-t:interval*2-t;
 return {i,t,offset,gap,eta,open:gap>.78}
}
function onboard(){
 let t=lineTime-rail.due;
 while(t>=interval){started=true;rail.due+=interval;rail.i=(rail.i+1)%8;t-=interval}
 return service(rail.i,t)
}
function spawn(aboard){
 restoreStreet();doorMove=null;
 const i=run.station;
 hero={x:0,y:0,a:-Math.PI/2,walk:0,gait:0,kind:-1,hp:5,inv:1.6,cd:0,rush:0,attack:0,swing:0,fire:0,step:0,bloody:0,weapon:run.cell?.loadout||1,ammo:gear[run.cell?.loadout||1].max};
 hero.maxHp=hero.hp=5+run.bonus+(data.armor?4:0);
 mode='play';choice=0;fromPause=false;clearInput();car=activeSite=null;
 fx=[];shots=[];trails=[];floaters=[];heat=cooling=patrolTime=freeze=sting=shock=delay=meter=0;
 deck.dim(false);started=false;guidance=0;bannerTime=noticeTime=0;
 if(aboard){
  lineTime=i*interval-.78;
  rail={i,aboard:true,due:i*interval};hero.y=243;ride=onboard();deck.fx('trainIn')
 }else{rail=null;toStreet(i)}
}
function start(){
 buildCity();spawn(true);if(!radioLock)deck.play(0);
 run.played=true;save()
}
function saveStop(i){if(i!==run.station){run.station=i;save()}}
function enterStation(s){
 // The neighbourhood crews restore a freed district between visits.
 const z=zones[s.i];
 if(free(z)){
  z.stains=null;bodies=bodies.filter(b=>!inside(b,z.site));
  pools=pools.filter(p=>!inside(p,z.site))
 }
 clearDestination(s);saveStop(s.i);rail={aboard:false,i:s.i};ride=timetable(s.i);
 Object.assign(hero,{x:0,y:79,a:Math.PI/2,rush:0,fire:0,swing:0});
 transition=.24;heat=noticeTime=0;fx=[];shots=[];trails=[];floaters=[];
 clearInput();deck.fx('swap');if(!radioLock)deck.play(0)
}
function toStreet(i){
 if(rail){shots=[];fx=[];hero.rush=hero.fire=hero.swing=0}
 rail=ride=null;transition=.24;
 const s=stations[i];saveStop(i);
 Object.assign(hero,{...safeLanding({x:s.x,y:s.y-34}),a:-Math.PI/2,inv:1,rush:0});
 activeSite=null;clearInput();guidance=0;updateGPS();moveCamera(1);
 clearDestination(s);
 if(run.won&&!pin)notify('FREE VEYRA   /   U1 NIGHT SERVICE');
 if(!run.met&&!run.open&&!pin)notify(touchMode?'TAP MAP TO CHOOSE A DESTINATION':'TAB   /   CHOOSE A DESTINATION',2.4)
}
function commuters(i){
 const s=stations[i];
 return s.riders??=[[-64,145],[70,151],[-103,151],[112,145],[-161,164],[167,152]].map(([x,y],j)=>resident({
  x,y,look:(i+j*3+4)%8,walk:0,a:Math.PI/2+(j%3-1)*.52,
  station:i,name:handles[(2*i+j)%handles.length],line:(2*i+j)%rumors.length
 }))
}
const seatPositions=[[-134,222],[-109,222],[-76,222],[78,222],[119,222],[-124,264],[-64,264],[55,264],[105,264],[131,264]];
const passengerStories=[
 'There is a radio playing behind the back wall at Redline. Always the same frequency. 89.9.',
 'We used to count how many windows stayed lit between stops. My kid still does it.',
 'Three years on this shift and I still wake up just before my stop.',
 'The man on the screen says nobody is missing. My brother has been gone eleven nights.',
 'You hear that tune? My mother used to play it on our little kitchen radio.',
 'I repair the signs. The next time I climb up there I might change a few words.',
 'I take the long way home. This is the only place the Wardens leave us alone.',
 'The first thing I will do when they lift the curfew is take a walk.'
];
// Identify a physical train by its Cinder departure, not its current stop.
const coaches=new Map(),transfers=new Map();
function trainId(){return wrap(round((lineTime-ride.t)/interval)-rail.i,8)}
function coachRiders(carIndex=0){
 const train=trainId(),key=train*3+carIndex,seed=train+carIndex*5+10;
 if(!coaches.has(key))coaches.set(key,seatPositions.map(([x,y],j)=>{
  const k=wrap(seed+j*5,handles.length),a=y<240?Math.PI/2:-Math.PI/2;
  return resident({x,y,look:k%8,walk:0,a,heading:a,
   station:rail.i,name:handles[k],story:passengerStories[(k+3)%8],seat:true,prop:k%4})
 }));
 const seats=coaches.get(key);
 for(const n of seats)n.station=rail.i;
 return seats
}
// Alternate doorway sides. The passenger who boards stays in the same seat
// through the tunnel and walks out at the next platform.
function exchangingRiders(){
 const riders=[],train=trainId();
 for(const boarding of [false,true]){
  const i=wrap(rail.i+(boarding?0:-1),8),side=i%2?-1:1;
  const phase=clamp((ride.t-(boarding?3.12:.52))/2.54,0,1);
  const progress=boarding?1-phase:phase;
  const path=[[49,222],[21,222],[21,182],[46,176],[141,179],[223,165]];
  const u=progress*5,j=min(4,floor(u)),a=path[j],b=path[j+1];
  const x=side*(a[0]+(b[0]-a[0])*(u-j)),y=a[1]+(b[1]-a[1])*(u-j);
  const heading=atan2(b[1]-a[1],side*(b[0]-a[0]));
  const seat=progress===0;
  const key=train*8+i;
  if(!transfers.has(key))transfers.set(key,resident({train,crossing:true,station:rail.i,
   look:(i+2)%8,name:handles[i+8],story:passengerStories[i],prop:i%3}));
  const n=transfers.get(key);
  if(n.down)continue;
  Object.assign(n,{x,y,seat,walk:sin(phase*Math.PI)*.4+phase*38,
   a:seat?Math.PI/2:heading+(boarding?Math.PI:0),station:rail.i});
  riders.push(n)
 }
 for(const n of affectedRiders)if(n.crossing&&n.down&&(n.y>205?n.train===train:n.station===rail.i))riders.push(n);
 return riders
}
// The platform and the train share coordinates only while the doors are
// open. Keep this local geometry, the cast and the effects out of the city.
const affectedRiders=new Set();
function railCameraY(){return round(clamp(hero.y-144,-2,49))}
function railPointer(){
 return {x:ptr.x*vw/W-round(vw/2),y:ptr.y*vh/H+railCameraY()}
}
function localRiders(){
 const crowd=rail.aboard?coachRiders().slice():commuters(rail.i).slice();
 if(ride.open)crowd.push(...(rail.aboard?commuters(rail.i):coachRiders()));
 for(const n of exchangingRiders())if(ride.open||rail.aboard===(n.y>205))crowd.push(n);
 return crowd
}
function railSpace(x,y){
 if(y<48||y>270)return false;
 if(y<134)return (!rail.aboard||ride.open)&&abs(x)<36;
 if(y<204)return (!rail.aboard||ride.open)&&abs(x)<540;
 if(y<217)return ride.open&&abs(x)<27*ride.gap;
 return (rail.aboard||ride.open)&&abs(x)<155
}
function railSight(a,b){
 const steps=Math.ceil(max(abs(b.x-a.x),abs(b.y-a.y))/4);
 for(let i=1;i<=steps;i++){
  const t=i/steps;
  if(!railSpace(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t))return false
 }
 return true
}
function startleRiders(p){
 let called=false;
 for(const n of localRiders()){
  if(n===p||n.down||!near(n,p,148)||!railSight(p,n))continue;
  if(!called&&!n.fear&&!n.voice){
   speak(n,pick(['RUN!','LOOK OUT!','GET DOWN!']));called=true
  }
  frighten(n,p,rand(1.6,3))
 }
}
function riderHit(n,a){
 affectedRiders.add(n);
 // Carry the report up to the street without using carriage coordinates
 // to alert unrelated residents, vehicles or patrols in the city.
 if(!free(zones[rail.i])&&!run.won){
  heat=min(5,heat+2);cooling=11;patrolTime=min(.65,patrolTime)
 }
 startleRiders(n);
 if(n.crossing&&!n.hp){
  // A fallen passenger stays where they were hit as the train pulls away.
  n.y=n.y>205?max(222,n.y):min(186,n.y)
 }
 if(!data.blood)return;
 for(let j=0;j<(data.blood===2?35:7);j++){
  particle(n,a+rand(-1,1)*(j%3?.77:3),rand(22,171),pick(['#970525','#db0d38','#ff2541']),rand(.11,.35),rand(1,3))
 }
}
function tickRiders(dt){
 for(const n of affectedRiders){
  if(n.down){
   n.down-=dt;
   if(n.down<=0)helpResident(n,false)
  }else for(const k of residentTimers)if(n[k]>0)n[k]=max(0,n[k]-dt);
  if(!n.down&&!n.fear&&!n.voice&&!n.flinch)affectedRiders.delete(n)
 }
}
function closeRiderAttack(rush){
 for(const n of localRiders()){
  if(n.down||!near(n,hero,rush?bodyGap+1:36)||!railSight(hero,n))continue;
  if(rush){
   if(hero.hits.has(n))continue;
   hero.hits.add(n);hitResident(n,hero.dir,'RUSH')
  }else if(cos(angle(hero,n)-hero.a)>-.08)hitResident(n,hero.a,'CUT')
 }
}
function hitRiderTarget(b){
 let target,range=9;
 for(const n of localRiders()){
  if(!n.down&&near(n,b,range)&&railSight(b,n)){range=dist(b,n);target=n}
 }
 if(!target)return false;
 hitResident(target,b.a,'shot');return true
}
function stepRailCombat(dt,rush){
 if(rush)closeRiderAttack(true);
 else attackInput(hero);
 for(const b of shots){
  b.t-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
  if(!railSpace(b.x,b.y)){b.t=0;sparks(b,4)}
  else if(hitTarget(b))b.t=0
 }
 shots=shots.filter(b=>b.t>0);
 for(const f of fx){
  f.t-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=1-4*dt;f.vy*=1-4*dt
 }
 fx=fx.filter(f=>f.t>0&&railSpace(f.x,f.y));
 shock=max(0,shock-23*dt);sting=max(0,sting-dt);
 if((cooling-=dt)<=0&&heat){cooling=3;heat--}
}
function nearbyRider(){
 if(!rail)return;
 let best,range=29;
 for(const n of localRiders()){
  if((n.y>205)!==rail.aboard||!near(n,hero,range))continue;
  // Keep the doorway available for boarding unless someone needs help.
  if(n.hp===2&&(abs(hero.x)<26||n.crossing&&!n.seat))continue;
  best=n;range=dist(n,hero)
 }
 return best
}
function drawRider(p,offset,local){
 const x=p.x+offset,y=p.y;
 if(p.down){
  c.save();c.translate(offset,0);
  if(data.blood){
   const radius=data.blood===2?13:7;
   circ(p.x,p.y,radius,'#830527');circ(p.x+2,p.y-2,radius*.7,'#c0072a');
   if(data.blood===2)for(let j=0;j<14;j++){
    const d=10+j%5*2;rect(p.x+d*cos(j*2.7),p.y+.6*d*sin(j*2.7),2+j%3,2,'#a70328')
   }
  }
  drawResident(p,local);c.restore();return
 }
 const heading=p.heading??p.a;
 const facing=p.fear?p.avoid:local&&near(p,hero,29)?angle(p,hero):heading+sin(T*1.72+p.x)*.075;
 const recoil=4*p.flinch/.2;
 drawResident({...p,x:x+cos(p.a)*-recoil,y:y+sin(p.a)*-recoil,a:facing},local);
 if(!p.seat||p.fear)return;
 c.save();c.translate(x,y);c.rotate(heading);
 for(const d of [-1,1]){
  rect(4,d*4-2,7,5,ink);rect(6,d*4-1,4,3,'#454267')
 }
 if(p.prop===0){
  rect(7,-3,6,6,ink);rect(8,-2,4,4,aqua);glow(9,0,12,aqua,.44)
 }else if(p.prop===1){
  rect(6,-6,6,12,'#632354');rect(7,-5,4,10,'#ffc386');rect(7,0,4,1,'#97566a')
 }else if(p.prop===2){
  for(const d of [-1,1]){rect(-3,d*6-2,6,4,ink);rect(-2,d*6-1,4,2,pink)}
 }
 c.restore()
}
function railAction(){
 if(nearReceiver())return tuneReceiver();
 const n=nearbyRider();if(n)return residentAction(n).act();
 if(rail.aboard){
  if(ride.open){started=true;rail.aboard=false;hero.x=0;hero.y=169;deck.fx('tap');saveStop(rail.i)}
 }else if(hero.y<143){toStreet(rail.i)}
 else if(ride.open){
  rail.aboard=true;rail.due=lineTime-ride.t;hero.x=0;hero.y=243;deck.fx('ok')
 }
}
function stepTrain(dt){
 const p=hero,before=ride,ox=p.x,oy=p.y,rush=p.rush>0;
 const {x,y}=rush?{x:cos(p.dir),y:sin(p.dir)}:vec();
 if(x||y)started=true;
 combatTimers(p,dt);
 if(rush)p.rush=max(0,p.rush-dt);
 ride=rail.aboard?onboard():timetable(rail.i);
 if((before.t<-.75&&ride.t>=-.75)||(rail.aboard&&before.t<interval-.75&&ride.t>=interval-.75))deck.fx('trainIn');
 if(before.t<waitAtStop-.6&&ride.t>=waitAtStop-.6)deck.fx('trainOut');
 if(ride.open&&rail.aboard)saveStop(ride.i);
 const v=dt*(rush?548:145);
 if(rail.aboard){
  p.x=clamp(p.x+v*x,-134,134);
  const mid=abs(p.x)<23;
  p.y=clamp(p.y+v*y,mid&&ride.open?200:mid?226:237,mid?260:250);
  for(const n of coachRiders())if(!n.down)slidePast(p,n);
  for(const n of exchangingRiders())if(!n.down&&n.y>205)slidePast(p,n);
  if(p.y<222&&mid&&ride.open){rail.aboard=false;p.y=186;saveStop(rail.i)}
  else if(y<0&&!mid&&abs(p.x)<40)p.x-=Math.sign(p.x)*v
 }else{
  p.x=clamp(p.x+v*x,p.y<143?-31:-109,p.y<143?31:109);
  if(y<0&&abs(p.x)>31&&p.y<=144)p.x-=Math.sign(p.x)*v;
  if(y>0&&abs(p.x)>21&&p.y>=185)p.x-=Math.sign(p.x)*v;
  p.y=clamp(p.y+y*v,abs(p.x)>31?143:48,ride.open&&abs(p.x)<22?229:187);
  for(const n of commuters(rail.i))if(!n.down)slidePast(p,n);
  if(ride.open)for(const n of exchangingRiders())if(!n.down&&n.y<=205)slidePast(p,n);
  if(abs(p.x)>31)p.y=max(143,p.y);
  if(p.y>198&&abs(p.x)<22&&ride.open&&y>0){rail.aboard=true;rail.due=lineTime-ride.t;p.y=227;p.x=clamp(p.x,-21,21)}
  else if(p.y<=51)toStreet(rail.i)
 }
 if(rail){stride(p,ox,oy,dt);aim(p);stepRailCombat(dt,rush)}
}
function trainCar(s,u,door){
 c.drawImage(s.car,u-168,204);
 const gap=round(door*27);
 rect(u-28,204,56,7,'#a2bfda');rect(u-28,205,56,2,'#4c6088');
 for(let d of [-1,1]){
  let a=u+d*(14+gap);
  bevel(a-14,204,28,14,'#c8eaff','#2367b3');
  rect(a-10,206,20,8,'#122c55');rect(a-8,207,16,5,'#54caec');
  rect(a-6,207,2,5,white);rect(a-13*d,205,2,11,'#17243c');
  let col=gap>20?aqua:pink;
  rect(u+31*d-2,204,4,3,col);glow(u+31*d,203,13,col,.63)
 }
 if(gap>0)glow(u,213,55,aqua,.26)
}
function drawRail(){
 const s=stations[rail.i],next=stations[(s.i+1)%8],r=ride;
 if(!s.bg)paintStation(s);
 if(!next.bg)paintStation(next);
 const off=round(r.offset),pan=rail.aboard?-off:0,cy=railCameraY();
 c.save();c.translate(round(vw/2),-round(cy));
 const edge=vw/2+30;
 rect(-edge,0,edge*2,440,'#0c0a23');
 for(let j=wrap(pan,58)-58* Math.ceil(edge/58)-58;j<edge;j+=58){
  rect(j,0,54,211,'#151430');rect(j+3,0,3,200,'#27204b');
  rect(j+7,80,40,78,'#080a21');rect(j+9,82,35,3,'#451331');
  for(let n=0;n<6;n++)rect(j+9,118+5*n,34,2,'#241836');
  if(wrap(j-pan,232)===0){tube(j,43,48,3,pink);glow(j+17,62,86,pink,.36);seal(j+25,104,16,'#ba285b')}
  for(let v=0;v<4;v++)rect(j+v*15,204,7,192,'#322344')
 }
 for(let y of [62,70,163,170,182,193,222,294,344])rect(-edge,y,edge*2,3,'#474062');
 const drawPlatform=(n,x)=>{
  if(abs(x)>edge+560)return;
  c.drawImage(n.bg,x-560,0);
  for(let i=0;i<3;i++){const a=120-((i*14+T*17)%42);poly([x-7,a+3,x,a-2,x+7,a+3,x+7,a,x,a-5,x-7,a],aqua)}
  for(const p of commuters(n.i))drawRider(p,x,n.i===rail.i&&!rail.aboard);
  if(n.i===1&&onJob(1)){
   const a=x+receiver.x,b=receiver.y;
   bevel(a-9,b-7,18,14,aqua,ink);rect(a-6,b-4,10,3,aqua);plaque('FM',a,b-18,aqua)
  }
  if(n.i===2&&onJob(2)){
   const q=commuters(2)[0];if(!q.down&&!q.voice&&!q.fear)plaque(q.name,x+q.x,q.y-21,aqua)
  }
  if(n.i===rail.i&&r.open)glow(x,185,59,aqua,.16)
 };
 drawPlatform(s,pan);if(rail.aboard)drawPlatform(next,pan+spacing);
 const dx=rail.aboard?0:off;
 for(let i=-1;i<=1;i++)if(abs(dx+336*i)<edge+174){
  const u=dx+336*i;
  trainCar(s,u,i?0:r.gap);
  for(const p of coachRiders(i))drawRider(p,u,i===0&&rail.aboard)
 }
 for(const p of exchangingRiders())drawRider(p,p.y>205?dx:pan,(p.y>205)===rail.aboard);
 if(rail.aboard&&off>400&&off<spacing-400){
  rect(-edge,0,edge*2,400,'#10082854');
  for(let j=0;j<4;j++)rect(wrap(315*j+pan,edge*2)-edge,51+j*35,57+j*14,1,'#ff227799');
  glow(0,231,153,'#197bfd',.17)
 }
 if(hero.rush>0)glow(hero.x,hero.y,25,aqua,.38);
 sprite(hero);drawImpacts();
 if(!started&&rail.aboard&&ride.t<waitAtStop){const y=hero.y-25+2*sin(4*T);plaque('YOU',hero.x,y-9,gold);poly([hero.x-5,y+2,hero.x+5,y+2,hero.x,y+6],gold)}
 c.restore()
}
