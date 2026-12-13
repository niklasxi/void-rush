// The street roster owns these people. Story saves hold only the scene number.
const storyCast={};
function castStories(){
 if(!storyCast.jo){
  const place=(role,name,file,look,base,dx,dy,greeting,after)=>{
   const home={x:base.x+dx,y:base.y+dy};
   const n=resident({...home,home,origin:home,a:2.5,walk:0,look,name,line:look,storyRole:role,file,greeting,after});
   storyCast[role]=n
  };
  place('jo','JO',5,7,stations[0],76,56,
   "See that reflection in the glass? For a month I thought it was a light across the street. I found the lens yesterday.",
   ["We changed the locks this morning. I got to keep the first key.","You gave him our names. Don't stand next to me."]);
  place('clerk','REN',0,1,cityLinks[1],-27,26,
   "Lost property belongs to the city after thirty days. I keep a few things in the drawer under my lunch.",
   ["I saved Lev a seat at the counter. He finally came in.","He asked me about that ticket again."]);
  place('ada','ADA',1,5,vexStops()[1].point,-51,28,
   "I picked a window seat so I can see the house from above. My daughter says the roof is blue now.");
  place('iris','IRIS',1,3,hubs[1].contact,74,26,
   "I've written MUM in big letters on both sides. She worries she won't recognise me.",
   ["I framed the card. I know who wrote it. Thank you.","I light a candle every year. I never did fill in that last card."]);
  place('lin','LIN',2,0,stations[3],76,56,
   "The walls at Trackside used to sing whenever a train went past. I could pick out our window by ear.",
   ["Every night somebody calls the station asking for Eli.","I kept a copy for us. Nobody else has to hear it."]);
  place('florist','IVO',3,4,stations[7],-85,40,
   "Anything that can grow beneath these lights can survive a night on your balcony.",
   ["Eight more orders this morning. All in yellow.","I can show you how to press the petals."]);
  place('yu','YU',4,2,stations[6],76,56,
   "My night shift ends when the last patient is home. The jacket makes it easier for them to find me.",
   ["We took a vote. Anyone who wants a jacket gets one.","You can keep the jacket. I have patients waiting."]);
  place('linn','LINN',6,6,redline().door,-58,17,
   "The bartender still sets out two glasses. I haven't told him yet.",
   ["I made it to the morning meeting. One day at a time.","I found his ticket in the envelope. I think I'll walk today."])
 }
 moveStoryCast()
}
function moveStoryCast(){
 const s=afterHoursSave();
 // Keep the same actor and condition between meetings. The active floor has
 // its own collision space, so always move the street actor, never a copy.
 for(const [role,i,stage] of [['linn',5,1],['yu',7,3]]){
  const n=storyCast[role],stop=stations[i];
  const away=s.files[n.file]===stage;
  if(away===!!n.away)continue;
  if(!rail&&!floorNow&&near(hero,n,180))transition=.32;
  n.away=away;n.home=away?{x:stop.x+76,y:stop.y+56}:n.origin;
  Object.assign(n,n.home);n.walk=0
 }
 const ada=storyCast.ada;
 if(s.files[1]>=2&&!ada.left){
  const roster=streetState?.people||people,index=roster.indexOf(ada);
  if(index>=0)roster.splice(index,1);
  ada.left=true
 }
}
function archiveClerk(f){
 if(f.clerk)return;
 const home={x:f.down.x-37,y:f.down.y-50};
 f.clerk=resident({...home,home,name:'NEL',a:0,walk:0,look:5,line:3,storyRole:'archive',
  greeting:"Put the number on the slip. I'll bring your file to the lobby. If the shutters are down, use the hatch outside."})
}
function storyIdle(n,dt,distant){
 if(distant)return;
 if(near(n,hero,62)||n.fear){n.a=angle(n,hero);return}
 // A few steps along the pavement, never into the path through a door.
 const dx=n.home.x+6*sin(elapsed*.64+n.look)-n.x;
 if(abs(dx)>.65){
  const step=Math.sign(dx)*min(dt*15,abs(dx));
  if(!occupiedByActor(n.x+step,n.y,n))move(n,step,0,7);
  n.a=step>0?0:Math.PI;n.walk+=abs(step)*.31
 }else n.a=2.2+sin(elapsed*.74+n.look)*.58
}
function storyTalk(n,done){
 const s=afterHoursSave();
 if(s.reading===5&&!s.coda){
  if(n.storyRole==='clerk'&&s.files[5]>1)return done("Tell Jo I kept that drawer locked. Nobody else has seen the invoice.");
  if(n.storyRole==='archive'&&s.files[5]===3)return done("You have the last copy. Jo is waiting on the right of the Cinder U1 stairs.",[['SHOW JO ON MAP',followFile]])
 }
 const i=n.file;
 if(i==null||s.coda)return done(n.greeting);
 if(s.finished[i])return done(n.after?.[storyOutcome(i)]||n.greeting);
 const [title,,lines]=stories[i],stage=s.files[i]||0,line=lines[stage];
 const goal=stage?' '+line[1]+' / '+storyPlace(line[0],stage)+'.':'';
 const msg=n.storyRole==='jo'&&stage?"Keep the recordings sealed. I only need the ledger and the signatures.":n.greeting;
 done(msg+goal,[[(stage?'RESUME  /  ':'START  /  ')+title,()=>{
  startStory(i);
  if(currentFile()?.point===n)fileAction()?.act()
 }]])
}
function storyCostume(n){
 const role=n.storyRole;
 if(role==='yu'){
  rect(-7,-8,14,16,ink);rect(-6,-7,11,14,gold);
  for(const d of [-1,1]){rect(-4,7*d-2,9,4,gold);rect(-2,7*d-2,2,4,ink)}
  circ(0,0,7,ink);rect(2,-5,3,10,aqua);rect(4,-4,1,4,white);
  rect(-4,-1,5,1,pink);rect(-2,-3,1,5,pink)
 }else if(role==='jo'||role==='linn'){
  const col=role==='jo'?pink:lilac;
  rect(-8,-5,6,10,ink);rect(-7,-4,5,8,role==='jo'?'#551936':'#554278');
  rect(-6,-5,8,2,col);rect(-5,3,2,3,gold);
  rect(-6,7,10,4,ink);rect(-5,8,8,2,col);rect(0,8,1,2,gold)
 }else if(role==='florist'){
  for(let j=0;j<4;j++){line(6,7,9+j,3+j*3,'#60a678',1.5);circ(9+j,3+j*3,2,gold)}
 }else if(role==='lin'){
  rect(-2,-7,5,3,ink);rect(-2,4,5,3,ink);rect(-2,-7,2,14,aqua)
 }else{
  const luggage=role==='ada',k=luggage?-13:6;
  rect(k,1,7,10,ink);rect(k+1,2,5,8,luggage?'#874455':'#f8d993');
  rect(k+1,4,5,1,luggage?gold:'#874455');rect(k+2,6,3,1,ink)
 }
}
