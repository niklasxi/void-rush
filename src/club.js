let radioLock=false;
const deck=(()=>{
 let ac,main,music,fxBus,noise,id=0,base=0,dimmer=false,limiter;
 let analyzer,bands,bed,ducking=1;
 const hz=n=>440*2**((n-69)/12);
 function gain(dest,val=1){let g=ac.createGain();g.gain.value=val;g.connect(dest);return g}
 function volume(){
  if(!ac)return;
  main.gain.setTargetAtTime(data.mute?0:.79,ac.currentTime,.018);
  music.gain.setTargetAtTime(data.volume*.056*Math.min(signalCut>0?0:dimmer?(mode==='talk'?.73:.32):1,ducking),ac.currentTime,mode==='talk'?.13:ducking<1?.036:.23);
  fxBus.gain.setTargetAtTime(data.sfx*.085,ac.currentTime,.01);voices.level()
 }
 function init(){
  if(ac){if(ac.state==='suspended')ac.resume();return}
  if(!window.AudioContext)return;
  ac=new AudioContext();
  limiter=ac.createDynamicsCompressor();limiter.threshold.value=-12;limiter.ratio.value=5;limiter.attack.value=.002;limiter.release.value=.15;limiter.connect(ac.destination);
  main=gain(limiter);music=gain(main);fxBus=gain(main);
  analyzer=ac.createAnalyser();analyzer.fftSize=2048;analyzer.smoothingTimeConstant=.72;analyzer.minDecibels=-85;analyzer.maxDecibels=-19;
  bands=new Uint8Array(analyzer.frequencyBinCount);music.connect(analyzer);
  noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
  const a=noise.getChannelData(0);
  for(let i=0;i<a.length;i++)a[i]=random()*2-1;
  spaces.init(ac,fxBus);
  voices.init(ac,main,value=>{ducking=value;volume()});volume();play(id,true);makeAmbience()
 }
 // The offline build embeds base64 audio. Pages requests only the active mix.
 const recordings=/*RECORDINGS*/;
 let playback,audible,version=0;
 // Playback trims from integrated loudness measurements. Keep the masters
 // intact and leave room for announcements and other foreground sounds.
 const trims=tracks.map(({file})=>{
  const db=file==='night/0.mp3'?4.4:file==='signal/fernlicht.mp3'?.7:
   file==='blackout/9.mp3'?-1.1:file==='blackout/5.mp3'?-2.5:
   file==='blackout/1.mp3'?-3.2:file.startsWith('blackout/')?-3.9:0;
  return .96*10**(db/20)
 });
 // Stream a single track at a time. Blob URLs keep the standalone game offline.
 function releasePlayer(p){
  p.audio.onplaying=p.audio.onended=p.audio.onerror=null;
  p.audio.pause();p.node.disconnect();p.mix.disconnect();
  if(p.blob)URL.revokeObjectURL(p.blob);
  p.audio.removeAttribute('src');p.audio.load()
 }
 function play(n,force=false,bar=0,fade=.8){
  const loop=radioLock&&!afterHoursSave().station||n>=skyTracks&&!!av||n===sperrkreis&&mixState.scene==='axiom';
  if(id===n&&!force){
   if(playback)playback.audio.loop=loop;
   return
  }
  id=n;if(!ac)return;
  const token=++version,src=recordings[n],audio=new Audio();
  let blob=null;
  if(!src.startsWith('music/')){
   const raw=atob(src),bytes=new Uint8Array(raw.length);
   for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
   blob=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}))
  }
  // Keep the previous audio audible while a Pages request is still in
  // flight. Discard a superseded request before it can touch the mix.
  if(playback&&playback!==audible)releasePlayer(playback);
  audio.loop=loop;audio.src=blob||src;
  if(bar)audio.currentTime=bar*240/tracks[n].bpm;
  const mix=gain(music,0),node=ac.createMediaElementSource(audio);
  node.connect(mix);playback={audio,mix,node,blob};
  audio.onplaying=()=>{
   if(token!==version||audible===playback)return;
   const old=audible,t=ac.currentTime;
   audible=playback;base=t-audio.currentTime;
   if(old){
    const g=old.mix.gain;
    if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t);
    else{const current=g.value;g.cancelScheduledValues(t);g.setValueAtTime(current,t)}
    g.linearRampToValueAtTime(0,t+fade);
    setTimeout(()=>releasePlayer(old),(fade+.2)*1000)
   }
   mix.gain.setValueAtTime(0,t);mix.gain.linearRampToValueAtTime(trims[n],t+(old?fade*.77:.25))
  };
  audio.onended=()=>{if(token===version){if(mode==='play'&&!av&&!rail&&!radioLock)airCue(pick(['djNight','djHi','djTrain']));play(nextMix(),true)}};
  audio.onerror=()=>{
   if(token!==version||playback===audible)return;
   const failed=playback;
   playback=audible;id=audible?.id??0;
   releasePlayer(failed)
  };
  playback.id=n;
  audio.play().catch(()=>{if(token===version)audio.addEventListener('canplay',()=>audio.play().catch(()=>{}),{once:true})})
 }
 function env(bus,t,len,amp,a=.002,send=0,hold=0){
  let g=gain(bus,0);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+a);
  if(hold>a)g.gain.exponentialRampToValueAtTime(amp*.64,t+hold);
  g.gain.exponentialRampToValueAtTime(.0001,t+len);return g;
 }
 function voice(bus,t,type,f,end,len,v,atk=.002){
  const o=ac.createOscillator();o.type=type;o.frequency.value=f;
  if(end){o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+len*.75)}
  o.connect(env(bus,t,len,v,atk));o.start(t);o.stop(t+len+.01)
 }
 function air(bus,t,f,len,v,kind='highpass',q=.6,hold=0){
  const n=ac.createBufferSource(),fil=ac.createBiquadFilter();n.buffer=noise;
  fil.type=kind;fil.frequency.value=f;fil.Q.value=q;
  n.connect(fil);fil.connect(env(bus,t,len,v,.002,0,hold));n.start(t,random()*.8);n.stop(t+len)
 }
 function fx(type){
  if(!ac||data.mute)return;let t=ac.currentTime;
  const v=(f,end,len,amp,osc='sine',delta=0)=>voice(fxBus,t+delta,osc,f,end,len,amp);
  const hiss=(f,d,a)=>air(fxBus,t,f,d,a,'bandpass',1);
  switch(type){
   case 'bell':
    for(const delay of [0,.38]){
     v(652,638,.69,.048,'sine',delay);v(1264,1254,.44,.017,'sine',delay);
     air(fxBus,t+delay,730,.12,.068,'bandpass')
    }
    break;
   case 'respond':
    v(551,873,.47,.043,'sine',0);v(873,506,.72,.034,'sine',.44);
    v(1148,1632,.38,.012,'sine',.036);break;
   case 'rotor':
    for(let i=0;i<8;i++){
     voice(fxBus,t+i*.079,'triangle',82,35,.127,.067);
     air(fxBus,t+i*.079,311,.111,.066,'bandpass')
    }break;
   case 'thunder': air(fxBus,t,109,2.4,.31,'lowpass',.6);v(58,26,1.9,.2,'triangle');break;
   case 'address':
    hiss(1600,.3,.14);v(196,98,1.26,.15,'triangle');
    v(587,587,.35,.078,'sine',.04);v(392,392,.6,.072,'sine',.27);
    air(fxBus,t+.22,650,.48,.12,'bandpass');break;
   case 'intercept':
    hiss(1850,.55,.23);v(637,135,.19,.075,'sawtooth');v(118,38,.51,.17);
    v(880,880,.19,.042,'sine',.21);v(1320,1320,.39,.031,'sine',.38);break;
   case 'trainIn':
    v(90,31,.81,.19);v(460,147,.67,.041,'sine');hiss(290,.95,.27);
    v(880,880,.33,.079,'sine',.48);v(659,659,.47,.074,'sine',.65);
    air(fxBus,t+.61,1250,.4,.131,'bandpass',.72);break;
   case 'trainOut':
    v(659,659,.24,.082);v(880,880,.31,.069,'sine',.18);
    air(fxBus,t+.26,1080,.36,.15,'bandpass',.75);
    v(127,49,.16,.18,'triangle',.56);v(40,157,1.63,.18,'sine',.62);
    air(fxBus,t+.62,325,1.41,.33,'bandpass',.61);break;
   case 'tap':v(560,890,.09,.12,'square');break;
   case 'ok':v(440,440,.17,.19,'triangle');v(880,880,.33,.2,'triangle',.064);break;
   case 'swap':v(980,320,.1,.18,'square');v(1210,680,.08,.18,'triangle',.07);hiss(5000,.085,.4);break;
   case 'warn':
    v(1180,940,.155,.19,'triangle');v(1540,1330,.11,.099,'triangle',.036);
    hiss(2760,.126,.19);break;
   case 'foe':
    v(360,35,.21,.53,'triangle');air(fxBus,t,1390,.21,.74,'bandpass',.8,.019);hiss(480,.23,.65);break;
   case 'fire':case 'storm':case 'blast':{
    const rapid=type==='storm',heavy=type==='blast';
    const pitch=rand(.95,1.05),snap=rapid?.012:heavy?.029:.019;
    // Keep a bright attack above the score, with a shorter decay on STORM.
    air(fxBus,t,(rapid?3900:heavy?2400:3200)*pitch,snap*5,.84,'bandpass',.82,snap);
    air(fxBus,t+.004,rapid?1240:heavy?590:890,snap*10,heavy?1.31:.87,'bandpass',.66,snap*1.6);
    v((rapid?335:heavy?174:266)*pitch,44,snap*10,.69,'triangle');
    v(rapid?148:heavy?92:115,38,snap*10,heavy?.76:.47,'sine',.009);
    // A passing electronic overtone and a late, darker room reflection.
    v((rapid?1720:heavy?660:2110)*pitch,rapid?410:193,snap*7,.158,'sine',.003);
    air(fxBus,t+(rail?.028:floorNow?.042:.081),heavy?535:927,heavy?.53:.31,rapid?.20:.37,'bandpass',.67,.031);
    break
   }
   case 'door':v(70,32,.43,.13,'triangle');hiss(580,.41,.19);v(126,52,.21,.08,'sine',.34);air(fxBus,t+.32,970,.38,.14,'bandpass');break;
   case 'crash':v(136,23,.39,.45,'triangle');hiss(260,.31,.8);hiss(2600,.17,.31);break;
   case 'rush':hiss(900,.34,.62);v(175,960,.25,.24,'triangle');break;
   case 'cut':air(fxBus,t,2170,.143,.54,'bandpass',.98,.024);v(356,72,.172,.34,'triangle');v(2410,1270,.203,.087);break;
   case 'hit':air(fxBus,t,484,.226,1.15,'bandpass',.83,.022);v(125,40,.22,.59);for(let i=0;i<3;i++)v(rand(300,820),85,.076,.16,'triangle',.018*i);break;
   case 'down':v(142,25,1.3,.57,'triangle');v(225,44,.69,.19,'sawtooth');hiss(500,.65,.76);break;
   case 'quest':
    v(138,44,.53,.21);hiss(1960,.16,.042);
    [57,64,71,72,76].forEach((n,i)=>{
     v(hz(n),0,.87,.135,'triangle',i*.079);
     v(hz(n+12),0,.68,.054,'sine',.22+i*.079)
    });break;
   case 'step':
    v(hz(69),0,.24,.135,'sine');v(hz(76),0,.43,.088,'triangle',.1);break;
   case 'clear':[0,7,12,15,19].forEach((x,i)=>v(hz(57+x),0,.8,.25,'triangle',i*.077));break;
  }
 }
 // Quiet sound beds fade between tiled platforms, the moving train and open air.
 function makeAmbience(){
  const rumble=gain(fxBus,0),weather=gain(fxBus,0),engine=gain(fxBus,0);
  const road=ac.createBufferSource(),low=ac.createBiquadFilter(),rain=ac.createBiquadFilter();
  road.buffer=noise;road.loop=true;low.type='lowpass';low.frequency.value=170;
  rain.type='bandpass';rain.frequency.value=2100;rain.Q.value=.49;
  road.connect(low);low.connect(rumble);road.connect(rain);rain.connect(weather);road.start();
  const motor=ac.createOscillator(),motor2=ac.createOscillator();
  motor.type='triangle';motor2.type='sine';motor.connect(engine);motor2.connect(engine);
  motor.start();motor2.start();bed={rumble,weather,engine,motor,motor2}
 }
 function ambience(){
  if(!bed)return;
  const t=ac.currentTime,live=mode==='play'||mode==='talk';
  const plane=live&&av?.p,thrust=plane?min(1,plane.s/plane.m.top):0;
  const speed=live&&rail?.aboard?sin(Math.PI*clamp((ride.t-waitAtStop)/travel,0,1)):0;
  spaces.update(speed);
  const motor=live&&(room?.drive||car),driving=motor?abs(motor.speed)/(room?.drive?140:415):0;
  const air=live&&!room&&(!av||avRegion()==='apron')&&!rail&&!floorNow&&data.rain&&(!activeSite||['market','river','square'].includes(activeSite.m.city));
  const set=(param,v)=>param.setTargetAtTime(v,t,.13);
  set(bed.weather.gain,mode==='arrival'&&data.rain?.041:air ? (weather()==='STORM'||weather()==='DOWNPOUR'?.061:weather()==='RAIN'?.026:.006) : plane?.027*thrust : 0);
  set(bed.rumble.gain,plane?.13+.42*thrust:mode==='arrival'?.18+.08*sin(arrival*.52):film?.act===7?.13:live ? (rail?.aboard ? .072+.29*speed : .053) : 0);
  set(bed.engine.gain,plane?(.015+.036*thrust)*(av.zone==='cabin'?.56:1):motor ? .021+.012*driving : .014*speed);
  const pitch=plane?[78,148,94,58,162][plane.type]*(.59+thrust*.78)+sin(T*6):motor?41+driving*53:66+155*speed;
  set(bed.motor.frequency,pitch);set(bed.motor2.frequency,pitch*2.013);
 }
 function spectrum(){
  if(!bands||data.mute)return null;
  analyzer.getByteFrequencyData(bands);return bands;
 }
 return {init,play,fx,volume,spectrum,ambience,dim:v=>{dimmer=v;volume()},get audio(){return playback?.audio},get id(){return id},get active(){return ac&&ac.state==='running'&&!data.mute&&data.volume},get beat(){return ac?(ac.currentTime-base)*tracks[id].bpm/60:T*1.67}}
})();
