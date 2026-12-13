// Surface transport and emergency response. Craft use the region's coastline.
let pursuits=[],pursuitClock=0,lastHeat=0,lightShip=null,caught=0,assignment=null,garageVehicle=null;
const taxiTales=[
 ['INA','The florist. My son likes to watch the sign blinking.','He lost his hearing last winter. I tap the beat on his hand.','He calls it our song.'],
 ['RIK','I used to announce the stops on the U1.','They replaced me with a recording of myself.','On bad nights I go down there just to hear myself getting home.'],
 ['NAO','I baked a birthday cake. Please take the bends slowly.','My dad turns eighty. He thinks I am in Frost.','See the man at the window? He does that every night.'],
 ['JO','I got the job. My first shift is in ten minutes.','I still have my old staff pass. Nobody asked for it back.','Thanks for waiting until I made it inside.']
];
function resetVisits(){
 room=rideCraft=garageVehicle=assignment=lightShip=null;dashView=false;pursuits=[];caught=lastHeat=0;
 onAir=[];signalCut=0;nextShow=elapsed+51;radioAt=elapsed;endCityEvent();
 if(airReady){linkCity();prepareFleet()}
}
function prepareFleet(){
 for(const v of fleet){
  if(v.model)continue;
  const j=vehicles.indexOf(v);
  v.model=v.cruise?(v.id%8===0?'BUS':v.id%7===0?'TRUCK':v.id%6===0?'TAXI':'CAR'):
   j<0?'CAR':['TAXI','BIKE','TRUCK','BUS'][j%4];
  if(v.model==='TAXI')v.color=gold
 }
}
function garageEntry(){
 if(heat)return notify('GARAGE LOCKED DURING PURSUIT');
 garageVehicle=car;
 if(car){car.speed=car.dx=car.dy=0;car=null}
 openRoom('garage')
}
function carSpec(v){return {model:v.model,color:v.color,trim:v.trim||0,power:v.power||0}}
function tuneCar(){
 const v=garageVehicle;
 if(!v)return devicePage('PAINT SHOP','Drive into either P bay with a vehicle. You can also collect one at the other counter.',[['BACK',()=>{}]],null);
 devicePage(v.model+' / WORKSHOP','Change paint and underglow. Performance tune adds acceleration. Use the collection counter to store this vehicle.',
 [['NEXT PAINT',()=>{v.color=dyes[wrap(dyes.indexOf(v.color)+1,dyes.length)];tuneCar()}],
 ['UNDERGLOW',()=>{v.trim=(v.trim||0)+1;v.trim%=7;tuneCar()},v.trim?'ON':'OFF'],
 ['TUNE  /  18 CR',()=>v.power?notify('ALREADY TUNED'):pay(18,()=>{v.power=1;notify('TUNED')})],['REPAIR  /  5 CR',()=>pay(5,()=>v.hull=6)],['PARK VEHICLE',parkCar]],null)
}
function parkCar(){
 const s=afterHoursSave(),v=garageVehicle;
 if(!v||s.parking.length>=4)return notify(v?'GARAGE FULL':'NO VEHICLE');
 s.parking.push(carSpec(v));v.x=west-990;v.y=north-990;v.stored=true;
 garageVehicle=null;notify('PARKED   /   '+v.model);save()
}
function retrieveCar(){
 const s=afterHoursSave();
 if(garageVehicle)return parkCar();
 if(!s.parking.length)return notify('NO VEHICLES IN STORAGE');
 devicePage('GARAGE '+pad(s.parking.length),'Choose your ride. Both lifts connect to your personal garage.',
 s.parking.map((v,i)=>[v.model+(v.power?'  /  TUNED':''),()=>{
  const point=clearBay(hero);if(!point)return notify('BAY BLOCKED');
  let o=fleet.find(q=>q.stored);if(!o){o={id:fleet.length};fleet.push(o)}
  Object.assign(o,v,point,{a:0,dx:0,dy:0,spin:0,speed:0,impact:0,hull:6,cruise:0,stored:false});
  s.parking.splice(i,1);garageVehicle=o;leaveRoom();save()
 },'B'+(i+1)]),null)
}
function clearBay(p){
 for(let d=0;d<144;d+=26)for(let j=0;j<12;j++){
  const q={x:p.x+d*cos(j*.524),y:p.y+d*sin(j*.524),a:0};
  if(roadClear(q)&&!fleet.some(v=>contactNormal(q,v))&&!people.some(n=>footprint(q,n.x,n.y,6)))return q
 }
}
function jobBoard(){
 const s=afterHoursSave();
 devicePage('NIGHT SHIFT','Enter a vehicle and dispatch from here. Parked taxis wait near station crossings. Checkpoints require the same vehicle throughout.',[
  ['TAXI / ACCEPT FARE',()=>startDrive('TAXI')],['MIDNIGHT CIRCUIT',()=>startDrive('RACE')],['BUS / LOCAL LINE',()=>startDrive('BUS')],['TRUCK / FREIGHT',()=>startDrive('TRUCK')],
  ['PILOT / CARGO',flightJobs],['FIND A VEHICLE',findVehicle],['RIDE STATUS',ridePage],['DROP CONTRACT',()=>{assignment=null;delete s.flight;if(pin?.ride)toggleRoute();notify('OFF DUTY')}]
 ])
}
function findVehicle(){
 if(!onStreet())return notify('RETURN TO THE STREET');
 devicePage('MOTOR POOL','Street map / nearest parked vehicles.', ['TAXI','BIKE','TRUCK','BUS'].map(t=>[t,()=>{
  const list=fleet.filter(v=>!v.cruise&&!v.stored&&v.model===t).sort((a,b)=>dist(hero,a)-dist(hero,b));
  if(list.length)goTo(list[0],t);else notify('NO VEHICLES AVAILABLE')
 }]),jobBoard)
}
function onStreet(){return !rail&&!floorNow&&!av&&!room&&!rideCraft}
function ridePage(){
 const a=assignment;
 if(!a)return notify('NO ROAD CONTRACT');
 devicePage(a.title,'Stop '+(a.n+1)+' of '+a.points.length+'. '+(a.tale?.[min(3,a.speech)]||'Follow the route.'),[['ROUTE',drivePin]],jobBoard)
}
function drivePin(){
 const a=assignment;if(a)track({point:a.points[a.n],text:a.title+' '+(a.n+1)+'/'+a.points.length,ride:true})
}
function startDrive(type){
 if(!car||!onStreet()||type!=='RACE'&&car.model!==type)return notify('DRIVE A '+(type==='RACE'?'VEHICLE':type)+' FIRST');
 const z=tileAt(hero);if(z.i>=8)return notify('START IN A U1 DISTRICT');
 const s=afterHoursSave(),tale=taxiTales[(s.fares||0)%taxiTales.length];
 const points=type==='RACE'?[[480,700],[2160,700],[2160,1980],[480,1980],[480,700]].map(([x,y])=>({x,y})):
  Array.from({length:type==='BUS'?5:2},(_,i)=>{const a=zones[wrap(z.i+i*(type==='TRUCK'?3:1),8)];return {x:a.x+410,y:a.y+700}});
 assignment={type,v:car,points,n:0,tale:type==='TAXI'?tale:null,speech:0,time:0,title:type==='TAXI'?tale[0]:type};
 drivePin();notify(type==='RACE'?'MIDNIGHT CIRCUIT    /    CROSS THE FIRST LINE':'STOP AT THE MARKED CURB')
}
function riderLine(t){bulletin=t;bulletinTime=elapsed+5;noticeTime=0;message(assignment.title,t)}
function driveJob(dt){
 const a=assignment;if(!a)return;
 if(a.type==='RACE'&&a.n&&a.v!==car){assignment=null;if(pin?.ride)toggleRoute();notify('RACE ABANDONED');return}
 if(!car||a.v!==car)return;
 const race=a.type==='RACE';
 if(a.n)a.time+=dt;
 if(race&&a.n&&a.time<45){
  const u=a.time/45*4,i=floor(u),t=u-i,b=a.points[i],p=a.points[i+1];
  a.rival={x:avLerp(b.x,p.x,t),y:avLerp(b.y,p.y,t),a:angle(b,p),color:pink,model:'BIKE',hull:6}
 }
 if(a.tale&&a.n&&a.speech<2&&a.time>3.7){riderLine(a.tale[2]);a.speech=2}
 if(race&&a.time>45){assignment=null;if(pin?.ride)toggleRoute();notify('RACE LOST    /    TRY AGAIN');return}
 if(!near(car,a.points[a.n],race?87:74)||!race&&car.speed>27)return;
 a.n++;
 if(a.n===a.points.length){
  if(race){const s=afterHoursSave();s.bestLap=min(s.bestLap||Infinity,a.time);message('UNDERGROUND','Finish '+clock(a.time)+' / Personal best '+clock(s.bestLap)+'.')}
  if(a.tale){riderLine(a.tale[3]);afterHoursSave().fares=(afterHoursSave().fares||0)+1}
  const fee=race?140:a.type==='BUS'?100:65;
  run.credits+=fee;finishJob(a.title,fee,race?'CIRCUIT '+clock(a.time):'SHIFT COMPLETE');
  if(pin?.ride)pin=focus=null;if(lastPin?.ride)lastPin=null;
  assignment=null;save();return
 }
 drivePin();
 if(a.tale){riderLine(a.tale[1]);a.speech=1}
 else stepDone(a.title,a.n+'/'+a.points.length,race?'CHECKPOINT':'STOP COMPLETE')
}
function bookPlayer(){
 const s=afterHoursSave();if(!s.inmate)s.arrests++;s.inmate=true;heat=cooling=0;hero.hp=hero.maxHp;hero.inv=3;
 shots=[];pursuits=[];lightShip=null;caught=0;
 if(car){car.dx=car.dy=car.speed=0;car=null}
 if(!rail)news('Directorate confirms arrest in '+currentDistrict().name+'.','newsJail');
 if(rail)toStreet(7);
 openRoom('jail');notify('DETAINED   /   CHOOSE YOUR WAY OUT')
}
function prisonHint(){
 return ['Visit intake or talk to the prisoner in cell 03.','Collect the night laundry at the blue cart.','Cross the hall and leave through dispatch.'][room.mission]
}
function prisonSpots(){
 const escape=()=>{afterHoursSave().inmate=false;leaveRoom();toStreet(7);heat=3;cooling=18;finishJob('LAUNDRY RUN','HALO','ESCAPED');save()};
 return [[100,112,'CELL 03',()=>{room.mission=max(1,room.mission);notify('I SIGNED FOR TWO PORTERS. TAKE THE BLUE CART.',4)},63,33],
 [374,112,'LAUNDRY',()=>{if(room.mission===1){room.mission=2;stepDone('LAUNDRY RUN','GO TO DISPATCH')}},72,35],
 [370,206,'DISPATCH',()=>room.mission===2?escape():notify('PORTERS ONLY'),61,22],
 [105,205,'INTAKE',()=>devicePage('BOOKING','Pay a 20 CR fine, serve your sentence or speak to the other prisoner.',[
  ['PAY / 20 CR',()=>pay(20,releasePlayer)],['SERVE 6 HOURS',()=>{passTime(360);releasePlayer()}],['STAY',()=>{}]],null),62,24]]
}
function releasePlayer(){afterHoursSave().inmate=false;leaveRoom();toStreet(0);heat=0;save()}
function prisonTick(dt){
 if(room.mission&&abs(room.x-(239+135*sin(room.time*1.14)))<13&&abs(room.y-156)<18){
  room.x=240;room.y=198;room.mission=0;notify('BACK TO INTAKE. TRY AGAIN.')
 }
}
function drawPrison(){
 const x=239+135*sin(room.time*1.14);
 for(let i=0;i<15;i++)rect(167+i*10,74,3,44,'#707394');
 rect(20,139,440,36,'#791f393b');glow(x,154,26,pink,.58);
 pedSprite({x,y:154,a:0,walk:T*9,look:6});plaque('WARDEN',x,133,pink)
}
function dispatchStep(dt){
 driveJob(dt);
 if(!heat||run.won){pursuits=[];lightShip=null;lastHeat=caught=0;return}
 if(heat>lastHeat){
  const s=afterHoursSave();s.fame+=heat;if(heat>=2&&lastHeat<2)news('Patrol pursuit in '+currentDistrict().name+'.','newsChase')
 }
 lastHeat=heat;
 if(activeSite||heat<2){pursuits=[];lightShip=null;caught=0;return}
 pursuitClock-=dt;
 pursuits=pursuits.filter(v=>near(v,hero,990)).slice(0,heat-1);
 if(pursuitClock<=0&&pursuits.length<heat-1){
  pursuitClock=1.7;
  for(let i=0;i<19;i++){
   const a=rand(0,TAU),v={x:hero.x+cos(a)*338,y:hero.y+sin(a)*260,a:a+Math.PI,model:heat>=4?'RIOT':'PATROL',color:heat<4?'#b9bdde':'#303566',hull:6,speed:0,t:0};
   if(!roadClear(v)||touchingAuto(v.x,v.y,24)||pursuits.some(q=>near(q,v,62)))continue;
   pursuits.push(v);break
  }
 }
 let close=false;
 for(const v of pursuits){
  v.t-=dt;
  if(v.t<=0){v.next=clearLine(v,hero,21)?hero:route(v,hero,12800,true)[0];v.t=.45}
  if(!v.next)continue;
  const d=angle(v,v.next)-v.a,old={x:v.x,y:v.y,a:v.a};
  v.a+=clamp(atan2(sin(d),cos(d)),-dt*5,dt*5);
  v.speed=min(v.speed+dt*240,154+heat*54,max(0,dist(v,hero)-29)*3);
  v.x+=cos(v.a)*dt*v.speed;v.y+=sin(v.a)*dt*v.speed;
  if(!roadClear(v)||fleet.some(o=>contactNormal(v,o))||pursuits.some(o=>v!==o&&contactNormal(v,o))){Object.assign(v,old);v.speed=0}
  if(near(v,hero,53)&&clearLine(v,hero))close=true
 }
 if(heat>=3){
  const h=lightShip??={x:hero.x-265,y:hero.y-137,a:0};
  h.x+=(hero.x+sin(elapsed)*119-h.x)*dt*2;h.y+=(hero.y-94-h.y)*dt*2;h.a=angle(h,hero)
 }else lightShip=null;
 caught=close&&(!car||car.speed<24)&&!hero.inv?caught+dt:max(0,caught-2*dt);
 if(caught>=3.8)bookPlayer()
}
function vehicleArt(v){
 const type=v.model;
 if(v.trim)glow(0,0,29,dyes[v.trim-1],.46);
 if(type==='TAXI'){rect(-6,-8,11,16,ink);rect(-4,-7,7,14,gold);for(let i=0;i<4;i++)rect(-3,-6+i*3,4,2,ink)}
 if(type==='TRUCK'||type==='BUS'||type==='MEDIC'){
  rect(-22,-11,32,22,ink);rect(-21,-10,30,20,type==='MEDIC'?white:v.color);
  for(let j=0;j<6;j++){
   if(type==='TRUCK')rect(-20+4*j,-9,2,18,'#18133077');
   if(type==='BUS')for(const i of [-9,6])rect(-20+5*j,i,4,3,'#211934')
  }
  if(type==='MEDIC'){rect(-12,-2,13,4,pink);rect(-8,-6,5,12,pink)}
 }
 if(['MEDIC','PATROL','RIOT'].includes(type)){
  for(const d of [-1,1]){
   const col=d===1?'#319aff':pink;
   rect(2,d*6-4,5,8,col);glow(4,d*7,33,col,sin(T*16)*d>0?.66:.09)
  }
 }
}
function bikeSprite(v){
 c.save();c.translate(v.x,v.y);c.rotate(v.a);
 for(const d of [-1,1]){rect(d*14-6,-3,12,7,ink);rect(d*14-5,-2,10,2,'#787995')}
 rect(-12,-5,24,11,v.color);rect(10,-10,2,20,ink);rect(-17,-2,4,5,pink);
 glow(17,0,37,aqua,.23);rect(14,-3,5,6,white);rect(-7,-3,12,7,ink);
 if(v===car){c.translate(0,v.lean||0);c.rotate((v.lean||0)*.05);sprite({...hero,x:0,y:0,a:0,attack:0,swing:0,fire:0,gait:0})}
 c.restore()
}
function dashboard(){
 const y=H-82;
 for(const d of [-1,1])poly([W/2+d*W/2,112,W/2+d*(W/2-29),112,W/2+d*(W/2-105),y,W/2+d*W/2,y],ink);
 poly([0,y-54,143,y-41,W*.42,y-6,W*.58,y-6,W-182,y-45,W,y-55,W,H,0,H],ink);
 const x=W/2;
 if(car.model==='BIKE'){line(x-280,y-28,x-134,y+36,'#33384d',12);line(x+280,y-28,x+134,y+36,'#33384d',12)}
 else {
  rect(x-86,0,172,8,'#121329');rect(x-9,6,18,14,ink);
  rect(x-84,16,168,41,ink);rect(x-79,19,158,34,'#22203d');
  for(let k=0;k<8;k++){const a=wrap(k*37+elapsed*car.speed*.12,145);rect(x-72+a,21,5,10+k%5,lilac+'80')}
  for(const d of [-1,1]){rect(x+d*21-5,43,9,3,pink);glow(x+d*21,44,12,pink,.54)}
 }
 for(const d of [-1,1]){
  const u=x+d*287;
  rect(u-36,y+12,72,48,'#292944');
  for(let i=0;i<6;i++)rect(u-32,y+17+i*7,64,3,ink)
 }
 btn(x-152,y,304,29,()=>tuneStation((afterHoursSave().station+1)%channels.length));
 btn(x-152,y+29,304,29,()=>openPanel('radio'));
 rect(x-152,y,304,58,'#151931');rect(x-152,y,304,2,car.color);
 label('L   /   '+channels[afterHoursSave().station][0],x-136,y+15,1.56,aqua);
 label('B   /   '+tracks[deck.id].name,x-136,y+36,1.36,lilac);
 for(let i=0;i<20;i++)rect(x+70+i*3,y+38,2,-abs(20*sin(T*6+i*.6)),aqua);
 for(let j=0;j<2;j++){
  const u=x+(j?196:-196),v=y+21;
  circ(u,v,47,'#181939');circ(u,v,43,ink);
  for(let i=0;i<15;i++){const a=2.53+i*.31;rect(u+cos(a)*38,v+sin(a)*38,3,3,i>11?pink:aqua)}
  const a=2.53+(j?car.hull/6:car.speed/490)*4.32;
  line(u,v,u+cos(a)*31,v+sin(a)*31,pink,2);label(j?'HULL':round(car.speed*.32),u,v+11,1.6,white,'center')
 }
}

