// Follow a small set of recurring commuters. A worker leaving the pavement
// gets a specific car and departure on the same line the player rides.
const travellers=new Set();
function commuterPhase(n){
 const h=wrap(hour()+n.shift,24);
 return h<5?'HOME':h<8?'INBOUND':h<17?'WORK':h<19?'RETURN':h<22?'CLUB':'HOME'
}
function startCommute(n,z,returning){
 if(n.runner!=null||n.journey||!z.stop||n.boarded===n.phase)return;
 const t=timetable(z.i).t;
 const due=lineTime-t+(t>1.8?headway:0);
 const train=wrap(round((due-stopIndex(z.i)*interval)/headway),4);
 const dest=returning?n.routine.i:nextStop(z.i)===8?nextStop(z.i,2):nextStop(z.i);
 const stops=wrap(stopIndex(dest)-stopIndex(z.i),stopOrder.length);
 if(!stops)return;
 const car=coachIds.find(car=>![...travellers].some(o=>o.journey.train===train&&o.journey.car===car&&o.journey.off>due));
 if(car==null){n.phase='';return}
 n.journey={train,car,due,origin:z.i,dest,off:due+interval*stops};
 n.boarded=n.phase;travellers.add(n)
}
function riderFor(i,train,car){
 for(const n of travellers){
  const j=n.journey;
  if(j.train===train&&j.car===car&&lineTime>=j.due-2&&lineTime<=j.off+3&&
     (j.origin===i||nextStop(i)===j.dest))return n
 }
}
function commuteStep(n){
 const j=n.journey;
 if(lineTime<j.due-1)return;
 if(lineTime<j.off+3){n.x=west-700;n.y=north-700;return}
 const q=stations[j.dest];
 const p=safeLanding({x:q.x+n.look*5-17,y:q.y-26},q);
 Object.assign(n,p,{home:p,dest:{x:p.x+9,y:p.y},wait:2,phase:'',workStop:j.dest,journey:null});
 travellers.delete(n)
}
function routine(n,dt){
 const home=n.routine;if(!home||n.fear||n.down||floorNow)return false;
 if(n.journey){commuteStep(n);return true}
 const phase=commuterPhase(n);
 if(phase!==n.phase&&elapsed>=routeAt){
  routeAt=elapsed+.049;
  const z=zones[n.workStop??home.i],bound=phase==='INBOUND'||phase==='RETURN';
  const atWork=phase==='WORK'||phase==='INBOUND'&&n.boarded===phase;
  const building=z.structures.find(b=>b.door&&(atWork?['office','works','paper','shop','food'].includes(b.use):['club','arcade','music'].includes(b.use)));
  const target=phase==='HOME'?n.flat:bound&&n.boarded!==phase?{x:z.stop.x+n.look*5-15,y:z.stop.y-27}:
   building?{x:building.door.x+17,y:building.door.y+15}:{x:z.gate.x-42,y:z.gate.y+21};
  n.phase=phase;n.path=route(n,target,23000);n.pathEnd=0
 }
 const s=afterHoursSave();
 if(!car&&!rail&&n.phase&&near(n,hero,58)&&elapsed>remarkAt&&reputation()>6&&!s.look[0]){
  speak(n,s.harm>2?'IT IS HIM. RUN.':'THE YELLOW JACKET!',2);remarkAt=elapsed+26
 }
 if(!n.path?.length)return false;
 const dest=n.path[0];
 if(dist(n,dest)<6){
  n.path.shift();n.pathEnd=0;
  if(!n.path.length){
   n.home={x:n.x,y:n.y};n.dest={x:n.x+8,y:n.y};n.wait=9;
   if(phase==='INBOUND'||phase==='RETURN')startCommute(n,zones[n.workStop??home.i],phase==='RETURN')
  }
  return true
 }
 n.a=angle(n,dest);n.walk+=dt*8;
 const d=min(dt*46,dist(n,dest));move(n,d*cos(n.a),d*sin(n.a),6);
 n.pathEnd+=dt;if(n.pathEnd>32)n.phase='';return true
}
function welcomeNeighbours(z){
 if(z.i>=8||z.neighbours)return;z.neighbours=[];
 const p=communityPoint(z);
 for(let i=0;i<5;i++){
  const h={x:p.x-40+i*18,y:p.y+33};
  if(!fits(h.x,h.y))continue;
  const n=resident({...h,name:handles[(i+z.i)%16],home:h,dest:{x:h.x,y:h.y+13},walk:i,a:-1.55,
   look:(i+z.i)%8,line:i,story:contacts[z.i][3],square:z.i});
  z.neighbours.push(n)
 }
}
function freedInterior(f){
 if(!f.z||!free(f.z)||!f.b.secure||f.hideout||f.claimed)return;
 f.claimed=true;
 for(const n of f.people)if(n.witness==null){
  n.story='We run the relay out of this room. '+(contacts[f.z.i]?.[3]||'A different city every time I look out the window.');
  n.crew=true;n.look=0
 }
}
function streetShiftArt(){
 for(const z of zones.slice(0,8)){
  if(!free(z))continue;
  const a=z.gate;
  if(inView(a,122)){
   for(let j=0;j<5;j++){
    const x=a.x-34+j*14,y=a.y-57+sin(j*.8)*4;
    line(x,y,x+14,a.y-57+sin((j+1)*.8)*4,'#74829b');
    glow(x,y,15,dyes[j],.46);rect(x-1,y,3,4,dyes[j])
   }
   plaque('OPEN / '+contacts[z.i][0],a.x,a.y+44,aqua)
  }
  for(const b of z.structures){
   if(!b.door||!inView(b.door,108))continue;
   if(b.secure)plaque('89.9  /  HQ',b.door.x,b.door.y-54,aqua);
   else if(b.use==='club'||b.kind==='club'){
    for(let i=0;i<3;i++)glow(b.door.x+sin(T*1.8+i*12)*41,b.door.y,49,[pink,aqua,'#934eff'][i],.36);
    plaque('ION / LIVE',b.door.x,b.door.y-55,pink)
   }
  }
 }
}

