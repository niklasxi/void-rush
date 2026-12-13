// The last eight pirate broadcasters. Each has a story and an optional delivery.
const contacts=[
 ['NIX',"My sister was reading the names when Voss cut the feed. Get Ember Bar back on air. Our people are at Redline. Listen for 89.9.","Hey, could you get this mic to Sol? His fell on the tracks.",'I heard her laugh over the speakers. I forgot what that sounded like.'],
 ['SOL',"Half the people on that list worked at Ghost Depot. Their shift records are still on the transmitter.","Can you get these names to Uma? It's the night shift.",'We read every name twice. People came out on the balconies to answer.'],
 ['UMA',"I used to feel Club Ion through my floor. Now it's Voss on a loop. Give us one song of our own.","This is Miro's first record. Only copy. Get it back to him, yeah?",'We turned the speakers to the street. Nobody has gone home.'],
 ['MIRO',"That curfew tone in every flat? Comes from the Spire. Head east. Use the south door.","Found these seeds under the console. Would you take them to Eve?",'No siren. Just a hundred little alarm clocks going off at different times.'],
 ['EVE',"We went on strike. They froze our food accounts. The bazaar relay's got a copy of every ration card.","Fen needs this insulin. Can you catch the next train?",'Nobody showed a card at the stalls today. We ran out of bowls.'],
 ['FEN',"My dad filmed the first arrests. They took him too. The footage is still at the canal archive.","Take this film to Kit, would you? He's got a projector.",'For ten seconds at the end he turns the camera on himself. I keep rewinding it.'],
 ['KIT',"We voted against the curfew. Voss shut the hall. They missed the radio behind the stage, though.","These are blank ballots. Yara needs them over in Halo.",'The machinists are back. The first thing they built was a dance floor.'],
 ['YARA',"Every minute, his face fills that plaza. Put the missing people up there instead.","Get this decree to Nix. Somebody forged the signature.",'The whole square has gone quiet. People keep pointing at the screen.']
];
const rumors=["Wrong train? Just stay on. The U1 goes all the way around.","They cut the last bus. See those yellow cars by the station? That's how I get home.","I used to know this street by the shop signs. Now it's just his face.","Try the alleys south of the avenue. Word is, there's a tape in every district.","Down here, the Wardens leave you alone. Guess they've gotta get home too.","Funny. I never heard the rain till they cut the music.","Need supplies? Little blue shop by the stairs. Tell 'em Nix sent you.","The Ministry? Right in the middle of town. You'll have to take the road."];
const coats=['#22bfb9','#658ef5','#fe8f58','#e472e9','#acdb6c','#81b6e4','#bf8cff','#ff7e99'];
const handles=['RIO','VIKA','CY','KOU','RUE','DAX','ELI','SIA','SOREN','IX','LIN','ASH','ORI','KAI','TEO','PAX'];
let talk=null,banner='',bannerTime=0,lastZone=-1,notice='',noticeTime=0;
function notify(s,t=3){notice=s;noticeTime=t}
function announce(s,t=2.6){banner=s;bannerTime=t}
function populate(z,g){
 const {x,y,i}=z,R=prng(676+i*1299);
 for(let j=0;j<28;j++){
  const h=j%4,u=105+R()*1450,v=118+R()*1040;
  let a=h===0?[u,620]:h===1?[401,v]:h===2?[558,v]:[u,770];
  if(j<5)a=[120+R()*283,g+R()*42-23];
  const p={x:x+a[0],y:y+a[1],look:floor(R()*8),name:handles[(i*3+j)%16],walk:j*1.6,a:R()*TAU,wait:R()*2,umbrella:R()>.62,line:floor(R()*8),home:null};
  if(!fits(p.x,p.y))continue;
  const dx=h===1||h===2?0:1,span=j<5?56:80+R()*210;
  p.home={x:p.x,y:p.y};
  p.dest={x:p.x+span*dx*(j%3===0?-1:1),y:p.y+span*(1-dx)};
  if(!clearLine(p,p.dest,8))p.dest={x:p.x-30,y:p.y};
  if(i<8&&j>=5&&j<13)Object.assign(p,{routine:z,shift:j%3,flat:{x:p.x,y:p.y}});
  resident(p)
 }
 for(let k=0;k<4;k++){
  const v=(k%2?1:-1);
  traffic.push({x:x+[144,324,930,1325][k],y:y+700+v*(y===DY?34:22),a:v>0?0:Math.PI,vx:v*(70+R()*33),vy:0,color:coats[(i+k)%8]});
  traffic.push({x:x+480-v*22,y:y+[170,344,921,1105][k],a:v*Math.PI/2,vy:v*(74+R()*35),vx:0,color:coats[(i+k+4)%8]})
 }
 if(!free(z))staffDistrict(z)
}
function talkTo(p){
 const z=p.station!=null?zones[p.station]:tileAt(p),i=p.i;
 const done=(msg,options=[])=>{mode='talk';choice=0;talk={p,msg,options:[...options,['LEAVE',()=>{}]]};clearInput();deck.dim(true)};
 if(p.storyRole)return storyTalk(p,done);
 if(p.cell!=null)return p.cell===3?quartermaster(done):briefCell(p.cell,done);
 if(p.errand!=null)return streetTalk(caseBook[p.errand]);
 if(p.regional)return regionalTalk(p);
 if(offersWork(p))return done(localVoices(p,z)||'I could use a hand with a job.',[['ASK ABOUT WORK',()=>orderOffer(p)],['DIRECTIONS',()=>streetNotes()]]);
 if(p.station===8)return done('We stop right under VEX. The west counter sells passes for Lumen and Frost. I always take the window seat.',[['MARK CHECK IN',()=>track(vexStops()[1])]]);
 if(p.station!=null){
  if(onJob(2)&&p===commuters(2)[0]){
   return done("I saw them put the radio crew on the midnight train. They were alive. I got it all on tape. Can you take this to Sena?",
    [['TAKE RECORDING',()=>reportReady(2)]])
  }
  return done(p.story||rumors[p.line],[
   ['FIND '+z.contact.name,()=>track({point:z.contact,text:'FIND '+z.contact.name})],
   ['MARK '+z.m.title,()=>track({point:z.gate,text:z.m.title})]
  ])
 }
 if(i==null&&z.i>=9)return done(p.story||rumors[p.line],[["MARK VEX",()=>track(vexStops()[0])]]);
 if(i==null){
  const area=z.stop?z:zones[nearestStop(floorNow?.b.door||p).i];
  return done(localVoices(p,z),[
   ['DIRECTIONS TO U1',()=>track({point:area.stop,text:'U1  /  '+area.name})],
   ['FIND A CLINIC',()=>track({point:area.shop,text:'NIGHT CLINIC'})]
  ])
 }
 const prev=(i+7)%8,b=1<<i,dest=zones[(i+1)%8];
 const actions=[];
 const accepted=!!(run.picked&b);
 if(run.picked&1<<prev)actions.push(['DELIVER  +60 CR',()=>{
  run.picked&=~(1<<prev);run.sent|=1<<prev;run.credits+=60;clearDestination(p);finishJob('COURIER TO '+z.name,60,'DELIVERY COMPLETE')
 }]);
 if(!free(z))actions.push(['MARK '+z.m.title,()=>{track({point:z.gate,text:z.m.title})}]);
 if(!(run.sent&b))actions.push([(accepted?'TRACK ':'COURIER TO ')+dest.name,()=>{
  run.picked|=b;track({point:dest.contact,text:'FIND '+dest.contact.name});notify('DELIVER TO '+dest.contact.name+' IN '+dest.name)
 }]);
 run.met|=b;save();
 done((run.picked&1<<prev?'You made it. I was beginning to worry. ':free(z)?contacts[i][3]:contacts[i][1])+(run.sent&b?'':' Courier job. '+contacts[i][2]),actions)
}
function supplies(z){
 mode='talk';choice=0;clearInput();deck.dim(true);
 const buy=(title,cost,fn)=>[title+'   '+cost+' CR',()=>{if(run.credits<cost){notify('NOT ENOUGH CREDITS');return}if(fn()!==false){run.credits-=cost;deck.fx('swap');notify('SUPPLIES RECEIVED')}}];
 talk={p:{name:'MOSS   /   '+z.name,look:4},msg:'You have '+run.credits+' credits. The clinic stays open all night. We can patch you up, restock your gear or reinforce that jacket.',
 options:[buy('PATCH UP',5,()=>{if(hero.hp===hero.maxHp){notify('ALREADY AT FULL HEALTH');return false}hero.hp=hero.maxHp}),buy('STORM REFILL',15,()=>{hero.weapon=3;hero.ammo=gear[3].max}),...(run.bonus<3?[buy('ARMOR +1',80,()=>{run.bonus++;hero.maxHp++;hero.hp++})]:[]),['LEAVE',()=>{}]]}
}
function endTalk(i){
 const action=talk.options[i]?.[1];talk=null;resume();action?.();save();guidance=0
}
function transmit(z){
 if(!ready(z))return notify('WARDENS STILL HOLD '+z.m.title);
 if(z.i===8){
  if(run.open!==255)return notify('LINK ALL EIGHT DISTRICTS FIRST');
  run.won=true;beginCoda();pin=lastPin=focus=null;gps=[];radioLock=false;resetMix('walk');deck.play(0);mode='victory';choice=0;clearInput()
 }else{
  run.open|=1<<z.i;run.credits+=100;hero.hp=hero.maxHp;saveStop(z.i);
  const s=afterHoursSave();s.flowers|=1<<z.i;s.fame+=3;
  news(z.name+' has taken back its frequency.','newsFree');
  message(contacts[z.i][0],contacts[z.i][3]+' Come to '+communityNames[z.i]+' east of the station. There is a yellow flower at your door.');
  finishJob(z.name+' IS FREE',100,'DISTRICT LIBERATED');
  resetMix('walk',run.open===255?0:9);if(!radioLock)deck.play(mixState.track);
  if(run.open===255){notify('THE MINISTRY IS EXPOSED   /   REACH AXIOM',6)}
 }
 for(const e of enemies)if(e.patrol&&(e.area===z||run.won))e.hp=0;
 reclaim(z);setHeat();shots=[];guidance=0;if(z.i===8)deck.fx('clear');save()
}
function defeated(e){
 if(!e.patrol)alarm(hero);
 run.credits+=e.patrol?2:5;
 if(floorNow&&e.tenant&&!enemies.some(o=>o.hp>0)){
  (run.secured??=[]).push(floorNow.id);stepDone(floorNow.b.title,(floorNow.index+1)+'F','FLOOR CLEAR')
 }
 if(e.zone){
  if(e.director)finishJob('VOSS HAS FALLEN','AXIOM','DIRECTOR DEFEATED')
  run.defeated.push(e.id);
  if(ready(e.zone)){
   if(!e.director)stepDone(e.zone.m.title,'RELAY EXPOSED','SITE CLEAR');
   notify('RELAY EXPOSED   /   E TO BROADCAST');guidance=0
  }
 }
 save()
}
// One incident can touch a whole crowd. Street and U1 reports share a clock,
// so a burst can raise one bar at most and never queues a later increase.
const heatGap=9,quietTime=7,riskLifetime=5;
let warnings=0,lastWarning=-Infinity,nextHeat=0;
const heatRisk=()=>elapsed-lastWarning<riskLifetime?warnings:0;
function setHeat(level=0,duration=0){
 heat=min(5,level);cooling=heat?duration:0;
 warnings=0;lastWarning=-Infinity;nextHeat=heat?elapsed+heatGap:0
}
function reportHeat(serious){
 if(heat)cooling=max(cooling,quietTime);
 if(heat===5||elapsed<nextHeat)return;
 if(!serious){
  if(elapsed-lastWarning<1)return;
  warnings=heatRisk()+1;lastWarning=elapsed;
  if(warnings<3)return
 }
 setHeat(heat+1,max(cooling,quietTime));
 patrolTime=min(.65,patrolTime)
}
function alarm(p,serious=false){
 if(run.won||rail||free(tileAt(p)))return false;
 reportHeat(serious);return heat>0
}
function coolHeat(dt){
 if(!heat||(cooling-=dt)>0)return;
 heat--;cooling=heat?3:0
}
function hurt(a,type){
 if(car){carHit(car,90,{x:car.x-cos(a)*17,y:car.y-sin(a)*17});return}
 damage(hero,a,type)
}
function enterCar(v){
 car=v;v.hull??=6;v.speed=0;Object.assign(hero,{x:v.x,y:v.y,rush:0});
 deck.fx('swap');mixStep(0);notify((v.model||'CAR')+'   /   C DASH   L RADIO   H JOBS   E EXIT')
}
function actions(){
 if(av)return avAct();
 if(rail)return null;
 const story=fileAction();if(story)return story;
 const extra=extraAction();if(extra)return extra;
 if(!floorNow&&airReady){const gate=airAccess();if(gate)return gate}
 if(car)return {text:'EXIT CAR',act:leaveCar};
 const parcel=deliveryAction();if(parcel)return parcel;
 if(floorNow){const errand=storyAction();if(errand)return errand}
 const z=tileAt(hero),p=hero;
 const use=(text,act)=>({text,act});
 if(!floorNow){
  const special=regionalAction();
  if(special)return special;
 }
 const access=buildingAction();if(access)return access;
 if(!floorNow&&z.i<9&&!free(z)&&near(p,z.goal,32)&&clearLine(p,z.goal))return use('BROADCAST',()=>transmit(z));
 if(!floorNow&&z.i<9&&z.stop){
  if(near(p,z.contact,41)&&clearLine(p,z.contact))return residentAction(z.contact);
  if(abs(p.x-z.stop.x)<59&&p.y-z.stop.y>=-51&&p.y-z.stop.y<=20)return use('U1  /  PLATFORM',()=>enterStation(z.stop));
  if(!(run.tapes&1<<z.i)&&near(p,z.tape,37))return use('RECOVER TAPE',()=>{
   run.tapes|=1<<z.i;run.credits+=40;if(!radioLock)deck.play(z.i+1);stepDone(tracks[z.i+1].name,40,'TAPE RECOVERED');save();clearDestination(z.tape)
  })
 }
 const cast=people.find(n=>n.storyRole&&near(n,p,32)&&clearLine(p,n,3));
 if(cast)return residentAction(cast);
 if(!floorNow){const errand=storyAction();if(errand)return errand}
 const d=getDrop();
 if(d)return use('SWAP  /  '+gear[d.w].name+' '+d.n,swap);
 const v=nearbyAuto();
 if(v)return autoAction(v);
 let best=null,dd=30;
 for(const n of people)if(n.i==null&&near(n,p,dd)&&clearLine(p,n)){dd=dist(n,p);best=n}
 if(best)return residentAction(best);
 return null
}
function interact(){
 if(mode!=='play'||doorMove)return;
 if(room||rideCraft)return specialKey('KeyE');
 if(av)return avAct()?.act();
 if(rail)return railAction();
 const a=actions();
 if(a)a.act();else notify('MOVE CLOSER TO INTERACT',1.25)
}
let lastPin=null;
function clearDestination(p){
 // Passing a door, station or contact is not the same as confirming a story lead.
 if(pin?.episode||lastPin?.episode)return;
 if(pin?.point===p){pin=focus=null;gps=[];guidance=0}
 if(lastPin?.point===p)lastPin=null
}
function track(destination){
 if(destination.episode)afterHoursSave().storyRoute=true;
 else if(lastPin?.episode)delete afterHoursSave().storyRoute;
 lastPin=pin=destination;guidance=0;focus=null;gps=[];deck.fx('tap');
 notify('TRACKING  /  '+pin.text,1.8)
}
function toggleRoute(){
 if(pin){
  lastPin=pin;pin=null;guidance=0;focus=null;gps=[];notify('ROUTE HIDDEN',1.8);
  if(lastPin.episode){afterHoursSave().storyRoute=false;save()}
 }
 else if(lastPin){track(lastPin);if(lastPin.episode)save()}
 else openPanel('map')
}
function updateGPS(){
 guidance=.32;if(rail||floorNow){focus=null;gps=[];return}
 const z=tileAt(hero);
 const arrived=pin&&near(hero,pin.point,car?38:23);
 if(arrived&&!pin.job&&!pin.episode){pin=null;lastPin=null}
 // Navigation is opt-in. The radar and objective header take over indoors.
 focus=activeSite?null:pin;
 gps=[];
 if(arrived&&focus?.episode)return;
 if(focus){
  const dest=tileAt(focus.point);
  let stop=focus.point;
  if(car){
   if(dest.i>=9){
    if(stop===dest.stop)stop=taxiBay;
    for(const q of ports.slice(1,4))if(near(stop,{x:q.x,y:q.y+239},48))stop={x:q.x-129,y:q.y+309};
    if(inside(stop,terminalBox,4))stop=taxiBay
   }else if(stop===dest.gate||inside(stop,dest.site,12)){
    stop={x:dest.gate.x-(dest.i===3?0:52),y:dest.gate.y+(dest.i===3?50:0)}
   }else if(stop===dest.stop)stop={x:dest.stop.x,y:dest.stop.y-39};
   else if(stop===dest.shop)stop={x:dest.shop.x,y:dest.shop.y+31}
  }
  gps=navigate(hero,stop,!!car);
  if(stop!==focus.point)gps.push(focus.point)
 }
 if(focus&&!gps.length)gps=[focus.point]
}
function streetLife(dt){
 if(!floorNow)trafficStep(dt);
 tickResidents(dt)
}
function moveCamera(dt){
 let u=car?cos(hero.a)*65:touchMode?cos(hero.a)*24:clamp((ptr.x-W/2)*.103,-61,61);
 let v=car?sin(hero.a)*37:touchMode?sin(hero.a)*18:clamp((ptr.y-H/2)*.1,-34,34);
 const k=1-Math.exp(-dt*(car?14:11));
 if(floorNow){
  const center=(v,w,b)=>b+56<w?(b-w)*.5:clamp(v-w/2,-28,b-w+28);
  cam.x+=(center(hero.x+u*.48,vw,floorNow.w)-cam.x)*k;
  cam.y+=((floorNow.hideout?(floorNow.h-vh)*.5:center(hero.y+v*.48,vh,floorNow.h))-cam.y)*k;return
 }
 cam.x+=(clamp(hero.x+u-vw/2,west-22,east-vw+22)-cam.x)*k;
 cam.y+=(clamp(hero.y+v-vh/2,north-22,south-vh+22)-cam.y)*k
}
function update(dt){
 delay=max(0,delay-dt);
 if(mode==='dead'){animateFx(dt);return}
 if(mode!=='play')return;
 lineTime+=dt;elapsed+=dt;transition=max(0,transition-dt);bannerTime-=dt;noticeTime-=dt;
 tickCompletion(dt);cityTick(dt);
 if(mode!=='play')return;
 if(room||rideCraft){specialStep(dt);return}
 airportTick(dt);
 if(av){avStep(dt);return}
 if(doorMove){crossDoor(dt);return}
 streetLife(dt);tickRiders(dt);
 if(rail){stepTrain(dt);return}
 if(freeze>0){freeze-=dt;return}
 meter=max(0,meter-dt);guidance-=dt;animateFx(dt);
 if(car){drive(dt);hero.inv=max(0,hero.inv-dt);if(streetRamp())return}else player(dt);
 if(mode!=='play'||doorMove)return;
 const z=tileAt(hero),site=place(hero);
 if(z.i!==lastZone){
  lastZone=z.i;if(z.stop&&(z.i<9||near(hero,z.stop,630)))saveStop(z.stop.i);
  if(!z.stop||dist(hero,z.stop)>130)announce(z.name,1.8);
  guidance=0
 }
 if(site!==activeSite){
  activeSite=site;guidance=0;
  if(site){
   gps=[];focus=null;
   clearDestination(z.gate);
   if(notice.startsWith('TRACKING'))noticeTime=0;
   announce(z.m.title,1.7);
   if(z.i===8)notify(run.open!==255?'MINISTRY LOCK   /   FREE ALL EIGHT SIGNALS':'END THE DIRECTORATE   /   FIND VOSS',4);
   hero.inv=max(.8,hero.inv)
  }
 }
 moveCamera(dt);
 if(!floorNow)patrol(dt);else coolHeat(dt)
 if(guidance<=0)updateGPS();
 if(!car&&!floorNow&&z.stop&&abs(hero.x-z.stop.x)<40&&hero.y>z.stop.y+8&&hero.y<z.stop.y+17&&vec().y>.6){
  enterStation(z.stop);return
 }
 for(const e of enemies)if(e.hp>0&&mode==='play'){
  if(!near(e,hero,465)){if(e.patrol&&!e.reinforcement)offDuty(e,dt);continue}
  if(e.zone&&e.zone!==activeSite&&!e.alert)continue;
  guard(e,dt)
 }
 stepShots(dt);
 if(pools.length>130)pools.splice(0,20);
 if(mode==='play'&&!rail&&!av)mixStep(dt,z);

}


