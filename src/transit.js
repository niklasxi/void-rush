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
 hero={x:0,y:0,a:-Math.PI/2,walk:0,gait:0,kind:-1,hp:5,inv:1.6,cd:0,rush:0,attack:0,swing:0,fire:0,step:0,bloody:0,weapon:1,ammo:gear[1].max};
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
 transition=.24;heat=0;fx=[];shots=[];trails=[];floaters=[];
 clearInput();deck.fx('swap');if(!radioLock)deck.play(0)
}
function toStreet(i){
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
 return s.riders??=[-1,1].map((d,j)=>({
  x:d*(65+i*4),y:151+8*d,look:(i+(d>0?2:4))%8,walk:0,a:1.7,
  station:i,name:handles[2*i+j],line:(2*i+j)%rumors.length
 }))
}
function nearbyRider(){
 if(rail&&!rail.aboard)return commuters(rail.i).find(n=>near(n,hero,28))
}
function railAction(){
 const n=nearbyRider();if(n)return talkTo(n);
 if(rail.aboard){
  if(ride.open){started=true;rail.aboard=false;hero.x=0;hero.y=169;deck.fx('tap');saveStop(rail.i)}
 }else if(hero.y<143){toStreet(rail.i)}
 else if(ride.open){
  rail.aboard=true;rail.due=lineTime-ride.t;hero.x=0;hero.y=243;deck.fx('ok')
 }
}
function stepTrain(dt){
 const p=hero,{x,y}=vec(),before=ride,ox=p.x,oy=p.y;
 if(x||y){p.a=atan2(y,x);started=true}
 ride=rail.aboard?onboard():timetable(rail.i);
 if((before.t<-.75&&ride.t>=-.75)||(rail.aboard&&before.t<interval-.75&&ride.t>=interval-.75))deck.fx('trainIn');
 if(before.t<waitAtStop-.6&&ride.t>=waitAtStop-.6)deck.fx('trainOut');
 if(ride.open&&rail.aboard)saveStop(ride.i);
 const v=dt*145;
 if(rail.aboard){
  p.x=clamp(p.x+v*x,-134,134);
  const mid=abs(p.x)<23;
  p.y=clamp(p.y+v*y,mid&&ride.open?200:mid?226:237,mid?260:250);
  if(p.y<222){rail.aboard=false;p.y=186;saveStop(rail.i)}
  else if(y<0&&!mid&&abs(p.x)<40)p.x-=Math.sign(p.x)*v
 }else{
  p.x=clamp(p.x+v*x,p.y<143?-31:-109,p.y<143?31:109);
  if(y<0&&abs(p.x)>31&&p.y<=144)p.x-=Math.sign(p.x)*v;
  if(y>0&&abs(p.x)>21&&p.y>=185)p.x-=Math.sign(p.x)*v;
  p.y=clamp(p.y+y*v,abs(p.x)>31?143:48,ride.open&&abs(p.x)<22?229:187);
  if(p.y>198){rail.aboard=true;rail.due=lineTime-ride.t;p.y=227;p.x=clamp(p.x,-21,21)}
  else if(p.y<=51)toStreet(rail.i)
 }
 if(rail)stride(p,ox,oy,dt)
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
 const off=round(r.offset),pan=rail.aboard?-off:0,cy=clamp(hero.y-144,-2,49);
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
  for(const p of commuters(n.i)){
   const talking=n.i===rail.i&&!rail.aboard&&near(p,hero,28);
   pedSprite({...p,x:x+p.x,a:talking?angle(p,hero):1.7})
  }
  if(n.i===rail.i&&r.open)glow(x,185,59,aqua,.16)
 };
 drawPlatform(s,pan);if(rail.aboard)drawPlatform(next,pan+spacing);
 const dx=rail.aboard?0:off;
 for(let i=-1;i<=1;i++)if(abs(dx+336*i)<edge+174)trainCar(s,dx+336*i,i?0:r.gap);
 if(rail.aboard&&off>400&&off<spacing-400){
  rect(-edge,0,edge*2,400,'#10082854');
  for(let j=0;j<4;j++)rect(wrap(315*j+pan,edge*2)-edge,51+j*35,57+j*14,1,'#ff227799');
  glow(0,231,153,'#197bfd',.17)
 }
 sprite(hero);
 if(!started&&rail.aboard&&ride.t<waitAtStop){const y=hero.y-25+2*sin(4*T);plaque('YOU',hero.x,y-9,gold);poly([hero.x-5,y+2,hero.x+5,y+2,hero.x,y+6],gold)}
 c.restore()
}
