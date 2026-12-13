// Only overheard voices, reactions, broadcasts and cinematics have recordings. Web builds load short clips on demand; the standalone
// edition decodes the same bytes from its own script. No mic, network API or accounts.
const voiceBank=/*VOICEBANK*/;
const voices=(()=>{
 let ac,bus,duck,active=null,lastMode='';
 const pool=new Map(),index=new Map();
 const priority={crowd:1,meeting:2,local:2,tannoy:3,reaction:4,radio:5,scene:6};
 const reactions=['RUN!','LOOK OUT!','GET BACK!','GET DOWN!','BACK OFF!','STOP!','EASY THERE.','ALL RIGHT.','WE NEED TO TALK.'];
 for(const [id,[,text]] of Object.entries(voiceBank))index.set(text,id);
 function init(context,output,lower){
  ac=context;duck=lower;bus=ac.createGain();bus.connect(output);level();
  if(data.voices)for(const id of ['curfew','night','next'+run.station,'names','missing','sister'])load(id)
 }
 function level(){if(bus)bus.gain.setTargetAtTime(data.voices*.138,ac.currentTime,.025)}
 function load(id){
  if(!ac||!voiceBank[id])return Promise.resolve(null);
  if(pool.has(id))return pool.get(id);
  const source=voiceBank[id][2];
  const ref=(async()=>{
   let bytes;
   if(source.startsWith('voice/')){
    const res=await fetch(source);
    if(!res.ok)throw Error('Voice not found: '+id);
    bytes=await res.arrayBuffer()
   }else{
    const raw=atob(source),data=new Uint8Array(raw.length);
    for(let n=0;n<data.length;n++)data[n]=raw.charCodeAt(n);
    bytes=data.buffer
   }
   return ac.decodeAudioData(bytes)
  })().catch(()=>{pool.delete(id);return null});
  pool.set(id,ref);if(pool.size>24)pool.delete(pool.keys().next().value);
  return ref
 }
 function finish(){
  const item=active;if(!item)return;
  active=null;duck(1);
  if(item.out){
   const fade=.012;
   item.out.gain.setTargetAtTime(0,ac.currentTime,fade);
   for(const node of item.sources)node.stop(ac.currentTime+4.75*fade);
   setTimeout(()=>item.out.disconnect(),fade*6500)
  }
 }
 function actor(n){
  return n.cast??(n.local?n.local.i%8:n.line??n.look%8)
 }
 function profile(id,kind){
  if(kind==='meeting')return 'room';
  const speaker=voiceBank[id][0];
  if(speaker==='u1'||speaker==='vex')return 'pa';
  if(speaker==='voss')return 'state';
  if(speaker==='nix')return 'pirate';
  return rail?'carriage':floorNow?'room':'near'
 }
 // Distance and angle are updated while the sound plays. Voices heard through
 // a closed carriage door, on a different floor or from a previous scene stop.
 function space(item){
  if(!item.person||!item.gain)return;
  const p=item.person,r=dist(p,hero),maxDist=item.range;
  const outside=r>=maxDist||p.down||floorNow!==item.floor||rail!==item.line||
    (rail&&(!ride.open&&rail.aboard!==(p.y>205)));
  if(outside){finish();return}
  const now=ac.currentTime;
  const amount=clamp(1-r/maxDist,0,1);
  item.gain.gain.setTargetAtTime(amount**.83,now,.057);
  item.pan.pan.setTargetAtTime(clamp((p.x-hero.x)/153,-.82,.82),now,.042);
  item.distance.frequency.setTargetAtTime(900+amount*9600,now,.066)
 }
 function route(item){
  const {style,kind}=item;
  const out=item.out=ac.createGain(),pan=item.pan=ac.createStereoPanner();
  const gain=item.gain=ac.createGain(),distance=item.distance=ac.createBiquadFilter();
  distance.type='lowpass';distance.frequency.value=11000;
  out.connect(bus);gain.connect(distance);distance.connect(pan);pan.connect(out);
  const pa=style==='pa',government=style==='state',pirate=style==='pirate';
  const room=style==='room',coach=style==='carriage';
  const radio=pa||government||pirate;
  const volume=kind==='crowd'?.63:kind==='meeting'?.91:kind==='reaction'?.8:kind==='local'?.88:kind==='tannoy'?.88:1;
  out.gain.value=volume*(radio?1.12:1);
  const entry=item.entry=ac.createGain();
  let end=entry;
  function tone(type,hz,db=0,q=.707){
   const f=ac.createBiquadFilter();
   f.type=type;f.frequency.value=hz;f.Q.value=q;f.gain.value=db;end.connect(f);end=f
  }
  if(radio){
   tone('highpass',pa?300:pirate?239:155);
   tone('peaking',pa?1620:pirate?2240:1260,pa?3.5:pirate?2.45:1.75,1.16);
   tone('lowpass',pa?4520:pirate?4220:5800);
   const shaper=ac.createWaveShaper();
   shaper.curve=Float32Array.from({length:513},(_,i)=>Math.tanh((i/256-1)*(pirate?1.71:1.37))*.774);
   shaper.oversample='2x';end.connect(shaper);end=shaper
  }else if(room||coach){tone('highpass',93);tone('peaking',2280,1.12)}
  end.connect(gain);
  const taps=pa?[[.032,.121],[.085,.102],[.162,.059],[.249,.032]]:
   government?[[.058,.114],[.119,.061],[.203,.049]]:
   pirate?[[.049,.057]]:room?[[.022,.114],[.043,.089],[.093,.037]]:
   coach?[[.014,.1],[.034,.09]]:[];
  for(const [s,v] of taps){
   const echo=ac.createDelay(.3),amt=ac.createGain();
   echo.delayTime.value=s;amt.gain.value=v;
   end.connect(echo);echo.connect(amt);amt.connect(gain)
  }
  if(pirate){
   const len=ac.sampleRate*.32,b=ac.createBuffer(1,len,ac.sampleRate),a=b.getChannelData(0);
   for(let j=0;j<a.length;j++)a[j]=(Math.random()*2-1)*.056*Math.exp(-j/len*4);
   const hiss=ac.createBufferSource();hiss.buffer=b;hiss.connect(entry);hiss.start();item.sources.push(hiss)
  }
  space(item)
 }
 async function say(id,kind,person=null,range=215){
  if(!ac||!voiceBank[id]||data.mute||!data.voices||active&&priority[active.kind]>priority[kind])return;
  finish();
  const item=active={id,kind,style:profile(id,kind),person,range,floor:floorNow,line:rail,sources:[],since:T};
  const clip=await load(id);
  if(active!==item)return;
  if(!clip||T-item.since>1.5){finish();return}
  route(item);if(active!==item)return;
  duck(kind==='crowd'?.77:kind==='reaction'?.72:kind==='meeting'?.59:kind==='tannoy'?.52:.39);
  const when=ac.currentTime+.012;
  const node=ac.createBufferSource();node.buffer=clip;node.connect(item.entry);
  node.start(when);item.sources.push(node);
  item.until=when+clip.duration+.252
 }

 const intro=[[.52,'curfew'],[3.51,'night'],[7.24,'next'],[10.34,'names'],[13.33,'missing'],[16.48,'sister']];
 let introAt=-1,previousRide=null,oldRail=null,area=null,lastOpen=null,bedTime=0,publicTime=0;
 let meetingBeat=-1,reactionsAt=0,visit=0,paTurn=0,chatter=0;
 const recent=new Map(),usedDoors=new Set();
 function repeatOK(id,seconds){return !recent.has(id)||elapsed-recent.get(id)>seconds}
 function cue(id,kind,p=null,range){
  if(!id||!voiceBank[id])return;
  recent.set(id,elapsed);say(id,kind,p,range)
 }
 function react(n,str){
  if(mode!=='play'||!ac||T<reactionsAt||!near(hero,n,170)||active&&priority[active.kind]>=4)return;
  const r=reactions.indexOf(str);
  if(r<0)return;
  const own=r===8&&('help_'+n.name.toLowerCase());
  const id=own&&voiceBank[own]?own:'react'+actor(n)+'_'+r;
  if(!repeatOK(id,6))return;
  reactionsAt=T+1.85;cue(id,'reaction',n,211)
 }
 function systemRadio(){
  if(rail||floorNow||!hero)return;
  const z=tileAt(hero);
  if(!free(z)){
   const speaker=z.stop||z.gate;
   if(z.i<9&&(z.i===8||near(hero,speaker,390))){
    const id='decree'+z.i;
    if(repeatOK(id,103))cue(id,'local',z.i===8?null:speaker,580)
   }else if(!heat){
    const id='decree'+[0,2,3][visit%3];
    if(repeatOK(id,117))cue(id,'local',null)
   }
  }else{
   const turn=visit++%7+1;
   const which=run.won&&visit%3===0?0:turn===3&&!(run.cell?.ready&1||run.cell?.paid&1)?5:turn;
   const id='story'+which;
   if(repeatOK(id,135))cue(id,'radio')
  }
 }
 function streetChatter(){
  if(heat||car||doorMove||active||activeSite&&!free(activeSite))return;
  const candidates=(rail?localRiders():people).filter(n=>!n.down&&n.fear<=0&&n.i==null&&n.cell==null&&
   near(n,hero,rail?131:157)&&(rail?rail.aboard===(n.y>205):clearLine(hero,n,2)));
  candidates.sort((a,b)=>dist(hero,a)-dist(hero,b));
  for(const n of candidates){
   const slot=actor(n);
   const id=rail?'train'+(slot+8*(chatter%2)):floorNow?'room'+slot:free(tileAt(hero))?'clear'+slot:'street'+tileAt(hero).i+'_'+slot;
   if(!repeatOK(id,104))continue;
   chatter++;cue(id,'crowd',n,rail?190:222);bedTime=elapsed+14+Math.random()*12;return
  }
 }
 function station(){
  const t=ride.t;
  if(previousRide!==null&&oldRail===rail){
   if(rail.aboard&&previousRide<7.43&&t>=7.43)cue('next'+nextStop(rail.i),'tannoy');
   if(!rail.aboard&&previousRide<-.9&&t>=-.9)cue('rail7','tannoy');
   if(previousRide<.79&&t>=.79){
    if(!rail.aboard)cue('here'+rail.i,'tannoy');
    else if(!active&&elapsed>3&&paTurn++%3===1)cue('rail'+(floor(paTurn/3)%7),'tannoy')
   }
   if(rail.aboard&&previousRide<4.2&&t>=4.2&&paTurn%4===0&&!active)cue('rail0','tannoy')
  }
  previousRide=t;oldRail=rail
 }
 function hollow(){
  const beat=floor(elapsed/4.7);
  if(beat===meetingBeat)return;
  meetingBeat=beat;
  if(elapsed%4.7>.45)return;
  const [actor,msg]=meetingLine(),p=people[actor],id=index.get(msg);
  if(!p||p.down||!id||!repeatOK(id,82)||active)return;
  cue(id,'meeting',p,385)
 }
 function frame(){
  if(!ac)return;
  // Opening a conversation never triggers speech or interrupts the PA.
  // Stop the person being addressed, including any pending asynchronous load.
  const reading=mode==='talk'&&!talk.broadcast;
  const scene=reading?'play':mode,switched=scene!==lastMode;
  if(switched){finish();lastMode=scene;previousRide=null;oldRail=null;introAt=-1}
  if(reading&&active?.person===talk.p)finish();
  if(mode==='play'&&lastOpen===null)lastOpen=run.open;
  if(data.mute||!data.voices){finish();lastOpen=run.open;introAt=arrival;return}
  if(active){
   if(active.until&&ac.currentTime>=active.until)finish();
   else if(active.person)space(active)
  }
  if(mode==='arrival'){
   for(const [at,key] of intro)if(introAt<at&&arrival>=at)cue(key==='next'?'next'+run.station:key,'scene');
   introAt=arrival;return
  }
  if(mode==='victory'){if(switched)say('relay8','radio');return}
  if(mode==='talk'){
   if(switched&&talk.broadcast)cue(talk.broadcast,'radio');
   return
  }
  if(mode!=='play')return;
  const pa=av||(atVex()?groundRadio:null);
  if(pa){
   if(area!==pa){finish();area=pa}
   const terminal=avRegion()==='terminal';
   if(pa.p&&pa.p.scheduled&&pa.p.phase==='BOARDING'&&pa.p.time>12&&pa.p.time<13&&pa.p.dock===1&&!active&&repeatOK('sky17',35))pa.say=17;
   if(!active&&pa.say!=null){
    const id=pa.say;pa.say=null;
    cue('sky'+id,id===11?'radio':'tannoy');pa.radioAt=airClock+14
   }else if(!active&&terminal&&airClock>=pa.radioAt){
    const service=airframes[5],n=pa.chatter++;
    const board=avVisible(service)&&service.phase==='BOARDING'&&!service.dock;
    const kg=airframes[6];
    const i=n===0?0:avVisible(kg)&&!kg.dock&&kg.phase==='BOARDING'?18:board&&n%2?1:[2,12,3,13,5,14,4,15,run.won?3:11][n%9];
    const npc=i>=12&&i<=15?avFolks[10+i]:null;
    cue('sky'+i,npc?'crowd':'tannoy',npc,510);pa.radioAt=airClock+13
   }
   return
  }
  if(lastOpen!==run.open){
   const bit=run.open&~lastOpen;lastOpen=run.open;
   if(bit){cue('relay'+floor(Math.log2(bit)),'radio');publicTime=elapsed+42}
  }
  const placeNow=rail||floorNow||tileAt(hero);
  if(area!==placeNow){
   if(active&&['tannoy','local','crowd','meeting','reaction'].includes(active.kind))finish();
   area=placeNow;previousRide=null;bedTime=elapsed+(rail?2.45:5.1);publicTime=elapsed+(rail?32:10);
   if(floorNow?.passage&&!usedDoors.has(floorNow.id)){usedDoors.add(floorNow.id);cue('undertone0','local',floorNow.passage,460)}
   if(floorNow?.hideout&&!usedDoors.has('hollow')){usedDoors.add('hollow');cue('undertone1','local')}
  }
  if(rail)station();else{previousRide=null;oldRail=null}
  if(floorNow?.hideout){hollow();return}
  if(!active&&!rail&&!floorNow&&publicTime<=elapsed){
   publicTime=elapsed+46+Math.random()*19;visit++;systemRadio()
  }
  if(!active&&bedTime<=elapsed){
   bedTime=elapsed+3.1;
   if(!rail||ride.t>1.4&&ride.t<4.56||!rail.aboard)streetChatter()
  }
 }
 function caption(){
  if(!data.captions||!active?.out||mode!=='play'||doorMove||active.kind==='reaction'||active.kind==='meeting')return;
  const [person,txt]=voiceBank[active.id];
  const name=person==='vex'?'NIGHT AIR':person==='u1'?'U1':person==='nix'?'89.9  /  NIX':person==='voss'?'VOSS':active.person?.name;
  if(!name)return;
  const body=txt.toUpperCase().replaceAll('’',"'"),size=1.6;
  const limit=floor(min(666,W-80)/(6.6*size));
  const rows=[''];for(const word of body.split(' ')){
   if(rows.at(-1).length+word.length+1>limit)rows.push('');
   rows[rows.length-1]+=(rows.at(-1)?' ':'')+word
  }
  const width=max(144,...rows.map(row=>row.length*6.6*size+36),name.length*10+36);
  const height=33+rows.length*18;
  const y=H-(av?166:rail?114:141)-height-(bannerTime>0&&!rail?84:0);
  const tone=person==='voss'?pink:person==='u1'?aqua:gold;
  rect(W/2-width/2,y,width,height,'#040516eb');
  rect(W/2-width/2,y,3,height,tone);
  label(name,W/2,y+8,1.31,tone,'center');
  rows.forEach((row,i)=>label(row,W/2,y+26+18*i,size,white,'center'))
 }
 return {init,level,frame,caption,react,get current(){return active?.id}}
})();

