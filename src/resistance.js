// The Hollow sits behind an unlisted passage in the Redline arcade.
// All job state is optional so old browser saves can walk straight in.
const cellJobs=[
 {name:'ROOK',look:1,title:'PAPER TRAIL',reward:75,goal:'CITY ARCHIVE 2F',hint:'Cinder. Copy the detention log at the north terminal on 2F of the City Archive.',
  brief:'Voss says no one disappeared. The archive shift log says otherwise.',result:'There are forty names here. The last entry is a radio operator. I will tell Nix.'},
 {name:'VALE',look:4,title:'OPEN CIRCUIT',reward:50,goal:'SWITCHYARD U1',hint:'Retune the receiver on the right of the Switchyard platform to 89.9 FM.',
  brief:'The night shift can only hear state radio. I can put our voices on the U1.',result:'Listen. That is the sound of people calling in from every carriage.'},
 {name:'SENA',look:3,title:'LAST WITNESS',reward:60,goal:'PRISM U1',hint:'Find Rue left of the stairs on the Prism platform. Ask about the midnight train.',
  brief:'One passenger saw what happened that night. She is ready to talk.',result:'Rue saw the radio crew taken to Axiom. Now we know where to look.'}
];
const redline=()=>zones[0].structures.find(b=>b.kind==='market');
const archive=()=>zones[0].structures.find(b=>b.kind==='shaft');
const onJob=i=>!!((run.cell?.taken&1<<i)&&!(run.cell.ready&1<<i)&&!(run.cell.paid&1<<i));
const receiver={x:38,y:148};
function cellGoal(i){
 const job=cellJobs[i];
 if(run.cell.ready&1<<i)return {point:redline().door,text:'THE HOLLOW',hint:'Return to '+job.name+' behind the 89.9 sign at Redline in Cinder.'};
 return {point:i===0?archive().door:stations[i],text:job.goal,hint:job.hint}
}
function reportReady(i){
 if(!onJob(i))return;
 clearDestination(cellGoal(i).point);run.cell.ready|=1<<i;save();
 stepDone(cellJobs[i].title,'REPORT TO '+cellJobs[i].name);notify('RETURN TO THE HOLLOW',4)
}
function briefCell(i,done){
 const job=cellJobs[i],cell=run.cell,b=1<<i;
 if(cell.paid&b)return done(job.result+' The locker is yours. Check it after each job.');
 if(cell.ready&b)return done(job.result,[['REPORT IN   +'+job.reward+' CR',()=>{
  if(cell.paid&b)return;
  run.credits+=job.reward;cell.paid|=b;cell.ready&=~b;
  finishJob(job.title,job.reward);notify('SUPPLIES RESTOCKED',3);save()
 }]]);
 const joined=cell.taken&b;
 const accept=follow=>{
  cell.taken|=b;
  if(follow)track(cellGoal(i));else notify('ACCEPTED   /   '+job.title);
  save()
 };
 return done(job.title+'  /  '+job.reward+' CR. '+job.brief+' '+job.hint,
  joined?[[pin?.point===cellGoal(i).point?'HIDE ROUTE':'TRACK JOB',()=>pin?.point===cellGoal(i).point?toggleRoute():accept(true)]]:
  [['ACCEPT AND TRACK',()=>accept(true)],['ACCEPT ONLY',()=>accept(false)]])
}
function quartermaster(done){
 const store=run.cell;
 const buy=w=>{
  const price=[0,8,22,32][w],item=gear[w],owned=store.stock&1<<w;
  return [(owned?'EQUIP ':'BUY ')+item.name+(owned?'':'   '+price+' CR'),()=>{
   if(!owned&&run.credits<price){notify('NOT ENOUGH CREDITS');return}
   if(!owned){store.stock|=1<<w;run.credits-=price}
   hero.weapon=store.loadout=w;hero.ammo=item.max;hero.attack=.1;
   deck.fx('swap');notify(item.name+' EQUIPPED   /   '+run.credits+' CR LEFT');save()
  }]
 };
 done('You have '+run.credits+' credits. Buy once, then come back to switch or refill for free. Your last choice here is what you carry when you wake up.',[buy(1),buy(2),buy(3)])
}
function makeRefuge(b){
 const w=476,h=282;
 return {z:zones[0],b,id:999,index:b.high,hideout:true,style:'RESISTANCE',x:0,y:0,w,h,
  walls:[[0,0,w,10],[0,h-10,w,10],[0,0,10,h],[w-10,0,10,h],[109,0,8,88],[109,177,8,104],
   [356,0,8,88],[356,177,8,104],[10,177,56,8],[410,177,65,8]],
  rooms:[[0,0,w,h,'teal'],[117,0,239,h,'oak'],[364,0,111,h,'violet']],
  rugs:[[150,81,176,112,1],[373,74,89,85,0]],signs:[[62,126,'89.9 FM',aqua]],
  props:[['server',23,30,70,21],['speaker',19,64,16,41],['booth',43,65,46,22],
   ['sofa',24,226,66,21],['plant',78,192,21,21],['rack',128,16,48,20],['server',292,16,47,19],
   ['plant',127,239,20,20],['plant',329,239,20,20],['table',190,110,96,59],
   ['rack',380,32,72,20],['crate',421,144,24,24],['crate',396,144,24,24],['rack',429,200,22,49]],
  down:{x:238,y:258},locker:{x:398,y:221},people:[],enemies:[],bodies:[],drops:[],pools:[]}
}
function gatherCrew(f){
 if(!run.cell){run.cell={taken:0,ready:0,paid:0,stock:0,opened:0};save()}
 const crew=[...cellJobs,{name:'PATCH',look:5}];
 [[167,136],[238,86],[309,136],[409,90]].forEach(([x,y],j)=>{
  resident({x,y,home:{x,y},dest:{x,y},cell:j,look:crew[j].look,name:crew[j].name,a:0,walk:0,wait:0})
 });
 f.populated=true
}
function resistanceAction(){
 const f=floorNow;
 if(f.hideout&&near(hero,f.locker,29)){
  const cell=run.cell,available=1+count(cell.paid)-cell.opened;
  return {text:available?'LOOT LOCKER':'CHECK LOCKER',act:()=>{
   if(available<=0)return notify('RESTOCKS AFTER EACH JOB');
   const credits=[14,22,28,40][cell.opened++];
   run.credits+=credits;hero.hp=hero.maxHp;hero.ammo=gear[hero.weapon].max;
   deck.fx('ok');notify('+'+credits+' CR   /   HEALTH AND AMMO FULL');save()
  }}
 }
 if(f.log&&onJob(0)&&near(hero,f.log,34))return {text:'COPY DETENTION LOG',act:()=>reportReady(0)}
}
function tuneReceiver(){
 mode='talk';choice=0;clearInput();deck.dim(true);
 talk={broadcast:'decree1',p:{name:'U1 RECEIVER',look:4},msg:'Switchyard platform. The dial is set to the Ministry broadcast. Select a frequency.',
  options:[['82.1 FM',()=>notify('STATIC')],['89.9 FM',()=>reportReady(1)],['91.7 FM',()=>notify('STATE RADIO')],['LEAVE',()=>{}]]}
}
function nearReceiver(){
 return rail&&!rail.aboard&&rail.i===1&&onJob(1)&&near(hero,receiver,25)
}
function drawPassage(f){
 const p=f.passage;
 if(p){
  const gap=clamp(1-dist(hero,p)/49,0,1);
  rect(p.x-25,0,50,12,ink);
  for(let i=0;i<6;i++)rect(p.x-21,2+i*2,42,1,'#362246');
  for(const d of [-1,1])rect(p.x+d*21,2,2,9,aqua);
  glow(p.x,12,29,aqua,.16+gap*.56);
  plaque('89.9',p.x,14,sin(T*4)>.96?lilac:aqua);
  if(gap>.2)label('↑',p.x,p.y+4,1.3,aqua,'center')
 }
 if(f.log&&onJob(0)){
  const {x,y}=f.log;
  bevel(x-16,y-9,32,18,aqua,ink);
  for(let i=0;i<4;i++)rect(x-12,y-6+i*3,9+10*abs(sin(T+i)),1,aqua);
  plaque('LOG',x,y-21,aqua)
 }
}
const meeting=[
 [0,'Which line still runs after curfew?'],[1,'The U1. I can reach every car from Switchyard.'],
 [2,'Wait. Rue is still out there.'],[0,'Get her account before we go on air.'],
 [1,'And the names? We need proof.'],[0,'The shift log at Atlas. Second floor.'],
 [2,'I will get the families to their radios.'],[1,'Then we read every name. Together.']
];
function meetingLine(){
 if(run.cell.paid===7)return [[0,'We have the log and a witness.'],[1,'Every carriage is listening.'],[2,'Go live. Let them hear the names.']][floor(elapsed/4.7)%3];
 const turn=floor(elapsed/4.7)%(meeting.length+8);
 if(turn>=meeting.length){
  const j=turn-meeting.length;
  return [j%4,voiceBank['hollow'+j][1]]
 }
 if(turn===1&&run.cell.paid&2)return [1,'Switchyard is back. We own the airwaves.'];
 if(turn===3&&run.cell.paid&4)return [2,'I have her statement on tape.'];
 if(turn===5&&run.cell.paid&1)return [0,'I have the shift log. Forty names.'];
 return meeting[turn]
}
function drawHideout(f){
 const {locker:p}=f,available=run.cell.opened<=count(run.cell.paid);
 // A live diagram of the eight districts on a glass planning table.
 bevel(189,109,98,61,aqua,'#051128');
 for(let i=0;i<9;i++)rect(192+i*11,113,1,53,'#10505e');
 for(let i=0;i<6;i++)rect(192,115+i*10,92,1,'#10505e');
 for(let i=0;i<8;i++){
  const [col,row]=positions[i],x=204+34*col,y=121+18*row;
  const [u,v]=positions[(i+1)%8];
  line(x,y,204+34*u,121+18*v,'#258add',2);circ(x,y,3,free(zones[i])?aqua:pink);
  if(i===floor(elapsed)%8)glow(x,y,14,white,.6)
 }
 seal(238,139,8,pink);glow(238,139,73,aqua,.23);
 rect(194,115+wrap(T*15,49),88,1,'#bdfbff90');
 for(let j=0;j<20;j++)rect(40+j*3,108,2,-4-10*abs(sin(T*4+j)*cos(T*6+j*.4)),j%3?aqua:pink);
 for(let j=0;j<3;j++)drawDrop({x:390+j*24,y:45,w:j+1});
 bevel(p.x-15,p.y-11,30,22,available?gold:lilac,ink);rect(p.x-10,p.y-3,20,6,available?gold:'#463758');
 plaque(available?'SUPPLIES':'EMPTY',p.x,p.y-23,available?gold:lilac);
 const [speaker]=meetingLine();
 for(const n of people)if(!n.down){
  const color=n.cell===3?gold:n.cell===speaker?white:coats[n.look];
  if(n.cell===speaker)glow(n.x,n.y,24,coats[n.look],.47);
  plaque(n.cell===3?'PATCH / GEAR':n.name,n.x,n.y-23,color)
 }
}
function meetingHUD(){
 const [j,msg]=meetingLine();
 if(people[j]?.down||noticeTime>0&&W<1020)return;
 const name=people[j].name,scale=min(1.62,(W-70)/((msg.length+name.length+5)*6.8));
 const w=(msg.length+name.length+5)*6.6*scale+34;
 const y=W<1020?144:90;
 slashbar(W/2-w/2,y,w,35,'#050417f2');
 label(name+'  /  '+msg,W/2,y+12,scale,coats[people[j].look],'center')
}
