// Block 09 occupies the strip between the north ring and Cinder station.
// Exterior, street navigation and the inside plan share an 816 x 360 footprint.
const blockSite={x:672,y:-454,w:816,h:360};
const blockGate={x:1080,y:-69,title:'BLOCK 09',where:'CINDER NORTH',action:visitBlock};
const blockExits=[
 {x:650,y:-292,name:'WEST FREIGHT',heat:3},
 {x:1078,y:-477,name:'NORTH ROOF',heat:2},
 {x:1510,y:-187,name:'VISITOR COACH',heat:1}
];
const blockObjects=[
 [0,0,816,12],[0,348,816,12],[0,0,12,360],[804,0,12,360],
 [98,12,7,114],[184,12,7,114],[272,12,8,114],[532,12,8,114],
 [12,118,46,8],[105,118,39,8],[191,118,39,8],
 [280,118,90,8],[434,118,98,8],[540,118,83,8],[685,118,119,8],
 [12,198,98,8],[168,198,112,8],[280,198,90,8],[434,198,189,8],[685,198,119,8],
 [272,206,8,142],[532,206,8,142],
 [22,26,28,58,'bed'],[108,26,28,58,'bed'],[194,26,28,58,'bed'],
 [302,58,50,20,'table'],[458,58,50,20,'table'],[375,13,58,24,'soup'],
 [545,15,49,26,'locker'],[672,14,113,29,'washer'],[739,78,32,21,'cart'],
 [13,143,23,36,'dispatch'],[284,126,37,17,'radio'],
 [30,271,38,28,'weights'],[207,293,45,14,'bench'],
 [305,247,34,65,'desk'],[475,253,36,39,'clock'],
 [550,289,34,46,'phone'],[731,232,44,55,'glass'],[803,248,1,37,'coach'],
 [632,252,42,19,'table'],[632,290,42,19,'table']
].map(([x,y,w,h,kind='wall'])=>({x,y,w,h,kind}));
const blockPeople=[
 ['RUE',2,'I count the sheets at night. Len used to count them with me.'],
 ['FINCH',5,'I ran sound at Club Ion. I still dream in four beats.'],
 ['BEX',3,'They let us keep one picture. I chose the wrong one.'],
 ['LEN',0,'My sister used to pack two spoons. I never asked why.'],
 ['TALA',4,'The guards hate the sound of the ball. We play until the lights go out.'],
 ['ODI',7,'Fold enough uniforms and you start recognising people by the holes.'],
 ['IZZY',1,'We used to have a band. The best drummer in Cinder is in the next cell.'],
 ['RENZO',6,'They moved the tram stop. My wife was late once and they cancelled the visit.']
];
const blockHours=[
 [0,'LIGHTS OUT','cells'],[6,'BREAKFAST','mess'],[8,'WORK DETAIL','work'],
 [12,'LUNCH','mess'],[14,'WORK DETAIL','work'],[16,'YARD TIME','yard'],
 [18,'SUPPER','mess'],[20,'VISITING','visits'],[22,'LIGHTS OUT','cells']
];
const blockPlaces={
 cells:[[245,46],[161,51],[72,46],[217,101],[130,101],[44,101],[257,85],[61,86]],
 mess:[[323,35],[479,35],[318,96],[475,96],[370,82],[435,82],[375,48],[402,56]],
 work:[[719,61],[565,66],[703,101],[609,57],[780,60],[604,96],[651,91],[642,49]],
 yard:[[84,260],[139,235],[193,266],[236,237],[113,311],[68,325],[161,300],[219,323]],
 visits:[[700,331],[703,246],[645,231],[599,267],[564,236],[754,320],[610,315],[702,284]]
};
function blockPeriod(){
 const h=hour();
 return blockHours.findLast(([start])=>start<=h)
}
const blockSave=()=>afterHoursSave().block09??={progress:[0,0,0],focus:0};
const blockClear=p=>!blockObjects.some(b=>inside(p,b,8));
function blockSight(a,b){
 const n=Math.ceil(dist(a,b)/4);
 for(let i=1;i<n;i++){
  const p={x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n};
  if(blockObjects.some(o=>o!==b&&inside(p,o)))return false
 }
 return true
}
// A small navigation grid is local to this floor. Long walks are planned
// at the bell, including the corners of the beds and gaps in the partitions.
let blockGrid;
function blockPath(a,b,avoid=[]){
 const width=blockSite.w/4,size=width*blockSite.h/4;
 const pt=n=>({x:n%width*4+2,y:floor(n/width)*4+2});
 if(!blockGrid)blockGrid=Array.from({length:size},(_,i)=>blockClear(pt(i)));
 const gridOpen=avoid.length?blockGrid.slice():blockGrid;
 for(const p of avoid){
  for(let y=floor(p.y/4)-5;y<=floor(p.y/4)+5;y++)for(let x=floor(p.x/4)-5;x<=floor(p.x/4)+5;x++){
   const k=y*width+x;
   if(near(p,pt(k),18))gridOpen[k]=false
  }
 }
 function node(p){
  let best=-1,d=Infinity;
  for(let y=floor(p.y/4)-3;y<=floor(p.y/4)+3;y++)for(let x=floor(p.x/4)-3;x<=floor(p.x/4)+3;x++){
   const k=y*width+x;
   if(!gridOpen[k])continue;
   const q=pt(k),l=dist(q,p);
   if(l<d&&blockSight(q,p)){d=l;best=k}
  }
  return best
 }
 const start=node(a),end=node(b);
 if(start<0||end<0)return [];
 const from=new Int16Array(size).fill(-1),q=[start];from[start]=start;
 for(let j=0;j<q.length;j++){
  const n=q[j];
  if(n===end){
   const path=[];let last=0;
   for(let p=n;p!==start;p=from[p]){
    if(p-from[p]!==last)path.push(pt(p));
    last=p-from[p]
   }
   path.push(pt(start));return path.reverse()
  }
  for(const k of [n-width,n+width,n-1,n+1])if(gridOpen[k]&&from[k]<0){q.push(k);from[k]=n}
 }
 return []
}
function blockBell(immediate=false){
 const r=room,period=blockPeriod();
 if(!immediate&&r.period===period)return;
 r.period=period;
 r.inmates.forEach((p,i)=>{
  const [x,y]=blockPlaces[period[2]][i];
  if(immediate){Object.assign(p,{x,y,path:[]});return}
  p.goal={x,y};p.path=blockPath(p,p.goal);p.path.push(p.goal);
  p.wait=i*.74;p.blocked=0
 });
 if(!immediate){deck.fx('bell');notify('BELL   /   '+period[1],1.7)}
}
function visitBlock(){
 if(heat)return notify('VISITING SUSPENDED DURING PURSUIT');
 enterBlock()
}
function enterBlock(){
 clearDestination(blockGate);openRoom('jail');
 const b=blockSave();
 Object.assign(room,{x:405,y:302,inmates:blockPeople.map(([name,look,line],i)=>({name,look,line,i,walk:0,a:i*1.7,wait:0})),
  guards:[{x:412,y:154,a:0,walk:0,look:1,phase:0},{x:550,y:177,a:Math.PI,walk:0,look:1,phase:2.7}],
  focus:b.focus,cart:false,tuning:0,routeTime:0});
 blockBell(true);
 notify(afterHoursSave().inmate?'BOOKED   /   INTAKE OR FIND RUE':'VISITOR PASS   /   TALK TO THE RESIDENTS',2.4)
}
function bookPlayer(){
 const s=afterHoursSave(),b=blockSave();
 if(!s.inmate){s.arrests++;b.until=s.minute+360;b.focus=0}
 b.until??=s.minute+360;s.inmate=true;heat=cooling=0;hero.hp=hero.maxHp;hero.inv=3;
 shots=[];pursuits=[];lightShip=null;caught=0;
 if(car){car.dx=car.dy=car.speed=0;car=null}
 if(!rail)news('Directorate confirms arrest in '+currentDistrict().name+'.','newsJail');
 if(rail)toStreet(0);
 hero.x=blockGate.x;hero.y=blockGate.y;
 enterBlock()
}
function leaveBlock(exit=-1){
 const s=afterHoursSave(),b=blockSave(),custody=!!s.inmate;
 s.inmate=false;delete b.until;
 const point=blockExits[exit]||blockGate;
 leaveRoom();toStreet(0);Object.assign(hero,safeLanding(point),{rush:0,inv:2});
 heat=point.heat||0;cooling=heat?18:0;moveCamera(1);updateGPS();
 if(heat){
  b.escapes=(b.escapes||0)+1;news('An inmate is missing from Block 09. Cinder streets on alert.');
  finishJob(blockJobs[exit].route,point.name+'  /  HEAT '+heat,'ESCAPED')
 }else if(custody)finishJob('BLOCK 09','CINDER NORTH','RELEASED');
 save()
}
function releasePlayer(){leaveBlock()}
function sentenceLeft(){return max(0,Math.ceil(blockSave().until-afterHoursSave().minute))}
function intake(){
 if(!afterHoursSave().inmate)return devicePage('VISITING DESK','You have a volunteer pass. Talk to Rue, Finch and Bex, take a laundry shift or use the entrance to leave.',[['BLOCK DIRECTORY',blockJournal],['LEAVE',releasePlayer],['STAY',()=>{}]],null);
 const left=sentenceLeft();
 if(!left)return devicePage('TIME SERVED','Your release has cleared. Your friends will still be here if you visit.',[['SIGN OUT',releasePlayer],['STAY',()=>{}]],null);
 devicePage('INTAKE','Release at '+watch(blockSave().until)+' or pay 20 CR. Time spent here counts toward your sentence. You can also ask around the block.',[
  ['PAY / 20 CR',()=>pay(20,releasePlayer)],['SERVE '+floor(left/60)+'H '+left%60+'M',()=>{passTime(left);releasePlayer()}],['STAY',()=>{}]
 ],null)
}

