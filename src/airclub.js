const airline=p=>p.type===3?'KARGON':p.id===5?'NIGHT AIR':p.type===2?'LUMEN SKY':'VEYRA';
function loungeEntry(){
 if(!room)return openRoom('lounge');
 const s=afterHoursSave();
 devicePage('SKY CLUB','Larger seats, warm reading lamps and a quiet cabin at the front of the Atlas. Upgrade includes a Lumen ticket. Scan it before boarding.',
 [['FIRST CLASS / 18 CR',()=>pay(18,()=>{s.upgrade=true;run.pass={id:5,cleared:false};notify('01  /  LUMEN    SCAN PASS')})],['VIEW FLIGHT JOBS',flightJobs],['LEAVE DESK',()=>{}]],null)
}
function flightJobs(){
 const s=afterHoursSave();
 const sign=(cargo)=>{
  if(!run.licensed){goTo(checkIn,'PILOT PERMIT');message('FLIGHT OPS','Buy a pilot permit at VEX check in, then accept the contract.');return}
  if(av||heat)return notify('SIGN ON AT GROUND LEVEL WITHOUT HEAT');
  const p=airframes[cargo?3:2],dest=cargo?3:1;
  s.flight={id:p.id,dest:near(p,ports[dest],1500)?0:dest,cargo};
  const job=s.flight;
  message('FLIGHT OPS','Take the '+p.m.name+' to '+ports[job.dest].name+'. Use the private stands. Tab sets a destination. R engages the automatic flight.');
  goTo(p,p.m.name);save()
 };
 devicePage('FLIGHT OPS','Pilot permit required. Get one at VEX check in. Take the east exit to the stands. Park in the destination airfield with your assigned aircraft intact. Heard on the airwaves after landing.',
 [['LUMEN CHARTER',()=>sign(false),'150 CR'],['FREIGHT / WEST',()=>sign(true),'180 CR'],
  ['LICENSE DESK',()=>goTo(checkIn,'PILOT PERMIT')],...(s.flight?[['ASSIGNED PLANE',()=>goTo(airframes[s.flight.id],'FLIGHT OPS')]]:[])],room?null:jobBoard)
}
function reportFlight(p){
 const s=afterHoursSave(),j=s.flight;if(!j||p.id!==j.id||p.scheduled||!p.hp)return;
 if(p.z>32)j.airborne=true;
 if(!j.airborne||p.s>5||p.z>0||p.auto||!near(p,ports[j.dest],950))return;
 delete s.flight;
 const amount=j.cargo?180:150;run.credits+=amount;finishJob(j.cargo?'FREIGHT':'CHARTER',amount,'FLIGHT OPS');
 news(airline(p)+' arrived in '+ports[j.dest].name+'. All aboard accounted for.');save()
}
function cabinEnter(p){
 const s=afterHoursSave(),j=s.flight;
 av.first=p.type===2&&!!s.upgrade;
 av.hits={};av.panic=0;av.bump=0;av.belt=false;av.entered=airClock;
 if(av.first){s.upgrade=false;av.cabinX=192}
 if(j?.id===p.id){
  airFocus=j.dest;p.passengers=j.cargo?0:6;
  notify('CONTRACT   /   '+ports[airFocus].name+'    R AUTO',4)
 }
 if(p.scheduled){onAir.length=0;airCue('capWelcome')}
}
function cabinCrew(p){
 if(p.type!==2||!airManifest(p))return null;
 const x=av.belt?104:80+sin(av.time*.42)*155;
 return {x,y:5,look:4,walk:av.belt?0:T*13,a:cos(av.time*.42)>0?0:Math.PI}
}
function cabinCast(p){
 const ready=p.scheduled&&p.phase==='BOARDING',list=[];
 if(p.type!==2)return list;
 for(let i=0;i<6;i++){
  const n=cabinPed(i,ready?p.time:23,avCabinLength());
  if(n&&(ready||i<airManifest(p)))list.push({...n,i})
 }
 const staff=cabinCrew(p);if(staff)list.push({...staff,i:7});
 return list
}
function cabinStrike(){
 if(av.zone!=='cabin'||av.sit||av.strike>0)return;
 const pos={x:av.cabinX,y:av.cabinY},p=av.p;
 const n=cabinCast(p).filter(n=>!av.hits[n.i]&&near(n,pos,48)).sort((a,b)=>dist(pos,a)-dist(pos,b))[0];
 if(!n){notify('MOVE ALONG THE AISLE');return}
 av.strike=.35;av.panic=7;av.hits[n.i]=true;airportAlarm();casualty();deck.fx('hit');
 airCue(n.i%2?'cryOut':'shriek');
 if(afterHoursSave().flight){delete afterHoursSave().flight;message('FLIGHT OPS','Contract cancelled. The passengers reported an assault.')}
 notify('CABIN ALERT   /   HEAT '+heat);save()
}
function cabinStep(p,dt,old){
 reportFlight(p);
 av.strike=max(0,(av.strike||0)-dt);
 av.panic=max(0,(av.panic||0)-dt);
 const rough=p.z>27&&(airWeather(p)>.76||weather()==='STORM');
 if(rough&&!av.rough&&(!av.warned||airClock-av.warned>36)){airCue('capWind');av.warned=airClock}
 if(av.rough&&!rough&&p.z>65&&airClock-av.warned>6)airCue('capClear');
 av.rough=rough;
 av.bump=rough&&data.shake?sin(T*27)*.9+cos(T*13)*.5:0;
 av.belt=rough||p.s>5&&p.z<65;
 if(p.scheduled&&old!==p.phase){
  if(p.phase==='BOARDING'){av.hits={};av.first=false}
  if(p.phase==='CRUISE')airCue('capUp');
  if(p.phase==='DESCENT')airCue('capDown')
 }
}
function drawCabinGuests(p){
 if(p.type!==2)return;
 const nightMode=hour()>=19||hour()<6;
 if(nightMode||p.s>5)rect(-352,-84,704,168,'#0c093f63');
 for(const d of [-1,1]){
  rect(86,19*d-(d<0?61:0),4,61,'#b48258');
  for(let i=0;i<3;i++){
   const x=126+i*61,y=d*52;
   bevel(x-24,y-29,49,58,'#6e4773','#281933');
   bevel(x-19,y-22,35,43,'#c79868','#854b4c');
   rect(x-14,y-19,9,37,'#e3ceba');rect(x+14,y-10,6,20,ink);
   glow(x-17,y,37,'#ffb765',.34);rect(x+16,y-7,1,13,gold)
  }
 }
 label('FIRST CLASS',189,-83,1.08,gold,'center');
 for(const n of cabinCast(p)){
  if(av.hits?.[n.i]){circ(n.x,n.y,9,'#49082b');rect(n.x-9,n.y-4,17,8,ink);continue}
  if(av.panic)n.a=angle(n,{x:av.cabinX,y:av.cabinY});
  pedSprite(n);
  if(n.i===7)plaque('CREW',n.x,n.y-16,aqua);
  if(av.panic&&n.i!==7)label('!',n.x,n.y-19,1.15,pink,'center')
 }
 if(av.strike>0)glow(av.cabinX,av.cabinY,33,pink,.41)
}
function airExtrasHud(){
 if(!av?.p)return;
 const p=av.p;
 if(av.zone==='cabin'){
  const txt=av.belt?'FASTEN BELT':av.panic?'CABIN ALERT':av.first?'FIRST CLASS':airline(p);
  slashbar(13,85,200,30,'#080519ee');label(txt,32,95,1.49,av.belt||av.panic?gold:aqua);
  if(!av.sit&&p.type===2){
   avButton(touchMode?'STRIKE':'J / STRIKE',W-164,124,141,()=>cabinStrike(),pink)
  }
 }else if(afterHoursSave().flight?.id===p.id)label('CONTRACT   /   '+ports[afterHoursSave().flight.dest].code,32,100,1.48,gold)
}
function seatLightning(){
 if(weather()!=='STORM'||!data.rain)return;
 if(thunder<=0)return;
 c.save();c.globalAlpha=min(1,thunder*2);
 let x=vw*.24,y=0;
 for(let i=1;i<=9;i++){const u=x+sin(i*17+floor(nextThunder))*17;line(x,y,u,y+12,'#b7eaff',1.25);x=u;y+=12}
 glow(x,41,154,'#a5beff',.88);c.restore()
}

