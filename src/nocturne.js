// City clock and broadcast desk. One minute on the street per second of play.
// Only durable values go into the save. Street actors belong to the current map.
const afterHoursSave=()=>run.after??={
 minute:21*60+17,bank:0,log:[],files:{},finished:{},photos:[],trust:0,harm:0,fame:0,
 look:[0,0,0,0],decor:[0,0,0],parking:[],home:0,rent:0,flowers:run.open,
 act:1,decisions:{},station:0,community:0,heard:0,arrests:0,
 mail:[['NIX','Left the key in the lift. Cinder, west of the station. Floor six. Don\'t lean on the balcony railing.']]
};
const hour=()=>floor(afterHoursSave().minute/60)%24;
const watch=(t=afterHoursSave().minute)=>pad(floor(t/60)%24)+':'+pad(floor(t)%60);
const day=()=>floor(afterHoursSave().minute/1440)+1;
const climate=['RAIN','FOG','STORM','OVERCAST','SNOW','DOWNPOUR','HAZE'];
function forecast(at=afterHoursSave().minute){
 const i=floor(at/127);
 if(i===10)return 'RAIN';
 return climate[wrap(i*3+floor(i/5)+2,7)]
}
const weather=()=>data.rain?forecast():'OVERCAST';
const daylight=()=>clamp(sin((afterHoursSave().minute/720-.25)*Math.PI),0,1);
const dawnGlow=()=>max(0,1-abs(afterHoursSave().minute%1440-382)/92);
const currentDistrict=()=>rail?stopZone(rail.i):tileAt(hero);
function message(from,text){
 const list=afterHoursSave().mail;
 list.unshift([from,text,watch()]);list.length=min(28,list.length);
 afterHoursSave().unread=true
}
const radioProgram=[['djNight'],['callerA'],['newSong'],['callerB'],['intercept'],['askKit','kitTalk'],['djTrain'],['callerC'],['silence'],['askSol','solTalk'],['djHi']];
let onAir=[],nextShow=150,radioTurn=0,bulletin='',bulletinTime=0,signalCut=0;
function airCue(id){if(!onAir.length)radioAt=max(radioAt,elapsed+.18);if(!onAir.includes(id)&&onAir.length<5)onAir.push(id)}
// Automatic broadcasts share one clock in active play seconds. Drop missed
// bulletins instead of letting old reports pile up behind the current show.
const radioRepeatAt=new Map();
let radioQuietUntil=0;
function markAirtime(id){
 radioQuietUntil=elapsed+120;
 radioRepeatAt.set(id,elapsed+(id==='newsMourn'?900:600))
}
function reserveAirtime(id){
 if(elapsed<radioQuietUntil||elapsed<(radioRepeatAt.get(id)??0)||signalCut>0||onAir.length||
    voices.current||data.mute||!data.voices||afterHoursSave().coda||room?.tv)return false;
 markAirtime(id);return true
}
function news(text,id){
 const s=afterHoursSave();s.log.unshift(watch()+' / '+text);s.log=s.log.slice(0,12);
 if(id&&s.station===0&&!radioLock&&!rail&&(!av||id==='newsAir')&&reserveAirtime(id))airCue(id)
}
function reputation(){const s=afterHoursSave();return max(0,12*count(run.open)+s.fame+s.harm*3)}
function casualty(){
 const s=afterHoursSave();s.harm++;s.fame++;
 news('Civilian down in '+currentDistrict().name+'. The night clinic needs blood.','newsMourn');
 if(s.harm===1)message('NIX','There was a name on that coat. We keep a second list now.');
 save()
}
const channels=[
 ['89.9  /  THE HOLLOW','Stories, interviews and the city mix.',[]],
 ['103.2  /  TOWER FM','Warehouse electro and late night sets.',[19,12,8,17,5,4,14]],
 ['76.4  /  BLUE HOUR','Empty platforms and slow synths.',[0,11,9,16,3,6,18]],
 ['101.6  /  NIGHT AIR','From the departure lounge.',[20,21,22,10,7]]
];
function tuneStation(i){
 const s=afterHoursSave();s.station=i;radioLock=i!==0;radioTurn=0;onAir=[];signalCut=0;
 deck.dim(false);deck.play(i?channels[i][2][0]:cityMixTrack(),true);
 const ident=['djHi','towerFM','blueFM','capWelcome'][i];
 markAirtime(ident);airCue(ident);nextShow=elapsed+rand(180,270);save()
}
function rotateStation(){
 const s=afterHoursSave(),list=channels[s.station][2];
 if(!list.length||!radioLock)return null;
 const ident=['djNight','towerFM','blueFM','capClear'][s.station];
 if(!av&&!rail&&reserveAirtime(ident))airCue(ident);
 return list[wrap(list.indexOf(deck.id)+1,list.length)]
}
function broadcastStep(dt){
 const s=afterHoursSave();
 if(signalCut>0){signalCut-=dt;if(signalCut<=0){deck.dim(false);airCue('ghostStatic')}}
 if(elapsed>=nextShow&&!av&&!rail&&!s.station&&!radioLock&&!heat&&campaignTrack()===null){
  const block=radioProgram[radioTurn%radioProgram.length],id=block[0];
  if(id==='intercept'&&run.won)radioTurn++;
  else if(reserveAirtime(id)){
   radioTurn++;nextShow=elapsed+rand(180,270);
   // A question and its answer belong to the same break.
   if(id==='silence'){signalCut=3.8;deck.dim(true);bulletin='89.9    /    NO CARRIER';bulletinTime=elapsed+3.8}
   else block.forEach(airCue);
   if(id==='newSong')deck.play(14,true)
  }
 }
 if(!voices.current&&onAir.length&&elapsed>=radioAt&&(!rail||s.station||onAir[0]==='ghostCall')){
  const id=onAir.shift();
  voices.broadcast(id);radioAt=elapsed+max(4.5,(voiceBank[id]?.[1].length||30)*.065)
 }
}
let responseAt=0,rotorAt=0,radioAt=0,gridEvent=null,nextEvent=0,weatherSeed=0,thunder=0,nextThunder=0;
const outage=z=>gridEvent?.type==='cut'&&gridEvent.i===z?.i;
function cityEvent(type,z){
 if(gridEvent)endCityEvent();
 const s=afterHoursSave(),x=z.x+480,y=z.y+700;
 gridEvent={type,i:z.i,x,y,until:s.minute+67,actors:[]};
 if(type==='cut'){
  news('Power failure in '+z.name+'. Blue emergency lighting is on.','newsGrid');
  notify(z.name+'   /   GRID FAILURE')
 }else if(type==='march'){
  news('Marchers have gathered in '+z.name+'.','newsCrowd');
  for(let i=0;i<11;i++){
   const h={x:x-134+(i%6)*23,y:y-73+floor(i/6)*22};
   gridEvent.actors.push(resident({...h,home:h,dest:{x:h.x+136,y:h.y},name:handles[i],look:i%8,a:0,walk:0,line:3,protest:true}))
  }
 }else{
  const v=traffic.find(q=>q.x>z.x+160&&q.x<z.x+DX-170&&abs(q.y-y)<45&&q.vx);
  if(!v){gridEvent=null;return}
  v.accident=true;v.speed=0;v.damage=0;v.hull=min(v.hull,4);
  if(near(v,hero,460)){deck.fx('crash');sparks(v,12);scareStreet(v,105)}
  gridEvent.wreck=v;
  gridEvent.medic={x:v.x-Math.sign(v.vx)*370,y:y+Math.sign(v.vx)*45,a:v.a,color:white,model:'MEDIC',hull:6};
  news('Emergency crews responding to a collision in '+z.name+'. Road delays.')
 }
}
function endCityEvent(){
 const e=gridEvent;if(!e)return;
 if(e.wreck){e.wreck.accident=false;if(e.wreck.cruise)e.wreck.hull=6;if(e.wreck.hull===6)delete e.wreck.damage}
 const crowd=streetState?.people||people;
 for(const n of e.actors){const j=crowd.indexOf(n);if(j>=0)crowd.splice(j,1)}
 gridEvent=null
}
function cityTick(dt){
 const s=afterHoursSave();s.minute+=dt;
 if(!s.coda&&s.minute>=nextEvent&&!floorNow&&!rail&&!av&&!room&&!rideCraft){
  const z=tileAt(hero);
  if(!nextEvent)nextEvent=s.minute+52;
  else if(z.i<8&&!activeSite&&!heat){
   cityEvent(pick(['cut','march','crash']),z);nextEvent=s.minute+104+random()*76
  }
 }
 if(gridEvent){
  const e=gridEvent;
  if(s.minute>e.until||e.wreck&&!e.wreck.cruise)endCityEvent();
  else if(e.medic){
   const v=e.medic;
   v.x+=clamp(e.wreck.x-v.x,-dt*126,dt*126);
   if(abs(v.x-e.wreck.x)<2)e.treatment=(e.treatment||0)+dt;
   if(e.treatment>16)endCityEvent()
  }
 }
 if(weather()==='STORM'&&elapsed>nextThunder){
  nextThunder=elapsed+6+random()*12;thunder=.45;if(!floorNow&&!rail)deck.fx('thunder')
 }
 thunder=max(0,thunder-dt);
 if(!s.coda)broadcastStep(dt);
 if(onStreet()&&!s.coda&&elapsed>=responseAt&&(gridEvent?.medic&&near(hero,gridEvent.medic,550)||pursuits.some(p=>near(hero,p,350)))){
  responseAt=elapsed+2.6;deck.fx('respond')
 }
 if(elapsed>=rotorAt&&(rideCraft?.air||onStreet()&&lightShip)){rotorAt=elapsed+.632;deck.fx('rotor')}
 if(afterHoursSave().coda===2&&rail?.aboard&&rail.i===0&&ride.open&&!s.prompted){s.prompted=true;bulletin='E    /    SIT DOWN';bulletinTime=elapsed+4}
 if(s.minute>=weatherSeed){weatherSeed=s.minute+30;save()}
 if(!rail&&!av&&!floorNow&&!room&&!rideCraft&&!doorMove)dispatchStep(dt);
 if(!run.won&&!s.coda&&s.act!==actNumber()&&!room&&!av&&!rail&&!doorMove&&!floorNow&&!heat&&!car&&!rideCraft)enterAct();
}
const retailHours={tea:[6,19],food:[11,3],club:[19,5],arcade:[12,2],music:[10,23],shop:[7,23],spa:[8,23],textile:[6,22],paper:[6,17]};
function shopHours(b){
 if(!b||b===redline()||b===archive()||b.use==='club'&&free(tileAt(b)))return null;
 return retailHours[b.use]
}
function closed(b){
 const t=shopHours(b);if(!t)return false;
 const [a,d]=t,h=hour();return a<d?h<a||h>=d:h>=d&&h<a
}
function openShop(b){
 if(!closed(b))return true;
 const h=shopHours(b)[0],wait=wrap(h*60-afterHoursSave().minute,1440);
 devicePage(b.title,'Doors open at '+pad(h)+':00. Wait here until the morning shift arrives or come back later.',[
  ['WAIT TO OPEN',()=>{passTime(wait+.01);announce(b.title+'  /  OPEN')}],['WALK AWAY',()=>{}]
 ],null);return false
}
function passTime(minutes){
 afterHoursSave().minute+=minutes;endCityEvent();nextEvent=afterHoursSave().minute+42;
 hero.hp=hero.maxHp;noticeTime=0;save()
}
// Stagger commuter routes. Only one new graph search per simulated frame.
let routeAt=0,remarkAt=0;
function streetWeather(){
 const w=weather(),z=currentDistrict(),lit=daylight();
 if(lit>0){c.globalAlpha=.31*lit;rect(0,0,vw,vh,'#a6c1f1');c.globalAlpha=1}
 if(dawnGlow()>.01)glow(vw*.82,0,vw*.91,'#ff8366',.4*dawnGlow());
 if(w==='FOG'||w==='HAZE'){
  rect(0,0,vw,vh,w==='FOG'?'#adb8dc42':'#d1899a19');
  for(let j=0;j<4;j++)glow(wrap(j*221+T*12,vw+300)-150,41+j*54,163,'#ced4ff',w==='FOG'?.21:.07)
 }
 if(outage(z)){
  const g=c.createRadialGradient(hero.x-cam.x,hero.y-cam.y,16,hero.x-cam.x,hero.y-cam.y,137);
  g.addColorStop(0,'#00031638');g.addColorStop(1,'#000317df');rect(0,0,vw,vh,g);
  for(const d of [-32,32])glow(z.stop.x+d-cam.x,z.stop.y-cam.y,70,aqua,.48)
 }
 precipitation(0,0,vw,vh);
 if(thunder>0&&data.shake){c.globalAlpha=thunder*.49;rect(0,0,vw,vh,'#bddbff');c.globalAlpha=1}
}
function precipitation(x,y,w,h,pan=0){
 const k=weather(),snow=k==='SNOW',wet=k==='RAIN'||k==='DOWNPOUR'||k==='STORM';
 if(!snow&&!wet)return;
 const m=snow?103:k==='RAIN'?80:194;
 for(let j=0;j<m;j++){
  const d=1+j%4*.19;
  const u=x+wrap(j*787+pan*d-T*(snow?15:80)*d+(snow?sin(j+T)*9:0),w),v=y+wrap(j*89+T*d*(snow?31:194),h);
  if(snow)rect(u,v,d,d,'#e1eaffac');else line(u,v,u-2,v+(k==='RAIN'?4:8),j%4?'#8aacc04d':'#acdcff81',.8)
 }
}

