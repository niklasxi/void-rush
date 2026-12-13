// VEX seats are inside solid benches. Listen from the facing edge of the
// bench so it does not silence its occupant or hide the walls beyond it.
function audiblePath(n,listener){
 if(!n.bench)return clearLine(n,listener);
 return clearLine({x:n.x,y:n.y+(listener.y>n.y?14:-14)},listener)
}
// The same loops run under exploration and speech. All gains feed the effects
// slider. Dialogue cues only change perspective, never restart an ambience.
const spaces=(()=>{
 const assets=/*SPACES*/;
 const channels=new Map(),pans=new Map();
 let ac,output;
 function init(context,bus){ac=context;output=bus}
 function place(){
  if(rail)return rail.aboard?'car':'platform';
  if(floorNow)return floorNow.hideout?'hollow':'room';
  if(activeSite&&!['market','river','square'].includes(activeSite.m.city))return 'room';
  return 'street'
 }
 function levels(speed){
  if(data.mute||!data.sfx)return {};
  if(mode==='menu')return {rails:.067,car:.042};
  if(mode!=='play'&&mode!=='talk')return {};
  if(room?.kind==='garage')return {shelter:.093,motor:room.drive?.088:.037,drip:.038};
  if(room?.kind==='jail'){
   const nearSpot=(x,y)=>clamp(1-dist(room,{x,y})/173,0,1);
   const crowd=room.inmates.filter(p=>near(room,p,120)).length;
   return {shelter:.094,wash:.126*nearSpot(724,49),kettle:.082*nearSpot(408,53),
    rain:data.rain&&['RAIN','DOWNPOUR','STORM'].includes(weather())?.102*nearSpot(138,276):0,
    signal:.1*nearSpot(301,141),crowd:room.period[2]==='cells'?0:min(1,data.voices/8)*min(.091,crowd*.016)}
  }
  if(av||atVex()){
   const z=avRegion(),a={};
   if(z==='terminal'){a.terminal=.204;a.apron=.045}
   if(z==='cabin')a.cabin=.209;
   if(z==='express'){a.car=.139;a.rails=.242}
   if(z==='apron'){a.apron=.226;if(data.rain)a.rain=.094*airWeather(av?.p||hero)}
   if(z==='sky')a.apron=.15;
   if(data.voices&&['terminal','cabin','express'].includes(z)&&
      !(z==='terminal'&&(heat||avFolks.some(p=>p.startledUntil>elapsed))))a.crowd=.077*min(1,data.voices/8);
   return a
  }
  const here=place(),chat=mode==='talk',a={};
  if(here==='car'){
   a.car=.148;
   if(speed>.005)a.rails=.245*speed;
   if(ride.open)a.platform=.055
  }else if(here==='platform'){
   a.platform=.214;if(ride.open)a.car=.049
  }else if(here==='street'){
   a.avenue=.178;if(data.rain)a.rain=.115
  }else{
   a.shelter=.179;if(here==='hollow')a.signal=.119;
   pans.clear();
   for(const r of floorNow?.units||[]){
    const source=r.adjoining?r.entry:r.spot,name=r.sound;
    if(r.adjoining&&(!data.voices||!data.privateRooms))continue;
    const gain=clamp(1-dist(hero,source)/(r.adjoining?109:194),0,1);
    const volume=gain**1.25*(r.adjoining?.29*data.voices/8:inside(hero,r)?.34:.125);
    if(volume>max(.004,a[name]||0)){
     a[name]=volume;pans.set(name,clamp((source.x-hero.x)/132,-.68,.68))
    }
   }
  }
  // Murmurs only in an actual crowd, never a solitary conversation.
  if(data.voices&&!heat){
   let count=0;
   for(const p of rail?localRiders():people){
    if(p===talk?.p||p.down||p.fear||!near(p,hero,151))continue;
    if(rail?rail.aboard!==(p.y>205):!clearLine(hero,p))continue;
    if(++count===6)break
   }
   if(count>1)a.crowd=(rail?.126:here==='street'?.098:.051)*min(1,data.voices/8)*(.4+count*.1)
  }
  if(!chat)for(const key in a)a[key]*=.53;
  return a
 }
 async function start(name,ch){
  try{
   const src=assets[name];let bytes;
   if(src.startsWith('space/')){
    const res=await fetch(src);
    if(!res.ok)throw Error(name);
    bytes=await res.arrayBuffer()
   }else{
    const raw=atob(src),a=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++)a[i]=raw.charCodeAt(i);
    bytes=a.buffer
   }
   const audio=await ac.decodeAudioData(bytes);
   if(channels.get(name)!==ch)return;
   const node=ch.source=ac.createBufferSource(),gain=ch.gain=ac.createGain();
   gain.gain.value=0;
   if(pans.has(name)&&ac.createStereoPanner){
    ch.pan=ac.createStereoPanner();ch.pan.pan.value=pans.get(name);gain.connect(ch.pan);ch.pan.connect(output)
   }else gain.connect(output);
   node.buffer=audio;node.loop=true;node.connect(gain);node.start(0,ac.currentTime%audio.duration);
   gain.gain.setTargetAtTime(ch.volume,ac.currentTime,.25)
  }catch{ch.retry=ac.currentTime+30}
 }
 function update(speed){
  const next=levels(speed),now=ac.currentTime;
  for(const name in next){
   if(!next[name]||channels.has(name))continue;
   const ch={volume:next[name]};channels.set(name,ch);start(name,ch)
  }
  for(const [name,ch] of channels){
   const v=next[name]||0;
   if(ch.pan&&v)ch.pan.pan.setTargetAtTime(pans.get(name)||0,now,.14);
   if(ch.retry){
    if(now>ch.retry)channels.delete(name);
    continue
   }
   if(ch.volume!==v){
    ch.volume=v;
    if(!v)ch.quiet=now;
    ch.gain?.gain.setTargetAtTime(v,now,v?.24:.155)
   }
   if(!v&&now-ch.quiet>1.3){
    ch.source?.stop();ch.gain?.disconnect();ch.pan?.disconnect();channels.delete(name)
   }
  }
 }
 return {init,place,levels,update}
})();
