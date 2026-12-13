// A file has a physical place, a scene, and one or more decisions. Coordinates
// are resolved every visit so the save never holds a live character or map.
const acts=['CITY OF FREEDOM','DEAD FREQUENCY','EVERYBODY IS LISTENING','THE CITY GOES SILENT','ONE LAST TRANSMISSION'];
function actNumber(){const n=count(run.open);return !n?1:n<3?2:n<6?3:n<8?4:5}
const actNow=()=>'ACT '+['I','II','III','IV','V'][actNumber()-1]+' / '+acts[actNumber()-1];
function nextRelay(){return zones.find(z=>!free(z))}
function goalLine(){
 const z=nextRelay(),s=afterHoursSave();
 if(s.coda===1)return 'Go home to the Cinder lift. One last night on the sixth floor.';
 if(s.coda===2)return 'Walk down to the Cinder U1. Take a seat on the train.';
 if(run.won)return 'Veyra is free. Revisit the city and the people behind each station.';
 if(!z)return 'All eight relays are live.';
 return (z.i===8?'Confront Voss in Axiom. ':count(run.open)+'/8 live. ')+z.name+' / '+z.m.title+'. '+(ready(z)?'Use the relay.':'Clear the Wardens, then broadcast from the relay.')
}
function campaignPage(){
 const s=afterHoursSave(),z=nextRelay();
 const items=s.coda===1?[['HOME',()=>goTo(cityLinks[0],'CINDER LIFT')]]:s.coda===2?[['CINDER U1',()=>goTo(stations[0],'CINDER U1')]]:run.won?[['REPLAY EPILOGUE',beginCoda]]:[
  ...zones.filter(a=>!free(a)&&(a.i<8||run.open===255)).map(a=>[a.m.title,()=>goTo(ready(a)?a.goal:a.gate,a.m.title),a.name]),
  ['THE HOLLOW',()=>{goTo(redline().door,'REDLINE');message('NIX','Walk through the 89.9 sign at the back of Redline in Cinder.')}]
 ];
 devicePage(actNow(),goalLine()+'\n'+(s.debrief||'Find Nix outside Cinder U1. Free the radio rooms in any order. Meet the crew behind the 89.9 sign inside Redline.'),items)
}
const turningPoints=[
 null,null,
 ['The Hollow','A cassette arrives in your coat pocket. Nix is whispering. The tape has the home addresses of six missing operators. Someone wants them on air.',['SEAL THE ADDRESSES','Their families will trust us with the next tape.',2],['READ THE WHOLE TAPE','A door in Prism is boarded up before morning.',-1]],
 ['A symbol','A projection of your helmet covers the Ministry. Uma has one minute of airtime. The clinic needs donors. The clubs want an anthem.',['GIVE THE MINUTE TO UMA','A hundred people show up to give blood.',2],['PLAY THE ANTHEM','Every window is vibrating. Your face is everywhere.',0]],
 ['The leak','The Hollow phone rings once. The informer is Sol. He traded the address for his father. A train is waiting at Switchyard.',['SAVE SOL A SEAT','He gets on alone. There is a second ticket in his pocket.',2],['CUT HIM LOOSE','By morning a station cleaner has found both tickets.',-2]],
 ['Open channel','Voss offers a switch. Leave the Ministry transmitter intact, and every broadcast in the country could be yours. Nix asks for the dial back.',['GIVE THE PEOPLE THE DIAL','Eight stations. Eight different versions of the truth.',1],['KEEP THE TRANSMITTER','For the first time, everybody is waiting for you to speak.',-1]]
];
function enterAct(){
 const s=afterHoursSave(),n=actNumber();if(run.won||s.act===n)return;
 const [name,body,...options]=turningPoints[n]||[];if(!name){s.act=n;return}
 devicePage(actNow(),body,options.map(([txt,result,value],j)=>[txt,()=>{
  s.act=n;s.decisions[n]=j;s.trust+=value;s.debrief=result;
  message(name,result);
  startFilm(n,result)
 }]),null);device.required=true
}
function ending(){
 const s=afterHoursSave();
 const trust=s.trust+count(run.sent)+count(run.cell?.paid||0);
 if(s.harm>=5)return ['THE SECOND LIST','At midnight they read the names you saved. At one they read the names you cost them. Nobody leaves the square.'];
 if(s.decisions[5]===1)return ['ONE VOICE','Your hand rests on the dial. Every apartment in the city is listening to the same silence.'];
 if(trust>=6&&s.decisions[4]!==1)return ['OPEN WINDOWS','Sol reads the last name. Eight stations answer in eight different voices. Someone in the next carriage starts to sing.'];
 return ['EMPTY SEAT','They kept a place for everyone who went missing. By sunrise most of the seats are still empty.']
}
const stories=[
 ['THE LAST PASSENGER','An old man rides the same circle every night.',[
  ['train','SIT WITH LEV','Lev smooths a second ticket against his knee. My wife took the last train out of Prism. Sixteen years ago today. The clerk still owes me her change.','TAKE THE TICKET'],
  ['clerk','ASK THE PRISM CLERK',"The last box of unclaimed things. One hearing aid. A key. A transfer stamped Ministry Hospital. The discharge line is blank.",'FOLLOW THE TRANSFER'],
  ['archive','READ THE REGISTER','One entry in pencil. Ilse, died at 04:10. Next of kin notified. Below it someone has practised signing Lev’s name twenty times.','FOLD THE PAGE'],
  ['train','RETURN TO LEV','He looks past you at the other seat. Did she get somewhere warm?', ['TELL HIM THE TRUTH','For the first time in sixteen years he gets off at Cinder. He takes both tickets.',2],['SAY SHE MADE IT','At the next stop he buys a fresh ticket. You see him on the train every winter.',0]]
 ]],
 ['NO RETURN FLIGHT','A woman at departures has a letter for her daughter.',[
  ['ada','MEET ADA',"We fly separately now. She hates flying. If my flight drops off the board, promise you will take this envelope to Iris in Lumen.",'PROMISE'],
  ['sky','WATCH THE BOARD','A departure vanishes between two refreshes. Flight 713. No diversion. No arrival. The airline clerk insists they never sold a ticket.','TAKE A FLIGHT TO LUMEN'],
  ['iris','FIND IRIS',"It took me three cereal boxes to make this sign. I am thirty years old and covered in glitter. Did Mum send you?",'OPEN THE ENVELOPE'],
  ['pier','READ THE LETTER','It is a birthday card for every year until Iris turns fifty. The last one is blank.', ['WRITE THE LAST CARD','Iris knows your handwriting. She sends you a birthday card every year anyway.',1],['LEAVE IT BLANK','She saves that card for a year when she cannot stand another goodbye.',2]]
 ]],
 ['89.9','An impossible call interrupts the music.',[
  [1,'LISTEN TO THE RECEIVER','Between two records a voice asks for Eli. Nobody in Veyra knows that name. Your mother used to write it inside your shoes.','RECORD THE CALL'],
  ['home','LISTEN THROUGH THE WALL','Behind the wallpaper is a line to the flat next door. A pencil mark reads ELI, SIX YEARS OLD. A second mark, an inch higher, says LIN.','CALL LIN'],
  ['lin','TRACE THE REPLY',"We shared a room, Eli. They gave us new names. Your old one is number eighty nine on this tape. Take it to Nix.",'FIND NIX'],
  [0,'HAND OVER THE TAPE','Nix waits with her finger on the switch. Lin can hear you breathing.', ['SAY YOUR NAME ON AIR','Somebody calls the studio to ask if Eli still hates the crusts on his bread.',2],['KEEP THE NAME','You hear Lin close a window. For once the silence feels private.',1]]
 ]],
 ['YELLOW FLOWERS','There is a stem on your doorstep after every liberation.',[
  ['flowers','PICK UP THE FLOWERS','Under the petals is the ticket stub of a florist in Halo. On the back is a number. It matches the people still unaccounted for in Cinder.','KEEP THE STUB'],
  ['florist','SPEAK TO THE FLORIST',"Your father paid for eight deliveries. One every time a station came back. That was twelve years ago. I kept all eight ribbons.",'ASK ABOUT THE LAST ONE'],
  ['all','UNTIE THE LAST RIBBON','The ribbon is a hospital bracelet. Your father spent his last night recording the sound of the trains for you.','TAKE IT HOME'],
  ['home','SET THE VASE DOWN','Eight flowers, one for each voice. The water in the jar trembles when the U1 rolls by.', ['SHARE THEM WITH THE FAMILIES','By evening there is a yellow flower on every platform.',3],['KEEP THEM HERE','You learn how to press flowers between the pages of a timetable.',1]]
 ]],
 ['THE OTHER RUSHER','Somebody else is wearing the yellow jacket.',[
  [4,'REVIEW THE PHOTOGRAPH','The timestamp says you were in two places at once. The other helmet has a pink star scratched into its visor.','COPY THE FRAME'],
  ['archive','CHECK THE FOOTAGE','A woman in yellow passes a patrol. While every head turns, three families cross the square. She limps when she thinks nobody is looking.','FIND THE SECOND JACKET'],
  ['yu','MEET YU',"I wear scrubs by day. Tonight there are nine of us in yellow. You were just the first one they photographed. Meet me in Halo.",'TAKE THE SPARE HELMET'],
  ['yu','FACE THE CAMERAS','The whole plaza is waiting to see who steps into the light.', ['WALK OUT TOGETHER','Nine yellow jackets cross the square. Then ten. Then too many to count.',3],['CLAIM THE NAME','Yu returns the jacket folded over a chair. The pink star stays.',-1]]
 ]],
 ['ROOM 612 / 18+','Adults only. Sex work, blackmail and privacy.',[
  ['jo','MEET JO',"I've worked at Motel 612 for ten years. Someone's selling recordings of my clients. I want the tapes back. Ren kept a copy of the invoice by the lift in Prism.",'LISTEN TO JO'],
  ['clerk','COLLECT THE INVOICE',"Jo sent you? They billed it as housekeeping. Six months of rent paid in footage. Take this to Nel at the City Archive in Cinder. Ask for the consent forms.",'KEEP A COPY'],
  ['archive','FIND THE CONSENT FORMS',"Every signature belongs to the same official. Jo has gathered the other workers. She is waiting southeast of the Cinder U1 stairs.",'RETURN TO JO'],
  ['jo','GIVE JO THE FILE',"We can fight this with just the invoice. Leave the names out of it. Please.\nYour phone buzzes. A reporter offers 100 CR for the list.", ['LET JO LEAD','The workers buy the lease together. On the first night Jo sleeps until noon.',3],['TAKE THE MONEY','Jo changes her number. Your phone lights up with a deposit.',-3]]
 ]],
 ['LAST ORDERS / 18+','Adults only. Dependency, grief and a night at a bar.',[
  ['linn','SIT WITH LINN',"Eleven months sober today. I just wanted to sit somewhere he used to sit. Will you walk by the canal with me?",'ORDER TWO WATERS'],
  ['linn','VISIT THE CANAL',"That line in the concrete. That is how high the water came. I still get his electricity bills. Could you close his account at the archive?",'TAKE THE BILL'],
  ['archive','CLOSE THE ACCOUNT','They kept him legally alive to collect the rent. The clerk slides you a refund and a death certificate.','FIND LINN'],
  ['linn','LAST ORDERS',"Would you stay with me until the first train? No promises after that.", ['STAY WITH HER','At six she calls her brother herself. You go home smelling of coffee.',2],['GIVE HER THE ENVELOPE','She holds it against her ribs. Neither of you knows what to say.',0]]
 ]]
];
// Older saves contain the ending text, so recover the decision from that text.
function storyOutcome(i){
 const result=afterHoursSave().finished[i];
 if(!result)return null;
 const finale=stories[i][2].at(-1);
 return finale[4][1]===result?1:0
}
function storyPoint(id){
 if(typeof id==='number')return zones[id].contact;
 return storyCast[id]||{archive:archive().door,home:cityLinks[0],flowers:cityLinks[0],all:cityLinks[0],
  sky:cityLinks[4],pier:pierLinks[2],train:stations[0]}[id]
}
function storyPlace(id,step){
 if(typeof id==='number')return zones[id].name+' U1 / '+contacts[id][0];
 return {
  train:'U1 / car 02, left end, 20:00 to 05:00',home:'Cinder / sixth floor lift',
  flowers:'Cinder lift after first liberation',all:'Cinder lift with eight free districts',
  archive:'Cinder / City Archive entrance or 1F lobby',sky:'VEX / Sky Lounge entrance',pier:'Lumen / pier',
  jo:'Cinder U1 / Jo, southeast of the stairs',clerk:'Prism / Ren by the motel lift',
  ada:'VEX / Ada by check-in',iris:'Lumen / Iris in the square',lin:'Zenith U1 / Lin',
  florist:'Halo U1 / Ivo',yu:step===3?'Halo U1 / Yu':'Crucible U1 / Yu',
  linn:step===1?'Undertow U1 / Linn':'Cinder / Linn outside Redline'
 }[id]
}
function currentFile(){
 const s=afterHoursSave(),i=s.reading;
 if(i==null||s.finished[i])return null;
 const n=s.files[i]||0,[name,desc,list]=stories[i],line=list[n];
 return {i,n,name,desc,list,line,point:storyPoint(line[0])}
}
function startStory(i){
 const s=afterHoursSave();if(s.finished[i]||s.coda)return;
 s.reading=i;followFile()
}
function storyPreview(i){
 const s=afterHoursSave(),[name,desc,lines]=stories[i],step=s.files[i]||0,line=lines[step];
 return name+'\n'+(s.finished[i]||desc+'\n\n'+pad(step+1)+' / 04   '+line[1]+'\n'+storyPlace(line[0],step)+'\n\nSelect to start navigation. T hides or restores directions.')
}
function storyList(){
 const s=afterHoursSave(),f=currentFile();
 if(s.coda)return campaignPage();
 const options=stories.map(([title],i)=>[title,()=>{
  if(s.finished[i])devicePage(title,s.finished[i],[['ALL FILES',storyList]],storyList);
  else startStory(i)
 },s.finished[i]?'DONE':s.reading===i?'ACTIVE':pad(s.files[i]||0)+'/04']);
 if(f){
  options.push([pin?.episode?'HIDE ROUTE':'SHOW ROUTE',()=>pin?.episode?toggleRoute():followFile()],
   ['STOP FOLLOWING',()=>{clearFileRoute();delete s.reading;notify('STORY SAVED')}])
 }
 devicePage('AFTER HOURS',f?f.name+'\n'+f.line[1]+'\n'+storyPlace(f.line[0],f.n):'',options,phone,'files');
 if(f)choice=f.i
}
const filePin=f=>({text:f.line[1],point:f.point,episode:true,train:f.line[0]==='train'});
function clearFileRoute(){
 if(pin?.episode){pin=focus=null;gps=[];guidance=0}
 if(lastPin?.episode)lastPin=null;
 delete afterHoursSave().storyRoute
}
function restoreFileRoute(){
 const s=afterHoursSave();if(s.coda)return;
 const f=currentFile();if(!f)return;
 // Earlier saves only recorded the active file. Restore that lead too.
 lastPin=filePin(f);pin=s.storyRoute===false?null:lastPin;focus=null;gps=[];guidance=0
}
function followFile(){
 const f=currentFile();if(!f)return;
 track(filePin(f));
 notify(storyPlace(f.line[0],f.n),4)
}
function fileAction(){
 const s=afterHoursSave();if(s.reading==null||s.coda||av||room||car)return;
 const f=currentFile();if(!f)return;
 const key=f.line[0];
 let person;
 if(floorNow){
  if(floorNow.b.door!==f.point||floorNow.index!==0)return;
  person=floorNow.clerk;
  if(!person||!near(hero,person,56)||!clearLine(hero,person,3))return
 }else if(key==='train'){
  if(!rail?.aboard||hour()>=5&&hour()<20)return;
  person=coachRiders(0)[0];
  if(!near(hero,person,40)||!railSight(hero,person))return
 }else{
  if(rail||!near(hero,f.point,42)||!clearLine(hero,f.point,2))return;
  if(f.point.storyRole||typeof key==='number')person=f.point
 }
 if(key==='flowers'&&!run.open||key==='all'&&run.open!==255)return;
 if(person&&(person.down||person.hp===1||person.fear>0&&person.i==null))return residentAction(person);
 return {text:f.line[1],act:()=>{
  const [,title,body,...acts]=f.line;
  if(person)person.a=angle(person,hero);
  devicePage(title,body,acts.map((option,j)=>[typeof option==='string'?option:option[0],()=>{
   const hidden=s.storyRoute===false;
   clearFileRoute();
   if(f.i===1&&f.n===1){
    news('Flight 713 removed from the arrivals board. Relatives wait at Lumen.','newsAir');
    message('ADA','One of the envelopes has her old address. Iris waits by the main square in Lumen.')
   }
   if(f.i===2&&!f.n){deck.fx('intercept');airCue('ghostCall')}
   if(f.n===f.list.length-1){
    const [,result,value]=option;
    s.finished[f.i]=result;s.trust+=value;delete s.reading;
    const pay=f.i===5&&j?100:55;run.credits+=pay;message(f.name,result);finishJob(f.name,pay,'STORY COMPLETE');
    devicePage(f.name,result,[['CONTINUE',()=>{}]],null)
   }else{
    s.files[f.i]=f.n+1;moveStoryCast();
    const next=currentFile();stepDone(f.name,next.line[1],'NEW LEAD');
    message(f.name,next.line[1]+' / '+storyPlace(next.line[0],next.n));
    if(hidden){s.storyRoute=false;lastPin=filePin(next)}
    else followFile()
   }
  }]),null,'file');
  device.person=person
 }}
}
function paintEvidence(f){
 if(!f)return;
 const {i,n}=f;
 rect(0,0,382,115,ink);
 if(i===0){
  for(let j=0;j<2;j++){
   c.save();c.translate(118+j*140,54+9*j);c.rotate(j?.089:-.064);
   rect(-95,-39,190,78,j?'#dca571':'#b2d8d6');rect(-94,-31,188,12,ink);
   label('U1    /    NIGHT LINE',-84,-30,1.14,white);
   label(j?'ILSE':'LEV',-82,-6,2.1,ink);label(j?'04.10':'00.17',-82,17,1.33,ink);
   for(let j=0;j<17;j++)rect(32+j*3,-9,j%2+1,36,ink);
   c.restore()
  }
 }else if(i===1){
  label('DEPARTURES    /    VEX',18,12,1.46,gold);
  const flights=['NA 216    LUMEN       ON TIME','VL 713    LUMEN       BOARDING','KG 404    FROST       FINAL CALL'];
  for(let j=0;j<3;j++){
   const y=34+j*24;rect(13,y,356,22,'#20213e');
   if(j===1&&n&&T%5>1.3){label('----      ------      -------',21,y+6,1.48,pink);continue}
   label(flights[j],21,y+6,1.48,j===1?aqua:white)
  }
 }else if(i===2){
  label('LX / 89.9   PRIVATE TAPE',15,12,1.51,aqua);
  for(let j=0;j<86;j++){
   const m=3+abs(sin(j*.7+T*3)*cos(.44*j)+sin(T*8+j*.08))*18;
   rect(16+j*4,68-m,2,m*2,j<wrap(T*19,86)?aqua:'#524b76')
  }
 }else if(i===3){
  for(let j=0;j<8;j++){
   const x=42+j*42,y=41+12*sin(T*.45+j);
   line(x,y,x-5,102,'#27777d',3);
   for(let k=0;k<6;k++)circ(x+cos(k*TAU/6)*10,y+sin(k*TAU/6)*10,7,j<count(run.open)?gold:'#433953');
   circ(x,y,7,'#612e2f');glow(x,y,29,gold,j<count(run.open)?.29:.02)
  }
 }else if(i===4){
  c.save();c.beginPath();c.rect(0,0,382,115);c.clip();
  for(let j=0;j<12;j++)rect(j*36,49,22,9,'#454662');
  for(let j=0;j<6;j++)pedSprite({x:wrap(j*79-T*12,388),y:88+sin(j)*8,a:3.14,look:j,walk:T*9});
  const x=wrap(44*T,410)-14;
  sprite({...hero,x,y:43,a:0,gait:1,walk:T*13,attack:0,swing:0,fire:0,disguise:true});
  rect(x+3,41,4,4,pink);
  for(let j=0;j<37;j++)rect(0,j*3,382,1,'#84aded22');
  label('CAM '+pad(7+n)+'   /   '+watch(),11,9,1.37,white);rect(357,8,8,8,sin(T*4)>0?pink:ink);c.restore()
 }else if(i===5){
  rect(65,13,258,84,'#ded2bc');label('PRISM   /   HOUSEKEEPING',78,24,1.19,ink);
  for(let j=0;j<4;j++){rect(81,44+j*11,73+j*11,6,ink);rect(241,44+j*11,64,6,ink)}
  label('612',191,51,2.2,'#ac255e','center')
 }else{
  rect(0,80,382,33,'#472536');
  for(const x of [124,253]){
   rect(x-19,32,38,57,lilac);rect(x-17,33,34,52,'#172a46');rect(x-17,53,34,32,'#4080a3');
   rect(x-12,35,3,44,white);glow(x,75,46,aqua,.23)
  }
  circ(189,86,9,gold);circ(189,86,6,'#41233a')
 }
 rect(0,113,382,2,i===4?pink:aqua)
}
const communityNames=['OPEN MIC','NIGHT SCHOOL','ION AFTER HOURS','THE SEED BANK','SOUP KITCHEN','OPEN CINEMA','DANCE HALL','THE MISSING'];
const projects=['Bring a working microphone','Find the night class roster','Collect the club master tape','Bring the roof garden keys','Fetch the soup kettle','Collect a film reel','Find a pair of speakers','Bring the book of names'];
function communityPoint(z){return {x:z.x+361,y:z.stop.y+42}}
function communityAction(z){
 if(z.i>=8||!free(z))return;
 const s=afterHoursSave(),i=z.i,bit=1<<i,name=communityNames[i];
 if(s.project===i&&near(hero,z.shop,41)&&!s.carry)return {text:'COLLECT SUPPLIES',act:()=>{
  s.carry=true;goTo(communityPoint(z),name);stepDone(name,'RETURN','SUPPLIES READY');save()
 }};
 if(!near(hero,communityPoint(z),33))return;
 return {text:name,act:()=>{
  const done=!!(s.community&bit);
  devicePage(name,contacts[i][3]+'\n'+(done?'We put up a plaque for the missing. Your name is in the corner.':projects[i]+' from the clinic to open this space.'),[
   ...(done?[['BUY TEA  /  2 CR',()=>pay(2,()=>hero.hp=hero.maxHp)],['PLAY LOCAL RECORD',()=>listen(i+1)]]:
    s.project===i&&s.carry?[['OPEN THE DOORS',()=>{s.community|=bit;s.trust++;s.carry=false;delete s.project;run.credits+=65;finishJob(name,65,'NEW BUSINESS');news(name+' opens in '+z.name+'.')}]]:
    [['TRACK SUPPLIES',()=>{s.project=i;s.carry=false;goTo(z.shop,'PICK UP SUPPLIES')}]]),
   ['READ THE MEMORIAL',()=>devicePage('IN MEMORY',['Ada / Row 12','Ilse / Platform 2','Jae / Ward 3','Lei / Block B','Mo / Bay 8','Leif / Film 01','Van / Night shift','Ines / The square'][i]+'\nOne seat remains empty. Leave a flower here.',[['LEAVE A FLOWER',()=>{s.memorial=(s.memorial||0)|bit;notify('A MOMENT OF SILENCE')}]],null)]
  ],null)
 }}
}