// Each friend has their own story, reward and way out. Trust survives release.
const blockJobs=[
 {title:'TWO SPOONS',route:'LAUNDRY RUN',goals:['RUE','soup','LEN','RUE','cart'],reward:18,
  ask:'Len is my little brother. Since the sentence came down he barely speaks. There is a spare bowl at the kitchen hatch. Sit with him for me?',
  answer:'You stayed until he finished? He must like you. I put your name on laundry. Take the blue cart to west dispatch. Keep it away from both wardens.',
  after:'Sometimes he asks for seconds now. I always say yes.'},
 {title:'SIDE B',route:'PIRATE AIRLIFT',goals:['FINCH','locker','phone','FINCH','radio'],reward:24,
  ask:'The last thing my son recorded was the rain outside our kitchen. My cassette is in the work lockers. Can you play it down the phone to 89.9?',
  answer:'They played the whole four minutes. Even the silence at the end. My friends can collect you on the roof. Lock the relay on three pulses.',
  after:'Every night someone calls the station to say they remember that rain.'},
 {title:'SUNDAY BEST',route:'LAST VISIT',goals:['BEX','bench','glass','BEX','coach'],reward:21,
  ask:'Someone found a family photo under the yard bench. If it is mine, leave it by the glass in visiting. My wife comes even when I cannot face her.',
  answer:'She wrote on the back. "I kept your key." I thought she moved. The last coach leaves through the east gate during visiting hours. Take my seat.',
  after:'Next Sunday I am going to sit by the glass.'}
];
const blockLabels={soup:'KITCHEN HATCH',locker:'LOCKERS',phone:'89.9 PHONE',bench:'YARD BENCH',glass:'VISIT BOOTH',desk:'INTAKE',clock:'SHIFT BOARD',cart:'BLUE CART',radio:'RELAY',dispatch:'DISPATCH',coach:'COACH GATE',bed:'BUNK',weights:'GYM',washer:'FOLD LAUNDRY'};
const blockPoints=Object.fromEntries(blockObjects.filter(b=>blockLabels[b.kind]).map(b=>[b.kind,b]));
blockPoints.gate={x:379,y:346,w:54,h:2,kind:'gate'};blockLabels.gate='FRONT GATE';
function blockGoal(){
 const r=room,b=blockSave(),f=r.focus;
 if(r.cart)return 'dispatch';
 if(f==null)return null;
 if(typeof f==='string')return f;
 const step=b.progress[f];
 if(step===4&&!afterHoursSave().inmate)return 'gate';
 return blockJobs[f].goals[step]
}
function blockTarget(name){
 return room.inmates.find(p=>p.name===name)||blockPoints[name]
}
function blockFocus(f){
 const r=room;
 r.focus=blockSave().focus=f;r.routeTime=0;save()
}
function jobAdvance(i){
 const b=blockSave(),step=++b.progress[i],job=blockJobs[i];
 blockFocus(i);
 if(step===4){
  run.credits+=job.reward;
  message(blockPeople[i][0],job.after);
  finishJob(job.title,job.reward,'FRIEND IN BLOCK 09')
 }else{
  const key=job.goals[step];
  stepDone(job.title,blockLabels[key]||'FIND '+key)
 }
 save()
}
function blockTalk(p){
 const i=p.i,j=blockJobs[i],step=blockSave().progress[i],items=[];
 let text=p.line;
 if(j){
  if(!step){text=j.ask;items.push(['ACCEPT / '+j.title,()=>jobAdvance(i)])}
  else if(step===3){text=j.answer;items.push(['FINISH / '+j.title,()=>jobAdvance(i),'+'+j.reward+' CR'])}
  else if(step===4){
   text=j.after+' '+(afterHoursSave().inmate?j.answer:'Thank you for coming back.');
   if(afterHoursSave().inmate)items.push(['FOLLOW / '+j.route,()=>blockFocus(i)])
  }else{
   text=j.ask;items.push(['RESUME / '+j.title,()=>blockFocus(i)])
  }
 }else if(p.name==='LEN'&&blockSave().progress[0]===2){
  text='She still puts pepper on it. I told her I hated pepper when we were eight. Sit down. You can have the other spoon.';
  items.push(['SHARE THE MEAL',()=>jobAdvance(0)])
 }else{
  const hint=['RUE','FINCH','BEX'][i%3];
  items.push(['FIND '+hint,()=>blockFocus(i%3)])
 }
 items.push(['LEAVE',()=>{}]);
 devicePage(p.name,text,items,null,'inmate');device.person=p
}
function blockJournal(){
 const s=afterHoursSave(),b=blockSave();
 const opts=blockJobs.map((j,i)=>{
  const progress=b.progress[i],who=blockPeople[i][0];
  return [progress===4&&s.inmate?j.route:j.title,()=>blockFocus(progress===4&&!s.inmate?who:i),progress===4?'FRIEND':progress?progress+'/3':who]
 });
 devicePage('BLOCK 09',room.period[1]+'   /   '+watch()+'\n'+(s.inmate?'Release at '+watch(b.until)+'. You can serve the balance at intake.':'Volunteer pass. Use the front gate to leave.')+
  '\n06   Breakfast     08   Work\n12   Lunch         14   Work\n16   Yard          18   Supper\n20   Visits        22   Cells\nFollow a name to find them as the shift changes.',[
  ...opts,['INTAKE',()=>blockFocus('desk')],['WAIT FOR A SHIFT',()=>blockFocus('clock')],['PAID LAUNDRY',()=>blockFocus('washer')],['YARD GYM',()=>blockFocus('weights')],['FRONT GATE',()=>blockFocus('gate')],['HIDE GUIDE',()=>{if(!room.cart)blockFocus(null)}]
 ],null)
}
function blockSkip(t){
 const mins=wrap(60*t-afterHoursSave().minute,1440);
 if(mins>0)passTime(mins);
 blockBell();room.routeTime=0;save()
}
function blockWait(){
 const now=hour();
 devicePage('SHIFT BOARD','Time served counts while you rest. Friends move with the bell. You can sign out at intake once the sentence is over.',
 [...blockHours.slice(1).filter(([t])=>t!==now).map(([t,name])=>[name,()=>blockSkip(t),pad(t)+'.00']),['BACK',()=>{}]],null)
}
function blockWork(k){
 const b=blockSave(),s=afterHoursSave(),wash=k==='washer';
 if(wash&&room.period[2]!=='work')return devicePage('LAUNDRY','Paid work starts at 08.00 and 14.00. One paid shift per day.',[['WAIT FOR WORK',()=>blockSkip(hour()<14&&hour()>=8?14:8)],['BACK',()=>{}]],null);
 if(b[k]===day())return notify('ALREADY DONE TODAY');
 b[k]=day();
 if(wash){run.credits+=8;passTime(25);finishJob('LAUNDRY SHIFT',8,'SHIFT COMPLETE')}
 else{passTime(15);room.fit=true;stepDone('YARD TRAINING','FASTER STEPS THIS VISIT')}
 save()
}
function useBlockPoint(k){
 const b=blockSave(),s=afterHoursSave(),r=room;
 const i=blockJobs.findIndex((j,n)=>b.progress[n]>0&&b.progress[n]<3&&j.goals[b.progress[n]]===k);
 if(i>=0){
  const scene={
   soup:['Two bowls. One still warm. The server quietly pushes a second spoon across the counter.','TAKE THE TRAY'],
   locker:['A spool wedged inside a work glove. Side A is scratched out. Side B says "Rain, our kitchen, 03.10".','TAKE THE CASSETTE'],
   phone:['The line clicks. Someone at 89.9 counts down. For four minutes a whole city listens to rain on a tin roof.','PLAY SIDE B'],
   bench:['Under the bench is a photograph of two women at a wedding. A brass key is taped to the back.','TAKE THE PHOTO'],
   glass:['A woman in a red coat recognises the photo. She writes something on it before sliding it back.','TAKE HER REPLY']
  }[k];
  return devicePage(blockJobs[i].title,scene[0],[[scene[1],()=>jobAdvance(i)],['LATER',()=>{}]],null)
 }
 if(k==='desk')return intake();
 if(k==='soup'&&r.period[2]==='mess'){
  const meal=floor(s.minute/1440)*1440+60*r.period[0];
  if(b.meal===meal)return notify('ONE TRAY EACH');
  b.meal=meal;
  r.fed=true;stepDone('HOT MEAL','STEADY HANDS AT THE RELAY');save();return
 }
 if(k==='gate')return s.inmate?intake():releasePlayer();
 if(k==='clock'||k==='bed')return blockWait();
 if(k==='washer'||k==='weights')return blockWork(k);
 if(k==='dispatch')return r.cart?leaveBlock(0):notify('PORTERS ONLY   /   ASK RUE');
 const escape=blockJobs.findIndex(j=>j.goals[4]===k);
 if(escape>=0){
  if(!s.inmate)return notify('VISITOR PASS   /   USE FRONT GATE');
  if(b.progress[escape]!==4){
   blockFocus(escape);return notify('ASK '+blockPeople[escape][0]+' ABOUT THIS')
  }
  blockFocus(escape);
  if(k==='cart'){
   r.cart=true;return notify('WEST DISPATCH   /   KEEP CLEAR OF WARDENS',2.2)
  }
  if(k==='coach'){
   if(r.period[2]==='visits')return leaveBlock(2);
   return devicePage('LAST VISIT','The coach leaves between 20.00 and 22.00. Come back during visiting hours.',[['WAIT UNTIL 20.00',()=>blockSkip(20)],['BACK',()=>{}]],null)
  }
  if(!r.tuning){r.tuning=1;r.dial=0;return notify('TAP E IN THE CYAN BAND   /   THREE LOCKS')}
  if(abs(cos(r.dial))>(r.fed?.52:.36)){r.tuning=1;return notify('MISSED   /   TRY AGAIN',.65)}
  if(++r.tuning===4)return leaveBlock(1);
  r.dial=0;deck.fx('tap');return
 }
 const hints={soup:'A spare bowl for Len. Ask Rue first.',locker:'Finch keeps his tape here.',phone:'89.9   /   ASK FINCH',bench:'BEX LEFT SOMETHING HERE',glass:'VISITS   /   20.00 TO 22.00'};
 notify(hints[k]||'BLOCK 09')
}

