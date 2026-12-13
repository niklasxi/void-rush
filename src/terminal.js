// Foot travel, transfers, cabin and the independent night-service side story.
const arrivalsDesk=apron(-203,1),flightGate=apron(0,-129),upperLift=apron(-316,-6),uRail=apron(0,115);
const avContacts=[
 {...arrivalsDesk,name:'SERA',look:1},{...apron(171,93),name:'JUNE',look:6},{...apron(305,-95),name:'OSLO',look:5}
];
const airCars=[[-544,211],[-634,211],[-723,211],[-813,211],[-903,211],[-768,211]].map(([x,y],j)=>({...apron(x,y),a:Math.PI*.5,color:j<4?gold:coats[j],hull:5}));
const lobbyObstacles=[[-361,65,112,42],[-241,36,92,19],[91,35,111,19],[211,71,106,38],[-261,-143,207,60],[-128,8,66,21],[140,-93,99,23],[284,-34,78,20],[-122,74,43,43],[85,78,35,40]];
// The six arriving seat occupants leave from front to back. New travellers
// enter back to front so they never have to walk through one another.
const boardingStart=i=>4+i*1.39,bridgeRelease=i=>1.15+.62*i;
function boardingProgress(i,t){return clamp((t-boardingStart(i))/6,0,1)}
function cabinPed(i,t,half){
 const seat=-half+23+(3+i)*35,rank=5-i,exit=bridgeRelease(rank);
 const arriving=t<9.5,join=boardingStart(i+4)+4.33;
 const q=arriving?1-(t-(exit-(1.14+.27*rank)))/(1.14+.27*rank):(t-join)/1.67;
 if(q<=0)return null;
 const along=clamp((q-.23)/.57,0,1);
 return {x:seat*along,y:79*clamp(1-q/.23,0,1)-35*clamp((q-.80)/.20,0,1),
  look:i,walk:q>=1?0:t*11,a:q>=1?0:(q<=.23||q>.8?Math.PI/2:0)+(arriving?0:Math.PI)}
}
function airManifest(p){
 if(!p.scheduled)return p.passengers??0;
 if(p.type!==2)return 0;
 return p.time>=23?6:avFolks.slice(4,10).filter(n=>boardingProgress(n.i,p.time)>=1).length
}
function avTraffic(){airCrowd()}
function avRegion(){
 if(!av)return atVex()?(inside(hero,terminalBox)?'terminal':'apron'):'';
 if(av?.zone==='cabin')return 'cabin';

 if(av?.zone==='upper'||av.zone==='tower'||av.zone==='foot'&&abs(hero.x-AX)<390&&abs(hero.y-AY)<157)return 'terminal';
 return av.p?.z>8?'sky':'apron'
}
function airTrack(){
 const p=av?.p;
 const fast=p&&(p.hp<48||p.power>.88&&av.zone==='pilot'&&!p.auto&&(!p.scheduled||p.z<126));
 return skyTracks+(fast?2:p?.z>8?1:0)
}
function avSong(){
 if(!av)return;
 const song=airTrack();
 if(av.song!==song){av.song=song;if(!radioLock)deck.play(song)}
}
function avEnter(zone,x,y){
 restoreStreet();clearInput();rail=ride=car=activeSite=doorMove=null;
 Object.assign(hero,{x,y,a:-Math.PI/2,attack:0,swing:0,walk:0,gait:0,rush:0,fire:0});
 fx=[];shots=[];trails=[];mode='play';transition=.28;
 av={zone,p:null,time:0,say:null,damage:0,song:-1,cam:null,zoom:1,radioAt:airClock+2,chatter:0};if(!airFocus)airFocus=[1,2,3,1,0,1][avMission()];
 noticeTime=bannerTime=0;avSong();avTraffic()
}
function startAirport(){
 start();toStreet(8)
}
function avExit(x,y){
 av=null;clearInput();mode='play';transition=.22;
 Object.assign(hero,safeLanding({x,y}),{a:Math.PI,inv:2,cd:0});lastZone=-1;
 resetMix('air');mixStep(0);moveCamera(1);updateGPS();save()
}
function avTalk(n,msg,opts=[]){
 mode='talk';choice=0;talk={p:n,msg,options:[...opts,['LEAVE',()=>{}]]};clearInput();deck.dim(true)
}
const routeStory=[
 ['THE EMPTY SEAT','My little sister, Lira, is still on the arrivals board. They say she never landed. The old relay at Frost keeps a second log. Find it for me.'],
 ['STATIC IN THE NORTH','Search the receiver at Frost Relay, north of the city. The signal follows the old mail route.'],
 ['GHOST FREIGHT','That number belongs to a cargo boat. Read the passenger ledger at West Harbour.'],
 ['THE LIGHTHOUSE','The manifest points to Lumen. They took everyone off the list. Get a copy of the lighthouse recording.'],
 ['BRING HER HOME','Return the recording to Sera in the VEX terminal.'],
 ['NIGHT SERVICE','That is her voice. I could pick it out of a crowd of thousands. They are alive. Tonight we put their names back on the board.']
];
function avMission(){return run.skyJob||0}
function avSera(){
 const k=avMission(),q=routeStory[k],opts=[];
 if(!k)opts.push(['FIND THE SECOND LOG',()=>{run.skyJob=1;airFocus=2;notify('FROST RELAY   /   TAB FOR ROUTES',4)}]);
 else if(k===4)opts.push(['PLAY RECORDING   +240 CR',()=>{run.skyJob=5;run.credits+=240;(av||groundRadio).say=16;finishJob('NIGHT SERVICE',240);notify('NAMES RESTORED',4)}]);
 else if(k<4)opts.push(['SET FLIGHT DESTINATION',()=>{airFocus=[0,2,3,1][k];notify(ports[airFocus].name+'   /   R IN COCKPIT',4)}]);
 avTalk({...avContacts[0],air:true},q[0]+'   /   '+q[1],opts)
}
function avRead(i){
 const k=avMission(),next=[0,2,3,1];
 const text=['','The voice on the tape is almost lost to the surf. Sera? Tell Mum I made it. Tell her about the others.','The same flight number, over and over. Not cancelled. Diverted to West Harbour at 03.10.','A ledger of names. Lira Vale, seat 14A. Ferry to Lumen. The lighthouse has been broadcasting every night.'][i];
 avTalk({name:ports[i].code+' ARCHIVE',look:i},text,k>0&&next[k]===i?[['COPY RECORD   +40 CR',()=>{
  run.skyJob=k+1;run.credits+=40;airFocus=next[k+1]||0;stepDone(routeStory[k][0],40);notify('NEXT   /   '+ports[airFocus].name,5)
 }]]:[])
}
function avSwapFloor(zone,x,y){
 if(zone==='foot')return avExit(AX+x,AY+y);
 if(!av)avEnter(zone,hero.x,hero.y);
 av.zone=zone;Object.assign(hero,apron(x,y));transition=.25;av.cam=null;clearInput();deck.fx('door')
}
function avNearest(){
 let best=null,dd=Infinity;
 for(const p of airframes){
  if(p.scheduled||!avVisible(p)||p.z>2||p.s>4||!clearLine(hero,p))continue;
  if(!clearGateLine(hero,p))continue;
  const r=dist(hero,p);
  if(r<min(dd,p.m.len*.51+39)){best=p;dd=r}
 }
 return best
}
function exitFlight(){
 const p=av.p;
 if(!p.hp){resetAirframe(p);startAirport();return}
 if(p.z>0||p.s>4||p.auto||p.scheduled&&p.phase!=='BOARDING'){notify('AIRCRAFT MOVING   /   C FOR CABIN');return}
 if(p.scheduled){
  if(p.dock===0){Object.assign(hero,p.id===5?flightGate:gateTwo);clearance=true}
  else Object.assign(hero,{x:ports[p.dock].x-118,y:ports[p.dock].y+224})
 }
 else {
  let exit;
  for(let i=0;i<16&&!exit;i++){
   const a=p.a+Math.PI*.5+i*Math.PI/8,x=p.x+cos(a)*(p.m.len*.41+19),y=p.y+sin(a)*(p.m.len*.41+19);
   if(fits(x,y,8)&&!touchingAuto(x,y,8))exit={x,y}
  }
  if(!exit){notify('NO CLEAR EXIT   /   TAXI TO OPEN GROUND');return}
  Object.assign(hero,exit)
 }
 airStore(p);avExit(hero.x,hero.y)
}
function avSwitchCabin(){
 const p=av.p;if(!p?.hp)return;
 if(av?.zone==='cabin'){
  av.zone='pilot';av.sit=false;av.cam=null
 }else{
  av.zone='cabin';av.cabinX=0;av.cabinY=0;av.sit=false
 }
 transition=.17;clearInput()
}
function avAct(){
 const use=(text,act)=>({text,act});

 if(av?.zone==='pilot'){
  const p=av.p;
  if(!p.hp)return use('RECOVER AT VEX',exitFlight);
  if(p.scheduled)return use('TAKE CONTROL',takeCockpit);
  if(p.s<4&&!p.z&&!p.auto)return use('LEAVE AIRCRAFT',exitFlight);
  return use('ENTER CABIN',avSwitchCabin)
 }
 if(av?.zone==='cabin'){
  const p=av.p;
  if(av.sit)return use('LEAVE SEAT',()=>av.sit=false);
  if(av.cabinX>avCabinLength()-79)return use(p.scheduled?'TAKE CONTROL':'RETURN TO CONTROLS',takeCockpit);
  if(p.s<4&&!p.z&&!p.auto&&abs(av.cabinX)<59)return use('DISEMBARK',exitFlight);
  if(p.type===2&&av.cabinX>91&&!av.first&&p.scheduled)return use('FIRST CLASS / 12 CR',()=>pay(12,()=>{av.first=true;av.sit=true}));
  return use(seatSide()<0?'LEFT WINDOW':'RIGHT WINDOW',()=>av.sit=true)
 }
 const x=hero.x-AX,y=hero.y-AY;
 if(av?.zone==='tower')return use('RETURN TO APRON',()=>avSwapFloor('foot',862,-123));
 if(av?.zone==='upper')return !av.view&&x< -232?use('DOWN TO GATES',()=>avSwapFloor('foot',-279,-3)):use(av.view?'BACK TO LOUNGE':'OBSERVATION DECK',()=>{av.view=!av.view});
 const service=terminalAction(x,y);
 if(service)return service;
 if(near(hero,uRail,38))return use('U1  /  CITY LINE',()=>enterStation(uRail));
 if(near(hero,apron(253,88),53))return use('NEON CAFE',()=>avTalk({name:'LIO',look:3},'Hot coffee. No papers, no questions. The first cup is on the house.',[
  ['DRINK COFFEE',()=>{hero.hp=hero.maxHp;notify('WARM AGAIN   /   HEALTH RESTORED');deck.fx('ok')}]
 ]));
 if(near(hero,apron(325,-12),38))return use('NIGHT AIR KIOSK',()=>avTalk({name:'VEX KIOSK',look:2},'Choose a regional destination. In any private aircraft press R to fly there automatically. Private stands are east of this kiosk.',
  [1,2,3].map(i=>[ports[i].name,()=>{airFocus=i;notify('ROUTE SET   /   '+ports[i].name)}])));
 if(near(hero,upperLift,37))return use('LOUNGE   /   LEVEL 02',()=>avSwapFloor('upper',-273,0));
 if(near(hero,apron(862,-137),48))return use('CONTROL TOWER',()=>avSwapFloor('tower',0,0));
 for(const n of avContacts)if(near(hero,n,39)){
  if(n.name==='OSLO')return use('OSLO   /   HANGAR DESK',airShop);
  if(n.name==='SERA')return use('SERA   /   NIGHT SERVICE',avSera);
  return use('TALK TO '+n.name,()=>avTalk(n,n.name==='JUNE'?'Twelve nights on that bench. They have called every number except mine.':'The private stands are through the east doors. The cyan jet faces the short strip. Take the little prop if you want to go slow.'))
 }
 const p=avNearest();
 if(p&&!inside(hero,terminalBox))return boardingAction(p);
 for(const n of avFolks)if(!n.hide&&near(hero,n,29)&&clearLine(hero,n,2))return use('TALK TO '+n.name,()=>avTalk({...n,air:true},[
  'When I was a kid we could go anywhere from here. Now even the clouds need a permit.',
  'Look at the blue sign. Gate one goes to Lumen. They still let families board together.',
  'Sera is by the west desk. She has been looking for her sister for weeks.',
  'The U1 is downstairs. Sometimes I ride it all night, just to keep warm.',
  'All those lights out there. Hard to believe how dark it gets past the sea wall.'
 ][n.i%5]));
 return null
}
function avWait(p,dock=0){
 const next=172-wrap(airClock+p.offset-(dock?86:0),172);
 if(p.awayUntil>airClock+next)p.awayUntil=airClock+next;
 airClock+=next+.1;lineTime+=next+.1;airportTick(0);transition=.35;groundRadio.say=!dock?(p.id===5?1:18):null;groundRadio.radioAt=airClock+10;
 notify(p.code+'   /   NOW BOARDING',3)
}
function avCabinLength(){return [127,198,353,292,146][av.p.type]}
function changeWindow(side){
 if(seatSide()===side)return;
 av.cabinY=side*12;transition=.21
}
function avKey(k){
 if(!av)return false;
 if(av.zone==='cabin'&&!av.sit&&k==='KeyJ'){cabinStrike();return true}
 if(av.zone==='cabin'&&av.sit){
  if(k==='KeyW'||k==='ArrowUp'){changeWindow(-1);return true}
  if(k==='KeyS'||k==='ArrowDown'){changeWindow(1);return true}
 }
 if(k==='KeyE'){avAct()?.act();return true}
 if(k==='KeyC'&&av.p){avSwitchCabin();return true}
 if(k==='KeyX'&&av.p?.scheduled){takeCockpit();return true}
 if(k==='KeyG'&&av.p&&!av.p.scheduled&&!av.p.auto){
  if(av.p.z>5){av.p.gear=!av.p.gear;deck.fx('swap')}else notify('GEAR LOCKED ON GROUND');return true
 }
 if(k==='KeyR'&&av.p){toggleAuto();return true}

 if(k==='Space'||k==='ShiftLeft'||k==='ShiftRight'){keys[k]=true;return true}
 return false
}
function avStep(dt){
 av.time+=dt;av.damage=max(0,av.damage-dt*.86);
 const v=vec(),p=av.p;

 if(av.view||av.zone==='tower')return;
 if(p){
  const old=av.prevPhase;
  flightStep(dt);cabinStep(p,dt,old);
  av.travel=(av.travel||0)+p.s*dt;
  if(av?.zone==='cabin'){
   if(!av.sit){
    const limit=avCabinLength()-26;
    av.cabinX=clamp(av.cabinX+v.x*dt*136,-limit,limit);
    av.cabinY=clamp(av.cabinY+v.y*dt*99,-12,12);
    if(v.x||v.y)hero.a=atan2(v.y,v.x);hero.walk+=hypot(v.x,v.y)*dt*13
   }
  }
  if(p.scheduled&&old!==p.phase){
   if(p.phase==='BOARDING')stepDone(ports[p.dock].name,p.code,'FLIGHT COMPLETE');
   av.say=({'TAXI OUT':6,CRUISE:7,DESCENT:8,BOARDING:p.dock===2?19:p.dock===1?20:21})[p.phase]??av.say
  }
  av.prevPhase=p.phase;
 }else{
  const d=dt*(keys.Space?214:147);
  if(v.x||v.y){
   hero.a=atan2(v.y,v.x);hero.x=clamp(hero.x+v.x*d,AX-355,AX+355);
   hero.y=clamp(hero.y+v.y*d,AY-131,AY+131);hero.walk+=d*.095
  }
  hero.gait+=((v.x||v.y?1:0)-hero.gait)*dt*11
 }
 avSong()
}

