// The last shot uses the animated title carriage, down to its pane stencils.
let film=null;
function beginCoda(){
 const s=afterHoursSave();s.ending=ending();s.coda=1;s.station=0;s.minute+=wrap(311-s.minute,1440);
 s.debrief=s.ending[1];s.prompted=false;endCityEvent();news('All eight stations are back on the air.');
 message('NIX','Go home. There is a clean shirt by the window.');radioLock=false;onAir=[];
 if(run.won&&mode==='play'){goTo(cityLinks[0],'GO HOME');save()}
}
function startFilm(act,line){
 film={act,t:0,line};mode='film';choice=0;clearInput();deck.dim(false)
}
function removeHelmet(){startFilm(6,'For a few seconds the city is quiet. Even the tracks have stopped humming.')}
function endRide(){
 startFilm(7,afterHoursSave().ending?.[1]||ending()[1]);radioLock=false;deck.play(0,true);
}
function filmKey(k){
 if(!film||!['Enter','KeyE','Escape','Space'].includes(k))return;
 const s=afterHoursSave(),act=film.act;
 film=null;resume();transition=.43;
 if(act===6){s.coda=2;leaveRoom();message('NIX','The last train. Sit down this time.')}
 if(act===7){
  s.coda=0;s.dawn=true;s.minute=floor(s.minute/1440)*1440+395;
  toStreet(0);finishJob('VEYRA','FREE','AFTER THE DAWN')
 }
 save()
}
// The three paintings share the same boot positions in the 1024 x 1536 frame.
// Composite after the city upscale so the fine outlines survive at display resolution.
const rusherPoses=['balcony','lift','home'].map(id=>document.querySelector('#'+id));
function backView(pose,x,y,h){
 const frame=rusherPoses[pose];
 if(!frame.naturalWidth)return;
 const scale=h/1506;
 c.save();c.translate(round(x),round(y));c.scale(scale,scale);
 for(const [u,v,w,r,shade] of [[0,0,303,32,'#02031845'],[-164,-30,81,12,'#030316db'],[124,-5,115,13,'#030316e6']]){
  c.fillStyle=shade;c.beginPath();c.ellipse(u,v,w,r,0,0,TAU);c.fill()
 }
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.drawImage(frame,-442,-1506,1024,1536);
 c.restore()
}
function helmetScene(t){
 // Three cuts on the same axis. Pull back to the full silhouette with his face hidden.
 const pose=t<3.15?0:t<4.8?1:2;
 const push=data.shake?eased((t-1)/5.5):1;
 const zoom=1.05-.05*push;
 c.save();c.translate(W/2,234);c.scale(zoom,zoom);c.translate(-W/2,-234);
 c.drawImage(scene,0,0,W,H);
 backView(pose,W*.44,553,467);
 c.restore()
}
function paintFilm(dt){
 const f=film;f.t+=dt;
 const t=f.t,a=f.act,dur=a===7?48:a===6?10:7.6;
 c=ctx;c.save();rect(0,0,W,H,ink);
 if(a===7){
  const sun=eased((t-4)/18);
  sky(sun);
  c.save();c.globalCompositeOperation='screen';glow(W*.64,H*.42,H*.61,'#ff9944',sun*.32);c.restore();
  const shade=c.createLinearGradient(0,0,W*.54,0);
  shade.addColorStop(0,'#00031be8');shade.addColorStop(.59,'#00031b91');shade.addColorStop(1,'#00031b00');
  rect(0,0,W*.54,H,shade);
  const lines=[
   [afterHoursSave().ending?.[0]||ending()[0],f.line],
   ['VOID RUSH','A city of eight voices.'],
   ['THE HOLLOW','Nix   /   Sol   /   Uma   /   Miro'],
   ['THE NIGHT SHIFT','Eve   /   Fen   /   Kit   /   Yara'],
   ['ORIGINAL SCORE','Leerfahrt   /   89.9 FM'],
   ['U1   /   06.35','For everyone who waited.']
  ];
  for(let i=0;i<lines.length;i++){
   const y=H-22-t*22+i*144;
   if(y<55||y>H-42)continue;
   c.globalAlpha=clamp(min(y-55,H-42-y)/60,0,1);
   label(lines[i][0],W*.063,y,2.18,gold);
   textLines(lines[i][1],W*.063,y+32,32,1.48,white,21)
  }
  c.globalAlpha=1
 }else{
  c=scene.getContext('2d');c.save();rect(0,0,vw,vh,ink);
  const x=vw/2;
  if(a===6){c.save();c.translate(0,-16);tracksideView(0);c.restore()}
  else vista(0,0,vw,241,-t*11,0,a!==4);
  if(a===6){
   for(const u of [-174,-71,96,174]){rect(x+u,0,9,242,ink);rect(x+u,0,1,242,lilac)}
   rect(0,205,vw,50,'#191933');rect(0,204,vw,3,'#665364');
   for(let j=0;j<8;j++){rect(x+96+j*3,194+sin(j)*7,1,25,'#4e8d6a');circ(x+96+j*3,193+sin(j)*7,3,gold)}
   glow(x+109,205,44,gold,.34)
  }else if(a===2){
   c.save();c.translate(x+70,124);c.rotate(-.08);c.scale(1.3,1.3);
   bevel(-57,-35,114,70,'#64567e','#151331');rect(-49,-29,98,43,'#ecd696');rect(-49,-14,98,10,'#ca4d33');
   label('89.9   /   THE HOLLOW',0,-25,.67,ink,'center');
   for(const d of [-1,1]){
    c.save();c.translate(26*d,3);circ(0,0,10,ink);c.rotate(-t*1.6);
    for(let j=0;j<6;j++){rect(-1,4,2,3,white);c.rotate(1.047)}c.restore()
   }
   rect(-15,-3,30,11,ink);for(let i=0;i<5;i++)rect(-12+i*5,0,3,4,aqua);
   poly([-40,34,-32,20,32,20,40,34],'#383354');c.restore()
  }else if(a===3){
   c.save();c.translate(x+60,108);c.scale(.79,.79);glow(0,0,157,pink,.65);directorPortrait(t);c.restore();
   for(let j=0;j<40;j++)rect(x-43,27+j*4,208,1,'#08052664')
  }else if(a===5){
   for(let i=0;i<8;i++){const u=x-119+i*34,y=93+sin(T*.9+i)*8;line(u,233,u,y,ink,3);lamp(u,y,dyes[i%6],5);glow(u,y,34,dyes[i%6],.33)}
   for(let i=0;i<14;i++){circ(x-162+i*25,195+sin(i+T)*2,9,ink);rect(x-174+i*25,201,23,29,ink)}
  }else if(a===4){rect(0,0,vw,246,'#060514b5');for(let j=0;j<30;j++)rect(0,(j*13+floor(T*34))%vh,vw,1,'#e9467317')}
  c.restore();c=ctx;
  if(a===6)helmetScene(t);else c.drawImage(scene,0,0,W,H);
  rect(0,0,W,69,ink);rect(0,H-139,W,139,ink);
  if(a!==6){
   const title=acts[a-1],s=min(5,(W-108)/(title.length*7.7));loud(title,48,407,s,white);
   label('ACT 0'+a+'    /    '+watch(),50,370,2,aqua)
  }
  textLines(f.line,51,611,min(77,floor((W-110)/12)),1.78,white,25)
 }
 c.globalAlpha=clamp(max(1-t*1.5,1-(dur-t)*1.1),0,1);rect(0,0,W,H,'#020416');c.globalAlpha=1;
 label('E   /   SKIP',W-32,H-32,1.26,lilac,'right');
 btn(W-182,H-75,182,75,()=>filmKey('KeyE'));c.restore();
 if(t>=dur)filmKey('Enter')
}
function morningPanes(sun,meters){
 if(!sun)return;
 c.save();c.globalAlpha=sun;
 const g=c.createLinearGradient(0,145,0,560);
 g.addColorStop(0,'#4279c7');g.addColorStop(.52,'#ee987d');g.addColorStop(.84,'#ffdc90');g.addColorStop(1,'#ab5675');
 rect(470,0,1250,603,g);
 const y=547-171*sun;circ(583,y,46,'#fffedb');glow(583,y,185,'#ffdd9e',.86);
 for(let i=0;i<24;i++){
  const h=12+(i*61)%94,x=467+wrap(i*54-meters*.6,1296);
  rect(x,556-h,49,h,'#584364');rect(x,558-h,3,h,'#ffe7a7');
  for(let j=0;j<h-9;j+=9)rect(x+8,563-h+j,31,2,'#e38d79')
 }
 for(const d of [-1,1])for(let i=0;i<8;i++){
  const x=1000+d*wrap(i*102-meters*5.7,814);rect(x,99,5,470,'#301d4eaa')
 }
 c.restore()
}

