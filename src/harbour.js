// Piers sit on the water-facing edge of a causeway. The two sides of each
// pontoon are separate to keep the launch clear of the pedestrian grid.
const zoneDock=()=>({x:2160,y:4360});
function dockLanding(p){
 const [x,y]=p.x===2730?[2160,4950]:p.x===7200?[5900,4520]:p.x===-480?[480,5810]:[p.x,p.y];
 return {x:x+52,y,launch:{x:x+107,y}}
}
function pierPage(i){
 devicePage(pierLinks[i].title,'Take the helm of a launch, or buy a ticket and ride across the strait. E docks inside the lit berth.',[
  ['DRIVE BOAT',()=>launchCraft('BOAT',i)],
  ...pierLinks.flatMap((p,j)=>j===i?[]:[['FERRY / '+p.where+' '+(j+1),()=>pay(4,()=>launchCraft('FERRY',i,j)),p.title.split(' ')[0]]])
 ],null)
}
function pads(){return cityLinks.filter(l=>l.title.startsWith('ROOF')).map(l=>({...l,launch:{x:l.x-23,y:l.y-82}}))}
function launchCraft(kind,i,dest){
 const air=kind==='HELI',list=air?pads():pierLinks;
 const dock=air?list.find(q=>q.i===i):list[i],start=dock.launch;
 rideCraft={...start,a:0,speed:0,list,kind,goal:dest??wrap(list.indexOf(dock)+1,list.length),air,origin:dock,turn:0,time:0};
 if(kind==='FERRY'){
  const q=list[dest].launch;
  rideCraft.path=[{x:start.x,y:4460},{x:q.x,y:4460},q]
 }
 room=null;clearInput();transition=.23;notify(kind==='FERRY'?'FERRY TO '+list[dest].title:'WASD   /   STEER     Q   /   CHANGE DESTINATION')
}
function landCraft(){
 const r=rideCraft;
 if(r.kind==='FERRY'&&r.path.length)return notify('FERRY IN TRANSIT');
 const dock=r.list.find(l=>near(r,l.launch,r.air?109:96));
 if(!dock)return notify('STEER TO A MARKED '+(r.air?'ROOFTOP':'PIER'));
 Object.assign(hero,safeLanding(dock));hero.inv=1;moveCamera(1);
 rideCraft=null;guidance=0;transition=.25;clearInput();
 if(r.air)openRoom('roof',dock.i);
 else stepDone(dock.title,'ARRIVED','SAFE CROSSING')
}
function craftStep(dt){
 const r=rideCraft;r.time+=dt;
 if(r.path){
  if(!r.path.length)return;
  const target=r.path[0],d=dist(r,target);
  r.a=angle(r,target);r.speed=min(251,r.speed+dt*106,10+d*3);
  const step=min(d,dt*r.speed);r.x+=cos(r.a)*step;r.y+=sin(r.a)*step;
  if(d<=2){r.path.shift();if(!r.path.length){r.speed=0;landCraft()}}
  return
 }
 const {x,y}=vec(),d=atan2(y,x)-r.a;
 if(x||y)r.a+=clamp(atan2(sin(d),cos(d)),-dt*4,dt*4);
 r.speed=clamp(r.speed+dt*((x||y)&&!keys.Space?260:-374),0,r.air?482:293);
 const u=clamp(r.x+dt*r.speed*cos(r.a),west+10,east-10),v=clamp(r.y+dt*r.speed*sin(r.a),north+10,south-10);
 if(r.air||sea(u,v)){r.x=u;r.y=v}else r.speed=0
}
function craftPrompt(){
 const r=rideCraft;
 if(r.path)return '';
 return r.list.some(l=>near(r,l.launch,r.air?109:96))?(r.air?'LAND':'DOCK'):''
}
function rotor(x,y,a,col,police=false){
 c.save();c.translate(x,y);c.rotate(a);
 rect(-32,-2,32,5,ink);rect(-32,-1,25,2,col);rect(-29,-8,3,16,col);
 for(const d of [-1,1])rect(-9,d*10,26,2,ink);
 circ(0,0,11,ink);circ(6,0,10,col);rect(-9,-7,15,14,col);
 rect(8,-6,6,12,'#1b2b50');rect(11,-5,2,5,aqua);glow(-29,0,9,sin(T*14)>0?pink:aqua,.8);
 if(police)rect(-6,-6,3,12,pink);
 c.rotate(T*22);for(let i=0;i<4;i++){rect(0,-1,33,3,'#cbd7ff9e');rect(29,-1,4,3,gold);c.rotate(Math.PI/2)}
 circ(0,0,3,ink);c.restore()
}
function launchSprite(kind,x,y,a){
 c.save();c.translate(x,y);c.rotate(a);
 if(kind==='FERRY')c.scale(1.7,1.66);
 for(const d of [-1,1])for(let i=0;i<12;i++){
  const t=wrap(i*9+T*51,81);rect(-t-16,d*(7+t*.2),6,1,'#b7ffff99')
 }
 poly([-18,-9,12,-9,24,0,12,9,-18,9],white);rect(-17,-7,28,14,'#483761');rect(-10,-5,19,10,aqua);rect(2,-5,5,10,ink);
 glow(-15,8,14,pink,.54);glow(-15,-8,12,aqua,.48);c.restore()
}
function drawCraft(){
 const r=rideCraft,k=r.air?.158:.24;
 avBox={l:r.x-vw*.5/k,t:r.y-vh*.5/k,r:r.x+vw*.5/k,b:r.y+vh*.5/k,k};
 c.save();c.translate(vw/2,vh/2);c.scale(k,k);c.translate(-r.x,-r.y);airTerrain();c.restore();
 for(const [i,p] of r.list.entries()){
  const x=vw/2+(p.launch.x-r.x)*k,y=vh/2+(p.launch.y-r.y)*k,col=i===r.goal?gold:aqua;
  circ(x,y,15,ink);circ(x,y,14,col);circ(x,y,12,ink);label(r.air?'H':'P',x,y-6,1.61,col,'center');plaque(p.title,x,y-24,col)
 }
 if(r.air){circ(vw/2+30,vh/2+31,14,'#090d3459');rotor(vw/2,vh/2,r.a,gold)}
 else launchSprite(r.kind,vw/2,vh/2+sin(T*2)*2,r.a);
 precipitation(0,0,vw,vh)
}
function craftInstruments(){
 const r=rideCraft,p=r.list[r.goal],a=angle(r,p.launch);
 slashbar(W/2-177,21,354,53,ink);
 c.save();c.translate(W/2-138,46);c.rotate(a);poly([14,0,-9,-9,-6,0,-9,9],gold);c.restore();
 label(p.title+'   '+round(dist(r,p.launch)*.16)+' M',W/2+14,41,1.67,gold,'center');
 btn(W/2-177,15,354,65,()=>specialKey('KeyQ'));
 if(!r.path)label('Q   /   NEXT PORT      SPACE   /   BRAKE',W/2,H-38,1.48,white,'center')
}
function drawCityAdditions(){
 streetShiftArt();
 for(const p of [...cityLinks,...pierLinks]){
  if(!inView(p,84)||near(hero,p,16))continue;
  const x=p.x,y=p.y,parking=p.title==='P / GARAGE';
  if(parking){rect(x-25,y-24,50,48,'#32305566');for(const d of [-1,1])rect(x+d*27,y-25,2,51,white)}
  if(p.launch){for(let j=0;j<12;j++)rect(x+j*5,y-10,4,20,'#957370');launchSprite('BOAT',x+55,y,Math.PI/2)}
  if(p.title.startsWith('ROOF')){
   circ(x,y,16,ink);circ(x,y,14,'#254050');label('H',x,y-7,1.95,gold,'center')
  }else{
   rect(x-10,y-12,20,16,ink);rect(x-7,y-10,14,9,'#28556c');rect(x-8,y-10,16,2,aqua);
   label(parking?'P':p.launch?'F':'↑',x,y-9,1.16,white,'center')
  }
  glow(x,y,26,aqua,.37);plaque(p.title,x,y-26,aqua)
 }
 for(const z of zones.slice(0,8)){
  if(!free(z))continue;
  const p=communityPoint(z),x=p.x,y=p.y;
  if(inView(p,90)){
   const col=dyes[z.i%6],live=afterHoursSave().community&1<<z.i;
   bevel(x-31,y-13,62,24,col,ink);
   for(let j=0;j<7;j++){
    const u=x-25+j*8;rect(u,y-7,6,12,live?col:'#3e3a58');
    rect(u,y+15,2,6,gold);glow(u,y+16,8,gold,.52);
    if(afterHoursSave().memorial&1<<z.i)circ(u+3,y+15,2,pink)
   }
   if(live)for(let i=0;i<6;i++)glow(x-25+i*10,y,19,dyes[i],.14+.09*sin(i+T*5));
   plaque(communityNames[z.i],x,y-25,col);glow(x,y,55,col,.32)
  }
  const b=z.structures.find(b=>b.kind==='market');
  if(b&&inView(b,330))mural(b.x+123,b.y+48,z.i)
 }
 if(gridEvent?.medic&&inView(gridEvent.medic,82)){
  const e=gridEvent,v=e.medic;
  autoSprite(v);
  if(e.treatment){
   const t=eased(e.treatment/2.5);
   pedSprite({x:v.x+24,y:avLerp(v.y,e.wreck.y,t),a:Math.PI,look:4,walk:min(2.5,e.treatment)*8});
   for(const d of [-1,1]){rect(v.x+32*d,v.y-5,6,9,'#fe5a44');rect(v.x+32*d,v.y,6,2,white)}
  }
 }
 for(const p of gridEvent?.actors||[])if(inView(p)&&!p.down)plaque(p.look%2?'FREE':'89.9',p.x,p.y-17,gold);
 for(const v of pursuits)if(inView(v,86))autoSprite(v);
 if(lightShip){
  const h=lightShip,u=hero.x+cos(T*1.7)*50,v=hero.y+sin(T)*42;
  poly([h.x-4,h.y,u-39,v+7,u+36,v+12,h.x+4,h.y],'#b8deff34');
  glow(u,v,68,'#b5ebff',.4);rotor(h.x,h.y,h.a,'#485a82',true)
 }
 if(caught>0){plaque('ARREST '+floor(100*caught/3.8)+'%',hero.x,hero.y-34,pink)}
 if(assignment&&car===assignment.v){
  const a=assignment,p=a.points[a.n];
  if(inView(p,55)){for(let i=-1;i<=1;i++)rect(p.x+i*16,p.y-28,8,56,'#5dffd481');plaque(a.n?'STOP':'START',p.x,p.y-40,gold)}
  if(a.type==='RACE'&&a.n){
   plaque('RIVAL   '+clock(45-a.time),hero.x,hero.y-37,gold);
   if(a.rival&&inView(a.rival,82)){autoSprite(a.rival);plaque('GHOST / 45.00',a.rival.x,a.rival.y-24,pink)}
  }
  if(a.tale){
   const q=a.n?{x:car.x,y:car.y}:a.points[0];
   if(!a.n&&inView(q,94)){pedSprite({x:q.x,y:q.y-65,look:5,walk:0,a:Math.PI/2});plaque(a.title,q.x,q.y-83,aqua)}
   if(a.n)plaque('FARE   /   '+a.title,hero.x,hero.y-32,aqua)
  }
 }
}
function mural(x,y,i){
 const tone=dyes[i%6];rect(x-74,y-34,148,62,'#171632');
 for(let j=0;j<20;j++){
  const u=x-68+j*7;line(u,y+22,u,y+sin(i+j*.51)*14-6,j%3?tone:pink,4)
 }
 circ(x,y-5,19,ink);circ(x,y-5,15,tone);circ(x-5,y-9,13,ink);
 plaque(communityNames[i],x,y+17,white)
}

