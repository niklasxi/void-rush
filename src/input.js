// Pointer, twin-stick and keyboard controls use the same commands.
let newAudio=false,hasAudio=false;
function unlock(){
 newAudio=!hasAudio;hasAudio=true;deck.init()
}
function fullscreen(){
 try{
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  else document.documentElement.requestFullscreen?.().catch(()=>{})
 }catch{}
}
function mute(){data.mute=!data.mute;deck.volume();save()}
function pointer(e){
 let u=e.clientX/innerWidth,v=e.clientY/innerHeight;
 if(rotate)[u,v]=[v,1-u];
 return {x:u*W,y:v*H}
}
function movePointer(e){
 let p=pointer(e);
 if(e.pointerType==='touch'){
  for(let st of Object.values(sticks))if(st&&st.id===e.pointerId){
   let x=p.x-st.x,y=p.y-st.y,d=hypot(x,y);
   st.dx=d>8?x/d:0;st.dy=d>8?y/d:0
  }
  return
 }
 touchMode=false;
 if(p.x===ptr.x&&p.y===ptr.y)return;
 Object.assign(ptr,p);
 if(mode!=='play'){
  let b=hit(p.x,p.y);
  if(b&&b.index>=0&&choice!==b.index){choice=b.index;deck.fx('tap')}
 }
}
screenEl.addEventListener('pointermove',movePointer);
screenEl.addEventListener('pointerdown',e=>{
 e.preventDefault();screenEl.focus();screenEl.setPointerCapture(e.pointerId);
 unlock();touchMode=e.pointerType==='touch';
 let p=pointer(e);Object.assign(ptr,p);
 const b=hit(p.x,p.y);
 if(mode!=='play'){if(b&&e.button===0)b.act();return}
 if(av?.zone==='cabin'&&!av.sit&&!b&&e.button===0&&!touchMode){cabinStrike();return}
 if(b){b.act();return}
 if(touchMode){
  const k=p.x<W*.5?'move':'aim';
  sticks[k]={id:e.pointerId,x:p.x,y:p.y,dx:k==='aim'?cos(hero.a):0,dy:k==='aim'?sin(hero.a):0};
 }else{
  if(e.button===0){ptr.l=true;ptr.tap=.13}
  if(e.button===2){ptr.r=true;ptr.cut=.13}
  if(e.button===1)interact()
 }
});
function release(e){
 if(e.pointerType==='touch'){
  for(let k of Object.keys(sticks))if(sticks[k]?.id===e.pointerId)sticks[k]=null
 }else{if(e.button===0)ptr.l=false;if(e.button===2)ptr.r=false}
}
window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
window.addEventListener('contextmenu',e=>e.preventDefault());
function openPanel(name){
 previous=mode;
 if(mode==='play')clearInput();
 mode=name;choice=0;deck.dim(false);deck.fx('tap');
 if(name==='map'){choice=av?airFocus:rail?stopZone(rail.i).i:tileAt(hero).i;bigMap=choice>=9;mapType=0}
 if(name==='radio'){
  radioGroup=radioGroups.findIndex(([,start,end])=>deck.id>=start&&deck.id<end);
  choice=deck.id-radioGroups[radioGroup][1]
 }
}
function pause(){if(mode!=='play')return;mode='paused';clearInput();choice=0;deck.dim(true);save()}
function resume(){const home=mode==='victory';mode='play';if(home)goTo(cityLinks[0],'GO HOME');clearInput();deck.dim(false);choice=0;guidance=0}
function retry(){if(mode==='dead'){pin=null;spawn(false);deck.fx('ok')}}
function toMenu(){
 if(av)airStore(av.p);av=null;resetVisits();save();clearInput();mode='menu';choice=0;deck.dim(false);radioLock=false;deck.play(0)
}
function back(){
 if(mode==='device')return deviceBack();
 deck.fx('tap');
 if(mode==='play')pause();
 else if(mode==='paused'||mode==='victory')resume();
 else if(mode==='talk')endTalk(talk.options.length-1);
 else if(mode==='dead')toMenu();
 else if(mode!=='menu'){
  if(previous==='play')resume();
  else{mode=previous;choice=0;deck.dim(mode==='paused')}
 }
}
function group(d){radioGroup=wrap(radioGroup+d,radioGroups.length);choice=0;deck.fx('tap')}
function listen(n,lock=true){
 afterHoursSave().station=0;
 radioLock=lock;data.mute=false;if(!data.volume)data.volume=7;deck.volume();deck.play(n,true);save()
}
function adjust(i,d){
 const field=prefs[i],n=[11,11,3,2,2,2,11,2,2][i];
 if(!field)return;
 data[field]=wrap(data[field]+d,n);
 if(i===4&&hero){const v=5+run.bonus+(data.armor?4:0);hero.hp=clamp(hero.hp+v-hero.maxHp,1,v);hero.maxHp=v}
 if(i<2||field==='voices')data.mute=false;
 save();deck.volume();deck.fx('tap')
}
function pageCount(){
 if(mode==='radio'){const [,a,b]=radioGroups[radioGroup];return b-a+1}
 return {menu:menuList().length,paused:pauseList.length,how:1,settings:prefs.length+1,talk:talk?.options.length,map:av?ports.length:zones.length+regions.length,confirm:2,victory:1}[mode]||1
}
function select(i){
 if(mode==='menu'){if(i===4)return openPanel('confirm');if(!i){if(run.played)start();else arrive()}else openPanel(['','radio','how','settings','confirm'][i]);return}
 if(mode==='paused'){
  if(!i)resume();else if(i===5)toMenu();else openPanel(['','map','radio','how','settings'][i]);return
 }
 if(mode==='map'){
  if(av){airFocus=i;resume();notify('DESTINATION   /   '+ports[i].name);return}
  const opts=mapOptions(mapZone(i));track(opts[wrap(mapType,opts.length)]);
  if(rail)notify('WAYPOINT   /   '+pin.text);deck.fx('ok');resume();return
 }
 if(mode==='confirm'&&i){data.run=fresh();save();location.reload();return}
 if(mode==='radio'){
  if(i===pageCount()-1){
   afterHoursSave().station=0;radioLock=false;
   const song=previous==='menu'?0:cityMixTrack();
   deck.play(song,false,song===mixState.chase&&song!==deck.id?chaseBar(song):0);
   save();back()
  }
  else{choice=i;listen(radioGroups[radioGroup][1]+i)}
  return
 }
 if(mode==='settings'&&i<prefs.length){adjust(i,1);return}
 if(mode==='talk'){endTalk(i);return}
 back()
}
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 const k=e.code;
 if(['Space','Enter','Escape','Tab','ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(k))e.preventDefault();
 if(e.repeat)return;
 unlock();touchMode=false;

 if(mode==='device')return deviceKey(k);
 if(mode==='film')return filmKey(k);
 if(mode==='menu'&&k==='KeyI')return arrive();
 if(mode==='arrival'&&['Enter','KeyE','Space','Escape','KeyW','ArrowUp'].includes(k)){
  endArrival();if(k==='KeyW'||k==='ArrowUp')keys[k]=true;return
 }
 if(k==='KeyF')return fullscreen();
 if(k==='KeyM')return mute();
 if(k==='Escape'||k==='KeyP'&&(mode==='play'||mode==='paused'))return back();
 if(k==='Tab'&&mode==='play'&&room?.kind==='jail')return blockJournal();
 if(k==='Tab'&&mode==='play'&&(room||rideCraft))return phone();
 if(k==='Tab'&&(mode==='play'||mode==='map'))return mode==='play'?openPanel('map'):back();
 if(mode==='play'){
  if(k==='KeyH'&&!doorMove)return phone();
  if(room||rideCraft)return specialKey(k);
  if(car&&k==='KeyC'){dashView=!dashView;return}
  if(k==='KeyL'&&car)return tuneStation((afterHoursSave().station+1)%channels.length);
  if(avKey(k))return;
  if(av&&k==='KeyG')return;
  if(k==='KeyV'&&!av)return track(vexStops()[0]);
  if(k==='KeyN'&&!av&&!rail&&!doorMove)return streetNotes();
  if(k==='Space'){keys.Space=true;dash()}
  else if(k==='KeyE')interact();
  else if(k==='KeyG'&&!rail&&!doorMove){const v=nearbyAuto();if(car)leaveCar();else if(v)takeAuto(v)}
  else if(k==='KeyT')toggleRoute();
  else if(k==='KeyQ'){listen((deck.id+1)%tracks.length,false);notify('89.9  /  '+tracks[deck.id].name)}
  else if(k==='KeyB')openPanel('radio');
  else if(k==='KeyJ'||k==='KeyK'){
   keys[k]=true;ptr[k==='KeyJ'?'tap':'cut']=.13
  }
  else if(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].includes(k))keys[k]=true;
  return
 }
 if(mode==='map'&&!av&&k==='KeyR')return flipAtlas();
 if(mode==='map'&&!av&&k==='KeyT'&&(pin||lastPin)){toggleRoute();resume();return}
 if(mode==='dead'){if(['KeyR','Space','Enter'].includes(k))retry();return}
 if(['ArrowUp','KeyW','ArrowDown','KeyS'].includes(k)){
  choice=wrap(choice+(k==='KeyW'||k==='ArrowUp'?-1:1),pageCount());mapType=0;if(mode==="map"&&choice>=9)bigMap=true;deck.fx('tap')
 }else if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(k)){
  const d=k==='ArrowLeft'||k==='KeyA'?-1:1;
  if(mode==='radio')group(d);
  else if(mode==='map')mapType+=d;
  else if(mode==='settings')adjust(choice,d)
 }else if(k==='Enter'||k==='Space'||k==='KeyE'&&mode==='talk')select(choice)
});
window.addEventListener('keyup',e=>{keys[e.code]=false});
window.addEventListener('blur',()=>{clearInput();pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
let lastFrame=performance.now();
let audioClock=0;
function frame(now){
 const dt=clamp((now-lastFrame)/1000,0,.065);lastFrame=now;T+=dt;
 let n=max(1,Math.ceil(dt*120));
 for(let j=0;j<n;j++)update(dt/n);
 if(T>audioClock){audioClock=T+.06;deck.ambience()}
 voices.frame();
 if(rotate)ctx.setTransform(0,px,-px,0,screenEl.width,0);
 else ctx.setTransform(px,0,0,px,0,0);
 buttons.length=0;
 if(mode==='menu')title();
 else if(mode==='device')paintDevice();
 else if(mode==='film')paintFilm(dt);
 else if(mode==='arrival')arrivalFrame(dt);
 else if(['play','paused','dead','victory','talk','map'].includes(mode)){
  world();if(mode!=='play')overlay();else voices.caption()
 }else pages();
 screenEl.style.cursor=mode==='play'&&!av&&!car?'none':hit(ptr.x,ptr.y)?'pointer':'default';
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
