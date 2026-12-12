// The last eight pirate broadcasters. Each has a story and an optional delivery.
const contacts=[
 ['NIX','Voss cut the city feed at midnight. My sister was reading the names of the missing. Take Ember Bar east of here and put her back on air.','A spare microphone for Sol. He dropped his on the tracks.','I heard her laugh over the speakers. I forgot what that sounded like.'],
 ['SOL','They call it the Ghost Depot. Half the missing people clocked in there that night. Their shift records are still on the transmitter.','These are the names from the night shift. Get them to Uma.','We read every name twice. People came out on the balconies to answer.'],
 ['UMA','Club Ion used to shake the apartment upstairs. Now they use the booth to loop speeches by Voss. Give us one song of our own.','Miro left me the only copy of his first record. Take it back to him.','We turned the speakers to the street. Nobody has gone home.'],
 ['MIRO','The Spire sends the curfew tone to every home in Veyra. Go east, then around to the south door. Let the morning crew sleep in.','I found a packet of seeds under the console. Eve will know what to do.','No siren. Just a hundred little alarm clocks going off at different times.'],
 ['EVE','The Directorate froze our food accounts for striking. The bazaar relay holds a copy of every ration card in the city.','This insulin needs to reach Fen with the next train.','Nobody showed a card at the stalls today. We ran out of bowls.'],
 ['FEN','The old canal archive holds the footage of the first arrests. My father was holding the camera. The patrol took him too.','Deliver this roll of film to Kit. He has a projector in the hall.','For ten seconds at the end he turns the camera on himself. I keep rewinding it.'],
 ['KIT','The union voted against the curfew. Voss sent the Wardens to close the hall. They never found the radio behind the stage.','A box of blank ballots. Take it to Yara in Halo.','The machinists are back. The first thing they built was a dance floor.'],
 ['YARA','Voss broadcasts his face across the plaza every minute. Replace it with the faces he made disappear.','Take the original curfew decree to Nix. The signature is a forgery.','The whole square has gone quiet. People keep pointing at the screen.']
];
const rumors=['The U1 circles the city. Stay aboard and it will bring you right back here.','They tore up the last bus route. I use the yellow cars by the station.','I used to take this street home with my eyes shut. Now every sign is his face.','Check the alleys south of the avenue. Someone hid a tape in each district.','The Wardens leave the underground alone. Even they need a ride home.','I never knew how loud the rain was until they cut the music.','The little blue shops near the stairs have supplies. Tell them Nix sent you.','The Ministry is right in the middle. You have to get there by road.'];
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
  people.push(p)
 }
 for(let k=0;k<4;k++){
  const v=(k%2?1:-1);
  traffic.push({x:x+R()*DX,y:y+700+v*22,a:v>0?0:Math.PI,vx:v*(70+R()*33),vy:0,color:coats[(i+k)%8]});
  traffic.push({x:x+480-v*22,y:y+R()*DY,a:v*Math.PI/2,vy:v*(74+R()*35),vx:0,color:coats[(i+k+4)%8]})
 }
 if(!free(z)){
  const a=agent(x+562,y+607,1,x+960,y+616,1,true),b=agent(x+410,y+914,0,x+410,y+770,1,true);
  a.area=b.area=z
 }
}
function talkTo(p){
 const z=tileAt(p),i=p.i;
 const done=(msg,options=[])=>{mode='talk';choice=0;talk={p,msg,options:[...options,['LEAVE',()=>{}]]};clearInput();deck.dim(true);deck.fx('tap')};
 if(i==null)return done(localVoices(p,z));
 const prev=(i+7)%8,b=1<<i,dest=zones[(i+1)%8];
 const actions=[];
 const accepted=!!(run.picked&b);
 if(run.picked&1<<prev)actions.push(['DELIVER  +60 CR',()=>{
  run.picked&=~(1<<prev);run.sent|=1<<prev;run.credits+=60;pin=null;announce('DELIVERED   /   +60 CR');deck.fx('clear')
 }]);
 if(!free(z))actions.push(['MARK '+z.m.title,()=>{pin={point:z.gate,text:z.m.title};notify('VENUE MARKED   /   FOLLOW GOLD')}]);
 if(!(run.sent&b))actions.push([(accepted?'TRACK ':'COURIER TO ')+dest.name,()=>{
  run.picked|=b;pin={point:dest.contact,text:'FIND '+dest.contact.name};notify('DELIVER TO '+dest.contact.name+' IN '+dest.name)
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
  run.won=true;pin=null;radioLock=false;deck.play(0);mode='victory';choice=0;clearInput()
 }else{
  run.open|=1<<z.i;run.credits+=100;hero.hp=hero.maxHp;saveStop(z.i);
  pin={point:z.stop,text:'U1  /  '+z.name,auto:true};announce(z.name+' IS FREE   /   +100 CR',4);
  if(!radioLock)deck.play(run.open===255?0:9);
  if(run.open===255){pin={point:zones[8].gate,text:'THE MINISTRY'};notify('THE MINISTRY IS EXPOSED   /   REACH AXIOM',6)}
 }
 for(const e of enemies)if(e.patrol&&(e.area===z||run.won))e.hp=0;
 reclaim(z);heat=0;shots=[];guidance=0;deck.fx('clear');save()
}
function defeated(e){
 alarm(hero,1);run.credits+=e.patrol?2:5;
 if(e.zone){
  if(e.director){announce('VOSS HAS FALLEN');deck.fx('clear')}
  run.defeated.push(e.id);
  if(ready(e.zone)){deck.fx('ok');pin={point:e.zone.goal,text:'BROADCAST'};notify('RELAY EXPOSED   /   E TO BROADCAST');guidance=0}
 }
 save()
}
function alarm(p,n){
 if(run.won||rail||free(tileAt(p)))return;
 if(cooling<4)heat=min(5,heat+n);
 cooling=8
}
function hurt(a,type){
 if(car&&car.hull>0){car.hull--;shock=3;hero.inv=.6;if(!car.hull){leaveCar();notify('ENGINE DOWN')}return}
 damage(hero,a,type)
}
function drive(dt){
 const v=car,{x,y}=vec();
 if(x||y){
  const turn=atan2(y,x)-v.a;
  v.a+=clamp(atan2(sin(turn),cos(turn)),-6*dt,6*dt);
  v.speed=min(415,v.speed+dt*362)
 }else v.speed=max(0,v.speed-dt*295);
 if(keys.Space)v.speed=max(0,v.speed-dt*1080);
 let px=v.x,py=v.y;
 const dx=cos(v.a)*v.speed*dt,dy=sin(v.a)*v.speed*dt;
 if(fits(px+dx,py,22)&&!place({x:px+dx,y:py}))v.x+=dx;
 if(fits(v.x,py+dy,22)&&!place({x:v.x,y:py+dy}))v.y+=dy;
 if(v.speed>130&&hypot(v.x-px,v.y-py)<v.speed*dt*.3){v.speed*=.19;shock=3;sparks(v);deck.fx('hit')}
 Object.assign(hero,{x:v.x,y:v.y,a:v.a});
 for(const e of enemies)if(e.hp>0&&near(v,e,24)&&v.speed>135&&e.stun<=0&&clearLine(v,e)){
  damage(e,v.a,'RUSH');v.speed*=.73
 }
}
function leaveCar(){
 for(let n=0;n<16;n++){
  let a=car.a+Math.PI/2+n*TAU/16,x=car.x+cos(a)*32,y=car.y+sin(a)*32;
  if(fits(x,y)&&clearLine(car,{x,y},7)){
   Object.assign(hero,{x,y,inv:1});car.speed=0;car=null;deck.fx('swap');guidance=0;return
  }
 }
 notify('MOVE INTO OPEN SPACE')
}
function enterCar(v){
 car=v;v.hull??=6;v.speed=0;Object.assign(hero,{x:v.x,y:v.y,rush:0});
 deck.fx('swap');if(!radioLock)deck.play(1+(tileAt(v).i%8));notify('WASD DRIVE   /   SPACE BRAKE   /   E EXIT')
}
function actions(){
 if(rail)return null;
 if(car)return {text:'EXIT CAR',act:leaveCar};
 const z=tileAt(hero),p=hero;
 const use=(text,act)=>({text,act});
 if(!free(z)&&near(p,z.goal,32)&&clearLine(p,z.goal))return use('BROADCAST',()=>transmit(z));
 if(z.stop){
  if(near(p,z.contact,41))return use('TALK TO '+z.contact.name,()=>talkTo(z.contact));
  if(abs(p.x-z.stop.x)<59&&p.y-z.stop.y>=-51&&p.y-z.stop.y<=20)return use('U1  /  PLATFORM',()=>enterStation(z.stop));
  if(near(p,z.shop,36))return use('NIGHT CLINIC',()=>supplies(z));
  if(!(run.tapes&1<<z.i)&&near(p,z.tape,37))return use('RECOVER TAPE',()=>{
   run.tapes|=1<<z.i;run.credits+=40;deck.play(z.i+1);announce(tracks[z.i+1].name+'   /   +40 CR');save();pin=null
  })
 }
 const d=getDrop();
 if(d)return use('SWAP  /  '+gear[d.w].name+' '+d.n,swap);
 const v=vehicles.find(q=>q.hull!==0&&near(q,p,40)&&clearLine(p,q));
 if(v)return use('DRIVE',()=>enterCar(v));
 const n=people.find(q=>near(q,p,27)&&clearLine(p,q));
 if(n)return use('TALK TO '+n.name,()=>talkTo(n));
 return null
}
function interact(){
 if(mode!=='play')return;
 if(rail)return railAction();
 const a=actions();
 if(a)a.act();else notify('MOVE CLOSER TO INTERACT',1.25)
}
function updateGPS(){
 guidance=.32;if(rail)return;
 const z=tileAt(hero);
 if(pin?.auto&&tileAt(pin.point)!==z)pin=null;
 if(pin&&near(hero,pin.point,22)&&pin.point!==z.stop&&pin.point!==z.goal&&pin.point!==z.gate)pin=null;
 focus=pin;
 if(!focus){
  if(activeSite&&!free(z)){
   const left=z.guards.filter(e=>e.hp>0).sort((a,b)=>dist(hero,a)-dist(hero,b));
   focus={text:left.length?'WARDENS  /  '+left.length:'BROADCAST',point:left[0]||z.goal}
  }else if(activeSite)focus={point:z.gate,text:'EXIT TO STREET'};
  else if(run.open===255&&!run.won)focus={point:zones[8].gate,text:'THE MINISTRY'};
  else if(!z.stop&&!run.won)focus={point:z.gate,text:'THE MINISTRY'};
  else if(!free(z)&&z.stop)focus=run.met&1<<z.i?{point:z.gate,text:z.m.title}:{point:z.contact,text:'TALK TO '+z.contact.name};
  else if(!run.won)focus={point:nearestStop(hero),text:'U1  /  NEXT DISTRICT'}
 }
 gps=[];
 if(focus){
  const dest=tileAt(focus.point);
  let stop=focus.point;
  if(car){
   if(stop===dest.gate||inside(stop,dest.site,12)){
    stop={x:dest.gate.x-(dest.i===3?0:52),y:dest.gate.y+(dest.i===3?50:0)}
   }else if(stop===dest.stop)stop={x:dest.stop.x,y:dest.stop.y-39};
   else if(stop===dest.shop)stop={x:dest.shop.x,y:dest.shop.y+31}
  }
  gps=route(hero,stop,terrain.length,!!car);
  if(stop!==focus.point)gps.push(focus.point)
 }
 if(focus&&!gps.length)gps=[focus.point]
}
function patrol(dt){
 cooling-=dt;patrolTime-=dt;
 if(cooling<0&&heat){cooling=3;heat--}
 if(!heat||patrolTime>0||activeSite||run.won||free(tileAt(hero)))return;
 patrolTime=5;
 if(enemies.filter(e=>e.patrol&&e.hp&&near(e,hero,320)).length>=heat+1)return;
 for(let j=0;j<16;j++){
  const a=rand(0,TAU),p={x:hero.x+cos(a)*267,y:hero.y+sin(a)*267};
  if(!fits(p.x,p.y,11)||place(p)||free(tileAt(p)))continue;
  const e=agent(p.x,p.y,heat>2?1:0,null,null,1,true);
  e.area=tileAt(p);e.alert=5;e.target={x:hero.x,y:hero.y};e.reinforcement=true;break
 }
}
function streetLife(dt){
 for(const v of traffic){
  v.x=wrap(v.x+v.vx*dt,WX);v.y=wrap(v.y+v.vy*dt,WY);
  if(car&&near(v,hero,31)&&!hero.inv){shock=2;car.speed*=.63;hero.inv=.45}
 }
 if(rail)return;
 for(const n of people){
  if(!near(n,hero,545))continue;
  const panic=(heat>0||car)&&near(n,hero,110);
  if(!panic&&(n.wait>0||near(n,hero,23))){n.wait-=dt;if(near(n,hero,23))n.a=angle(n,hero);continue}
  if(!panic&&dist(n,n.dest)<3){[n.home,n.dest]=[n.dest,n.home];n.wait=rand(.3,4);continue}
  n.a=panic?angle(hero,n):angle(n,n.dest);
  const step=dt*(panic?88:21);
  const x=n.x,y=n.y;move(n,cos(n.a)*step,sin(n.a)*step,6);
  if(x===n.x&&y===n.y&&!panic){n.dest={x:n.x+rand(-54,54),y:n.y+rand(-42,42)};n.wait=1}
  n.walk+=step*.2
 }
}
function moveCamera(dt){
 let u=car?cos(hero.a)*65:touchMode?cos(hero.a)*24:clamp((ptr.x-W/2)*.103,-61,61);
 let v=car?sin(hero.a)*37:touchMode?sin(hero.a)*18:clamp((ptr.y-H/2)*.1,-34,34);
 const k=1-Math.exp(-dt*(car?14:11));
 cam.x+=(clamp(hero.x+u-vw/2,-22,WX-vw+22)-cam.x)*k;
 cam.y+=(clamp(hero.y+v-vh/2,-22,WY-vh+22)-cam.y)*k
}
function update(dt){
 delay=max(0,delay-dt);
 if(mode==='dead'){animateFx(dt);return}
 if(mode!=='play')return;
 lineTime+=dt;elapsed+=dt;transition=max(0,transition-dt);bannerTime-=dt;noticeTime-=dt;
 streetLife(dt);
 if(rail){stepTrain(dt);return}
 if(freeze>0){freeze-=dt;return}
 meter=max(0,meter-dt);guidance-=dt;animateFx(dt);
 if(car){drive(dt);hero.inv=max(0,hero.inv-dt)}else player(dt);
 if(mode!=='play')return;
 const z=tileAt(hero),site=place(hero);
 if(z.i!==lastZone){
  lastZone=z.i;if(z.stop)saveStop(z.i);
  if(!z.stop||dist(hero,z.stop)>130)announce(z.name,1.8);
  guidance=0
 }
 if(site!==activeSite){
  activeSite=site;guidance=0;
  if(site){
   if(pin?.point===z.gate)pin=null;
   announce(z.m.title,1.7);
   if(z.i===8)notify(run.open!==255?'MINISTRY LOCK   /   FREE ALL EIGHT SIGNALS':'END THE DIRECTORATE   /   FIND VOSS',4);
   if(!radioLock&&!free(z))deck.play(z.i===8?4:z.i+1);
   hero.inv=max(.8,hero.inv)
  }
 }
 moveCamera(dt);patrol(dt);
 if(guidance<=0)updateGPS();
 if(!car&&z.stop&&abs(hero.x-z.stop.x)<40&&hero.y>z.stop.y+8&&hero.y<z.stop.y+17&&vec().y>.6){
  enterStation(z.stop);return
 }
 for(const e of enemies)if(e.hp>0&&near(e,hero,465)&&mode==='play'){
  if(e.zone&&e.zone!==activeSite&&!e.alert)continue;
  guard(e,dt)
 }
 for(let b of shots){
  b.t-=dt;b.x+=dt*b.vx;b.y+=dt*b.vy;
  if(!fits(b.x,b.y,.6)){sparks(b,4);b.t=0;continue}
  if(b.enemy){
   if(hero.rush<=0&&dist(hero,b)<(car?16:7)){hurt(b.a,'shot');b.t=0}
  }else for(let p of enemies)if(p.hp>0&&near(p,b,10)){damage(p,b.a,'shot');b.t=0;break}
 }
 shots=shots.filter(b=>b.t>0);
 if(pools.length>130)pools.splice(0,20);
 if(enemies.length>190)enemies=enemies.filter(e=>!e.reinforcement||e.hp>0&&near(hero,e,660))
}


// Populate the reclaimed spaces using the same tested walkable floor points.
function reclaim(z){
 if(z.returning)return;
 z.returning=true;
 z.guards.forEach((g,j)=>{
  if(j%2||j>=15)return;
  const [a,b]=z.m.foes[j],p={x:a+z.site.x,y:b+z.site.y};
  const shift=[{x:p.x+38,y:p.y},{x:p.x,y:p.y+30},{x:p.x-30,y:p.y},{x:p.x,y:p.y-30}].find(q=>clearLine(p,q,8));
  people.push({...p,home:p,dest:shift||p,look:(j+z.i)%8,name:handles[(j+z.i)%16],walk:j,a:j*1.27,wait:2,line:j%8,local:z})
 });
}
function localVoices(n,z){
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
 if(free(z))return 'The loudspeakers play real voices now. My neighbors have started leaving their windows open.';
 return rumors[n.line]
}
