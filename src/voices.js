// Only overheard voices, reactions, broadcasts and cinematics have recordings. Web builds load short clips on demand; the standalone
// edition decodes the same bytes from its own script. No mic, network API or accounts.
const voiceBank=/*VOICEBANK*/;
const voices=(()=>{
 let ac,bus,duck,active=null,lastMode='';
 const pool=new Map(),index=new Map(),bystanders=new Set();
 const priority={crowd:1,meeting:2,local:2,tannoy:3,reaction:4,radio:5,scene:6};
 const recovery={'EASY THERE.':6,'ALL RIGHT.':7,'WE NEED TO TALK.':8};
 for(const [id,[,text]] of Object.entries(voiceBank))index.set(text,id);
 function init(context,output,lower){
  ac=context;duck=lower;bus=ac.createGain();bus.connect(output);level();
  if(data.voices)for(const id of ['curfew','night','next'+run.station,'welcome','signal'])load(id)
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
 function finish(item=active){
  if(!item)return;
  if(item===active){active=null;duck(1)}
  else if(!bystanders.delete(item))return;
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
  if(id.startsWith('cap'))return 'pa';
  if(kind==='radio'&&speaker!=='voss')return 'pirate';
  if(speaker==='u1'||speaker==='vex')return 'pa';
  if(speaker==='voss')return 'state';
  if(speaker==='nix')return 'pirate';
  return rail?'carriage':floorNow?'room':'near'
 }
 // Distance and angle are updated while the sound plays. Voices heard through
 // a closed carriage door, on a different floor or from a previous scene stop.
 function space(item,initial=false){
  if(!item.person)return;
  const p=item.person,r=dist(p,hero),maxDist=item.range;
  const outside=r>=maxDist||p.down||p.hide||floorNow!==item.floor||rail!==item.line||
    (rail&&(!ride.open&&rail.aboard!==(p.y>205)));
  if(outside){finish(item);return}
  if(!item.gain)return;
  const now=ac.currentTime;
  const amount=clamp(1-r/maxDist,0,1);
  // Place the very first transient at the speaker, including after a cold fetch.
  const set=(param,value,time)=>{
   if(initial)param.value=value;else param.setTargetAtTime(value,now,time)
  };
  const background=bystanders.has(item);
  const muffled=background&&!rail&&!audiblePath(p,hero);
  const mix=background&&active&&priority[active.kind]>=3?.53:1;
  set(item.gain.gain,amount**.83*mix*(muffled?.38:1),.057);
  set(item.pan.pan,clamp((p.x-hero.x)/153,-.82,.82),.042);
  set(item.distance.frequency,muffled?1280:900+amount*9600,.066)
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
  out.gain.value=item.level??volume*(radio?1.12:1);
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
   coach?[[.014,.1],[.034,.09]]:kind==='panic'?[[.071,.102],[.138,.061],[.201,.032]]:[];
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
  space(item,true)
 }
 async function say(id,kind,person=null,range=215){
  if(!ac||!voiceBank[id]||data.mute||!data.voices||active&&priority[active.kind]>priority[kind])return;
  finish();
  const item=active={id,kind,style:profile(id,kind),person,range,floor:floorNow,line:rail,sources:[],since:T};
  const clip=await load(id);
  if(active!==item)return;
  if(!clip||T-item.since>1.5||data.mute||!data.voices){finish();return}
  route(item);if(active!==item)return;
  duck(kind==='crowd'?.77:kind==='reaction'?.72:kind==='meeting'?.59:kind==='tannoy'?.52:.39);
  const when=ac.currentTime+.012;
  const node=ac.createBufferSource();node.buffer=clip;node.connect(item.entry);
  node.start(when);item.sources.push(node);
  item.until=when+clip.duration+.252
 }

 const intro=[[.52,'curfew'],[3.51,'night'],[7.24,'next'],[addressStart,'welcome'],[signalStart,'signal']];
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
  const r=recovery[str];
  if(r==null||data.mute||!data.voices)return;
  const own=r===8&&('help_'+n.name.toLowerCase());
  const id=own&&voiceBank[own]?own:'react'+actor(n)+'_'+r;
  if(!repeatOK(id,6))return;
  reactionsAt=T+1.85;cue(id,'reaction',n,211)
 }
 // These short performances share the voice slider and spatial filters with
 // speech, but never take ownership of the PA, subtitles or music ducking.
 const takes=[
  {jump:['gasp','recoil','flinch'],cry:['cryOut','shriek'],warn:['disbelief'],
   hurt:['stopIt','recoil','gasp'],breath:['shaken','winded'],idle:['softLaugh','cough']},
  {jump:['catchBreath','gaspShort','flinch'],cry:['holler','startled','cryNo'],warn:['lookOut'],
   hurt:['startled','gaspShort','catchBreath'],breath:['pant','winded'],idle:['chuckle','clearThroat','sigh']}
 ];
 function castTakes(n){return takes[[1,3,4,6].includes(actor(n))?1:0]}
 let nextAlarm=0,nextCry=0,quietAt=0;
 async function aside(n,id,kind,delay,level){
  recent.set(id,elapsed);
  const range=kind==='panic'?256:169;
  const item={id,kind,level,style:profile(id,kind),person:n,range,floor:floorNow,line:rail,
   flight:av,sources:[],since:T,when:ac.currentTime+delay};
  bystanders.add(item);
  const clip=await load(id);
  if(!bystanders.has(item))return;
  if(!clip||T-item.since>delay+.54||mode!=='play'||data.mute||!data.voices){finish(item);return}
  route(item);if(!bystanders.has(item))return;
  const node=ac.createBufferSource();
  node.buffer=clip;node.playbackRate.value=rand(.976,1.026);
  node.connect(item.entry);item.sources.push(node);
  item.when=max(item.when,ac.currentTime+.006);
  item.until=item.when+clip.duration/node.playbackRate.value+.22;
  node.start(item.when)
 }
 function crowdFrame(){
  for(const item of bystanders){
   const expired=item.until?ac.currentTime>=item.until:ac.currentTime>item.when+.54;
   if(mode!=='play'||data.mute||!data.voices||doorMove||av!==item.flight||expired||
     item.kind==='idle'&&(heat||item.person.fear>0)){
    finish(item);continue
   }
   space(item);
   if(item.until&&!item.shown&&ac.currentTime>=item.when&&bystanders.has(item)){
    item.shown=true;
    const text=voiceBank[item.id][1];
    if(data.captions&&!text.startsWith('[')){
     const n=item.person;n.word=text.toUpperCase();
     const duration=max(.91,item.until-item.when);
     if(n.startledUntil)n.captionUntil=elapsed+duration;else n.voice=duration;
     if(n.station!=null)affectedRiders.add(n)
    }
   }
  }
 }
 // A single incident can draw a quick intake of breath and one answering
 // voice. Only fresh witnesses qualify, even if a whole burst passes them.
 function panic(fresh,struck){
  if(!ac||mode!=='play'||data.mute||!data.voices||elapsed<nextAlarm||doorMove||av)return;
  const nearby=fresh.filter(n=>near(n,hero,191)).sort((a,b)=>dist(hero,a)-dist(hero,b));
  const hit=struck&&struck.hp>0&&near(struck,hero,191);
  const lead=hit?struck:nearby.shift();
  if(!lead)return;
  const other=nearby.find(n=>castTakes(n)!==castTakes(lead))||nearby[0];
  const voice=castTakes(lead);
  const loud=elapsed>=nextCry;
  const first=hit?voice.hurt:other?voice.jump:[...voice.warn,...voice.jump,...(loud?voice.cry:[])];
  const available=first.filter(id=>repeatOK(id,9));
  const id=pick(available.length?available:voice.breath.filter(key=>repeatOK(key,12)));
  if(!id)return;
  for(const item of bystanders)finish(item);
  if(active?.kind==='crowd')finish();
  nextAlarm=elapsed+rand(2.4,3.8);quietAt=elapsed+10;
  aside(lead,id,'panic',rand(.045,.116),.88);
  if(voice.cry.includes(id)){nextCry=elapsed+8;return}
  if(!other)return;
  const reply=castTakes(other);
  const calls=loud?[...reply.cry,...reply.warn]:[...reply.warn,...reply.breath];
  if(loud&&reply===takes[1]&&dist(hero,other)>83)calls.push('callHelp');
  const answer=pick(calls.filter(key=>repeatOK(key,15)));
  if(!answer)return;
  if(reply.cry.includes(answer)||answer==='callHelp')nextCry=elapsed+8;
  aside(other,answer,'panic',rand(.31,.57),.72)
 }
 function passingVoices(terminal=false){
  if(elapsed<quietAt||active||bystanders.size||heat||car||doorMove||floorNow?.hideout||
     activeSite&&!free(activeSite))return;
  quietAt=elapsed+2.7;
  const group=terminal?avFolks:rail?localRiders():people;
  const nearPeople=group.filter(n=>!n.hide&&!n.down&&!n.fear&&!n.voice&&!(n.startledUntil>elapsed)&&n.cell==null&&
   near(hero,n,116)&&(rail?rail.aboard===(n.y>205):audiblePath(n,hero)));
  if(nearPeople.length<2)return;
  const person=pick(nearPeople);
  const id=pick(castTakes(person).idle.filter(key=>repeatOK(key,30)));
  if(!id)return;
  quietAt=elapsed+rand(10,18);
  aside(person,id,'idle',.025,id==='sigh'?.29:.41)
 }
 function systemRadio(){
  if(rail||floorNow||!hero||radioLock)return;
  const z=tileAt(hero);
  if(!free(z)){
   const speaker=z.stop||z.gate;
   if(z.i<9&&(z.i===8||near(hero,speaker,390))){
    const id='decree'+z.i;
    if(reserveAirtime(id))cue(id,'local',z.i===8?null:speaker,580)
   }else if(!heat){
    const id='decree'+[0,2,3][visit%3];
    if(reserveAirtime(id))cue(id,'local',null)
   }
  }else{
   const turn=visit++%7+1;
   const which=run.won&&visit%3===0?0:turn===3&&!(run.cell?.ready&1||run.cell?.paid&1)?5:turn;
   const id='story'+which;
   if(reserveAirtime(id))cue(id,'radio')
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
  if(switched){finish();lastMode=scene;previousRide=null;oldRail=null;introAt=-1;quietAt=elapsed+5}
  crowdFrame();
  if(reading&&active?.person===talk.p)finish();
  if(mode==='play'&&lastOpen===null)lastOpen=run.open;
  if(data.mute||!data.voices){finish();lastOpen=run.open;introAt=arrival;return}
  if(active){
   if(active.until&&ac.currentTime>=active.until)finish();
   else if(active.person)space(active)
  }
  if(mode==='film'){
   if(switched&&film?.act>=2&&film.act<=5)cue(['','','actTwo','actThree','actFour','actFive'][film.act],'scene');return
  }
  if(mode==='arrival'){
   for(const [at,key] of intro)if(introAt<at&&arrival>=at)cue(key==='next'?'next'+run.station:key,'scene');
   introAt=arrival;return
  }
  if(mode==='play'&&(afterHoursSave().coda||room||rideCraft)){if(afterHoursSave().coda&&active)finish();return}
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
   if(terminal&&!av)passingVoices(true);
   return
  }
  if(lastOpen!==run.open){
   const bit=run.open&~lastOpen;lastOpen=run.open;
   if(bit){cue('relay'+floor(Math.log2(bit)),'radio');publicTime=elapsed+42}
  }
  const placeNow=rail||floorNow||tileAt(hero);
  if(area!==placeNow){
   if(active&&['tannoy','local','crowd','meeting','reaction'].includes(active.kind))finish();
   area=placeNow;previousRide=null;bedTime=elapsed+(rail?2.45:5.1);publicTime=max(publicTime,elapsed+70);
   if(floorNow?.passage&&!usedDoors.has(floorNow.id)){usedDoors.add(floorNow.id);cue('undertone0','local',floorNow.passage,460)}
   if(floorNow?.hideout&&!usedDoors.has('hollow')){usedDoors.add('hollow');cue('undertone1','local')}
  }
  if(rail)station();else{previousRide=null;oldRail=null}
  if(floorNow?.hideout){hollow();return}
  if(!active&&!rail&&!floorNow&&publicTime<=elapsed){
   publicTime=elapsed+rand(180,270);visit++;systemRadio()
  }
  if(!active&&!bystanders.size&&bedTime<=elapsed){
   bedTime=elapsed+3.1;
   if(!rail||ride.t>1.4&&ride.t<4.56||!rail.aboard)streetChatter()
  }
  passingVoices()
 }
 function caption(){
  if(!data.captions||!active?.out||mode!=='play'||doorMove||active.kind==='reaction'||active.kind==='meeting')return;
  const [person,txt]=voiceBank[active.id];
  const name=active.id==='towerFM'?'TOWER FM   /   MIRO':active.id==='blueFM'?'BLUE HOUR   /   EVE':person==='vex'?'NIGHT AIR':person==='u1'?'U1':person==='nix'?'89.9  /  NIX':person==='voss'?'VOSS':active.id.startsWith('cap')?'CAPTAIN':active.person?.name||(active.kind==='radio'?'89.9  /  '+person.toUpperCase():null);
  if(!name)return;
  const body=txt.toUpperCase().replaceAll('’',"'"),size=1.6;
  const limit=floor(min(666,W-80)/(6.6*size));
  const rows=[''];for(const word of body.split(' ')){
   if(rows.at(-1).length+word.length+1>limit)rows.push('');
   rows[rows.length-1]+=(rows.at(-1)?' ':'')+word
  }
  const width=max(144,...rows.map(row=>row.length*6.6*size+36),name.length*10+36);
  const height=33+rows.length*18;
  const y=H-(av?166:rail?114:141)-height-(bannerTime>0&&!rail?84:!rail&&noticeTime>0?82:0);
  const tone=person==='voss'?pink:person==='u1'?aqua:gold;
  rect(W/2-width/2,y,width,height,'#040516eb');
  rect(W/2-width/2,y,3,height,tone);
  label(name,W/2,y+8,1.31,tone,'center');
  rows.forEach((row,i)=>label(row,W/2,y+26+18*i,size,white,'center'))
 }
 return {init,level,frame,caption,react,panic,broadcast:id=>cue(id,'radio'),get current(){return active?.id}}
})();