// Populate the reclaimed spaces using the same tested walkable floor points.
function reclaim(z){
 if(z.returning)return;
 z.returning=true;welcomeNeighbours(z);
 z.guards.forEach((g,j)=>{
  if(j%2||j>=15)return;
  const [a,b]=z.m.foes[j],p={x:a+z.site.x,y:b+z.site.y};
  const shift=[{x:p.x+38,y:p.y},{x:p.x,y:p.y+30},{x:p.x-30,y:p.y},{x:p.x,y:p.y-30}].find(q=>clearLine(p,q,8));
  resident({...p,home:p,dest:shift||p,look:(j+z.i)%8,name:handles[(j+z.i)%16],walk:j,a:j*1.27,wait:2,line:j%8,local:z})
 });
}
function localVoices(n,z){
 if(n.story)return n.story;
 if(n.phase)return {INBOUND:'I have to catch the U1.',RETURN:'I work across town. Finally heading home.',CLUB:'I am going dancing. I can still hear the bass from here.',WORK:'Late for my shift. Again.',HOME:'Heading back to my flat. I have been up for twenty hours.'}[n.phase];
 if(n.local)return [
  'Nix has the night show now. She takes requests until sunrise.',
  'Every seat on this old train has a name again.',
  'See the apartment above us? The whole family is dancing.',
  'I came up here to hear the city without a siren.',
  'Eve is giving away dinner. Take a bowl for the ride.',
  'The man who shot the film was called Leif. Now everybody knows.',
  'Tomorrow the whole night shift gets a vote.',
  'I always thought that screen would look good with the lights off.',
  'I never thought I would get to walk through this door.'
 ][n.local.i];
 if(free(z))return "My neighbors leave their windows open now. They want to hear who's on the radio.";
 return rumors[n.line]
}
