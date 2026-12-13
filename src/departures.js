// Night Air ticketing and gate state. The scheduled airframe itself is
// always the thing boarded, whether you have a pass or choose the heat risk.
const gateTwo=apron(-316,-117),checkIn=apron(-94,42),scanner=apron(0,-39);
const groundRadio={say:null,radioAt:0,chatter:0};
let scan=0,clearance=false;
function setupAirport(){
 const wall=(x,y,w,h)=>solid(AX+x,AY+y,w,h);
 wall(-390,-158,780,12);
 for(const d of [-1,1]){
  wall(d<0?-390:376,-155,14,116);
  wall(d<0?-390:376,39,14,118);
  wall(d<0?-390:36,145,354,12);
  wall(d<0?-384:36,-49,348,8)
 }
 for(const b of lobbyObstacles)wall(...b);
 obstruct(motorGrid,terminalBox.x,terminalBox.y,780,314,22);
 for(let i=1;i<=3;i++){
  const p=ports[i];
  for(const n of fieldPeople(i)){
   const a={x:n.x,y:n.y};
   if(fits(a.x,a.y))resident({...n,home:a,dest:{x:a.x-38,y:a.y},line:n.look})
  }
  regionCar(p.x+145,p.y+301,p.col)
 }
}
function vexStops(){
 const hint='Drive east on the A9 from Zenith or ride the U1 one stop past Zenith.';
 return [
  {text:'VEX  /  TERMINAL',point:taxiBay,hint},
  {text:'CHECK IN',point:checkIn,hint:'Get a pass at the west counter. Follow the cyan lane through screening.'},
  {text:'GATE 01  /  LUMEN',point:flightGate,hint:'NA 216 passenger service. You can wait for the next departure here.'},
  {text:'GATE 02  /  FROST',point:gateTwo,hint:'KG 404 carries couriers to Frost. Bring a pass or choose forced boarding.'},
  {text:'VEX  /  U1',point:uRail,hint:'South stairs to the orbital line.'},
  {text:'SERA  /  NIGHT',point:arrivalsDesk,hint:'Ask Sera at the arrivals desk about her missing sister.'},
  {text:'PRIVATE STANDS',point:apron(356,0),hint:'Scan a pilot permit at the east exit. The counter sells permanent permits.'}
 ]
}
const ticketDesk={name:'NIGHT AIR',look:5,air:true};
function ticketMenu(){
 const sale=(id,price)=>()=>{
  if(run.pass?.id===id)return notify('PASS ALREADY ISSUED');
  if(run.credits<price)return notify('NOT ENOUGH CREDITS');
  run.credits-=price;run.pass={id,cleared:false};clearance=false;
  notify('PASS ISSUED  /  SCREENING  ↑',3);deck.fx('ok')
 };
 avTalk(ticketDesk,'Check in for a single flight. Head to screening under the cyan arch. A pilot permit covers the private stands. Choosing another pass replaces the current one.',[
  ['NA 216   /   LUMEN    6 CR',sale(5,6)],['KG 404   /   FROST    6 CR',sale(6,6)],
  [run.licensed?'PILOT PERMIT   /   OWNED':'PILOT PERMIT   /   12 CR',()=>{
   if(!run.licensed&&run.credits<12)return notify('NOT ENOUGH CREDITS');
   if(!run.licensed)run.credits-=12;
   run.licensed=true;deck.fx('ok');notify('PRIVATE STANDS   /   EAST EXIT  >')
  }]
 ])
}
function airportAlarm(){
 heat=min(5,heat+3);cooling=22;patrolTime=.5;deck.fx('warn')
}
function terminalTick(dt){
 if(!atVex()||car){scan=0;clearance=false;return}
 const x=hero.x-AX,y=hero.y-AY;
 if(y<=-66&&abs(x)<49)clearance=true;
 if(inside(hero,terminalBox)&&run.station!==8)saveStop(8);
 if(y>3||abs(x)>390){clearance=false;scan=0}
 if(scan>0){
  if(!near(hero,scanner,46))scan=0;
  else if((scan-=dt)<=0){
   if(run.pass)run.pass.cleared=true;
   clearance=true;save();deck.fx('ok');notify('CLEARED   /   02  <     01  ↑',2.4)
  }
 }
 if(!clearance&&abs(x)<44&&y>-66&&y< -30&&vec().y<=0){
  hero.y=AY-30;hero.rush=0
 }
}
function terminalAction(x,y){
 if(near(hero,checkIn,44))return {text:'CHECK IN  /  PASSES',act:ticketMenu};
 if(abs(x)<49&&y>=-51&&y<0&&!clearance){
  return {text:scan>0?'SCREENING ...':'PASSENGER SCREENING',act:()=>{
   if(scan>0)return;
   avTalk({name:'VEX SECURITY',look:4,air:true},run.pass?'Pass found. Stand in the light until the arch turns green.':'Check in at the counter to the left for a boarding pass.',[
    run.pass?['SCAN PASS',()=>{scan=1.35;deck.fx('tap')}]:['MARK CHECK IN',()=>track(vexStops()[1])],
    ['FORCE ENTRY   +3 HEAT',()=>{airportAlarm();clearance=true;notify('ALERT   /   GATES OPEN')}]
   ])
  }}
 }
 if(y< -54){
  if(near(hero,flightGate,55))return gateAction(airframes[5],0);
  if(near(hero,gateTwo,48))return gateAction(airframes[6],0)
 }
 return null
}
function gateAction(p,dock){
 if(!avVisible(p)||p.dock!==dock||p.phase!=='BOARDING')return {text:'WAIT FOR '+p.code,act:()=>avWait(p,dock)};
 return boardingAction(p)
}
function boardingAction(p){
 const pass=run.pass,legal=p.scheduled?pass?.id===p.id&&pass.cleared&&(pass.from||0)===p.dock:run.licensed||run.hangar?.[p.id];
 const name=p.scheduled?p.code+'  /  '+ports[p.dest].code:p.m.name;
 return {text:(legal?p.scheduled?'BOARD ':'PILOT ':'ACCESS  /  ')+name,act:()=>{
  if(legal){
   if(p.scheduled){delete run.pass;save()}
   avBoard(p,!!p.scheduled);return
  }
  avTalk(ticketDesk,p.scheduled?'No matching boarding pass. Check in and clear screening for this route, or board by force and gain heat.':'A VEX pilot permit lets you fly private aircraft. You can also take this one by force.',[
   ['FORCE BOARDING   +3 HEAT',()=>{
    airportAlarm();avBoard(p,!!p.scheduled);notify('FORCED BOARDING   /   HEAT '+heat,3)
   }],
   ['MARK CHECK IN',()=>track(p.scheduled&&p.dock?regionOptions(hubs[p.dock]).at(-1):vexStops()[1])]
  ])
 }}
}
function fieldDesk(i){
 const p=ports[i],f=airframes[4+i];
 avTalk({name:p.code+'  /  ARRIVALS',look:i,air:true},i===3?'West Harbour freight port. The union keeps the old records here. Private flights only.':'The night flight goes back to VEX. Collect a screened return pass here and board at the gate to the left.',[
  ['READ ARCHIVE',()=>avRead(i)],
  ...(i===3?[]:[['RETURN TO VEX  /  6 CR',()=>{
   if(run.pass?.from===i)return notify('ALREADY CHECKED IN');
   if(run.credits<6)return notify('NOT ENOUGH CREDITS');
   run.credits-=6;run.pass={id:f.id,from:i,cleared:true};notify('RETURN GATE  <     '+f.code)
  }]]),
  ['MARK CITY SQUARE',()=>track(jobPin(i))]
 ])
}
function returnGate(i){
 if(i===3)return notify('FREIGHT ONLY   /   PRIVATE STAND  >');
 gateAction(airframes[4+i],i).act()
}
