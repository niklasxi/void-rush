// Walkable small interiors use a separate local coordinate frame. The street
// player stays at the lift, so returning never invalidates a floor or train.
let room=null,rideCraft=null,dashView=false;
const cityLinks=[],pierLinks=[];
const flatNames=['TRACKSIDE 06','MOTEL 612','AURORA SUITE'];
const dyes=[gold,aqua,pink,'#a391fb','#ffffff','#72efa4'];
function coatPalette(){
 const [j,h,,fit]=afterHoursSave().look;
 const p=[suits[0],['#075958','#13b4b1','#baffff'],['#861238','#fc215f','#ffa1b4'],['#36246b','#9378f9','#e9d8ff'],['#656576','#c2c2d7','#ffffff']];
 return [...p[j].slice(0,3),['#11122b','#813630','#555b73','#22153b'][h],[aqua,gold,white,pink][h]]
}
function wearPack(){
 const [,,pack,fit]=afterHoursSave().look;
 if(fit)for(const d of [-1,1])rect(-9,d*8-2,9,3,fit===1?'#e4faff':'#1f162f');
 if(pack){
  rect(-13,-6,8,13,ink);rect(-12,-5,6,11,['',gold,'#544586',aqua][pack]);
  rect(-11,-3,3,7,ink);rect(-9,-1,2,3,pink)
 }
}
function linkCity(){
 if(cityLinks.length)return;
 const lift=(i,title,action,dx=-116,dy=2)=>{
  const p=stations[i];cityLinks.push({x:p.x+dx,y:p.y+dy,title,where:p.name,i,action})
 };
 for(const [i,t] of [0,2,3].entries())lift(t,flatNames[i],()=>openFlat(i));
 lift(0,'P / GARAGE',garageEntry,165,146);
 lift(8,'SKY LOUNGE',loungeEntry,-63,-52);
 for(const i of [0,2,5,7])lift(i,'ROOF '+pad(i+1),()=>openRoom('roof',i),-104,85);
 lift(4,'P / GARAGE',garageEntry,165,146);
 const docks=[[zoneDock(),'SOUTH QUAY'],[{x:2730,y:5694},'ECHO KEY'],[{x:7200,y:5150},'LUMEN'],[{x:-480,y:6620},'SOLACE']];
 for(const [p,title] of docks){
  const q=dockLanding(p);
  pierLinks.push({...q,title:title+' PIER',where:'FERRY',action:()=>pierPage(pierLinks.findIndex(d=>d.x===q.x&&d.y===q.y))})
 }
}
function extraAction(){
 if(floorNow)return;
 const s=afterHoursSave(),z=tileAt(hero);
 if(!car&&s.coda===1&&near(hero,cityLinks[0],38))return {text:'GO HOME',act:()=>openFlat(0)};
 for(const p of [...cityLinks,...pierLinks]){
  const parking=p.title==='P / GARAGE';
  if((!car||parking)&&near(hero,p,parking?57:29)&&clearLine(hero,p)){
   return {text:p.title,act:p.action}
  }
 }
 if(!car)return communityAction(z)
}
function realEstate(){
 const s=afterHoursSave();
 devicePage('KEY RING','Floor six is yours. Motel rent lasts one city day. The Aurora is a permanent purchase. Drive into a P bay to store or tune your vehicle.',
 [...flatNames.map((name,i)=>[name,()=>goTo(cityLinks[i],name),!i?'HOME':i===1?s.rent>s.minute?'RENTED':'12 CR':s.suite?'OWNED':'320 CR']),
 ...[cityLinks[3],cityLinks[9]].map(p=>[p.title,()=>goTo(p,p.title),p.where]),
 ['CLOSET',wardrobe],['PARKED / '+s.parking.length+' OF 4',()=>goTo(cityLinks[3],'GARAGE')]])
}
function wardrobe(){
 const s=afterHoursSave();
 const styles=[['CANARY','LAGOON','CRIMSON','ULTRAVIOLET','ICE'],['OBSIDIAN','EMBER','SILVER','PLUM'],['NONE','DISPATCH','CANVAS','LUMEN'],['SHELL','TRACK','DUSK']];
 devicePage('WARDROBE','Select a piece to cycle through your collection. The yellow jacket attracts attention.',styles.map((list,i)=>[['JACKET','HELMET','BACKPACK','OUTFIT'][i],()=>{s.look[i]=wrap(s.look[i]+1,list.length);wardrobe()},list[s.look[i]]]),room?null:realEstate,'outfit')
}
function openFlat(i){
 const s=afterHoursSave();
 if(!i||i===1&&s.rent>s.minute||i===2&&s.suite){
  s.home=i;openRoom('flat',i);
  if(!i&&s.coda===1)removeHelmet();
  return
 }
 const cost=i===1?12:320;
 devicePage(flatNames[i],i===1?'One night. Thin walls and a clean bed. The desk will hold your keys for 24 hours.':'Two floors above the smog. Wraparound glass, a private terrace and a console stereo. Ownership is permanent.',[
  [(i===1?'RENT':'PURCHASE')+' / '+cost+' CR',()=>pay(cost,()=>{if(i===1)s.rent=s.minute+1440;else s.suite=true;openFlat(i)})],['LEAVE',()=>{}]
 ],null)
}
function openRoom(kind,id=0){
 room={kind,id,x:240,y:196,a:-Math.PI/2,walk:0,mission:0,time:0};
 clearInput();deck.fx('door');transition=.28;save()
}
function leaveRoom(){
 if(room?.kind==='garage'&&garageVehicle){enterCar(garageVehicle);garageVehicle=null}
 room=null;transition=.25;clearInput();deck.fx('door');hero.inv=1;guidance=0;
 if(afterHoursSave().coda===2)goTo(stations[0],'LAST TRAIN');
 save()
}
function roomSpots(){
 const {id,kind}=room,s=afterHoursSave(),exit=[240,226,'STREET',leaveRoom,54,10];
 if(kind==='jail')return prisonSpots();
 if(kind==='roof')return [exit,[240,117,'H / HELICOPTER',()=>launchCraft('HELI',id),98,50]];
 if(kind==='garage')return [exit,[94,116,'PAINT SHOP',tuneCar,54,47],[383,116,'COLLECTION',retrieveCar,54,47],[240,132,'DISPATCH',jobBoard,68,35]];
 if(kind==='lounge')return [exit,[127,127,'FIRST CLASS',loungeEntry,66,34],[348,127,'FLIGHT DESK',flightJobs,61,34],[238,90,'COFFEE',()=>{hero.hp=hero.maxHp;notify('ESPRESSO')},61,26]];
 const left=[117,79,51][id],right=480-left;
 return [exit,[left+12,117,'BED',sleepPage,47,55],[right-8,157,'WARDROBE',wardrobe,38,34],
  [right-9,94,'TELEVISION',watchTV,61,25],[235,91,'BALCONY',()=>room.balcony=true,76,8],
  [left+14,186,'VINYL',recordPage,44,21],[239,154,'DECOR',decorate,49,24]]
}
function decorate(){
 const s=afterHoursSave();
 devicePage('FLOOR PLAN','Choose a furnishing or cycle the accent light. The music follows you onto the balcony.',
 [['FURNITURE',()=>{s.decor[0]=(s.decor[0]+1)%3;decorate()},['FUTON','SOFA','LEATHER'][s.decor[0]]],
 ['LAMP',()=>{s.decor[1]=(s.decor[1]+1)%dyes.length;decorate()},['AMBER','TEAL','ROSE','UV','ICE','MINT'][s.decor[1]]],
 ['RUG',()=>{s.decor[2]=(s.decor[2]+1)%3;decorate()},['BARE','WOVEN','PLUM'][s.decor[2]]],['FINISH',()=>{}]],null)
}
function sleepPage(){
 devicePage('SLEEP','Rest restores your health and moves the city clock. Next weather front / '+forecast(afterHoursSave().minute+127)+'.',
 [1,3,6,9,12].map(h=>['REST '+h+' HOURS',()=>passTime(h*60),watch(afterHoursSave().minute+h*60)]),null)
}
function recordPage(){
 devicePage('SIDE A','A little dust in the groove. Select a record to leave it on repeat.',
 [...tracks.map((t,i)=>[t.name,()=>listen(i),i===deck.id?'SPINNING':t.bpm+' BPM']),['CITY MIX',()=>tuneStation(0)]],null)
}
function watchTV(){
 room.tv=true;room.channel=0;room.tvTime=room.time;
 airCue(run.won?'newsSafe':'intercept')
}
function closestSpot(){
 let best,range=32;
 for(const s of roomSpots()){
  const d=hypot(max(0,abs(room.x-s[0])-s[4]*.5),max(0,abs(room.y-s[1])-s[5]*.5));
  if(d<range){best=s;range=d}
 }
 return best
}
function specialKey(k){
 if(k==='KeyE'){
  if(rideCraft)return landCraft();
  if(room.tv||room.balcony){room.tv=room.balcony=false;return}
  return closestSpot()?.[3]()
 }
 if(k==='KeyQ'){
  if(rideCraft){if(!rideCraft.path)rideCraft.goal=wrap(rideCraft.goal+1,rideCraft.list.length);return}
  if(room?.tv){room.channel=1-room.channel;airCue(room.channel?'djHi':run.won?'newsSafe':'intercept');return}
  return tuneStation((afterHoursSave().station+1)%channels.length)
 }
 keys[k]=true
}
function specialStep(dt){
 if(rideCraft)return craftStep(dt);
 const r=room;r.time+=dt;
 if(r.tv||r.balcony)return;
 const {x,y}=vec(),lo=r.kind==='flat'?[95,52,15][r.id]:18;
 if(x||y){r.a=atan2(y,x);r.walk+=dt*14}
 const spots=roomSpots();
 for(const [axis,step] of [['x',x],['y',y]]){
  const prev=r[axis];r[axis]=clamp(prev+dt*step*116,axis==='x'?lo+11:87,axis==='x'?469-lo:219);
  if(spots.some(([a,b,,,w,h])=>abs(a-r.x)<w/2+6&&abs(b-r.y)<h/2+6))r[axis]=prev
 }
 if(r.kind==='jail')prisonTick(dt)
}
function vista(x,y,w,h,pan=0,sun=0,railway=true){
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);
 const l=max(daylight(),sun),d=max(sun,dawnGlow()*.5),g=c.createLinearGradient(0,0,0,h);
 g.addColorStop(0,'#080d2c');g.addColorStop(.64,l>.5?'#756096':'#312950');g.addColorStop(1,'#e15478');rect(0,0,w,h,g);
 c.globalAlpha=l*.45;rect(0,0,w,h,'#7ae7ff');c.globalAlpha=1;
 if(d>0)glow(w*.64,h*.5,h*1.1,'#ff994a',d*.92);
 if(sun){const sy=h*(.84-sun*.54);circ(w*.64,sy,h*.17,'#ffffcd');glow(w*.64,sy,h*.45,'#ffd67f',sun)}
 else{circ(w*.78,h*.24,h*.092,'#ffd8eb');circ(w*.78+h*.04,h*.205,h*.092,'#46345d')}
 for(let a=0;a<3;a++){
  const R=prng(451+a*341),m=19+9*a;
  for(let i=0;i<Math.ceil(w/m)+2;i++){
   const u=wrap(i*m+pan*(.24+.32*a),m*(Math.ceil(w/m)+2))-m,b=h*(.16+a*.16+R()*.38);
   rect(u,b,m-2,h,['#333055','#211d41','#090e26'][a]);rect(u+3,b-4,m*.37,4,'#101327');
   if(i%4===0){
    rect(u+7,b-20,1,18,ink);rect(u+6,b-21,3,2,pink);glow(u+7,b-20,9,pink,.41);
    rect(u+1,b+3,2,h*.22,a?aqua:pink)
   }
   for(let j=3;j<m-4;j+=5)for(let k=b+5;k<h;k+=5)if(R()>.52)rect(u+j,k,3,1,R()>.4?'#6a99c9':'#efaa78');
  }
 }
 if(railway){
  const v=h*.91;
  for(let j=0;j<w;j+=120)rect(j+25,v,9,h,ink);
  rect(0,v,w,6,ink);rect(0,v+2,w,1,'#c68697');
  const lead=wrap(lineTime*96,w+734)-623;
  for(let i=0;i<5;i++){
   const u=lead+i*121;
   rect(u,v-20,119,19,'#101838');rect(u,v-19,119,2,aqua);rect(u,v-6,119,2,'#ac2559');
   for(let j=0;j<9;j++){rect(u+5+12*j,v-15,9,8,'#96dedc');if((i+j)%3===0)rect(u+9+12*j,v-12,3,5,ink)}
   if(i===4)glow(u+118,v-10,32,gold,.57)
  }
 }
 if(!sun)precipitation(0,0,w,h,pan);
 c.restore()
}
function trainWindows(x,w,pan){
 c.save();vista(x,54,w,106,pan*.45,0,false);
 for(let i=0;i<w+108;i+=108){rect(x+i,54,6,108,ink);rect(x+i,54,1,108,'#65aece')}
 rect(x,154,w,6,'#151326');c.restore()
}
const balconyRail=121;
const leaningPoses=['lean','leanHome'].map(id=>document.querySelector('#'+id));
function leanOnRail(){
 const frame=leaningPoses[afterHoursSave().coda===2?1:0];
 if(!frame.naturalWidth)return;
 // In both paintings the sleeves meet the rail at row 514 and soles at 1490.
 // Map those two points to the upscaled rail and deck, including its top lip.
 const top=(balconyRail+1.5)*H/vh,sole=600,scale=(sole-top)/(1490-514);
 c.save();c.translate(round(W*.27),top);c.scale(scale,scale);
 for(const [x,y,w,r,shade] of [[0,976,279,28,'#02031855'],[-148,976,70,12,'#030316db'],[142,976,70,12,'#030316db'],[-235,0,95,11,'#030315ca'],[235,0,95,11,'#030315ca']]){
  c.fillStyle=shade;c.beginPath();c.ellipse(x,y,w,r,0,0,TAU);c.fill()
 }
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.drawImage(frame,-512,-514);
 c.restore()
}
function balconyView(){
 const floorY=224,x=round(vw*.27),rail=balconyRail;
 tracksideView(room.id);
 // The railway is one layer beyond the rail. The deck and the Rusher are in front.
 for(let u=wrap(x-28,56)-56;u<vw;u+=56){
  rect(u,rail+4,5,floorY-rail-4,ink);rect(u,rail+5,1,floorY-rail-8,'#394060');
  rect(u-2,218,9,6,ink);rect(u-1,218,7,1,'#646683')
 }
 rect(0,rail,vw,7,ink);rect(0,rail,vw,1,lilac);rect(0,rail+2,vw,1,'#404268');
 rect(0,176,vw,3,ink);rect(0,176,vw,1,'#424064');
 for(let u=0;u<vw;u+=98){
  rect(u+5,rail,14,1,'#72deed');rect(u+38,rail,23,1,'#fa759e');
  rect(u+14,rail+4,4,2,'#565074');rect(u+16,rail+4,1,2,ink)
 }
 const pavement=c.createLinearGradient(0,floorY,0,vh);
 pavement.addColorStop(0,'#383555');pavement.addColorStop(.4,'#1b1d3d');pavement.addColorStop(1,'#08081c');
 rect(0,floorY,vw,vh-floorY,pavement);
 for(let u=-28;u<vw+80;u+=56)line(u,floorY,u+(u-vw/2)*.48,vh,'#0d0e25',1);
 for(const v of [232,245,264,287]){rect(0,v,vw,1,ink);rect(0,v+1,vw,1,'#39375a')}
 const rng=prng(612);
 for(let i=0;i<78;i++){
  const u=rng()*vw,v=floorY+rng()*27;
  rect(u,v,1+rng()*8,1,i%3?'#7b9ac747':'#b9659954')
 }
 glow(x-37,232,58,'#3274a6',.3);glow(x+36,227,48,'#bb276a',.26)
}
function paintRoom(){
 const r=room,{kind,id}=r,s=afterHoursSave(),flat=kind==='flat',color=flat?dyes[s.decor[1]]:kind==='jail'?pink:aqua;
 if(r.balcony)return balconyView();
 const lo=flat?[95,52,15][id]:18,w=480-lo*2;
 c.save();const k=min(1,vw/480);c.translate((vw-480*k)/2,(vh-260*k)/2);c.scale(k,k);
 if(r.tv){
  const state=!r.channel&&!run.won;
  bevel(50,22,380,211,state?pink:aqua,ink);
  if(state){c.save();c.translate(237,102);c.scale(.65,.65);directorPortrait(r.time%5);c.restore();plaque('ONE VOICE   /   VOSS',240,173,white)}
  else{vista(53,26,374,156);plaque('VEYRA LIVE',100,47,aqua)}
  rect(54,187,372,42,'#17152a');label('LIVE   /   '+watch(),62,192,1,pink);
  textLines(s.log[floor((r.time-r.tvTime)/7)%max(1,s.log.length)]||'No disruptions to night service. U1 every twelve minutes.',62,204,62,.89,white,10);
  for(let j=27;j<225;j+=3)rect(54,j,372,1,'#00001442');
  c.restore();return
 }
 if(flat){
  c.save();c.beginPath();c.rect(lo,1,w,76);c.clip();
  c.translate(lo,-9);c.scale(w/vw,.39);tracksideView(id);c.restore()
 }else vista(lo,1,w,88);
 rect(lo,77,w,149,'#22223c');
 for(let i=lo;i<lo+w-1;i+=15)for(let j=77;j<224;j+=15)rect(i,j,min(14,480-lo-i),14,(i+j)%2?'#2a2941':'#242339');
 // Keep the district sign and mast visible between the panes.
 for(let i=lo;i<480-lo;i+=flat?w*.176:56)rect(i,0,4,78,ink);
 rect(lo,72,w,7,ink);rect(lo,76,w,2,color);rect(lo,223,w,7,ink);rect(lo-5,0,7,228,ink);rect(lo+w-2,0,7,228,ink);
 roomBackdrop(r,lo,w);
 if(flat){
  if(s.decor[2]){rect(180,116,117,82,s.decor[2]===1?'#70504c':'#521c56');for(let j=0;j<10;j++)rect(187+j*11,119,1,75,'#e49c914d')}
  for(let j=0;j<count(s.flowers);j++){rect(169+j*3,98,1,9,'#54956f');circ(169+j*3,99+sin(j)*2,2,gold)}
  if(s.flowers)rect(168,106,26,3,'#accaff');
  if(!id){rect(100,148,34,4,'#594352');for(let j=0;j<3;j++)rect(106+j*8,143,4,6,['#9fbbb1',pink,'#b7b28a'][j])}
  else for(let j=0;j<4;j++)glow(lo+15+j*(w-30)/3,81,39,color,.28)
 }
 for(const [a,b,name,,dx,dy] of roomSpots()){
  const u=a-dx/2,v=b-dy/2;
  rect(u+3,v+4,dx,dy,'#060617a6');bevel(u,v,dx,dy,'#5b5779','#18172c');
  if(name==='BED'){rect(u+3,v+3,dx-6,dy-6,'#4e4b74');rect(u+8,v+6,30,11,'#aa9dbc');rect(u+4,v+20,dx-8,25,'#363052');rect(u+7,v+22,29,1,lilac)}
  else if(name==='VINYL'){circ(a-8,b,9,ink);circ(a-8,b,3,pink);rect(a+8,b-6,8,10,'#716986');line(a+8,b-6,a-3,b+1,white)}
  else if(name==='DECOR'){const col=['#4d5169','#af9d82','#7b3b55'][s.decor[0]];for(let i=-1;i<2;i++)bevel(a-7+i*14,b-8,13,15,col,col);rect(u,v,dx,4,color)}
  else if(name==='WARDROBE')for(let j=0;j<6;j++)rect(u+4+j*5,v+5,4,22,dyes[j]);
  else if(name==='TELEVISION'){rect(u+4,v+4,dx-8,dy-8,run.won?aqua:pink);label(run.won?'FREE':'VOSS',a,b-3,1,ink,'center');glow(a,b,37,color,.41)}
  else if(kind==='roof'&&name!=='STREET'){circ(a,b,24,gold);circ(a,b,22,ink);label('H',a,b-12,3.8,white,'center')}
  else {rect(u,v,dx,2,color);label(name,a,b-3,min(.93,dx/(name.length*6.9)),white,'center')}
 }
 if(kind==='garage')for(let i=0;i<s.parking.length;i++)autoSprite({...s.parking[i],x:92+98*i,y:175,a:0,hull:6});
 if(kind==='jail')drawPrison();
 glow(lo+20,96,98,color,.27);glow(lo+w-30,180,90,color,.17);
 sprite({...hero,...r,kind:-1,gait:vec().x||vec().y?1:0,attack:0,swing:0,fire:0});
 roomOverlay(r);
 c.restore()
}
function specialWorld(){
 c=scene.getContext('2d');c.save();rect(0,0,vw,vh,ink);
 if(room)paintRoom();else drawCraft();
 c.restore();c=ctx;c.imageSmoothingEnabled=false;c.drawImage(scene,0,0,W,H);
 if(room?.balcony){
  leanOnRail();
  c.save();c.globalAlpha=.52;precipitation(0,0,W,H,61);c.restore()
 }
 if(mode!=='play')return;
 const r=room,txt=r?r.kind==='flat'?flatNames[r.id]:r.kind==='jail'?'BLOCK 09':r.kind==='roof'?'ROOF '+pad(r.id+1):r.kind.toUpperCase():rideCraft.kind;
 slashbar(12,21,264,53,'#08071cf2');label(txt,34,39,2.1,aqua);
 phoneHud();musicBar(13,H-64,234);iconButton(W-40,44,'pause');
 if(r?.tv){btn(W/2-158,120,316,320,()=>specialKey('KeyQ'))}
 const prompt=r?r.balcony?'BACK INSIDE':r.tv?'OFF    /    Q CHANNEL':closestSpot()?.[2]:craftPrompt();
 if(prompt){const w=min(368,W-20);slashbar(W/2-w/2,H-103,w,38,ink);label('E   /   '+prompt,W/2,H-90,1.53,gold,'center');btn(W/2-w/2,H-110,w,52,()=>specialKey('KeyE'))}
 if(noticeTime>0||r?.kind==='jail'){
  const msg=noticeTime>0?notice:prisonHint();
  slashbar(W/2-268,118,536,32,ink);label(msg,W/2,129,min(1.45,514/(msg.length*6.6)),gold,'center')
 }
 if(rideCraft)craftInstruments();drawCompletion()
}

