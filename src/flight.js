// VEX / The airfield and the nine districts share coordinates. A second,
// sparse landscape surrounds the high-detail city navigation grid.
const AX=9300, AY=1900, airBounds=[west,north,east,south];
const ports=[
 {name:'VEX INTERNATIONAL',code:'VEX',x:AX,y:AY-663,col:aqua},
 {name:'LUMEN ISLAND',code:'LUM',x:7200,y:5940,col:gold},
 {name:'FROST RELAY',code:'FRS',x:1020,y:-1570,col:'#afbaff'},
 {name:'WEST HARBOUR',code:'WHF',x:-1260,y:2850,col:'#ff728c'},
 {name:'VEYRA  /  AXIOM',code:'VYR',x:2460,y:1980,col:pink,flyby:true}
];
const models=[
 // length, span, top speed, lift speed, response, agility
 ['AERIS 210',102,130,286,80,56,1.66,'#ffb134'],
 ['VELOCITY X9',174,148,506,139,92,1.29,'#38f8f2'],
 ['ATLAS 800',365,320,370,135,47,.77,'#ff346b'],
 ['KARGON 44',276,281,328,113,51,.93,'#ff7738'],
 ['HORIZON VT',137,136,315,0,68,1.98,'#a781ff']
].map(([name,len,span,top,lift,acc,turn,col])=>({name,len,span,top,lift,acc,turn,col}));
const airframes=[],airStructures=[],avFolks=[],avTowns=[];
let av=null,airClock=0,airReady=false,airFocus=0;
const apron=(x,y)=>({x:AX+x,y:AY+y});
const wingLight=side=>side>0?'#27ffc1':pink;
const coast=x=>4130+215*sin(x*.0021)+83*cos(x*.0041);
function island(x,y){
 if(abs(x-7200)<1470&&y>4630&&y<6470)return true;
 for(const [a,b,w,h] of [[7200,5980,1830,717],[2730,5620,742,489],[-480,6570,1010,439],[9540,4960,402,321]])
  if(((x-a)/w)**2+((y-b)/h)**2<1+.064*sin(x*.012+y*.008))return true;
 return false
}
function sea(x,y){return y>max(3970,coast(x))&&!island(x,y)}
function avBlock(x,y,w,h,top,type,col){
 airStructures.push({x,y,w,h,top,type,col})
}
function makePlane(type,x,y,a=0){
 const id=airframes.length,v={id,type,m:models[type],x,y,a,z:0,s:0,b:0,vz:0,hp:100,gear:true,power:0,park:{x,y,a},phase:'PARKED'};
 const record=run.hangar?.[id];
 if(record&&Number.isFinite(record.x))Object.assign(v,record);
 airframes.push(v);return v
}
function airportInit(){
 if(airReady)return;
 airReady=true;airClock=run.airTime||0;
 const spots=[[509,204],[535,0],[1100,274],[-1050,-267],[565,-230],[0,-336],[-562,-330]];
 spots.forEach(([x,y],i)=>makePlane([0,1,2,3,4,2,3][i],AX+x,AY+y));
 for(let k=1;k<=3;k++)makePlane([0,0,4,1][k],ports[k].x+299,ports[k].y+76);
 for(let i=5;i<=6;i++){
  const p=airframes[i];p.scheduled=true;p.route=i-4;p.code=i===5?'NA 216':'KG 404';p.phase='';
  p.offset=i===5?0:70;airSchedule(p)
 }
 for(let i=10;run.hangar&&i<=min(150,max(9,...Object.keys(run.hangar).map(Number)));i++){
  const h=run.hangar[i],t=h?.type===3?3:2;
  const parked=makePlane(t,AX+1180+(i%6)*210,AY-764);
  if(!h)parked.awayUntil=Infinity
 }
 for(const z of zones){
  for(const b of z.structures)avBlock(b.x,b.y,b.w,b.h,30+(floor(b.x+b.y)%8)*9,'city',z.color);
  const b=z.site;avBlock(b.x,b.y,b.w,b.h,z.i===8?176:54,'city',z.color)
 }
 avBlock(AX-390,AY-157,780,314,45,'terminal',aqua);
 avBlock(AX+787,AY-288,168,132,142,'tower',pink);
 for(const x of [-1530,-1280,1410,1670])avBlock(AX+x,AY+207,211,131,46,'hangar',gold);
 const rng=prng(2011);
 for(const [x,y,name,w,h] of suburbs){
  avTowns.push({x,y,name,w,h});
  for(let i=0;i<w;i++)for(let j=0;j<h;j++)avBlock(x+260*i,y+j*230,120+floor(rng()*29),100+floor(rng()*20),22+floor(rng()*95),'block',pickAir(rng))
 }
 for(const [i,p] of ports.entries())if(i>0&&!p.flyby){
  for(const x of [-590,-330,380,615])avBlock(p.x+x,p.y+246,179,110,39,'block',p.col);
  avBlock(p.x-92,p.y+258,184,99,51,'relay',p.col)
 }
 for(let j=0;j<10;j++){
  const dir=j%2?1:-1;
  airCars.push({x:5210+j*347,y:1980+dir*38,dir,a:dir>0?0:Math.PI,hull:6,color:j%3===0?gold:coats[j%8],shuttle:true,speed:83})
 }
 for(let i=0;i<38;i++)avFolks.push({look:i%8,a:i,walk:i,gait:1,name:handles[i%16],i,bench:i>=24&&i<32});
 connectRegion();repairHangar();avTraffic()
}
function pickAir(rng){return [pink,aqua,'#6e75ff','#ffa324','#bc71ff'][floor(rng()*5)]}
function airStore(p){
 if(p&&!p.scheduled&&p.z===0){
  run.hangar??={};run.hangar[p.id]={x:p.x,y:p.y,a:p.a,hp:p.hp,type:p.type,passengers:p.passengers}
 }
 run.airTime=airClock;save()
}
function avLerp(a,b,k){return a+(b-a)*k}
function airSchedule(p){
 const t=wrap(airClock+p.offset,172),back=t>=86;
 p.dest=back?0:p.route;p.dock=back?p.route:0;p.time=t%86;
 if(!p.path||p.back!==back){
  p.path=scheduledPlan(p);p.back=back
 }
 if(p.time<23){
  const g=serviceGate(p,p.dock);
  Object.assign(p,{x:g.x,y:g.y,z:0,s:0,b:0,vz:0,power:0,gear:true,phase:'BOARDING',remaining:23-p.time});
  p.a+=yawDelta(-p.a)
 }else sampleFlight(p.path,p.time-23,p)
}
function airportTick(dt){
 if(!airReady)return;
 airClock+=dt;run.airTime=airClock;
 for(const p of airframes){
  if(p.scheduled)dispatchFlight(p,dt);
  if(p.resetAt&&airClock>=p.resetAt&&p!==av?.p)resetAirframe(p);
  if(p.auto)autoFly(p,dt)
 }
 operateGates(dt);
 if(av||atVex()||ports.slice(1,4).some(p=>near(hero,p,800)))avTraffic();
 if(!av&&!rail&&!floorNow)terminalTick(dt)
}
function resetAirframe(p){
 Object.assign(p,p.park,{s:0,z:0,gear:true,b:0,hp:100,vz:0,power:0,resetAt:null,phase:'PARKED',auto:null});
 allocateStand(p);
 if(run.hangar)delete run.hangar[p.id]
}
function takeCockpit(){
 const p=av.p;
 if(p.scheduled){
  news('Flight '+p.code+' taken over. Families gather in arrivals.','newsAir');
  airportAlarm();
  // A claimed service becomes a free aircraft. The operator assigns a new
  // airframe at the next boarding window, never a duplicate mid-flight.
  const spare=makePlane(p.type,p.park.x,p.park.y);
  Object.assign(spare,{...p,id:spare.id,passengers:airManifest(p),scheduled:false,phase:'MANUAL',path:null,code:null});
  p.awayUntil=airClock+(86-p.time);spare.park=apron(1040+spare.id%5*240,-798);spare.park.a=0;av.p=spare
 }
 av.zone='pilot';av.sit=false;av.p.auto=null;av.zoom=min(av.zoom,.84);av.p.phase='MANUAL';av.p.power=clamp(av.p.s/av.p.m.top,0,1);
 av.cam=null;clearInput();deck.fx('ok');avSong();notify((heat?'HEAT '+heat+'   /   ':'')+'MANUAL CONTROL   /   TAB FOR ROUTES',3)
}
function avVisible(p){return !p.awayUntil||airClock>=p.awayUntil}
function avBoard(p,cabin=false){
 if(!p.hp){resetAirframe(p);notify('AIRFRAME RECOVERED AT ITS STAND');return}
 if(!av)avEnter('foot',hero.x,hero.y);
 av.p=p;av.cam=null;av.sit=false;av.say=null;noticeTime=0;av.radioAt=airClock+10;
 if(cabin){
  av.zone='cabin';av.cabinX=0;av.cabinY=0;av.sit=true;av.prevPhase=p.phase;deck.fx('door')
 }else takeCockpit()
 cabinEnter(p);clearInput();avSong()
}
function airApproach(p,index){
 const dest=ports[index];
 if(!p.hp)return;
 const idx=dest.flyby?0:index,bay=spareBay(p,idx);
 if(!bay){notify('NO FREE STAND   /   CHOOSE ANOTHER FIELD');return}
 p.auto={at:airClock,index,bay,path:privatePlan(p,idx,bay,!!dest.flyby)};
 av.sit=false;notify(dest.flyby?'VEYRA BY NIGHT   /   RETURN TO VEX':'AUTO FLIGHT   /   '+dest.name,3);deck.fx('ok')
}
function autoFly(p,dt){
 const path=p.auto.path,t=airClock-p.auto.at;
 const before={x:p.x,y:p.y,z:p.z,a:p.a};
 sampleFlight(path,t,p);
 if(p.z<14&&airframes.some(q=>occupiedStand(p,q))){
  Object.assign(p,before,{s:0,phase:'HOLDING'});p.auto.at+=dt;return
 }
 if(ports[p.auto.index].flyby&&p.phase==='RETURN')p.auto.index=0;
 if(t<path.duration)return;
 const port=ports[p.auto.index].flyby?0:p.auto.index;
 Object.assign(p,{auto:null,b:0,s:0,power:0,vz:0,phase:'PARKED',gear:true});
 if(p===av?.p){
  stepDone(ports[port].name,'PARKED','FLIGHT COMPLETE');
  airStore(p);avSong()
 }
}
function toggleAuto(){
 if(!av?.p)return;
 const p=av.p;
 if(p.scheduled)return;
 if(p.auto){p.auto=null;p.phase='MANUAL';p.power=clamp(p.s/p.m.top,0,1);p.vz=0;notify('MANUAL CONTROL');return}
 airApproach(p,airFocus)
}
// A slow front moves from the bay across the districts. Setting rain off
// removes precipitation, associated sound and turbulence together.
function airWeather(p){
 if(!data.rain||!p)return 0;
 const t=airClock;
 if(weather()==='STORM')return .96;
 return clamp(.55+.35*sin(t*.047+p.x*.0012-p.y*.00081)+.23*cos(t*.093+p.y*.002),.08,1)
}
function flightHeight(x,y){
 if(x>-430&&x<4080&&y< -2820)return 114;
 for(const b of airStructures)if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)return b.top;
 return 0
}
function wreck(p,why){
 p.hp=p.z=p.power=p.s=p.b=p.vz=0;p.gear=true;p.phase='GROUNDED';p.resetAt=airClock+29;
 av.damage=1;av.zone='pilot';av.sit=false;deck.fx('crash');notify(why+'   /   E RECOVER AT VEX',6);
 clearInput()
}
function flightStep(dt){
 const p=av.p,m=p.m;
 if(!p.hp||p.scheduled||p.auto)return;
 let {x,y}=av.zone==='pilot'?vec():{x:0,y:0};
 if(av.zone==='pilot'&&av.touch){x=av.touch.turn||0;y=av.touch.gas||0}
 const up=av.zone==='pilot'&&(keys.Space||av.touch?.up),down=av.zone==='pilot'&&(keys.ShiftLeft||keys.ShiftRight||av.touch?.down);
 const sky=p.z>.01,vt=p.type===4;
 p.power=clamp(p.power-y*dt*.69,0,1);
 if(!sky&&y>0)p.power=max(0,p.power-dt);
 const target=p.power*m.top*(p.hp<40?.71:1);
 p.s+=clamp(target-p.s,-dt*m.acc*(y>0?2.45:.73),dt*m.acc);
 const rate=m.turn*(sky?1.12-.33*p.s/m.top:1.55);
 p.b+=((sky?x*.85:0)-p.b)*min(1,dt*4.4);
 p.a+=(sky?p.b:x)*dt*rate;
 const climb=up&&(p.s>=m.lift||vt),stall=sky&&!vt&&p.s<m.lift*.73;
 const sink=stall?-53:down?-64:climb?77:0;
 p.vz+=(sink-p.vz)*min(1,dt*5);
 const before=p.z;
 p.z=clamp(p.z+dt*p.vz,0,315);
 if(!p.z||p.z===315)p.vz=0;
 const tx=p.x+cos(p.a)*p.s*dt,ty=p.y+sin(p.a)*p.s*dt;
 const [l,t,r,d]=airBounds;
 p.x=clamp(tx,l+28,r-28);p.y=clamp(ty,t+28,d-28);
 if(tx!==p.x||ty!==p.y){
  p.a=atan2(ty!==p.y?-sin(p.a):sin(p.a),tx!==p.x?-cos(p.a):cos(p.a));
  p.b=0;notify('OUTER AIRSPACE   /   TURNING BACK')
 }
 const h=flightHeight(p.x,p.y);
 if(p.z>32&&data.rain&&p.z<206){
  const wind=airWeather(p)*sin(p.x*.0021+T*.86)*sin(p.y*.002);
  p.y+=dt*(4.7*wind);p.b+=.27*airWeather(p)*dt*sin(T*6.4)
 }
 for(const o of airframes)if(occupiedStand(p,o)){
  if(p.s>81)return wreck(p,'GROUND COLLISION');
  p.x-=cos(p.a)*p.s*dt;p.y-=sin(p.a)*p.s*dt;p.s=p.power=0;
  notify('STAND OCCUPIED   /   STEER CLEAR')
 }
 if(p.z<h){
  if(p.s>84||before>4)return wreck(p,'IMPACT');
  p.x-=cos(p.a)*p.s*dt;p.y-=sin(p.a)*p.s*dt;
  p.s=p.power=0;notify('TURN CLEAR OF STRUCTURE')
 }
 if(!p.z&&sea(p.x,p.y))return wreck(p,'WATER LANDING');
 if(before>0&&!p.z){
  if(!p.gear||p.s>max(210,m.top*.81)||abs(p.b)>.65)return wreck(p,'HARD LANDING');
  p.hp=max(1,p.hp-(p.s>m.lift*1.6?18:0));p.power=0;deck.fx('trainIn');notify('TOUCHDOWN   /   HOLD S TO BRAKE',2)
 }
 if(!p.z&&p.s>0&&p.power<.01)p.s=max(0,p.s-66*dt);
 p.phase=stall?'LOW SPEED':p.z>0?(down?'DESCENT':up?'CLIMB':'CRUISE'):p.s>m.lift?'LIFT READY':p.s>1?'TAXI':'PARKED';
 if(stall)p.a+=sin(T*8)*.21*dt;
 if(p.z>60&&data.rain)p.a+=.044*airWeather(p)*dt*sin(T*2.7);
}