// Interaction points sit on the accessible side of each counter.
const blockApproach={
 soup:[403,54],locker:[571,60],phone:[604,313],bench:[225,273],glass:[709,258],
 desk:[359,278],clock:[455,272],cart:[714,86],radio:[301,160],dispatch:[53,162],coach:[783,269],
 bed:[244,55],weights:[87,282],washer:[704,63],gate:[407,325]
};
function wardenDesk(){
 devicePage('WARDEN','Intake is below the main hall. The laundry pays eight credits a shift. Eat when the bell goes. The radio gets a lot easier with a full stomach.',[
  ['FIND INTAKE',()=>blockFocus('desk')],['FIND KITCHEN',()=>blockFocus('soup')],['BLOCK DIRECTORY',blockJournal],['LEAVE',()=>{}]
 ],null)
}
function blockAction(){
 const r=room,goal=blockGoal(),list=[];
 for(const p of r.inmates){
  if(near(p,r,34)&&blockSight(r,p))list.push([p.name,()=>blockTalk(p),dist(r,p)-5,p.name])
 }
 for(const o of blockObjects.concat(blockPoints.gate)){
  const id=o.kind;
  if(!blockLabels[id])continue;
  const point={x:clamp(r.x,o.x,o.x+o.w),y:clamp(r.y,o.y,o.y+o.h)},d=dist(point,r);
  if(d<30&&blockSight(r,point))list.push([blockLabels[id],()=>useBlockPoint(id),d,id])
 }
 if(!list.length&&!r.cart&&r.guards.some(p=>near(p,r,29)))list.push(['WARDEN',wardenDesk,27,'warden']);
 const pick=list.find(a=>a[3]===goal)||list.sort((a,b)=>a[2]-b[2])[0];
 return pick
}
function blockGuide(){
 const r=room,key=blockGoal(),target=blockTarget(key);
 if(!target){r.guide=null;return}
 const [x,y]=blockApproach[key]||[target.x,target.y];
 const path=blockPath(r,{x,y},r.inmates.filter(p=>p!==target));
 const next=(path.length?path:blockPath(r,{x,y})).find(p=>!near(p,r,11))||{x,y};
 r.guide={key,x,y,next,text:blockLabels[key]||key}
}
function prisonTick(dt){
 const r=room;
 blockBell();
 facilityWalk(r,dt*(r.fit?1.18:1),p=>blockClear(p)&&!r.inmates.some(n=>near(n,p,18))&&
  (r.cart||!r.guards.some(n=>near(n,p,18))));
 for(const p of r.inmates){
  if((p.wait-=dt)>0)continue;
  const dest=p.path[0];
  if(!dest){
   if(near(p,r,42))p.a=angle(p,r);
   else p.a=sin(r.time*.45+p.i)*.58+(p.i%2?Math.PI/2:-Math.PI/2);
   p.walk=0;continue
  }
  const d=dist(p,dest),step=min(d,dt*(53+p.i*2));
  p.a=angle(p,dest);
  const x=p.x+cos(p.a)*step,y=p.y+sin(p.a)*step;
  // Queue at narrow doors. Replan around someone who has stopped in the aisle.
  const next={x,y};
  if(!blockClear(next)||near(r,next,17)||r.inmates.some(q=>q!==p&&near(q,next,17))){
   p.walk=0;p.blocked+=dt;
   if(p.blocked>.32){
    const path=blockPath(p,p.goal,[r,...r.inmates.filter(q=>q!==p)]);
    if(path.length)p.path=[...path,p.goal];
    p.wait=.12+p.i*.019;p.blocked=0
   }
   continue
  }
  p.blocked=0;p.x=x;p.y=y;p.walk+=dt*10;
  if(d<=step+.01)p.path.shift()
 }
 for(const [i,p] of r.guards.entries()){
  const phase=p.phase+dt*(.38+i*.045),next={x:412+323*sin(phase),y:p.y};
  if(!r.cart&&near(r,next,20)){
   p.a=angle(p,r);p.walk=0
  }else if(r.inmates.some(q=>near(q,next,18)&&dist(q,next)<dist(p,q))){
   p.phase=Math.PI-p.phase
  }else{
   p.phase=phase;p.x=next.x;p.a=cos(phase)>0?0:Math.PI;p.walk+=dt*10
  }
  if(r.cart&&near(r,p,20)){
   r.cart=false;r.x=405;r.y=300;r.routeTime=0;
   notify('CART RETURNED   /   TRY THE LAUNDRY AGAIN')
  }
 }
 if(r.tuning){
  r.dial+=dt*(2.45+.35*r.tuning);
  if(blockAction()?.[3]!=='radio')r.tuning=0
 }
 if((r.routeTime-=dt)<=0){r.routeTime=.24;blockGuide()}
}
