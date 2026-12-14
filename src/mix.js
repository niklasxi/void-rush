// City Mix. Street pursuits carry across cars and district boundaries.
// Campaign locations keep their own scores until exit or liberation.
const lowHeat=[sperrkreis,fluchtweg,sperrkreis,trackIndex('KALTBLUT'),fluchtweg];
const highHeat=[fluchtweg,sperrkreis,trackIndex('SENDESCHLUSS'),fluchtweg,trackIndex('BETONHERZ'),sperrkreis];
const lateDrive=[fernlicht,nachtfunk,sperrkreis,1,fluchtweg,trackIndex('RÜCKLICHT'),7,trackIndex('MORGENGRAU')];
const afterHours=[fernlicht,9,0,3,nachtfunk,trackIndex('VIOLETT'),fernlicht,6,0];
const recovery=[fernlicht,9,fernlicht,0,3];
const mixState={};
function resetMix(scene='rail',track=0){
 const radio=run.radio??={cursor:{},cueCount:{}};
 Object.assign(mixState,radio,{scene,track,prior:0,chase:null,quiet:0,age:0,urgent:false,driving:false,walking:0,lastDistrict:null})
}
resetMix();
function rotateMix(group,list,avoid=deck.id){
 const turns=mixState.cursor;
 let pos=turns[group]||0;
 const next=()=>list[pos++%list.length];
 let n=next();
 if(n===avoid&&list.length>1)n=next();
 turns[group]=pos;
 return n
}
function chooseChase(urgent){
 const s=mixState;
 s.urgent=urgent;s.age=0;
 s.chase=urgent?rotateMix('high',highHeat):rotateMix('low',lowHeat);
 return s.chase
}
// The radio always plays the whole record. For a chase, start on a beat
// after the intro and use a different section the next time it comes up.
function chaseBar(n){
 const cues=n===sperrkreis?[16,48,88,24,96]:n===fluchtweg?[16,64,80,32,8]:[8,16,24];
 const count=mixState.cueCount[n]||0;
 mixState.cueCount[n]=count+1;
 return cues[count%cues.length]
}
function selectMix(scene,n,bar=0,seconds=1.35){
 mixState.scene=scene;mixState.track=n;
 if(!radioLock)deck.play(n,false,bar,seconds)
}
// Axiom starts on approach. The other eight tracks start at the venue door.
function campaignTrack(z=activeSite||(hero&&tileAt(hero))){
 if(!z||rail||av||free(z))return null;
 if(z.i===8)return sperrkreis;
 return z===activeSite&&z.i<8?z.i+1:null
}
function cityMixTrack(){
 if(!hero||rail)return 0;
 if(av)return airTrack();
 const z=tileAt(hero),score=campaignTrack(z);
 if(score!==null)return score;
 if(mixState.chase!==null)return mixState.chase;
 if(heat)return heat>=3?fluchtweg:sperrkreis;
 if(floorNow?.hideout)return nachtfunk;
 if(z.i>=9)return z.song;
 return mixState.track
}
function mixStep(dt,z=tileAt(hero)){
 if(afterHoursSave().coda)return;
 const s=mixState,old=s.scene;
 const changed=s.lastDistrict!==null&&s.lastDistrict!==z.i;
 s.lastDistrict=z.i;
 s.walking=old==='walk'?s.walking+dt:0;
 const score=campaignTrack(z);
 if(score!==null){
  const axiom=z.i===8,scene=axiom?'axiom':'site'+z.i;
  if(old!==scene){
   if(axiom)s.prior=radioLock||s.chase!==null||deck.id===sperrkreis||deck.id>=skyTracks?0:deck.id;
   s.chase=null;s.urgent=false;s.age=s.quiet=0;
   selectMix(scene,score,axiom&&heat?chaseBar(score):0,axiom?1.35:.92)
  }
  return
 }
 if(heat||s.chase!==null){
  // Let a short encounter play out and leave a six-second grace period
  // for a pursuit to resume. Never switch down through every heat level.
  s.quiet=heat?0:s.quiet+dt;s.age+=dt;
  if(s.chase===null||heat>=3&&!s.urgent&&s.age>=12){
   const n=chooseChase(heat>=3);
   selectMix('chase',n,radioLock?0:chaseBar(n),.63)
  }
  if(heat||s.quiet<6||s.age<21)return;
  s.chase=null;
  if(z.i<9&&!activeSite&&!floorNow?.hideout){
   s.driving=!!car;
   selectMix(car?'drive':'walk',rotateMix('recovery',recovery),0,3.2);
   return
  }
 }
 if(floorNow?.hideout){
  if(old!=='hollow')selectMix('hollow',nachtfunk);
  return
 }
 if(z.i>=9){
  const scene='region'+z.i;
  if(old!==scene)selectMix(scene,z.song);
  return
 }
 if(!car&&z.i<8&&free(z)&&old!=='free'+z.i){
  selectMix('free'+z.i,[9,7,14,16,6,11,10,3][z.i]);return
 }
 if(!car&&old==='free'+z.i)return;
 if(old==='axiom'&&!car){selectMix('walk',s.prior);return}
 if(car){
  s.driving=true;
  if(old!=='drive')selectMix('drive',rotateMix('drive',lateDrive));
  return
 }
 // Leave a record running when stepping out to make a delivery. Re-entering
 // the car a moment later shouldn't keep jumping to the next track.
 if(old==='drive'){
  if(s.driving){s.driving=false;s.onFoot=0}
  s.onFoot=(s.onFoot||0)+dt;
  if(s.onFoot>=12)s.scene='walk';
  return
 }
 if(old==='rail'){s.scene='walk';s.track=radioLock?0:deck.id;return}
 // A border can cue a fresh record on a long walk. Stepping back across
 // it immediately should let the song breathe.
 if(old!=='walk'||changed&&s.walking>=40){
  s.walking=0;
  selectMix('walk',rotateMix('streets',afterHours),0,2.1)
 }
}
function nextMix(){
 if(afterHoursSave().coda||mode==='film')return 0;
 if(mode==='play'&&afterHoursSave().station&&radioLock)return rotateStation();
 if(radioLock)return deck.id;
 if(mode==='menu'||mode==='arrival'||mode==='victory'||!hero)return 0;
 const s=mixState;
 if(av)return airTrack();
 if(rail)return rotateMix('rail',afterHours);
 const score=campaignTrack();
 if(score!==null)return score;
 if(s.chase!==null)return s.track=chooseChase(heat>=3);
 s.walking=0;
 const n=car?rotateMix('drive',lateDrive):rotateMix('streets',afterHours);
 return s.track=n
}
