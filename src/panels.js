const menuList=()=>[run.played?'CONTINUE':'ENTER CITY','PIRATE RADIO','FIELD GUIDE','SETTINGS',...(run.played?['NEW GAME']:[])];
const pauseList=['RESUME','CITY MAP','PIRATE RADIO','FIELD GUIDE','SETTINGS','SAVE AND QUIT'];
const prefs=['volume','sfx','blood','shake','armor','rain','voices','captions','privateRooms'];
let radioGroup=0,previous='menu',mapType=0;
function textLines(str,x,y,limit,s,col,lineH){
 let row='';
 for(const part of str.toUpperCase().split(' ')){
  if(row.length+1+part.length>limit){label(row,x,y,s,col);row='';y+=lineH}
  row+=(row?' ':'')+part
 }
 label(row,x,y,s,col);return y+lineH
}
function musicBar(x,y,w=259){
 slashbar(x,y,w,42,'#070419e9');
 eq(x+19,y+11,deck.active?aqua:lilac);
 if(data.mute)line(x+18,y+31,x+47,y+11,pink,3);
 const name=tracks[deck.id].name,scale=min(1.71,(w-92)/(6.6*name.length));
 label(name,x+57,y+21-scale*3.5,scale,data.mute?lilac:white);
 label('>',x+w-18,y+14,1.66,aqua,'right');
 btn(x,y,w,43,()=>openPanel('radio'))
}
function title(){
 sky();
 const x=titleMark();
 menuList().forEach((txt,i)=>menuItem(x-2,355+i*49,337,i,txt,select));
 footer(x);
 if(W>935||touchMode){
  const u=x+(touchMode?191:360);
  label(touchMode?'INTRO':'I   INTRO',u,669,1.66,aqua);btn(u-8,650,112,48,arrive)
 }
 musicBar(W-390,23);iconButton(W-99,44,'sound');iconButton(W-48,44,'full');scans()
}
function heading(name,sub){
 sky();
 let g=c.createLinearGradient(0,0,W*.9,0);g.addColorStop(0,'#03031af7');g.addColorStop(.61,'#04031ae9');g.addColorStop(1,'#07021956');rect(0,0,W,H,g);
 let x=clamp(W*.077,40,138);
 loud(name,x+6,60,6.6,white);label(sub,x,132,1.77,aqua,'left',.2,1.75);
 iconButton(W-99,44,'sound');iconButton(W-48,44,'full');return x
}
function closeButton(x=43,y=641){
 rect(x,y,148,42,'#12122fee');label('< BACK',x+21,y+13,2.12,white);btn(x,y,148,42,back)
}
function pages(){
 if(mode==='how'){
  const x=heading('FIELD GUIDE','THE DIRECTORATE HAS CUT THE CITY FEED.');
  textLines('Free all eight district radios in any order. Take the Ministry in Axiom and broadcast the names Voss buried.',x,181,54,1.76,white,23);
  let rows=touchMode?[
   ['LEFT STICK','Move or drive'],['RIGHT STICK','Aim and fire'],['RUSH','Dash through Wardens'],['USE','Talk, help, drive or repair'],['U1','Walk up to leave the train'],['MAP','Pin a street destination'],['RELAY','Clear Wardens and tap Use'],['RADIO','Pick your music from Pause']
  ]:[
   ['WASD','Move or steer a car'],['MOUSE','Aim   /   LMB fire   /   RMB slash'],['SPACE','Rush through Wardens or brake'],['E','Talk, help, drive, repair or swap'],['U1','Walk between cars. Exit at doors.'],['TAB  /  T','Map  /  toggle route'],['RELAY','Clear Wardens and press E at radio'],['Q  /  M','Next song  /  mute   F fullscreen']
  ];
  rows.forEach(([a,b],i)=>{label(a,x,276+i*41,2,aqua);label(b,x+151,276+i*41,1.84,white)});
  label('N   NIGHT NOTES   /   V   VEX   /   TAB THEN R FOR REGION',x,608,1.55,gold);
  closeButton(x)
 }else if(mode==='settings'){
  const x=heading('SETTINGS','PREFERENCES  /  SAVED ON THIS DEVICE');
  const val=[data.volume+' / 10',data.sfx+' / 10',['OFF','LOW','FULL'][data.blood],...['shake','armor','rain'].map(k=>data[k]?'ON':'OFF'),data.voices+' / 10',data.captions?'ON':'OFF',data.privateRooms?'ON':'OFF'];
  ['MUSIC','SOUND FX','BLOOD','SHAKE','EXTRA ARMOR','RAIN','VOICES','AMBIENT CAPTIONS','HOTEL VOICES','BACK'].forEach((s,i)=>menuItem(x,169+i*46,484,i,s,select,true,val[i]));
  label(touchMode?'TAP A ROW TO CHANGE':'LEFT / RIGHT TO CHANGE',x,646,1.67,lilac)
 }else if(mode==='radio'){
  const [name,first,end]=radioGroups[radioGroup],x=heading('PIRATE RADIO','89.9 FM    /    '+(radioLock?'TRACK LOCKED':'CITY MIX')+'    /    '+tracks.length+' RECORDINGS');
  const right=min(x+515,W-120);
  rect(x,173,right-x+60,42,'#191332');label('<',x+16,185,2.2,aqua);
  label(name,(x+right)/2+30,185,2.3,white,'center');label('>',right+26,185,2.2,aqua);
  btn(x,170,86,46,()=>group(-1));btn(right-23,170,84,46,()=>group(1));
  for(let n=first;n<end;n++){
   const k=n-first,y=226+38*k,sel=k===choice,col=sel?ink:n===deck.id?aqua:white;
   if(sel)slashbar(x,y,right-x+60,35,gold);
   label(pad(k+1),x+18,y+10,1.73,sel?ink:lilac);
   label(tracks[n].name,x+79,y+10,2.06,col);
   if(n===deck.id)eq(right-108,y+8,col);
   label(tracks[n].bpm+' BPM',right+36,y+11,1.68,col,'right');btn(x,y,right-x+60,36,()=>select(k),k)
  }
  const i=end-first;
  menuItem(x,622,316,i,'CITY MIX',select,true,radioLock?'':'ON');closeButton(right-90,622);
  if(W>1030){
   const u=x+650,s=min(316,W-u-46),bands=deck.spectrum();
   for(let j=0;j<40;j++){
    const v=bands?bands[floor(1+j*j*.24)]/255:.19+.18*sin(T*3+j*.26);
    rect(u+j*s/40,443,s/40-2,-5-v*158,j%5===0?pink:aqua)
   }
   label('NOW PLAYING',u,468,1.65,aqua);loud(tracks[deck.id].name,u+4,499,min(3,s/107),white)
  }
  label('LEFT / RIGHT   CHANGE TAPE',x,683,1.43,lilac)
 }else if(mode==='confirm'){
  const x=heading('NEW GAME','RESET YOUR SAVED CITY AND START AGAIN?');
  menuItem(x,265,365,0,'CANCEL',select);menuItem(x,329,365,1,'RESET CITY',select)
 }
 scans()
}
function mapOptions(z){
 if(z.i>=9)return [...regionOptions(z),...caseOptions(z)];
 let options=[{point:z.gate,text:z.m.title}];
 if(!z.i)options.push({point:blockGate,text:'BLOCK 09',hint:'North ring, above Cinder. Visit on foot to meet the inmates. No active pursuit.'});
 const ramp=cityLinks.find(p=>p.title==='P / GARAGE'&&p.i===z.i);
 if(ramp)options.push({point:ramp,text:'P / GARAGE',hint:'Drive north into the striped ramp. Four shared spaces. No heat.'});
 if(run.cell){
  if(!z.i)options.push({point:redline().door,text:'THE HOLLOW',hint:'Walk through the 89.9 sign at the back of Redline in Cinder.'});
  for(let i=0;i<cellJobs.length;i++){
   if(!onJob(i)&&!(run.cell.ready&1<<i))continue;
   const dest=cellGoal(i);
   if(dest.point===z.stop||!z.i&&(dest.point===redline().door||dest.point===archive().door))
    options.push({...dest,text:cellJobs[i].title})
  }
 }
 if(z.stop)options.push({point:z.stop,text:'U1  /  '+z.name},{point:z.contact,text:'FIND '+z.contact.name},{point:z.shop,text:'NIGHT CLINIC'});
 if(z.tape&&!(run.tapes&1<<z.i))options.push({point:z.tape,text:'LOST TAPE'});
 options.push(...caseOptions(z));
 for(const b of z.structures)if(b.door)options.push({point:b.door,text:b.title+'  '+b.high+'F'});
 return options
}
function cityMap(){
 const w=min(1140,W-56),x=(W-w)/2,sz=min(w*.627,546*WX/(WY+508)),u=x+sz+29,sz2=x+w-u,k=sz/WX,top=111+(552-(WY+508)*k)/2+508*k;
 rect(0,0,W,H,'#06071df4');
 loud('VEYRA',x+6,48,5.9,white);label(sz<545?'U1':'U1  /  ORBITAL LINE',x+215,65,1.68,aqua);
 label(count(run.open)+' / 8 ON AIR',x+w,65,1.83,gold,'right');
 rect(x,101,w,2,'#36374e');
 const q=p=>p===uRail?[x+sz-67,top+1980*k]:[x+p.x*k,top+p.y*k],player=rail?stations[rail.i]:floorNow?floorNow.b.door:hero;
 for(let z of zones){
  const [a,b]=q(z),xx=DX*k,yy=DY*k,selected=z.i===choice,col=free(z)?aqua:z.color;
  rect(a,b,xx-2,yy-2,selected?'#39254c':'#10122b');
  for(let f of [...z.structures,z.site]){const [r,t]=q(f);rect(r,t,f.w*k,f.h*k,selected?'#79516d':'#292947')}
  line(a+xx*.286,b,a+xx*.286,b+yy,'#0a0a20',9);line(a,b+yy*.546,a+xx,b+yy*.546,'#090b21',9);
  if(selected){c.strokeStyle=gold;c.lineWidth=2;c.strokeRect(a+2,b+2,xx-5,yy-5)}
  btn(a,b,xx-1,yy-1,()=>{if(choice!==z.i)mapType=0;choice=z.i;deck.fx('tap')})
 }
 for(const i of stopOrder){
  const [a,b]=q(stations[i]),[d,e]=q(stations[nextStop(i)]);
  line(a,b,d,e,'#080620',9);line(a,b,d,e,'#397bff',5)
 }
 for(let z of zones){
  const [a,b]=q(z),big=W>1000,sc=big?1.77:1.28;
  if(z.stop){
   const [r,t]=q(z.stop);
   circ(r,t,9,'#0b1132');circ(r,t,6,free(z)?aqua:white);
   if(run.picked&1<<((z.i+7)%8))label('!',r+10,t-22,2,gold)
  }
  const [r,t]=q(z.goal);rect(r-4,t-4,9,9,free(z)?aqua:pink);
  const mid=a+DX*k*.5,low=b+DY*k*.78;
  rect(mid-DX*k*.44,low-6,DX*k*.88,sc*7+13,'#0a0922ed');label(z.name,mid,low,sc,z.i===choice?gold:free(z)?aqua:white,'center');
 }
 blockMapIcon(q,k,true);
 for(const p of cityLinks)if(p.title==='P / GARAGE'){
  const [a,b]=q(p);rect(a-7,b-8,15,16,ink);label('P',a,b-6,1.6,aqua,'center')
 }
 const [vx,vy]=q(uRail);
 line(vx,vy,x+sz,vy,aqua,4);circ(vx,vy,7,white);
 rect(vx-55,vy-37,123,27,'#123b54');label('A9   VEX  >',vx+5,vy-31,1.61,aqua,'center');
 btn(vx-57,vy-41,126,56,()=>{bigMap=true;choice=9;mapType=0});
 for(const i of stopOrder){
  const r=timetable(i);
  if(r.t<0||r.t>=interval)continue;
  const [a,b]=q(stations[i]),[d,e]=q(stations[nextStop(i)]);
  const m=r.offset/spacing;
  rect(a+(d-a)*m-6,b+(e-b)*m-3,12,6,aqua)
 }
 let [a,b]=q(player);
 a=clamp(a,x+8,x+sz-8);b=clamp(b,top+blockSite.y*k,top+WY*k-8);
 if(rail?.aboard&&ride.offset>0){
  const [dx,dy]=q(stations[nextStop(rail.i)]);a+=(dx-a)*ride.offset/spacing;b+=(dy-b)*ride.offset/spacing
 }
 circ(a,b,11+3*sin(T*4),'#ffc20065');circ(a,b,7,ink);circ(a,b,5,gold);
 atlasToggle(x+sz-137,54);
 destinationCard(zones[choice],q,u,sz2,x)
}
function destinationCard(z,q,u,sz2,x){
 const opts=mapOptions(z);mapType=wrap(mapType,opts.length);
 const tip=opts[mapType],[mx,my]=q(tip.point);c.strokeStyle=gold;c.lineWidth=2;c.beginPath();c.arc(mx,my,10+sin(5*T)*2,0,TAU);c.stroke();
 const small=sz2<293;
 label(z.i>=9?'REGION   /   '+z.code:z.i===8?'CORE  /  ROAD ONLY':'U1   /   '+pad(z.i+1),u,135,1.74,z.color);
 loud(z.name,u+3,174,min(4.2,sz2/(7*z.name.length)),white);
 label(z.i>=9?z.subtitle:free(z)?'FREE SIGNAL':'DIRECTORATE',u,224,1.73,free(z)?aqua:pink);
 textLines((tip.hint?.length>108?tip.hint.slice(0,104)+'...':tip.hint)||(run.won?'Voss is off the air. The streets are yours.':run.open===255?'Take the Ministry in Axiom. Send the final broadcast.':'Clear the Wardens at each relay. Broadcast to free the district.'),u,266,small?21:30,small?1.46:1.66,lilac,20);
 label('DESTINATION',u,369,1.55,aqua);
 rect(u,398,sz2,44,'#1c1b3d');
 label('<',u+8,411,2,aqua);label('>',u+sz2-13,411,2,aqua,'right');label(tip.text,u+sz2*.5,413,min(1.82,(sz2-49)/(6.6*tip.text.length)),white,'center');
 btn(u,398,sz2/2,44,()=>mapType--);btn(u+sz2/2,398,sz2/2,44,()=>mapType++);
 slashbar(u,457,sz2,45,gold);label('SET WAYPOINT',u+sz2/2,472,2.1,ink,'center',.5);btn(u,453,sz2,53,()=>select(choice));
 label(pin?'HIDE ROUTE':lastPin?'RESUME ROUTE':'ROUTE OFF',u,523,1.65,pin||lastPin?gold:lilac);
 if(pin||lastPin)btn(u,510,sz2,37,()=>{toggleRoute();resume()});
 label('COURIER  '+count(run.sent)+'/8',u,577,1.69,white);label('TAPES    '+count(run.tapes)+'/8',u,603,1.69,white);
 label(touchMode?'TAP A DISTRICT':'â†‘ â†“  DISTRICT    < >  TARGET    ENTER  PIN',x,675,W>890?1.62:1.4,aqua);closeButton(u,652);
}
function overlay(){
 if(mode==='map'){if(av)airChart();else if(bigMap)regionalMap();else cityMap();return}
 if(mode==='talk'){
  const width=min(823,W-56),x=(W-width)/2,y=212;
  rect(0,0,W,H,'#05051c66');rect(x,y,width,458,'#070720f7');rect(x,y,width,4,coats[talk.p.look]);
  if(talk.p.name==='NIGHT NOTES'){
   rect(x+31,y+16,57,73,'#151834');rect(x+34,y+19,51,67,'#28516a');rect(x+36,y+20,47,63,'#0c182e');
   for(let j=0;j<4;j++){
    rect(x+41,y+35+j*10,3,3,j?lilac:aqua);rect(x+48,y+35+j*10,16+j%3*5,2,j?lilac:aqua)
   }
   rect(x+56,y+23,9,2,white);rect(x+53,y+77,14,2,aqua);glow(x+58,y+49,45,aqua,.29)
  }else portrait(talk.p,x+18,y+15);
  loud(talk.p.name,x+122,y+31,3.35,white);
  label(talk.p.name==='NIGHT NOTES'?'VEYRA   /   LOCAL LEADS':av||talk.p.air?'NIGHT AIR   /   '+(av?.zone==='cabin'?'CABIN':'VEX'):talk.p.cell!=null?'THE HOLLOW   /   '+(talk.p.cell===3?'QUARTERMASTER':'RESISTANCE'):talk.p.i!=null?'RESISTANCE   /   '+zones[talk.p.i].name:talk.p.name.includes('MOSS')?'NIGHT CLINIC':'RESIDENT   /   '+(rail?stopZone(rail.i):tileAt(hero)).name,x+121,y+69,1.47,coats[talk.p.look]);
  textLines(talk.msg,x+30,y+103,floor((width-58)/11.9),1.78,lilac,23);
  talk.options.forEach(([s],i)=>menuItem(x+26,448+i*52,min(width-78,532),i,s,select,true));
  return
 }
 rect(0,0,W,H,'#06041bd6');
 if(mode==='dead'){
  loud('SIGNAL LOST',W/2,275,7.8,pink,'center');
  label('SHELTER  /  '+stations[run.station].name,W/2,361,2,aqua,'center');
  label(touchMode?'TAP TO RETURN':'R  /  CLICK TO RETURN',W/2,422,2.25,white,'center');btn(0,0,W,H,retry)
 }else if(mode==='victory'){
  loud('ON AIR',W/2,168,10,gold,'center');
  label('THE CITY HEARS THE NAMES OF THE MISSING.',W/2,296,2.06,white,'center');
  label('VOSS GOES SILENT. ONE BY ONE THE WINDOWS LIGHT UP.',W/2,340,1.83,aqua,'center');
  label('8 / 8 DISTRICTS   +   '+count(run.sent)+' DELIVERIES',W/2,399,1.84,lilac,'center');
  menuItem(W/2-195,491,390,0,'GO HOME',resume)
 }else{
  loud('PAUSED',W/2,83,7.7,white,'center');
  label('VEYRA  /  '+(rail?stations[rail.i].name:tileAt(hero).name)+'  /  '+count(run.open)+' ON AIR',W/2,172,1.97,aqua,'center');
  pauseList.forEach((s,i)=>menuItem(W/2-196,226+i*56,392,i,s,select));
  musicBar(W/2-129,606);iconButton(W-99,44,'sound');iconButton(W-48,44,'full')
 }
 scans()
}
// Tiny palette-swapped portraits for the dialogue strip.
function portrait(p,x,y){
 const i=p.look,col=coats[i],hair=['#202341','#26233e','#6b1a50','#332855','#52324a','#30374e','#42234a','#392151'][i];
 const skin=['#ee927c','#a35c51','#e89d87','#a96148','#b06a5d','#ffae93','#d5826a','#c7745d'][i];
 const shade='#814157',lit='#ffcb99',rim=['#25d1f6','#8c9fde','#ff3775','#d7bfd4','#a7de67','#ffdc9e','#b08bfa','#ff7991'][i];
 c.save();c.translate(x,y);c.scale(3,3);
 rect(0,0,27,27,'#181632');rect(1,1,25,25,col+'62');
 for(let y=2;y<26;y+=3)rect(1,y,25,1,'#0c113664');
 const r=(a,b,w,h,k)=>rect(a,b,w,h,k);
 r(8,3,11,1,ink);r(5,5,16,13,ink);r(6,4,14,2,ink);r(4,8,2,8,ink);
 r(8,15,12,4,ink);r(9,18,10,5,ink);r(10,18,7,5,shade);
 r(5,9,15,7,shade);r(8,6,12,10,skin);r(9,15,10,3,skin);r(11,17,7,3,skin);
 r(8,8,3,9,shade);r(11,15,2,3,shade);r(16,12,1,3,lit);r(15,14,2,1,shade);r(19,9,1,6,lit);
 r(13,16,4,1,ink);r(14,17,2,1,lit);
 r(10,9,4,1,ink);r(17,9,3,1,ink);
 if(i===1||i===3||i===6){
  r(7,10,14,4,ink);r(11,10,9,1,aqua);r(12,11,2,2,'#2188a9');r(18,11,2,1,white)
 }else{
  r(11,11,3,1,ink);r(17,11,3,1,ink);if(wrap(T+i,4)>.12){r(12,12,2,1,milk);r(18,12,2,1,milk)}
  r(9,11,1,4,col);r(10,14,2,1,col)
 }
 r(6,5,14,3,hair);r(5,7,4,7,hair);r(7,4,10,3,hair);
 if(i%3===0){r(7,4,10,2,rim);r(6,6,7,2,rim);r(6,8,4,2,rim);r(6,9,2,3,rim);r(13,3,6,2,rim);r(16,5,5,1,rim)}
 else if(i%3===1){r(7,3,12,3,col);r(5,5,16,2,col);r(6,7,17,1,ink);r(12,6,11,1,white);r(7,4,3,1,milk)}
 else{r(4,6,4,15,hair);r(6,3,11,3,rim);r(4,6,11,2,rim);r(5,8,4,1,rim);r(4,8,1,11,rim);r(17,5,2,3,rim);r(19,6,2,3,rim)}
 r(5,11,3,5,ink);r(5,12,2,3,col);r(6,16,1,2,gold);
 r(5,21,16,5,ink);r(3,23,21,3,ink);r(3,24,19,2,col);r(7,19,3,4,col);r(9,21,3,4,col);r(18,20,2,4,col);r(12,23,5,3,hair);
 r(8,20,1,2,white);r(15,25,2,1,white);r(1,1,6,1,col);r(1,1,1,6,col);r(20,25,6,1,col);r(25,20,1,6,col);
 c.restore()
}
