const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=['core','acoustics','catalog','club','mix','maps','city','layout','transit','game','completion','life','residents','traffic','wardens','interiors','addresses','plans','errands','shift','resistance','arrival','course','window','flight','terminal','field','region','asphalt','departures','airside','voices','nocturne','shifts','handset','episodes','storycast','trackside','loft','garage','block09','dispatch','harbour','airclub','daybreak'].map(name=>fs.readFileSync(path.join(__dirname,'../src/'+name+'.js'),'utf8')).join('\n').replace('/*SPACES*/','{}').replace('/*RECORDINGS*/','[]').replace('/*VOICEBANK*/',()=>JSON.stringify(Object.fromEntries(require('../src/dialogue.json').map(({id,who,text})=>[id,[who,text,'voice/'+id+'.mp3']]))));
const canvas=()=>({getContext:()=>({fillRect(){}})});
function simulation(check){
 const bag=new Map();
 const context=vm.createContext({console,assert,innerWidth:1280,innerHeight:720,devicePixelRatio:1,
  matchMedia:()=>({matches:false}),window:{addEventListener(){}},document:{querySelector:canvas,createElement:canvas},
  localStorage:{getItem:k=>bag.get(k),setItem:(k,v)=>bag.set(k,v)}});
 vm.runInContext(source+'\n('+helpers.toString()+')('+check.toString()+')',context);
}
function helpers(check){
 data.blood=0;
 function resumeGame(){mode='play';clearInput()}
 globalThis.resume=resumeGame;
 start();
 function tick(n,k=''){
  clearInput();for(let key of k)keys['Key'+key]=true;
  for(let i=0;i<n;i++)update(1/120);
  clearInput()
 }
 function walk(point){
  const path=route(hero,point);assert.ok(path.length,'path missing');
  for(const p of path){
   let i=0;
   while(dist(hero,p)>1.4&&i<5000){
    const a=angle(hero,p);
    // Test the walkable map independently of dynamic street traffic.
    const dx=cos(a)*1.12,dy=sin(a)*1.12;
    if(fits(hero.x+dx,hero.y))hero.x+=dx;
    if(fits(hero.x,hero.y+dy))hero.y+=dy;
    i++
   }
   assert.ok(i<5000,'stuck at '+hero.x+','+hero.y+' to '+p.x+','+p.y)
  }
  assert.ok(dist(hero,point)<2)
 }
 check(tick,walk)
}
test('Autonomous train stays on schedule for a full lap, then returns',()=>simulation((tick)=>{
 for(let i=0;i<=stopOrder.length;i++){
  tick(i?1440:210);
  assert.equal(rail.i,stopOrder[i%9]);assert.ok(ride.open&&rail.aboard);assert.ok(timetable(stopOrder[i%9]).open);
  assert.equal(run.station,stopOrder[i%9]);assert.equal(mode,'play');
 }
 tick(1440-425);assert.ok(!ride.open);tick(120,'W');assert.ok(rail.aboard)
}));
test('Street, train, next station and walk back to the street, including VEX',()=>simulation((tick)=>{
 for(const i of stopOrder){
  if(i===0)tick(144);
  tick(225,'W');assert.equal(rail,null);assert.ok(near(hero,stations[i],50));
  interact();assert.ok(rail&&!rail.aboard);
  tick(178,'S');assert.ok(rail.aboard);
  let n=0;
  while((!ride.open||rail.i===i)&&++n<1650)tick(1);
  assert.equal(rail.i,nextStop(i));assert.ok(ride.open)
 }
}));
test('All nine venues, all eight tapes, supply points, hostiles and 36 cars are accessible',()=>simulation((tick,walk)=>{
 tick(360,'W');
 for(const z of zones){
  if(z.stop){
   walk(z.stop);walk(z.contact);walk(z.shop);walk(z.tape);
   interact();assert.ok(run.tapes&1<<z.i)
  }
  walk(z.gate);walk(z.goal);walk(z.gate);
  for(const e of z.guards){assert.ok(fits(e.x,e.y));assert.ok(route(z.gate,e).length)}
 }
 for(const v of vehicles){assert.ok(fits(v.x,v.y,22));assert.ok(route(stations[0],v).length)}
 assert.equal(run.tapes,255)
}));
test('Travel by car across districts and get back out',()=>simulation((tick,walk)=>{
 tick(380,'W');walk({x:vehicles[0].x-24,y:vehicles[0].y});interact();assert.ok(car);
 // Leave the lane clear for this long drive. Collisions have separate tests.
 traffic.length=0;fleet.splice(0,fleet.length,...vehicles);
 tick(46,'D');tick(435,'S');
 assert.ok(hero.y>DY);interact();assert.ok(!car);assert.ok(fits(hero.x,hero.y));
}));
test('Contacts, courier jobs, purchases, and recovery use the same save',()=>simulation((tick,walk)=>{
 tick(380,'W');walk(zones[0].contact);interact();assert.equal(mode,'talk');endTalk(1);assert.equal(run.picked,1);
 walk(zones[1].contact);interact();endTalk(0);assert.equal(run.sent,1);assert.equal(run.credits,90);
 walk(zones[1].shop);tick(1,'W');assert.equal(mode,'talk');endTalk(2);assert.equal(run.bonus,1);
 hero.hp=1;hero.inv=0;damage(hero,0,'shot');assert.equal(mode,'dead');spawn(false);
 assert.equal(hero.hp,6);assert.equal(JSON.parse(localStorage.getItem(storageKey)).run.sent,1)
}));
test('Nonlinear uprising, district progress and the final broadcast',()=>simulation((tick,walk)=>{
 tick(380,'W');
 for(let i of [8,6,2,5,0,7,3,4,1,8]){
  const z=zones[i];walk(z.gate);walk(z.goal);
  if(!ready(z)){
   interact();assert.equal(free(z),false);
   for(const e of z.guards)while(e.hp>0)damage(e,0,'RUSH');
  }
  assert.ok(ready(z));interact();
  assert.equal(free(z),i!==8||run.open===255);
  if(i<8)assert.equal(mode,'play')
 }
 assert.equal(run.won,true);assert.equal(mode,'victory');assert.equal(run.open,255);
 assert.ok(JSON.parse(localStorage.getItem(storageKey)).run.won)
}));

test('The city can be repopulated without duplicating residents',()=>simulation((tick,walk)=>{
 tick(352,'W');
 const z=zones[0],before=people.length;
 for(const e of z.guards)while(e.hp>0)damage(e,0,'CUT');
 walk(z.goal);interact();const total=people.length;
 assert.ok(total>before);reclaim(z);assert.equal(people.length,total);
 const p=people.find(n=>n.local===z);talkTo(p);assert.ok(talk.msg.includes('Nix'));
}));
test('Waiting on the platform never boards without a player action',()=>simulation((tick)=>{
 tick(378,'W');interact();tick(78,'S');tick(3110);
 assert.equal(rail.i,0);assert.equal(rail.aboard,false);
 tick(850,'S');assert.equal(rail.aboard,true)
}));
test('Pirate Radio, packaged tracks and the hosted mix share the same 23 recordings',()=>{
 const {tracks,radioGroups}=require('../src/catalog.js');
 const docs=path.join(__dirname,'../docs');
 const list=JSON.parse(fs.readFileSync(path.join(docs,'index.html'),'utf8').match(/const recordings=(\[.*?\]);/)[1]);
 assert.deepEqual(tracks.map(t=>t.file),list);assert.equal(tracks.length,23);
 assert.equal(new Set(list).size,list.length);
 assert.equal(new Set(tracks.map(t=>t.name)).size,list.length);
 assert.deepEqual(radioGroups,[['NACHTSCHICHT',0,10],['SIGNAL',10,13],['BLACKOUT',13,20],['NIGHT AIR',20,23]]);
 assert.deepEqual(tracks.slice(10,13).map(t=>t.name),['NACHTFUNK','FERNLICHT','FLUCHTWEG']);
 assert.equal(tracks[0].name,'LEERFAHRT');assert.equal(list[0],'music/fm/10.mp3');
 assert.equal(tracks[19].name,'SPERRKREIS');assert.equal(list[19],'music/blackout/9.mp3');
 assert.deepEqual(list.filter(f=>f.startsWith('music/night/')),['music/night/0.mp3']);
 const onDisk=fs.readdirSync(path.join(docs,'music'),{recursive:true}).filter(f=>f.endsWith('.mp3')).map(f=>'music/'+f.split(path.sep).join('/'));
 assert.deepEqual(onDisk.sort(),list.slice().sort());
 for(const file of list)assert.ok(fs.statSync(path.join(docs,file)).size>1000000)
});

test('Axiom starts Sperrkreis on approach and respects the journey, radio lock and final broadcast',()=>simulation(tick=>{
 tick(380,'W');
 const core=zones[8],outside=zones[1];
 const cross=(z)=>{hero.x=z.x+397;hero.y=z.y+698;tick(1)};
 deck.play(2);cross(core);
 assert.equal(activeSite,null);assert.equal(deck.id,sperrkreis);
 enterCar({x:hero.x,y:hero.y});assert.equal(deck.id,sperrkreis);car=null;
 Object.assign(hero,{x:core.gate.x+18,y:core.gate.y});tick(1);
 assert.equal(activeSite,core);assert.equal(deck.id,sperrkreis);
 cross(outside);assert.equal(deck.id,2);
 radioLock=true;deck.play(10);cross(core);
 assert.equal(deck.id,10);assert.equal(cityMixTrack(),sperrkreis);
 radioLock=false;deck.play(cityMixTrack());
 run.open=255;core.guards.forEach(g=>g.hp=0);transmit(core);
 assert.ok(run.won);assert.equal(deck.id,0);
 resume();cross(outside);cross(core);assert.equal(deck.id,0)
}));

test('Routes are opt-in, can be hidden and never draw in occupied venues',()=>simulation((tick,walk)=>{
 tick(380,'W');
 const z=zones[0];
 updateGPS();assert.ok(!pin&&!focus&&!gps.length);
 walk(z.contact);interact();endTalk(talk.options.length-1);
 assert.ok(!pin&&!run.picked);
 interact();endTalk(1);updateGPS();
 assert.equal(run.picked,1);assert.ok(pin&&gps.length);
 toggleRoute();updateGPS();assert.ok(!pin&&!focus&&!gps.length);assert.equal(run.picked,1);
 toggleRoute();updateGPS();assert.ok(pin?.point===zones[1].contact);
 Object.assign(hero,{x:z.gate.x+45,y:z.gate.y});tick(1);
 assert.ok(activeSite===z&&pin&&!focus&&!gps.length);
 for(const e of z.guards)while(e.hp>0)damage(e,0,'CUT');
 updateGPS();assert.ok(ready(z)&&!focus&&!gps.length);
 Object.assign(hero,{x:z.gate.x-34,y:z.gate.y});freeze=0;tick(1);
 assert.ok(!activeSite&&focus&&gps.length);
 track({point:z.gate,text:z.m.title});Object.assign(hero,z.gate);updateGPS();
 assert.ok(!pin&&!lastPin)
}));
test('Street residents react to hits, can be helped and never pay a bounty',()=>simulation(()=>{
 toStreet(0);
 const z=zones[0],victim=z.contact,other=people.find(n=>n.i==null);
 Object.assign(hero,{x:290,y:393,a:0,inv:0});
 Object.assign(other,{x:323,y:409});
 const before=run.credits;
 strike();
 assert.equal(victim.hp,1);assert.ok(victim.reply>0);assert.equal(heat,1);
 assert.match(actions().text,/HELP/);interact();assert.equal(victim.hp,2);
 assert.ok(hitTarget({x:victim.x,y:victim.y,a:0,enemy:false}));
 assert.ok(victim.down>0&&other.fear>0);
 assert.equal(score,0);assert.equal(run.credits,before);assert.ok(!ready(z));
 interact();assert.equal(victim.hp,2);interact();assert.equal(mode,'talk');
 endTalk(talk.options.length-1);
 hitResident(other,0,'shot');assert.ok(other.down>0);advanceResident(other,31,true);
 assert.equal(other.hp,2);assert.equal(other.down,0);
 talkTo(other);endTalk(1);assert.ok(pin?.point===z.shop)
}));
test('Traffic queues, yields to a pedestrian, resumes and can be taken over',()=>simulation(()=>{
 toStreet(0);
 assert.equal(fleet.length,vehicles.length+traffic.length);assert.ok(fleet.length>=165);
 assert.ok(!people.some(n=>touchingAuto(n.x,n.y,6)));
 traffic.length=vehicles.length=fleet.length=people.length=enemies.length=0;
 const a={x:690,y:722,vx:99,vy:0,a:0},b={...a,x:616};
 traffic.push(a,b);initFleet();Object.assign(hero,{x:850,y:722});
 for(let j=0;j<390;j++){
  trafficStep(1/120);
  assert.ok(!footprint(a,hero.x,hero.y,7)&&!contactNormal(a,b))
 }
 assert.ok(a.braking&&b.braking&&a.speed===0&&b.speed===0);
 assert.ok(nearbyAuto()===a);
 for(let i=0;i<48;i++)walkHero(-1,0);
 assert.ok(!footprint(a,hero.x,hero.y,7));
 hero.y-=33;
 const stopped=a.x;
 for(let j=0;j<54;j++)trafficStep(1/120);
 assert.ok(a.x>stopped+2&&a.speed>0);
 interact();assert.ok(car===a&&traffic.length===1&&vehicles[0]===a);
 assert.ok(people.length===1&&people[0].fear>0);assert.equal(heat,1);
 interact();assert.ok(!car&&!touchingAuto(hero.x,hero.y,7))
}));
test('Off-centre collisions transfer momentum and spin, walls bounce, engines can be repaired',()=>simulation(()=>{
 toStreet(0);
 fleet.length=vehicles.length=traffic.length=people.length=enemies.length=0;
 const a={x:752,y:722,a:0},b={x:797,y:731,a:0};
 vehicles.push(a,b);initFleet();a.dx=315;enterCar(a);
 travelBody(a,1/120);
 assert.ok(a.hull<6&&b.hull<6&&a.dx<150&&b.dx>150);
 assert.ok(Math.abs(a.spin)>0&&Math.abs(b.spin)>0&&!contactNormal(a,b));
 const old=b.x;trafficStep(1/120);assert.ok(b.x>old);
 a.impact=0;carHit(a,345,b);assert.ok(!car&&a.hull===0);
 assert.ok(nearbyAuto()===a);interact();assert.equal(a.hull,6);assert.ok(!car);
 Object.assign(a,{x:west+37,y:722,a:Math.PI,dx:-290,dy:0,spin:0,impact:0});
 travelBody(a,1/120);assert.ok(a.dx>0&&a.hull<6&&roadClear(a))
}));
test('All patrol routes are walkable. Vipers and Bastions roam, engage and stand down',()=>simulation(()=>{
 toStreet(0);
 for(const z of zones){
  assert.ok(z.guards.some(e=>e.role));
  for(let i=0;i<corners.length;i++)for(const j of corners[i][2])
   assert.ok(clearLine(corner(z,i),corner(z,j),7));
 }
 const e=enemies.find(p=>p.patrol&&p.role==='viper'),old={x:e.x,y:e.y};
 for(let i=0;i<80;i++)guard(e,1/120);
 assert.ok(dist(e,old)>12&&!shots.length&&!heat);
 Object.assign(e,{x:820,y:730});Object.assign(hero,{x:920,y:730});
 heat=3;cooling=12;
 for(let i=0;i<122;i++)guard(e,1/120);
 assert.ok(e.hp===2&&shots.length===3&&shots.every(b=>b.enemy));
 shots=[];heat=0;guard(e,1/120);assert.ok(!e.alert&&!e.wind&&!e.burst);
 const b=enemies.find(p=>p.patrol&&p.role==='bastion');
 Object.assign(b,{x:851,y:728});heat=5;
 for(let i=0;i<127;i++)guard(b,1/120);
 assert.equal(b.hp,3);assert.equal(new Set(shots.map(p=>p.a)).size,3);
 assert.ok(!b.area.guards.includes(e)&&!b.area.guards.includes(b));
 const v=vehicles[0];enterCar(v);hitTarget({x:v.x,y:v.y,enemy:true,a:0});
 assert.equal(v.hull,5);
 enterStation(stations[0]);assert.equal(heat,0);assert.equal(shots.length,0)
}));
test('Wardens move on sight and commit to a visible warning before firing',()=>simulation(()=>{
 toStreet(0);fleet.length=people.length=enemies.length=0;
 Object.assign(hero,{x:920,y:730});
 const e=agent(810,730,0,null,null,0);
 for(let i=0;i<24;i++)guard(e,1/120);
 assert.ok(e.notify>0&&e.x>830&&e.x<833,'no stationary alert wait');
 const ranged=agent(785,730,1,null,null,0);
 for(let i=0;i<22;i++)guard(ranged,1/120);
 assert.ok(ranged.x>794&&ranged.wind>.25&&!shots.length);
 const bearing=ranged.lock;hero.y+=26;
 for(let i=0;i<46;i++)guard(ranged,1/120);
 assert.equal(shots.length,1);assert.equal(shots[0].a,bearing);
 assert.ok(shots[0].enemy&&shots[0].power===1);
 assert.ok(chaseSpeed({role:'viper'})>chaseSpeed(e)&&chaseSpeed({role:'bastion'})<chaseSpeed(e))
}));
test('Every held attack cycles faster and still consumes one charge per use',()=>simulation(()=>{
 toStreet(0);fleet.length=people.length=enemies.length=0;
 Object.assign(hero,{x:815,y:730,a:0});
 for(const [w,limit] of [[0,21],[1,16],[2,38],[3,8]]){
  Object.assign(hero,{weapon:w,ammo:gear[w].max,attack:0,swing:0});
  shots=[];keys.KeyJ=true;
  attackInput(hero);
  if(w){
   assert.equal(hero.ammo,gear[w].max-1);assert.ok(shots[0].vx>720);
   assert.equal(shots.length,w===2?7:1)
  }else assert.ok(hero.swing>0);
  let steps=0;
  while(hero.attack>0&&steps<=limit){combatTimers(hero,1/120);steps++}
  assert.ok(steps<=limit);
  attackInput(hero);assert.ok(hero.attack>0);
  if(w)assert.equal(hero.ammo,gear[w].max-2);
  clearInput()
 }
}));
test('Player power belongs to the shot, stays out of civilian damage and cannot skip a thin wall',()=>simulation(()=>{
 toStreet(0);fleet.length=people.length=enemies.length=0;
 Object.assign(hero,{x:806,y:730,a:0,weapon:1,ammo:8});
 const guard=specialize(agent(907,730,1,null,null,1),'bastion');
 scatter(hero,0,false);hero.weapon=3;
 for(let i=0;i<15;i++)stepShots(1/120);
 assert.equal(guard.hp,1);assert.equal(shots.length,0);assert.ok(freeze<=.01);
 const b=agent(833,730,2,null,null,0);strike();assert.equal(b.hp,0);
 assert.equal(guard.hp,1);
 const bystander=resident({x:834,y:730,a:0,look:1,line:1});
 strike();assert.equal(bystander.hp,1);
 people.length=0;solid(847,714,2,34);
 for(const w of [1,2,3]){
  hero.weapon=w;scatter(hero,0,false);
  for(let i=0;i<20;i++)stepShots(1/120);
  assert.equal(guard.hp,1);assert.equal(shots.length,0)
 }
}));
test('Commuters offer directions and the walking animation eases to a stop',()=>simulation(tick=>{
 tick(180,'W');assert.ok(rail&&!rail.aboard&&hero.gait>.9);
 tick(50);assert.ok(hero.gait<.01);
 const p=commuters(rail.i)[0];Object.assign(hero,{x:p.x,y:p.y});
 interact();assert.ok(mode==='talk'&&talk.p===p);
 endTalk(0);assert.ok(pin?.point===zones[rail.i].contact)
}));

test('Every marked entrance is accessible and all floors connect the stairs, occupants and stash',()=>simulation((tick)=>{
 toStreet(0);const open=roofs.filter(b=>b.door);
 assert.ok(open.length>=roofs.length*.9);
 let floors=0;
 for(const b of open){
  assert.ok(route(stations[0],b.door).length);
  Object.assign(hero,b.door);hero.y+=4;
  assert.ok(!actions()?.text.startsWith('ENTER '));
  tick(5,'W');assert.ok(doorMove?.b===b&&doorMove?.target===0,b.title);
  tick(78);assert.ok(floorNow?.b===b&&!doorMove);
  assert.ok(b.high>=2);
  for(let i=0;i<b.high;i++){
   loadFloor(b,i);floors++;
   const f=floorNow;
   assert.equal(f.index,i);assert.ok(f.hostile?enemies.length>0:people.length>0);
   for(const p of [f.down,f.up||f.cache,...people,...enemies]){
    assert.ok(fits(p.x,p.y)&&route(f.down,p).length,'blocked '+f.id+' at '+p.x+','+p.y)
   }
  }
  restoreStreet()
 }
 assert.ok(floors>500);assert.equal(floors,open.reduce((sum,b)=>sum+b.high,0))
}));
test('Door animation swaps floors, preserves loot and restores the city on exit or recovery',()=>simulation((tick,walk)=>{
 toStreet(0);
 const b=roofs.find(b=>b.kind==='market'&&b.door),streetEnemies=enemies,crowd=people;
 Object.assign(hero,b.door);
 track({point:zones[1].stop,text:'U1'});
 tick(22,'W');assert.ok(doorMove&&!floorNow);
 tick(61);assert.ok(floorNow&&floorNow.index===0&&!doorMove&&pin&&!focus&&!gps.length);
 const friend=people[0];
 for(let i=1;i<b.high;i++){
  walk(floorNow.up);tick(1,'W');tick(82);assert.equal(floorNow.index,i)
 }
 walk(floorNow.cache);
 const credit=run.credits;interact();interact();assert.equal(run.credits,credit+18);
 for(let i=b.high-1;i>=0;i--){
  if(!i)assert.ok(people.includes(friend));
  walk(floorNow.down);tick(1,'S');tick(82)
 }
 assert.ok(!floorNow&&people===crowd&&enemies.includes(streetEnemies[0])&&focus&&near(hero,b.door,38));
 const depot=roofs.find(b=>b.secure&&b.door);
 Object.assign(hero,depot.door);tick(1,'W');tick(82);assert.ok(floorNow.hostile);
 for(const e of enemies)while(e.hp>0)damage(e,0,'CUT');
 assert.ok(run.secured.includes(floorNow.id));assert.equal(run.defeated.length,0);
 hero.hp=1;hero.inv=0;damage(hero,0,'shot');assert.equal(mode,'dead');
 spawn(false);assert.ok(!floorNow&&people===crowd&&enemies.includes(streetEnemies[0])&&near(hero,stations[0],45))
}));

test('Only walking into the opening enters, and held movement carries across the doorway',()=>simulation(tick=>{
 toStreet(0);
 const b=zones[0].structures[0],p=b.door;
 Object.assign(hero,p);hero.x-=36;
 tick(56,'D');assert.ok(hero.x>p.x+30&&!doorMove&&!floorNow);
 tick(12,'W');assert.ok(!doorMove&&!floorNow);
 Object.assign(hero,p);tick(12);tick(10,'S');assert.ok(!doorMove&&!floorNow);
 tick(102,'W');assert.ok(floorNow?.b===b&&!doorMove&&hero.y<floorNow.down.y-50);
 tick(90);assert.equal(floorNow.index,0);
 Object.assign(hero,floorNow.down);hero.x-=32;
 tick(59,'D');assert.ok(!doorMove&&floorNow?.b===b);
 Object.assign(hero,floorNow.down);hero.y-=18;
 tick(101,'S');assert.ok(!floorNow&&!doorMove&&hero.y>p.y+32)
}));
test('Touch movement can enter diagonally and releasing it during the transition stops walking',()=>simulation(()=>{
 toStreet(0);
 const b=zones[0].structures[0];
 Object.assign(hero,b.door);hero.y+=12;hero.x-=12;
 sticks.move={dx:1,dy:-1};
 for(let i=0;i<16;i++)update(1/120);
 assert.ok(doorMove?.b===b&&sticks.move);
 sticks.move=null;
 for(let i=0;i<95;i++)update(1/120);
 assert.ok(floorNow?.b===b&&!doorMove);assert.equal(hero.y,floorNow.down.y-48);
 assert.equal(hero.x,floorNow.down.x)
}));

test('The player stops at residents and guards, can slide past, and still makes contact in a rush',()=>simulation(tick=>{
 toStreet(0);const contact=zones[0].contact;
 people.length=0;people.push(contact);enemies=[];
 Object.assign(hero,{x:contact.x-54,y:contact.y});
 tick(65,'D');
 assert.ok(hero.x<contact.x&&dist(hero,contact)>=bodyGap&&dist(hero,contact)<bodyGap+1);
 assert.match(actions().text,/TALK TO NIX/);
 tick(27,'DS');tick(43,'D');
 assert.ok(hero.x>contact.x&&dist(hero,contact)>=bodyGap);
 const guard=agent(338,415,2,null,null,1);
 Object.assign(hero,{x:285,y:415});
 for(let j=0;j<80;j++)walkHero(1,0);
 assert.ok(hero.x<guard.x&&dist(hero,guard)>=bodyGap);
 for(let j=0;j<12;j++)move(guard,-1,0);
 assert.ok(dist(hero,guard)>=bodyGap);
 hero.dir=0;hero.hits=new Set();hero.rush=.145;
 for(let j=0;j<14;j++)player(1/120);
 assert.equal(guard.hp,1);
 assert.ok(hero.x<guard.x&&dist(hero,guard)>=bodyGap)
}));
test('Pedestrians cannot walk through a stationary player, including on an upper storey',()=>simulation(()=>{
 toStreet(0);const b=roofs.find(q=>q.kind==='lofts');
 loadFloor(b,1);
 const n=people[0];Object.assign(hero,{x:floorNow.w/2,y:floorNow.h-84});
 Object.assign(n,{x:hero.x-42,y:hero.y});
 for(let i=0;i<80;i++)move(n,1,0,6);
 assert.ok(n.x<hero.x&&dist(n,hero)>=bodyGap);
 for(let i=0;i<80;i++)walkHero(-1,0);
 assert.ok(n.x<hero.x&&dist(n,hero)>=bodyGap)
}));
test('Passengers fill each carriage, can chat, change at stops and leave the middle aisle open',()=>simulation(tick=>{
 tick(158);
 const seats=coachRiders();
 assert.ok(seats.length>=8&&commuters(rail.i).length>=4);
 assert.equal(exchangingRiders()[0].seat,false);
 tick(47,'D');tick(18,'S');
 for(const n of coachRiders())assert.ok(dist(n,hero)>=bodyGap);
 const passenger=nearbyRider();assert.ok(passenger?.seat);
 interact();assert.equal(mode,'talk');assert.equal(talk.msg,passenger.story);
 endTalk(talk.options.length-1);
 tick(675);
 const rider=exchangingRiders()[1];assert.ok(rider.seat);
 tick(670);
 assert.equal(rail.i,1);assert.equal(coachRiders()[0].name,seats[0].name);
 assert.equal(exchangingRiders()[0].name,rider.name);
 Object.assign(hero,{x:0,y:243});tick(68,'W');
 assert.ok(rail&&!rail.aboard);
 hero.y=145;tick(80,'A');
 const n=commuters(rail.i)[0];assert.ok(hero.x>n.x&&dist(hero,n)>=bodyGap);
 assert.ok(nearbyRider()===n)
}));

test('All three U1 cars share an uninterrupted aisle between bounded ends',()=>simulation(tick=>{
 tick(416,'A');assert.equal(hero.x,-trainEnd+10);
 const train=trainId(),car1=coachRiders(-1)[1];
 assert.equal(coachAt(hero.x),-1);
 assert.ok(railSight({x:-470,y:243},{x:470,y:243}));
 assert.ok(!railSight({x:110,y:222},{x:210,y:222}));
 let connectors=0;
 for(let i=0;i<815;i++){
  const prev=hero.x;
  tick(1,'D');
  assert.ok(rail.aboard&&hero.x>=prev&&hero.x-prev<2);
  if(coachAt(hero.x)!==coachAt(prev))connectors++;
  for(const n of coachRiders(coachAt(hero.x)))assert.ok(dist(n,hero)>=bodyGap)
 }
 assert.equal(connectors,2);assert.equal(hero.x,trainEnd-10);
 assert.ok(!ride.open);assert.equal(trainId(),train);
 tick(820,'A');
 assert.equal(rail.i,1);assert.equal(hero.x,-trainEnd+10);
 assert.equal(coachRiders(-1)[1],car1);assert.equal(car1.station,1)
}));
test('Outer U1 doors allow seamless walking or E in either direction and lead to the street',()=>simulation(tick=>{
 for(const id of [-1,1]){
  run.station=0;spawn(true);
  const out=id===1?'D':'A',back=id===1?'A':'D';
  tick(278,out);const centre=id*coachWidth;
  assert.ok(abs(hero.x-centre)<1&&ride.open);
  assert.equal(railPrompt(),'EXIT TRAIN');
  for(const dir of ['W','S']){
   for(let j=0;j<52;j++){
    const prev={x:hero.x,y:hero.y};tick(1,dir);
    assert.ok(abs(hero.x-centre)<2&&dist(hero,prev)<2);
   }
   assert.equal(rail.aboard,dir==='S')
  }
  interact();assert.ok(!rail.aboard&&hero.x===centre);
  interact();assert.ok(rail.aboard&&hero.x===centre);
  tick(51,'W');assert.ok(!rail.aboard);
  let t=0;
  while(abs(hero.x)>2&&t++<460){
   const prev=hero.x;tick(1,back);
   assert.ok(!rail.aboard&&abs(hero.x-prev)<6,'unexpected warp on the platform')
  }
  assert.ok(t<460);tick(150,'W');
  assert.equal(rail,null);assert.ok(near(hero,stations[0],50))
 }
}));
test('The whole U1 platform is walkable and doors shut on the correct side',()=>simulation(tick=>{
 enterStation(stations[0]);lineTime=8;hero.y=186;
 tick(460,'D');assert.equal(hero.x,platformEnd-9);
 tick(920,'A');assert.equal(hero.x,-platformEnd+9);
 for(const id of [-1,0,1]){
  const x=id*coachWidth;
  Object.assign(hero,{x,y:182});lineTime=6.5;tick(22,'S');
  assert.ok(!rail.aboard&&!ride.open&&hero.y<=187);
  rail.aboard=true;rail.due=0;lineTime=6.5;hero.y=227;tick(22,'W');
  assert.ok(rail.aboard&&!ride.open&&hero.y>=226);
  assert.ok(!railSight({x,y:182},hero));assert.equal(railPrompt(),'');
  rail.aboard=false
 }
}));
test('The moving camera, conversations and U1 hits use the correct outer-car passengers',()=>simulation(tick=>{
 tick(280,'D');
 const x=coachWidth,n=coachRiders(1)[7],middle=coachRiders(0)[7];
 assert.ok(railSight({x,y:175},{x,y:243}));
 assert.ok(!railSight({x:x-60,y:175},{x:x-60,y:243}));
 assert.ok(railCameraX()>200&&n.x===middle.x+x);
 ptr.x=(round(vw/2)+n.x-railCameraX())*W/vw;ptr.y=(n.y-railCameraY())*H/vh;
 assert.ok(dist(railPointer(),n)<.001);
 tick(1,'J');tick(22);
 assert.ok(n.down&&middle.hp===2);
 tick(44,'D');assert.equal(nearbyRider(),n);
 interact();assert.equal(n.hp,2);interact();assert.equal(talk.p,n);
 endTalk(talk.options.length-1);
 assert.equal(railPrompt(),'');
 assert.equal(rail.aboard,true)
}));

test('U1 passengers keep their injuries in transit, can be helped and award no points',()=>simulation(tick=>{
 tick(1030);
 assert.ok(rail.aboard&&!ride.open&&ride.t>waitAtStop);
 const n=coachRiders()[7],ammo=hero.ammo,credits=run.credits;
 const bystander=coachRiders()[3],street=people.length;
 ptr.x=(round(vw/2)+n.x)*W/vw;ptr.y=(n.y-railCameraY())*H/vh;
 tick(1,'J');tick(19);
 assert.equal(hero.ammo,ammo-1);
 assert.ok(n.down&&n.hp===0&&bystander.fear>0);assert.equal(heat,1);
 assert.equal(run.credits,credits);assert.equal(score,0);
 assert.equal(people.length,street);assert.ok(!people.includes(n));
 assert.ok(!shots.length&&!fx.length&&!pools.length);
 tick(540);assert.equal(rail.i,1);assert.equal(coachRiders()[7],n);assert.ok(n.down);
 hero.x=n.x;hero.y=243;
 assert.equal(nearbyRider(),n);
 interact();assert.equal(n.hp,2);assert.equal(n.down,0);
 interact();assert.equal(mode,'talk');assert.equal(talk.msg,n.story)
}));
test('Platform melee, rush, help and the witness job share a single resident',()=>simulation(tick=>{
 enterStation(stations[2]);run.cell={taken:4,paid:0,ready:0};
 const n=commuters(2)[0];Object.assign(hero,{x:n.x+22,y:n.y});
 ptr.x=(round(vw/2)+n.x)*W/vw;ptr.y=(n.y-railCameraY())*H/vh;
 tick(1,'K');assert.equal(n.hp,1);assert.ok(n.flinch>0);
 dash();tick(24);assert.equal(n.hp,0);assert.ok(n.down>0);
 assert.equal(run.cell.ready,0);
 // Return to the witness after rushing past her.
 Object.assign(hero,{x:n.x+21,y:n.y});
 assert.equal(nearbyRider(),n);
 interact();assert.equal(n.hp,2);assert.equal(mode,'play');
 tick(1);assert.ok(dist(n,hero)>=bodyGap);
 interact();assert.equal(talk.p,n);assert.match(talk.msg,/on tape/);
 endTalk(0);assert.equal(run.cell.ready,4);
 hitResident(n,0,'shot');assert.ok(n.down);
 toStreet(2);tickRiders(31);
 assert.equal(n.down,0);assert.equal(n.hp,2)
}));
test('U1 attacks respect the doors, walls and distinct train identities',()=>simulation(tick=>{
 const n=commuters(0)[0],seat=coachRiders()[0];
 assert.ok(!ride.open);
 assert.ok(!railSight(hero,n));
 assert.ok(!hitTarget({x:n.x,y:n.y,a:0}));
 tick(152);assert.ok(ride.open);
 assert.ok(railSight(hero,n));
 assert.ok(!railSight({x:90,y:243},{x:90,y:150}));
 assert.ok(!railSight({x:0,y:80},{x:120,y:150}));
 const at={x:hero.x,y:hero.y};
 scatter(hero,angle(at,n),false);tick(38);
 assert.ok(n.down&&heat>0);
 interact();assert.ok(!rail.aboard);
 const rolling=coachRiders()[1];hitResident(rolling,0,'shot');
 lineTime+=headway;ride=timetable(0);
 assert.notEqual(coachRiders()[0],seat);
 assert.equal(coachRiders()[1].hp,2);
 assert.equal(commuters(0)[0],n);
 scatter(hero,0,false);assert.ok(shots.length);
 toStreet(0);assert.ok(!shots.length&&!fx.length&&heat>0);
 assert.ok(!people.some(p=>p.fear||p.down))
}));
test('An injured boarding passenger stays on the platform and blood stays local',()=>simulation(tick=>{
 data.blood=2;tick(580);
 const n=exchangingRiders()[1],before=people.length;
 assert.ok(ride.open&&!n.seat&&n.y<204);
 interact();assert.ok(!rail.aboard);
 hitResident(n,0,'shot');assert.ok(n.down&&fx.length);
 const {x,y}=n;
 tick(370);assert.ok(!ride.open);
 assert.ok(exchangingRiders().includes(n));assert.equal(n.x,x);assert.equal(n.y,y);
 assert.ok(!fx.length&&!pools.length&&!zones.some(z=>z.stains));
 assert.equal(people.length,before)
}));

test('The Hollow is discovered on foot, has a walkable meeting room, and can be exited both ways',()=>simulation((tick,walk)=>{
 toStreet(0);assert.ok(!run.cell);
 const b=redline();Object.assign(hero,b.door);tick(1,'W');tick(85);
 assert.ok(!run.cell&&floorNow.passage);
 walk(floorNow.passage);tick(1,'W');tick(85);
 assert.ok(run.cell&&floorNow.hideout&&!gps.length);
 assert.equal(people.length,4);
 for(const p of [...people,floorNow.locker])assert.ok(route(hero,p).length);
 walk(floorNow.down);tick(1,'S');tick(85);
 assert.ok(!floorNow.hideout&&floorNow.index===0&&near(hero,floorNow.passage,38));
 walk(floorNow.down);tick(1,'S');tick(85);assert.ok(!floorNow&&near(hero,b.door,38))
}));
test('All resistance jobs can be declined, tracked or taken quietly, then handed in once',()=>simulation(()=>{
 toStreet(0);
 const b=redline();loadFloor(b,b.high);
 const [rook,vale,sena]=people;
 talkTo(rook);endTalk(2);assert.equal(run.cell.taken,0);
 talkTo(rook);endTalk(0);assert.ok(pin?.point===archive().door);toggleRoute();
 for(const n of [vale,sena]){talkTo(n);endTalk(1)}
 assert.equal(run.cell.taken,7);assert.ok(!pin);
 restoreStreet();loadFloor(archive(),1);
 Object.assign(hero,floorNow.log);assert.match(actions().text,/LOG/);interact();
 assert.ok(run.cell.ready===1&&!onJob(0));
 restoreStreet();enterStation(stations[1]);
 Object.assign(hero,receiver);interact();endTalk(0);assert.equal(run.cell.ready,1);
 interact();endTalk(1);assert.equal(run.cell.ready,3);
 enterStation(stations[2]);Object.assign(hero,{x:-64,y:165});interact();
 assert.equal(talk.p.name,'RUE');endTalk(0);assert.equal(run.cell.ready,7);
 toStreet(0);loadFloor(b,b.high);
 const initial=run.credits;
 for(let i=0;i<3;i++){talkTo(people[i]);endTalk(0);talkTo(people[i]);endTalk(0)}
 assert.equal(run.credits,initial+185);assert.equal(run.cell.paid,7);assert.equal(run.cell.ready,0);
 assert.equal(JSON.parse(localStorage.getItem(storageKey)).run.cell.paid,7)
}));
test('Patch remembers purchases and the locker only restocks on a completed job',()=>simulation(()=>{
 toStreet(0);const b=redline();loadFloor(b,b.high);
 const patch=people[3];
 talkTo(patch);endTalk(2);assert.ok(!run.cell.stock&&run.credits===30);
 Object.assign(hero,floorNow.locker);hero.hp=2;hero.ammo=0;
 interact();interact();assert.equal(hero.hp,hero.maxHp);assert.equal(run.credits,44);
 talkTo(patch);endTalk(2);assert.equal(run.credits,12);assert.equal(hero.weapon,3);
 hero.ammo=0;talkTo(patch);endTalk(2);assert.equal(run.credits,12);assert.equal(hero.ammo,gear[3].max);
 run.cell.paid=1;interact();interact();assert.equal(run.credits,34);
 assert.equal(run.cell.opened,2);
 const saved=JSON.parse(localStorage.getItem(storageKey)).run;assert.equal(saved.cell.loadout,3);
 spawn(false);assert.equal(hero.weapon,3);assert.ok(!floorNow)
}));

test('A crowd reacts once per scare, with two distinct voices and no repeated commands',()=>simulation(()=>{
 toStreet(0);fleet.length=people.length=enemies.length=0;
 Object.assign(hero,{x:820,y:730});
 const requests=[];
 globalThis.fetch=uri=>{requests.push(uri);return new Promise(()=>{})};
 voices.init({currentTime:0,createGain:()=>({connect(){},gain:{setTargetAtTime(){}}})},{},()=>{});
 voices.frame();requests.length=0;
 for(let i=0;i<5;i++)resident({x:838+i*19,y:730,look:i,line:i});
 const before=spaces.levels(0).crowd;assert.ok(before>0);
 scareStreet(hero,140);
 assert.ok(people.every(n=>n.fear>0));assert.ok(!spaces.levels(0).crowd);
 assert.equal(requests.length,2);
 assert.match(requests[0],/\/(gasp|recoil|flinch)\.mp3$/);
 assert.match(requests[1],/\/(holler|startled|cryNo|lookOut)\.mp3$/);
 elapsed+=5;
 for(let i=0;i<5;i++)scareStreet(hero,140);
 assert.equal(requests.length,2,'still fleeing');
 for(const n of people)n.fear=0;
 scareStreet(hero,140);
 assert.ok(requests.length>2);assert.equal(requests.length,new Set(requests).size);
 assert.ok(!Object.keys(voiceBank).some(id=>/^react\d_[0-5]$/.test(id)))
}));
test('Rider reactions respect the PA, mute, voice slider, paused play and closed doors',()=>simulation(tick=>{
 const requests=[];
 globalThis.fetch=uri=>{requests.push(uri);return new Promise(()=>{})};
 voices.init({currentTime:0,createGain:()=>({connect(){},gain:{setTargetAtTime(){}}})},{},()=>{});
 tick(144);voices.frame();ride.t=7.6;ride.open=false;voices.frame();
 assert.equal(voices.current,'next1');requests.length=0;
 const train=coachRiders(),platform=commuters(rail.i);
 data.voices=0;voices.panic(train);data.voices=8;
 data.mute=true;voices.panic(train);data.mute=false;
 mode='paused';voices.panic(train);mode='play';
 assert.deepEqual(requests,[]);
 startleRiders(hero);
 assert.ok(train.some(n=>n.fear>0)&&platform.every(n=>!n.fear));
 assert.equal(requests.length,2);assert.equal(voices.current,'next1');
 startleRiders(hero);assert.equal(requests.length,2)
}));
test('Terminal passengers can hear past their own bench without hearing through a wall',()=>simulation(()=>{
 toStreet(8);Object.assign(hero,apron(155,30));avTraffic();
 const requests=[];
 globalThis.fetch=uri=>{requests.push(uri);return new Promise(()=>{})};
 voices.init({currentTime:0,createGain:()=>({connect(){},gain:{setTargetAtTime(){}}})},{},()=>{});
 voices.frame();requests.length=0;
 const p=avFolks[29],spot=[p.x,p.y];
 assert.ok(atVex()&&spaces.levels(0).crowd);
 assert.ok(audiblePath(p,hero)&&!audiblePath(p,apron(155,-60)));
 scareStreet(hero,140);
 assert.ok(p.startledUntil>elapsed);assert.ok(!spaces.levels(0).crowd);
 assert.equal(requests.length,2);
 avTraffic();assert.deepEqual([p.x,p.y],spot);
 elapsed+=4;assert.ok(spaces.levels(0).crowd)
}));
test('Quiet vocal details need a real crowd and fall silent on alert',()=>simulation(()=>{
 toStreet(0);fleet.length=people.length=enemies.length=0;
 Object.assign(hero,{x:820,y:730});
 const requests=[];
 globalThis.fetch=uri=>{requests.push(uri);return new Promise(()=>{})};
 voices.init({currentTime:0,createGain:()=>({connect(){},gain:{setTargetAtTime(){}}})},{},()=>{});
 voices.frame();requests.length=0;
 resident({x:844,y:730,line:1,look:1,i:1});
 elapsed=5.2;voices.frame();assert.equal(requests.length,0);
 assert.ok(!spaces.levels(0).crowd);
 resident({x:870,y:730,line:2,look:2,i:2});
 elapsed=8;voices.frame();assert.equal(requests.length,1);
 assert.match(requests[0],/\/(softLaugh|chuckle|cough|clearThroat|sigh)\.mp3$/);
 assert.equal(voices.current,undefined);
 heat=1;voices.frame();assert.ok(!spaces.levels(0).crowd);
 data.mute=true;voices.frame();assert.equal(requests.length,1)
}));
test('Direct conversations are text only at every progression stage',()=>simulation(tick=>{
 const requests=[];
 globalThis.fetch=uri=>{requests.push(uri);return new Promise(()=>{})};
 voices.init({createGain:()=>({connect(){},gain:{setTargetAtTime(){}}})},{},()=>{});
 voices.frame();requests.length=0;
 const readConversation=()=>{
  assert.equal(mode,'talk');assert.ok(talk.msg&&talk.options.length>0);
  voices.frame();voices.frame();assert.equal(voices.current,undefined);
  const msg=talk.msg;endTalk(talk.options.length-1);voices.frame();return msg
 };
 const lineFor=n=>{talkTo(n);return readConversation()};
 for(let i=0;i<8;i++){
  const n=zones[i].contact;
  assert.ok(lineFor(n).startsWith(contacts[i][1]));
  run.open|=1<<i;
  // Account for the new district radio message before inspecting the next reply.
  data.voices=0;voices.frame();data.voices=8;
  assert.ok(lineFor(n).startsWith(contacts[i][3]));
  run.picked=1<<((i+7)%8);run.sent=1<<i;
  assert.match(lineFor(n),/^You made it/);run.picked=run.sent=0;
  assert.ok(voiceBank['next'+i][1].toUpperCase().includes(stations[i].name));
  assert.ok(voiceBank['here'+i][1].toUpperCase().includes(stations[i].name));
  for(const p of commuters(i))assert.equal(lineFor(p),rumors[p.line])
 }
 for(const j of coachIds)for(const p of coachRiders(j))assert.equal(lineFor(p),p.story);
 supplies(zones[0]);assert.match(readConversation(),/clinic/);
 for(let j=0;j<3;j++){
  const p={cell:j,name:cellJobs[j].name,look:1};
  run.cell={taken:1<<j,paid:0,ready:0,opened:0,stock:0};
  assert.ok(lineFor(p).includes(cellJobs[j].brief));
  run.cell.ready=1<<j;assert.equal(lineFor(p),cellJobs[j].result);
  run.cell.paid=1<<j;assert.ok(lineFor(p).includes('The locker is yours.'))
 }
 lineFor({cell:3,name:'PATCH',look:1});
 assert.deepEqual(requests,[])
}));
test('U1 and radio announcements survive reading a conversation, and the receiver still plays',()=>simulation(tick=>{
 const requests=[];
 globalThis.fetch=uri=>{requests.push(uri);return new Promise(()=>{})};
 voices.init({createGain:()=>({connect(){},gain:{setTargetAtTime(){}}})},{},()=>{});
 tick(144);voices.frame();ride.t=7.6;voices.frame();
 assert.equal(voices.current,'next1');
 const before=requests.length;
 talkTo(coachRiders(0)[0]);voices.frame();assert.equal(voices.current,'next1');
 endTalk(talk.options.length-1);voices.frame();
 assert.equal(voices.current,'next1');assert.equal(requests.length,before);
 tuneReceiver();voices.frame();assert.equal(voices.current,'decree1');
 assert.ok(requests.includes('voice/decree1.mp3'))
}));
test('An overheard passenger goes quiet when addressed, including while loading',()=>simulation(tick=>{
 const requests=[];
 globalThis.fetch=uri=>{requests.push(uri);return new Promise(()=>{})};
 voices.init({createGain:()=>({connect(){},gain:{setTargetAtTime(){}}})},{},()=>{});
 tick(144);voices.frame();requests.length=0;
 const p=coachRiders(0)[0];hero.x=p.x;hero.y=p.y+13;
 p.cast=0;elapsed+=3;ride.t=2.8;voices.frame();
 assert.equal(voices.current,'train0');
 assert.match(voiceBank.train0[1],/missed my stop/i);
 talkTo(coachRiders(0)[3]);voices.frame();assert.equal(voices.current,'train0');
 endTalk(talk.options.length-1);voices.frame();
 talkTo(p);voices.frame();assert.equal(voices.current,undefined);
 assert.deepEqual(requests,['voice/train0.mp3'])
}));
test('Resistance meetings retain their overheard cast',()=>simulation(()=>{
 run.cell={paid:0};

 for(let e=0;e<8;e++)for(let j=0;j<16;j++){
  elapsed=4.7*j+.1;run.cell.paid=e;
  const [speaker,msg]=meetingLine();
  const voice=Object.values(voiceBank).find(v=>v[1]===msg);
  assert.equal(voice[0],['rook','vale','sena','patch'][speaker])
 }
}));
test('Only ambient, broadcast and scene recordings ship in the build',()=>{
 const files=fs.readdirSync(path.join(__dirname,'../docs/voice')).sort();
 const rows=require('../src/dialogue.json');
 assert.deepEqual(files,rows.map(d=>d.id+'.mp3').sort());
 for(const row of rows)assert.doesNotMatch(row.id,/^(contact|free|courier|arrived|brief|result|locker|patch|moss|witness|rumor|passenger|reclaimed|window|inside|backwall)\d*$/);
});
test('All dialogue files are local, present and fit their intro and meeting windows',()=>{
 const rows=require('../src/dialogue.json');
 const line=new Map(rows.map(d=>[d.id,d]));
 assert.equal(rows.length,line.size);
 assert.equal(line.get('welcome').text,'Welcome to the city of freedom.');
 assert.equal(line.get('signal').text,'89.9 is still transmitting.');
 for(const d of rows){
  assert.ok(fs.statSync(path.join(__dirname,'../docs/voice',d.id+'.mp3')).size>1000);
  assert.ok(d.length>0&&d.who&&d.text);
  if(/^hollow|^meeting/.test(d.id))assert.ok(d.length<4.6)
 }
 for(const [key,limit] of Object.entries({curfew:2.73,night:3.49,welcome:4.25,signal:3.37})){
  assert.ok(line.get(key).length<limit)
 }
});


test('The title carriage has a quiet rail bed that respects mute and stays out of the radio',()=>simulation(()=>{
 mode='menu';
 const menu=spaces.levels(0);
 assert.ok(menu.rails>0&&menu.car>0&&!menu.crowd);
 mode='play';assert.ok(spaces.levels(1).rails>menu.rails);
 mode='radio';assert.equal(Object.keys(spaces.levels(0)).length,0);
 mode='menu';data.mute=true;assert.equal(Object.keys(spaces.levels(0)).length,0);
 data.mute=false;data.sfx=0;assert.equal(Object.keys(spaces.levels(0)).length,0)
}));
test('Dialogue keeps U1 ambience, follows the listener outside and observes mutes',()=>simulation(tick=>{
 tick(144);
 assert.equal(spaces.place(),'car');
 const bed=spaces.levels(0);
 assert.ok(bed.car&&bed.platform);
 assert.ok(!bed.rails);
 mode='talk';assert.ok(spaces.levels(.8).rails>0&&spaces.levels(0).car>bed.car);
 mode='play';tick(225,'W');assert.equal(spaces.place(),'street');
 mode='talk';assert.ok(spaces.levels(0).avenue&&spaces.levels(0).rain);
 data.rain=0;assert.ok(!spaces.levels(0).rain);
 data.voices=0;assert.ok(!spaces.levels(0).crowd);
 mode='play';interact();assert.equal(spaces.place(),'platform');
 mode='talk';assert.ok(spaces.levels(0).platform);
 data.sfx=0;assert.equal(Object.keys(spaces.levels(0)).length,0);
 data.sfx=7;mode='paused';assert.equal(Object.keys(spaces.levels(0)).length,0);
 mode='play';data.mute=true;assert.equal(Object.keys(spaces.levels(0)).length,0)
}));
test('Interiors have a separate room sound, the Hollow has a receiver',()=>simulation(tick=>{
 tick(360,'W');floorNow={hideout:false};mode='talk';
 assert.equal(spaces.place(),'room');
 const room=spaces.levels(0);assert.ok(room.shelter&&!room.avenue&&!room.rain&&!room.signal);
 floorNow.hideout=true;assert.equal(spaces.place(),'hollow');
 assert.ok(spaces.levels(0).signal)
}));

test('VEX sits between Zenith and Petal Row on a continuous U1 loop',()=>simulation(tick=>{
 run.station=3;run.picked=4;spawn(true);tick(210);
 const id=trainId();tick(1440);
 assert.equal(rail.i,8);assert.equal(trainId(),id);assert.equal(run.station,8);
 tick(213,'W');assert.equal(rail,null);assert.equal(av,null);assert.equal(avRegion(),'terminal');assert.equal(run.picked,4);
 enterStation(uRail);assert.equal(rail.i,8);assert.equal(nextStop(8),4)
}));
test('Terminal east exit, private jet, rotation, gear, controls, cabin and recovery',()=>simulation(tick=>{
 startAirport();run.licensed=true;Object.assign(hero,apron(0,0));tick(328,'D');assert.match(actions().text,/SCAN PILOT/);interact();tick(36);tick(123,'D');assert.match(avAct().text,/VELOCITY/);
 interact();const p=av.p;assert.equal(p.type,1);tick(289,'W');
 assert.ok(p.s>p.m.lift);assert.equal(p.z,0);keys.Space=true;for(let i=0;i<221;i++)update(1/120);clearInput();
 assert.ok(p.z>105);avKey('KeyG');assert.equal(p.gear,false);const a=p.a;
 tick(56,'A');assert.ok(p.a<a-.1);avKey('KeyC');assert.equal(av.zone,'cabin');
 tick(124,'D');assert.ok(av.cabinX>110);avKey('KeyC');
 Object.assign(p,{z:1,s:175,x:AX+1000,y:AY,gear:false,vz:-61});tick(7);
 assert.equal(p.hp,0);avKey('KeyE');assert.equal(av,null);assert.equal(p.hp,100)
}));
test('A complete scheduled journey docks in Lumen with a walkable cabin and seats',()=>simulation(tick=>{
 startAirport();tick(29,'W');tick(70,'A');interact();endTalk(0);
 assert.equal(run.pass.id,5);assert.equal(run.credits,24);
 tick(69,'D');tick(65,'W');interact();endTalk(0);tick(196);
 assert.ok(run.pass.cleared);tick(90,'W');assert.match(actions().text,/NA 216/);
 interact();assert.equal(heat,0);assert.ok(!run.pass);const p=av.p;assert.equal(p.type,2);assert.ok(av.sit&&p.scheduled);
 avKey('KeyE');tick(180,'D');assert.ok(av.cabinX>190);
 tick(5400);assert.ok(p.z>100);const x=p.x;tick(300);assert.notEqual(p.x,x);
 tick(4550);assert.equal(p.dock,1);assert.equal(p.phase,'BOARDING');
 av.cabinX=0;av.sit=false;avKey('KeyE');assert.equal(av,null);assert.ok(near(hero,ports[1],350));assert.ok(fits(hero.x,hero.y))
}));
test('Claiming a scheduled service in flight preserves position and renews the service',()=>simulation(tick=>{
 startAirport();avBoard(airframes[5],true);tick(5900);const service=av.p;
 avKey('KeyX');const p=av.p;assert.equal(p.z,service.z);assert.equal(p.x,service.x);assert.ok(!avVisible(service)&&!p.scheduled);
 tick(87,'A');assert.ok(abs(service.a-p.a)>.1);
 airFocus=1;avKey('KeyR');tick(7000);assert.equal(p.auto,null);assert.equal(p.z,0);assert.ok(avVisible(service));
 avKey('KeyE');assert.equal(run.hangar[p.id].x,p.x);
 assert.ok(near(hero,ports[1],920))
}));
test('Night Service links the three archives and pays out once',()=>simulation(tick=>{
 startAirport();const cr=run.credits;avSera();endTalk(0);assert.equal(avMission(),1);
 for(const j of [2,3,1,0]){
  avBoard(airframes[1]);airFocus=j;toggleAuto();tick(6700);
  assert.ok(!av.p.auto&&av.p.z===0);exitFlight();
  if(j){
   Object.assign(hero,{x:ports[j].x,y:ports[j].y+230});assert.match(actions().text,/TERMINAL/);interact();endTalk(0);endTalk(0)
  }
 }
 assert.equal(avMission(),4);avSera();endTalk(0);assert.equal(avMission(),5);
 assert.equal(completions.at(-1).title,'NIGHT SERVICE');assert.equal(completions.at(-1).detail,'+240 CR');
 avSera();endTalk(0);assert.equal(run.credits,cr+360);assert.equal(JSON.parse(localStorage.getItem(storageKey)).run.skyJob,5)
}));
test('Every airframe can board, climb and switch cabin views',()=>simulation(tick=>{
 startAirport();assert.equal(models.length,5);
 for(let i=0;i<5;i++){
  const p=airframes[i];Object.assign(p,{x:AX-600,y:AY+440});avBoard(p);
  keys.KeyW=keys.Space=true;for(let n=0;n<489;n++)update(1/120);clearInput();assert.ok(p.z>4&&p.hp>0,p.m.name);
  avKey('KeyC');assert.equal(av.zone,'cabin');avKey('KeyC');assert.equal(av.zone,'pilot');resetAirframe(p)
 }
}));
test('The airport road runs both ways and includes the lounge and tower',()=>simulation(tick=>{
 tick(366,'W');Object.assign(hero,{x:WX-72,y:1980});tick(98,'D');
 assert.ok(hero.x>WX);assert.equal(av,null);tick(140,'A');assert.ok(hero.x<WX);assert.equal(av,null);
 startAirport();Object.assign(hero,upperLift);interact();assert.equal(av.zone,'upper');avKey('KeyE');assert.equal(av,null);
 Object.assign(hero,apron(862,-130));interact();assert.equal(av.zone,'tower');avKey('KeyE');assert.equal(av,null)
}));

test('VYR sightseeing passes over Veyra and lands back at VEX',()=>simulation(tick=>{
 startAirport();avBoard(airframes[1]);airFocus=4;toggleAuto();tick(3300);
 assert.ok(av.p.s>0&&av.p.z>175&&av.p.x<WX&&av.p.y<WY);
 avSwitchCabin();tick(7400);assert.equal(av.p.auto,null);assert.equal(av.p.phase,'PARKED');
 assert.ok(near(av.p,ports[0],1820)&&!airframes.some(q=>occupiedStand(av.p,q)));exitFlight();assert.equal(av,null)
}));
test('Boarding is driven by the timetable, even after waiting for the next service',()=>simulation(tick=>{
 startAirport();const p=airframes[5];
 assert.equal(airManifest(p),0);tick(2702);assert.equal(airManifest(p),6);
 tick(242);Object.assign(hero,flightGate);assert.match(avAct().text,/WAIT/);
 avAct().act();assert.equal(p.phase,'BOARDING');assert.equal(airManifest(p),0);
 avAct().act();assert.equal(mode,'talk');endTalk(0);assert.equal(heat,3);assert.equal(av.zone,'cabin');assert.equal(av.p,p)
}));
test('Approach to a grounded airframe is clear, and rain respects settings',()=>simulation(tick=>{
 startAirport();run.licensed=true;Object.assign(hero,apron(0,0));tick(328,'D');assert.match(actions().text,/SCAN PILOT/);interact();tick(36);tick(123,'D');assert.equal(avNearest(),airframes[1]);
 assert.ok(airWeather(hero)>0);assert.ok(spaces.levels(0).rain>0);
 data.rain=0;assert.equal(airWeather(hero),0);assert.ok(!spaces.levels(0).rain);
 interact();toggleAuto();tick(5400);exitFlight();
 const last=run.hangar[1];assert.equal(last.x,airframes[1].x);
 assert.equal(airframes[1],avNearest());avBoard(avNearest());assert.equal(av.p.id,1)
}));


test('Highway reaches the forecourt in the same car in under 15 seconds',()=>simulation(tick=>{
 toStreet(3);const v=vehicles[0];Object.assign(v,{x:3890,y:1980,a:0});enterCar(v);
 tick(1500,'D');assert.equal(av,null);assert.ok(car===v&&v.hull===6);assert.ok(near(hero,taxiBay,138));
 tick(166,'D');assert.equal(v.hull,6);assert.ok(near(hero,taxiBay,98));leaveCar();assert.ok(!car);
 assert.ok(route(hero,checkIn).length);assert.ok(route(hero,stations[3]).length)
}));
test('Street and foot routes connect outer districts, towns and all three city missions',()=>simulation(()=>{
 toStreet(0);const a={x:480,y:700};
 for(const r of roads){
  const n=Math.ceil(hypot(r.u-r.x,r.v-r.y)/24);
  for(let j=0;j<=n;j++)assert.ok(fits(avLerp(r.x,r.u,j/n),avLerp(r.y,r.v,j/n),22),JSON.stringify(r))
 }
 for(const z of regions){
  for(const opt of regionOptions(z)){
   assert.ok(fits(opt.point.x,opt.point.y,7),opt.text);
   assert.ok(route(a,opt.point).length,opt.text)
  }
  assert.ok(route(a,regionOptions(z)[0].point,terrain.length,true).length,z.name)
 }
 for(const h of hubs.slice(1)){
  const i=h.i-9,j=cityJobs[i],cr=run.credits;
  Object.assign(hero,{x:h.contact.x+23,y:h.contact.y});interact();assert.equal(talk.p,h.contact);endTalk(0);
  for(let k=1;k<=j.steps.length;k++){
   assert.equal(progress(i),k);const p=jobPin(i).point;
   assert.ok(route(hero,p).length);Object.assign(hero,p);interact()
  }
  assert.equal(progress(i),j.steps.length+1);Object.assign(hero,{x:h.contact.x+24,y:h.contact.y});interact();endTalk(0);
  assert.equal(run.credits,cr+90);interact();endTalk(0);assert.equal(run.credits,cr+90);
  assert.equal(JSON.parse(localStorage.getItem(storageKey)).run.cityJobs[i],5)
 }
}));
test('Frost gate, return pass and back to VEX without heat',()=>simulation(tick=>{
 startAirport();Object.assign(hero,checkIn);interact();endTalk(1);
 Object.assign(hero,apron(0,-25));interact();endTalk(0);tick(180);assert.ok(run.pass.cleared);
 Object.assign(hero,gateTwo);interact();assert.equal(airframes[6].phase,'BOARDING');
 interact();assert.equal(av.p.id,6);tick(10400);exitFlight();
 assert.equal(av,null);assert.ok(fits(hero.x,hero.y));assert.ok(near(hero,ports[2],350));const p=ports[2];
 Object.assign(hero,{x:p.x,y:p.y+230});interact();endTalk(1);
 assert.equal(run.pass.from,2);Object.assign(hero,{x:p.x-150,y:p.y+223});interact();
 assert.equal(av.p.dest,0);tick(10400);exitFlight();assert.ok(near(hero,gateTwo,48));assert.equal(heat,0)
}));
test('No unchecked crossing and no forced boarding without confirmation',()=>simulation(tick=>{
 startAirport();tick(140,'W');assert.ok(hero.y>=AY-33);
 interact();endTalk(2);assert.equal(heat,0);assert.ok(!clearance);
 interact();endTalk(1);assert.equal(heat,3);assert.ok(clearance);
 tick(90,'W');assert.ok(hero.y<AY-69);interact();assert.equal(mode,'talk');endTalk(2);
 assert.equal(av,null);assert.equal(heat,3);interact();endTalk(0);assert.equal(av.p.id,5);assert.equal(heat,5);
 avKey('KeyX');assert.ok(!av.p.scheduled);assert.equal(av.zone,'pilot')
}));
test('Every marked regional road joins the network at both ends',()=>simulation(()=>{
 const joins=(r,x,y)=> x>=min(r.x,r.u)-1&&x<=max(r.x,r.u)+1&&y>=min(r.y,r.v)-1&&y<=max(r.y,r.v)+1;
 for(const r of roads){
  for(const [x,y] of [[r.x,r.y],[r.u,r.v]])assert.ok(roads.some(other=>other!==r&&joins(other,x,y)),'road ends at '+x+','+y)
 }
 const connected=new Set([roads[0]]);
 for(const a of connected)for(const b of roads){
  if(joins(b,a.x,a.y)||joins(b,a.u,a.v)||joins(a,b.x,b.y)||joins(a,b.u,b.v))connected.add(b)
 }
 assert.equal(connected.size,roads.length)
}));
test('Street chatter, U1 arrivals and regional gates have recorded audio',()=>simulation(()=>{
 for(const id of ['next8','here8','sky18','sky19','sky20','sky21'])assert.ok(voiceBank[id],id);
 for(let i=10;i<=12;i++)for(let n=0;n<8;n++)assert.ok(voiceBank['street'+i+'_'+n])
}));
test('A9 westbound returns to the city with no reset or tunnel transfer',()=>simulation(tick=>{
 toStreet(8);const v=vehicles[0];Object.assign(v,{x:AX-489,y:1980,a:Math.PI});enterCar(v);
 tick(1400,'A');assert.equal(av,null);assert.equal(car,v);assert.ok(hero.x<WX&&hero.x>3990);assert.equal(v.hull,6)
}));
test('Airport mesh, crew permit and boom impact affect the actual street simulation',()=>simulation(tick=>{
 startAirport();
 for(const f of perimeter){
  const n=Math.ceil(hypot(f.u-f.x,f.v-f.y)/18);
  for(let j=0;j<=n;j++)assert.ok(!fits(avLerp(f.x,f.u,j/n),avLerp(f.y,f.v,j/n),7))
 }
 for(const g of barriers)assert.ok(!fits(g.x,g.y,7));
 Object.assign(hero,apron(340,0));tick(93,'D');assert.ok(hero.x<AX+376);assert.ok(!avNearest());
 assert.match(actions().text,/LOCKED/);assert.equal(heat,0);
 run.licensed=true;interact();tick(40);tick(70,'D');assert.ok(hero.x>AX+399);assert.equal(heat,0);
 run.licensed=false;
 for(const g of barriers.filter(g=>!g.vertical)){
  const v=regionCar(g.x,g.y+42,gold);v.a=-Math.PI*.5;enterCar(v);v.dy=-172;
  heat=0;
  for(let j=0;j<20&&!g.broken;j++)travelBody(v,1/120);
  assert.ok(g.broken);assert.equal(heat,3);assert.ok(g.until>airClock);
  for(let j=0;j<57;j++)travelBody(v,1/120);
  assert.ok(v.y<g.y);car=null
 }
}));
test('No public lane crosses a building or a fence, including the ring bends and town streets',()=>simulation(()=>{
 for(const r of roads){
  const w=r.size;
  for(const b of airStructures){
   if(b.type==='city')continue;
   assert.ok(b.x+b.w<=min(r.u,r.x)-w||b.x>=max(r.u,r.x)+w||b.y+b.h<=min(r.v,r.y)-w||b.y>=max(r.v,r.y)+w,'road and roof '+b.x+','+b.y)
  }
  const n=Math.ceil(hypot(r.u-r.x,r.v-r.y)/24);
  for(let j=0;j<=n;j++)assert.ok(fits(avLerp(r.x,r.u,j/n),avLerp(r.y,r.v,j/n),22))
 }
 assert.ok(junctions.every(j=>j.rx>0&&j.ry>0))
}));
test('Live scheduled aircraft stay separated and private parking never reuses a full bay',()=>simulation(()=>{
 startAirport();let visits=0;
 for(let i=0;i<172*15;i++){
  airportTick(1/15);
  for(const p of airframes.slice(5,7)){
   assert.ok(!airframes.some(q=>occupiedStand(p,q)),'blocked '+p.code+' at '+airClock);
   assert.notEqual(p.phase,'HOLDING');if(p.phase==='BOARDING')visits++
  }
 }
 assert.ok(visits>1200);
 const p=airframes[1],other=airframes[2];
 for(const dest of [0,1,2,3,4]){
  avBoard(p);airApproach(p,dest);
  for(let t=0;t<1500&&p.auto;t++)airportTick(1/12);
  assert.ok(!p.auto);assert.ok(!airframes.some(q=>occupiedStand(p,q)));
  const bay=spareBay(other,dest===4?0:dest);if(bay)assert.ok(!occupiedStand(bay,p));
  exitFlight();assert.ok(fits(hero.x,hero.y));resetAirframe(p)
 }
 const duplicate=makePlane(2,AX,AY-336);Object.assign(duplicate,airframes[5].park);
 repairHangar();assert.ok(!airframes.some(q=>occupiedStand(duplicate,q)))
}));
test('The boarding queue travels along the jet bridge and clears fixed terminal furnishings',()=>simulation(()=>{
 startAirport();const p=airframes[5];let seen=new Set(),positions=new Map();
 for(let i=0;i<23*60;i++){
  airportTick(1/60);
  for(const n of avFolks.filter(n=>!n.hide&&(n.i<10||n.i>=36))){
   seen.add(n.i);const old=positions.get(n.i);if(old)assert.ok(near(n,old,3));
   positions.set(n.i,{x:n.x,y:n.y});
   const x=n.x-AX,y=n.y-AY;
   if(y< -157)assert.ok(abs(x-92)<2&&y<=-202||abs(y+203)<2&&x>=0&&x<=92||abs(x)<2&&y>=-204);
   for(const [u,v,w,h] of lobbyObstacles)assert.ok(!inside({x,y},{x:u,y:v,w,h},7))
  }
 }
 assert.equal(seen.size,12);assert.equal(airManifest(p),6);
 for(let i=0;i<6;i++)assert.equal(cabinPed(i,23,353).y,-35)
}));
test('All addresses have functional, distinct plans and walkable room fixtures',()=>simulation(()=>{
 toStreet(0);const layouts=new Set(),names=new Set(),types=new Set(),roomKeys=new Set(),unitPlans=new Set();
 for(const b of roofs){
  assert.ok(b.door&&b.title&&!names.has(b.title));names.add(b.title);
  if(/HOTEL|MOTEL/.test(b.title))assert.ok(b.high>=3&&['hotel','motel'].includes(b.use));
  for(let i=0;i<b.high;i++){
   loadFloor(b,i);const f=floorNow;
   const sig=JSON.stringify([f.walls,f.props]);
   assert.ok(!layouts.has(sig));layouts.add(sig);types.add(f.theme);
   if(f.theme==='suite')assert.equal(f.units.length,6);
   for(const [j,[kind,x,y,w,h]] of f.props.entries()){
    const overlap=([u,v,a,b])=>x+w>u&&u+a>x&&y+h>v&&v+b>y;
    assert.ok(!f.walls.some(overlap)&&!f.props.slice(j+1).some(p=>overlap(p.slice(1))),kind+' overlaps in '+f.id)
   }
   for(const r of f.units){
    assert.ok(!roomKeys.has(r.key));roomKeys.add(r.key);
    const props=f.props.filter(([,x,y,w,h])=>inside({x:x+w/2,y:y+h/2},r)).map(([q,x,y,w,h])=>[q,x-r.x,y-r.y,w,h]);
    const plan=JSON.stringify([r.w,r.h,r.theme,props]);
    assert.ok(!unitPlans.has(plan));unitPlans.add(plan);
    for(const p of [r.center,r.spot,r.entry])assert.ok(fits(p.x,p.y)&&route(f.down,p).length,b.title+' '+r.no);
    Object.assign(hero,r.spot);assert.ok(localFixture());assert.ok(clearLine(r.entry,r.spot,7))
   }
  }
  restoreStreet()
 }
 assert.equal(names.size,222);assert.equal(types.size,26);assert.ok(roomKeys.size>2600)
}));
test('A hotel sound fades with distance and respects both the voice and privacy settings',()=>simulation(()=>{
 toStreet(0);const b=roofs.find(q=>q.title==='HALO MOTEL');loadFloor(b,1);
 const r=floorNow.units.find(q=>q.adjoining);
 Object.assign(hero,r.entry);const close=spaces.levels(0).behindWall;assert.ok(close>0);
 hero.x+=45;assert.ok(spaces.levels(0).behindWall<close);
 data.privateRooms=0;assert.ok(!spaces.levels(0).behindWall);data.privateRooms=1;
 data.voices=0;assert.ok(!spaces.levels(0).behindWall);data.voices=8;
 Object.assign(hero,floorNow.down);assert.ok(!spaces.levels(0).behindWall)
}));
test('Every street story can be declined, accepted quietly, tracked and completed only once',()=>simulation(()=>{
 toStreet(0);assert.equal(caseBook.length,21);
 for(const j of caseBook){
  const n=j.contact;assert.ok(route(stations[0],n).length);
  streetTalk(j);endTalk(2);assert.equal(caseStage(j),0);assert.equal(pin,null);
  streetTalk(j);endTalk(1);assert.equal(caseStage(j),1);assert.equal(pin,null);
  followCase(j);assert.equal(pin.caseId,j.id);
  for(const s of j.stops){
   assert.equal(pin.point,s.b.door);
   loadFloor(s.b,s.index);const p=s.person||s.unit.spot;
   if(s.who)assert.equal(p.name,s.who);
   assert.ok(route(floorNow.down,p).length);
   Object.assign(hero,{x:p.x,y:p.y+14});assert.equal(actions().text,s.action);
   interact();endTalk(0);restoreStreet();
   assert.equal(completions.at(-1).tag,'OBJECTIVE COMPLETE')
  }
  const before=run.credits;streetTalk(j);endTalk(0);
  assert.equal(completions.at(-1).tag,'QUEST COMPLETE');
  assert.equal(completions.at(-1).title,j.title);
  assert.equal(completions.at(-1).detail,'+'+j.reward+' CR');
  const shown=completions.length;
  assert.equal(run.credits,before+j.reward);assert.equal(pin,null);
  streetTalk(j);endTalk(0);assert.equal(run.credits,before+j.reward);assert.equal(completions.length,shown);
  assert.equal(JSON.parse(localStorage.getItem(storageKey)).run.street[j.id],4)
 }
}));
test('A spontaneous order pays the time bonus and can be followed or hidden',()=>simulation(()=>{
 toStreet(0);const n=people.find(offersWork);assert.ok(n);
 orderOffer(n);endTalk(0);assert.ok(pin.order);toggleRoute();assert.equal(pin,null);
 const {o,b}=deliveryPlace();loadFloor(b,o.index);
 const {u}=deliveryPlace();Object.assign(hero,u.spot);interact();endTalk(0);
 assert.ok(o.ready&&!pin&&lastPin.order);restoreStreet();toggleRoute();
 const old=run.credits;Object.assign(hero,{x:pin.point.x,y:pin.point.y});interact();endTalk(0);
 assert.ok(!run.delivery);assert.equal(run.credits,old+o.fare+10);assert.equal(run.delivered,1);
 assert.equal(completions.at(-1).tag,'DELIVERY COMPLETE');
 assert.equal(completions.at(-1).detail,'+'+(o.fare+10)+' CR')
}));

test('Forward flight carries the view aft on both sides at every heading and altitude',()=>simulation(()=>{
 startAirport();
 const p={...airframes[5],x:3100,y:2200,vz:0,s:210};
 for(const side of [-1,1])for(const a of [0,.5,Math.PI/2,Math.PI,-Math.PI/2,TAU-.001])for(const z of [0,27,65,99,261]){
  p.a=a;p.z=z;
  const cam=seatCamera(p,side,0),front=30;
  const at=d=>[p.x+front*cos(a)+cam.dx*d,p.y+front*sin(a)+cam.dy*d];
  const ahead=seatProject(cam,...at(390));
  assert.ok((ahead.x-vw/2)*side<0,'nose points opposite the swept tip');
  assert.ok(cos(seatDirection(a,side,a))*side<-.99,'the course arrow agrees with the window');
  assert.equal(seatProject(cam,...at(-100)),null);
  const next=seatCamera({...p,x:p.x+cos(a)*12,y:p.y+sin(a)*12},side,0);
  const motion=d=>(seatProject(next,...at(d)).x-seatProject(cam,...at(d)).x)*side;
  assert.ok(motion(390)>motion(1600)&&motion(1600)>0,'near lights move faster than distant scenery');
  assert.equal(seatProject(cam,...at(390)).x,ahead.x);
  const nearRow=seatCamera(p,side,.5);
  assert.ok((seatProject(nearRow,...at(390)).x-ahead.x)*side>0)
 }
}));
test('Window selection respects the aisle, gate side and controls without steering the plane',()=>simulation(tick=>{
 startAirport();const p=airframes[5];airClock=-p.offset;airSchedule(p);avBoard(p,true);
 const gate=[AX,AY-157],before=[p.x,p.y,p.a,p.z,p.s];
 assert.equal(seatSide(),1);assert.ok(seatProject(seatCamera(p),...gate));
 assert.equal(wingLight(1),'#27ffc1');assert.equal(wingLight(-1),pink);
 avKey('KeyW');assert.equal(seatSide(),-1);assert.equal(seatProject(seatCamera(p),...gate),null);
 avKey('ArrowDown');assert.equal(seatSide(),1);
 assert.deepEqual([p.x,p.y,p.a,p.z,p.s],before);
 avKey('KeyE');tick(85,'AW');assert.ok(!av.sit&&av.cabinX<-59&&av.cabinY<0);
 assert.match(avAct().text,/LEFT WINDOW/);
 avKey('KeyE');assert.ok(av.sit&&seatSide()===-1);
 avKey('KeyS');assert.equal(seatSide(),1);assert.equal(avAct().text,'LEAVE SEAT');
 avKey('KeyE');tick(85,'DS');assert.equal(avAct().text,'DISEMBARK');
 avKey('KeyE');assert.equal(av,null)
}));
test('The window keeps a continuous horizon through turns, takeoff, braking and landing',()=>simulation(()=>{
 startAirport();
 for(const p of airframes.slice(5,7)){
  let prev;
  for(let n=0;n<172*15;n++){
   airClock=n/15-p.offset;airSchedule(p);
   const l=seatCamera(p,-1,0),r=seatCamera(p,1,0);
   assert.ok(r.horizon>12&&r.horizon<vh-20);
   assert.equal(l.tilt+r.tilt,0);
   if(p.b>.09)assert.ok(r.horizon<l.horizon);
   if(p.b<-.09)assert.ok(r.horizon>l.horizon);
   if(prev){
    assert.ok(abs(prev.horizon-r.horizon)<8);
    assert.ok(abs(prev.tilt-r.tilt)<.035);
    assert.ok(abs(yawDelta(prev.bearing-r.bearing))<.08)
   }
   prev=r
  }
 }
}));
test('Seated views stay on the apron through boarding, taxi and touchdown',()=>simulation(()=>{
 startAirport();
 for(const p of airframes.slice(5,7)){
  let previous=0;
  for(let n=0;n<=172*20;n++){
   airClock=n/20-p.offset;airSchedule(p);
   const blend=viewFromSeat(p.z);
   if(p.z<=26)assert.equal(blend,0);
   if(p.z>=99)assert.equal(blend,1);
   assert.ok(abs(previous-blend)<.12);
   previous=blend
  }
  assert.equal(p.phase,'BOARDING');assert.equal(p.dock,0)
 }
}));
test('Both services and automatic flight paths turn nose first, ease into stops and stay clear of structures',()=>simulation(()=>{
 startAirport();
 function verify(p,plan,bay){
  const hz=30;
  let previous={...p};
  for(let j=0;j<=Math.ceil(plan.duration*hz);j++){
   sampleFlight(plan,j/hz,p);
   const d=dist(previous,p);
   assert.ok(p.s>=0&&p.s<=p.m.top+.001&&p.z>=0);
   assert.ok(abs(p.a-previous.a)<.048&&abs(p.b-previous.b)<.043);
   assert.ok(abs(p.s-previous.s)<8);
   assert.ok(abs(d*hz-(previous.s+p.s)/2)<.3||j/hz>plan.duration);
   if(d>.00001)assert.ok(abs(yawDelta(angle(previous,p)-p.a))<.026);
   assert.ok(p.z>=flightHeight(p.x,p.y),p.m.name+' / '+p.phase);
   assert.ok(p.x>west&&p.x<east&&p.y>north&&p.y<south);
   Object.assign(previous,p)
  }
  assert.ok(near(p,bay,.01));assert.equal(p.s,0);assert.equal(p.z,0);assert.ok(p.gear)
 }
 for(const service of airframes.slice(5,7))for(const t of [0,86]){
  const p={...service};airClock=t-p.offset;airSchedule(p);
  assert.equal(p.path.duration,63);
  verify(p,p.path,serviceGate(p,p.dest))
 }
 for(const plane of airframes.filter(p=>!p.scheduled))for(let i=0;i<5;i++){
  const p={...plane},index=i%4,bay=spareBay(p,index);
  assert.ok(bay);verify(p,privatePlan(p,index,bay,i===4),bay)
 }
}));
test('Changing the destination behind the aircraft keeps speed, heading, bank and altitude at takeover',()=>simulation(()=>{
 const p={...airframes[1],x:4270,y:300,a:1.75,z:209,b:-.55,s:370};
 const bay=spareBay(p,2),plan=privatePlan(p,2,bay,false);
 const last={...p};sampleFlight(plan,0,p);
 for(const key of ['x','y','a','s','z','b'])assert.equal(p[key],last[key]);
 sampleFlight(plan,1/60,p);assert.ok(dist(p,last)>6&&abs(yawDelta(angle(last,p)-last.a))<.001);
 assert.ok(abs(p.b-last.b)<.02);
 sampleFlight(plan,plan.duration,p);assert.ok(near(p,bay,.01));assert.equal(p.s,0)
}));
test('Quiet turn-ins queue one visible reward each, independent of notices, pauses and routes',()=>simulation(tick=>{
 toStreet(0);hero.inv=50;transition=0;
 const before=run.credits;
 const j=caseBook[0];(run.street??={})[j.id]=j.stops.length+1;
 hero.hp=1;streetTalk(j);endTalk(1);
 assert.equal(completions[0].detail,'HEALTH RESTORED');assert.equal(hero.hp,hero.maxHp);
 assert.equal(run.credits,before);assert.equal(pin,null);
 run.cell={taken:1,ready:0,paid:0};reportReady(0);
 briefCell(0,(_,options)=>options[0][1]());
 assert.equal(completions.length,3);assert.equal(completions[2].title,cellJobs[0].title);
 const sounds=[];deck.fx=s=>sounds.push(s);
 notify('ROUTE HIDDEN');announce('CINDER');tick(62);
 const age=completions[0].age;assert.ok(age>.4);
 mode='map';tick(600);assert.equal(completions[0].age,age);
 mode='play';tick(362);assert.equal(completions[0].tag,'OBJECTIVE COMPLETE');
 tick(245);assert.equal(completions[0].detail,'+75 CR');
 tick(410);assert.equal(completions.length,0);
 assert.equal(sounds.filter(s=>s==='quest').length,2);
 assert.equal(sounds.filter(s=>s==='step').length,1)
}));

test('Arrival chimes and airport greetings only play after a trip, even when viewing from outside',()=>simulation(tick=>{
 startAirport();const p=airframes[5];avBoard(p,true);tick(60);
 assert.equal(av.say,null);assert.equal(completions.length,0);
 avSwitchCabin();airClock=22.94;tick(18);assert.equal(av.say,6);
 airClock=85.9;tick(22);assert.equal(av.say,20);
 assert.equal(completions.length,1);assert.equal(completions[0].tag,'FLIGHT COMPLETE');
 assert.equal(completions[0].title,ports[1].name);
 avSwitchCabin();tick(55);assert.equal(completions.length,1)
}));

test('Heat / minor events share a one-second window and expire without a pursuit',()=>simulation(tick=>{
 toStreet(0);const n=zones[0].contact;
 hitResident(n,0,'RUSH');assert.equal(n.hp,1);
 for(let i=0;i<8;i++){alarm(hero);incident(hero,false)}
 assert.equal(heatRisk(),1);assert.equal(heat,0);
 tick(126);alarm(hero);assert.equal(heatRisk(),2);assert.equal(heat,0);
 tick(606);assert.equal(heatRisk(),0);assert.equal(heat,0);
 assert.ok(!pursuits.length&&!lightShip&&!enemies.some(e=>e.reinforcement));
 for(let i=0;i<3;i++){alarm(hero);tick(125)}
 assert.equal(heat,1);assert.equal(heatRisk(),0);
 assert.ok(!pursuits.length&&!lightShip&&!enemies.some(e=>e.reinforcement));
 tick(760);assert.equal(heat,0)
}));
test('Heat / a crowd counts once, then escalating takes sustained trouble',()=>simulation(()=>{
 toStreet(0);
 for(const p of people.filter(n=>tileAt(n).i===0).slice(0,7))hitResident(p,0,'car');
 assert.equal(heat,1);
 for(let j=1;j<=81;j++){
  elapsed+=.5;coolHeat(.5);
  for(let n=0;n<6;n++)incident(hero);
  assert.equal(heat,Math.min(5,1+Math.floor(j/18)))
 }
 coolHeat(7.01);assert.equal(heat,4);
 for(let i=0;i<4;i++)coolHeat(3.01);
 assert.equal(heat,0);assert.equal(heatRisk(),0)
}));
test('Heat / reports cross the U1 exit, reset on booking and respect airport penalties',()=>simulation(()=>{
 const group=coachRiders();
 for(const n of group.slice(0,4))hitResident(n,0,'shot');
 assert.equal(heat,1);toStreet(0);incident(hero);assert.equal(heat,1);
 bookPlayer();releasePlayer();assert.equal(heat,0);
 alarm(hero);assert.equal(heatRisk(),1);
 airportAlarm();assert.equal(heatRisk(),0);assert.equal(heat,3);
 incident(hero);assert.equal(heat,3);assert.equal(cooling,22);
 airportAlarm();assert.equal(heat,5);
 enterStation(stations[0]);assert.equal(heat,0);assert.equal(heatRisk(),0)
}));
test('Street heat starts on the beat, survives car and zone changes and cools down to Fernlicht',()=>simulation(tick=>{
 toStreet(0);tick(3);
 const plays=[],play=deck.play;
 deck.play=(n,force,bar,fade)=>{plays.push({n,bar,fade});play(n,force,bar,fade)};
 incident(hero);tick(2);
 assert.equal(heat,1);assert.equal(deck.id,sperrkreis);assert.equal(plays[0].bar,16);
 enterCar({x:hero.x,y:hero.y});mixStep(.4,zones[3]);car=null;
 mixStep(6,zones[0]);assert.equal(plays.length,1);
 heat=0;mixStep(5);assert.equal(deck.id,sperrkreis);
 heat=2;mixStep(3);assert.equal(plays.length,1);
 heat=0;mixStep(5.5);assert.equal(deck.id,sperrkreis);
 mixStep(2);assert.equal(deck.id,fernlicht);assert.ok(plays[1].fade>=3);
 heat=1;mixStep(.1);assert.equal(deck.id,fluchtweg);
 heat=0;mixStep(22);heat=1;mixStep(.1);assert.equal(deck.id,sperrkreis);
 assert.equal(plays.at(-1).bar,48);
 save();assert.equal(JSON.parse(localStorage.getItem(storageKey)).run.radio.cueCount[sperrkreis],2)
}));
test('Campaign music / all eight venues take priority over a chase until the player leaves',()=>simulation(tick=>{
 for(const z of zones.slice(0,8)){
  toStreet(z.i);
  setHeat(2,30);tick(1);assert.equal(mixState.scene,'chase');
  // Spire FM opens to the south. The other seven entrances face west.
  const atGate=d=>Object.assign(hero,{x:z.gate.x+(z.i===3?0:d),y:z.gate.y-(z.i===3?d:0)});
  atGate(18);tick(1);
  const song=z.i+1;
  assert.ok(activeSite===z,z.m.title);
  assert.equal(deck.id,song,z.m.title);
  assert.equal(mixState.chase,null);
  assert.equal(cityMixTrack(),song);
  setHeat(5,30);mixStep(15);
  assert.equal(nextMix(),song);assert.equal(deck.id,song);
  atGate(-18);tick(1);
  assert.equal(activeSite,null);assert.equal(mixState.scene,'chase');
  assert.ok(highHeat.includes(deck.id))
 }
}));
test('Campaign music / heat gained inside, track endings and scheduled premieres keep the venue score',()=>simulation(tick=>{
 const z=zones[0];toStreet(0);Object.assign(hero,{x:z.gate.x+18,y:z.gate.y});tick(1);
 assert.equal(deck.id,1);assert.equal(nextMix(),1);
 const play=deck.play,changes=[];
 deck.play=(...args)=>{changes.push(args[0]);play(...args)};
 setHeat(1,30);mixStep(.1);setHeat(4,30);mixStep(14);
 assert.equal(cityMixTrack(),1);assert.equal(nextMix(),1);
 setHeat();mixStep(30);
 radioTurn=radioProgram.findIndex(b=>b[0]==='newSong');nextShow=0;broadcastStep(.1);
 assert.deepEqual(changes,[]);assert.equal(onAir.length,0);
 tuneStation(1);setHeat(3,30);mixStep(20);
 assert.equal(deck.id,channels[1][2][0]);
 tuneStation(0);assert.equal(deck.id,1);
 setHeat();hero.x=z.gate.x-18;tick(1);
 assert.equal(mixState.scene,'walk');assert.equal(mixState.chase,null)
}));
test('Escalating pursuit changes once, respects radio lock and yields to the U1',()=>simulation(tick=>{
 toStreet(1);tick(3);heat=1;mixStep(.01);assert.equal(deck.id,sperrkreis);
 heat=4;mixStep(11);assert.equal(deck.id,sperrkreis);mixStep(1.1);assert.equal(deck.id,fluchtweg);
 heat=1;mixStep(6);heat=4;mixStep(16);assert.equal(deck.id,fluchtweg);
 radioLock=true;deck.play(nachtfunk);heat=0;mixStep(25);heat=3;mixStep(.1);
 assert.equal(deck.id,nachtfunk);assert.equal(nextMix(),nachtfunk);
 radioLock=false;deck.play(cityMixTrack());assert.ok(highHeat.includes(deck.id));
 enterStation(stations[1]);assert.equal(deck.id,0);assert.equal(mixState.chase,null);
 assert.equal(nextMix(),fernlicht)
}));
test('Quiet drives and walks rotate, with separate mixes for the Hollow, airport and islands',()=>simulation(tick=>{
 toStreet(0);tick(3);assert.equal(deck.id,0);
 mixStep(43,zones[1]);assert.equal(deck.id,fernlicht);
 mixStep(1,zones[0]);assert.equal(deck.id,fernlicht);
 deck.play(0);enterCar({x:hero.x,y:hero.y});assert.equal(deck.id,fernlicht);
 car=null;mixStep(3);enterCar({x:hero.x,y:hero.y});assert.equal(deck.id,fernlicht);
 car=null;mixStep(13);enterCar({x:hero.x,y:hero.y});assert.equal(deck.id,nachtfunk);
 car=null;floorNow={hideout:true,z:zones[0]};mixStep(.5);assert.equal(deck.id,nachtfunk);
 floorNow=null;
 for(const [i,name] of ['LETZTER AUFRUF','FERNLICHT','VIOLETT','RÜCKLICHT','NACHTFUNK'].entries()){
  mixStep(.01,regions[i]);assert.equal(tracks[deck.id].name,name)
 }
 startAirport();avBoard(airframes[5],true);assert.equal(deck.id,skyTracks);
 av.p.z=143;avSong();assert.equal(deck.id,skyTracks+1);
 av.p.hp=34;avSong();assert.equal(deck.id,skyTracks+2)
}));
test('The city can reach every non-flight recording without visiting the radio menu',()=>simulation(()=>{
 toStreet(0);const heard=new Set([deck.id]);
 for(let i=0;i<8;i++){
  const z=zones[i];activeSite=z;mixStep(.2,z);heard.add(deck.id);activeSite=null;
  for(const n of [0,1,0,4]){heat=n;mixStep(23,z);heard.add(deck.id)}
  heat=0;mixStep(23,z);car={};mixStep(1,z);heard.add(deck.id);car=null;mixStep(13,z)
 }
 for(let i=0;i<12;i++){deck.play(nextMix());heard.add(deck.id)}
 for(let i=0;i<skyTracks;i++)assert.ok(heard.has(i),tracks[i].name)
}));

// After Hours. These run through the same simulation and interactions as play.
test('Daybreak / old saves, clock, business hours, weather and alerts',()=>simulation(tick=>{
 delete run.after;const s=afterHoursSave();
 assert.equal(s.bank,0);assert.equal(s.harm,0);
 const phases=new Set();for(let i=0;i<1440*4;i+=60)phases.add(forecast(i));
 assert.equal(phases.size,7);
 toStreet(0);s.minute=23*60+59.5;tick(90);
 assert.equal(watch(),'00:00');assert.equal(day(),2);assert.ok(closed({use:'tea'}));
 passTime(480);assert.ok(!closed({use:'tea'}));
 const z=zones[0],n=people.length;
 cityEvent('cut',z);assert.ok(outage(z));cityEvent('march',z);
 assert.equal(people.length,n+11);endCityEvent();assert.equal(people.length,n);
 cityEvent('crash',z);assert.ok(gridEvent.wreck.accident);endCityEvent();
 assert.ok(people.some(n=>n.routine&&n.phase));
 const saved=JSON.parse(localStorage.getItem(storageKey));assert.ok(saved.run.after.minute>1440)
}));
test('Daybreak / every lift and pier has street access, every ferry reaches its berth',()=>simulation(()=>{
 toStreet(0);assert.equal(cityLinks.length,10);
 for(const q of [...cityLinks,...pierLinks]){
  assert.ok(fits(q.x,q.y),q.title);assert.ok(route(stations[0],q).length,q.title)
 }
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(i!==j){
  launchCraft('FERRY',i,j);
  for(let t=0;t<2700&&rideCraft;t++){
   assert.ok(sea(rideCraft.x,rideCraft.y),'water '+i+' to '+j+' '+round(rideCraft.x)+' '+round(rideCraft.y));
   craftStep(.025)
  }
  assert.equal(rideCraft,null);assert.ok(near(hero,pierLinks[j],70))
 }
 launchCraft('HELI',0);const pad=pads()[2];Object.assign(rideCraft,pad.launch);landCraft();
 assert.equal(room.id,pad.i);assert.equal(room.kind,'roof')
}));
test('Daybreak / wardrobe, motel, suite, bank and garage round trip',()=>simulation(()=>{
 const s=afterHoursSave();toStreet(0);Object.assign(hero,cityLinks[0]);interact();
 assert.equal(room.kind,'flat');wardrobe();devicePick(0);assert.equal(s.look[0],1);deviceClose();
 decorate();devicePick(2);deviceClose();assert.equal(s.decor[2],1);leaveRoom();
 bankPage();devicePick(0);assert.equal(s.bank,10);assert.equal(run.credits,20);deviceClose();
 openFlat(1);devicePick(0);assert.equal(room.id,1);leaveRoom();passTime(1441);
 openFlat(1);assert.equal(mode,'device');deviceClose();
 run.credits=500;openFlat(2);devicePick(0);assert.equal(room.id,2);assert.ok(s.suite);leaveRoom();
 const v=vehicles[1];assert.equal(v.model,'BIKE');enterCar(v);garageEntry();
 workshop();devicePick(0);deviceClose();const col=room.drive.color;
 Object.assign(room.drive,{x:103,y:102});interact();
 assert.equal(s.parking.length,1);interact();assert.equal(room.drive.color,col);
 Object.assign(room.drive,{x:250,y:234});interact();
 assert.equal(room,null);assert.equal(s.parking.length,0);assert.ok(roadClear(car));assert.equal(car.color,col)
}));
test('Daybreak / paid surface work, alert pursuit and both custody exits',()=>simulation(()=>{
 const s=afterHoursSave();toStreet(0);
 for(const type of ['TAXI','BUS','TRUCK','RACE']){
  enterCar(vehicles.find(v=>v.model===(type==='RACE'?'BIKE':type)));
  startDrive(type);assert.ok(assignment);const before=run.credits;
  for(const p of assignment.points){Object.assign(car,p);car.speed=0;driveJob(4)}
  assert.equal(assignment,null);assert.ok(run.credits>before);car=null
 }
 heat=5;hero.x=480;hero.y=700;for(let i=0;i<120;i++)dispatchStep(.05);
 assert.ok(lightShip);assert.ok(pursuits.length>1);bookPlayer();
 assert.equal(room.kind,'jail');const before=run.credits;intake();devicePick(0);
 assert.equal(room,null);assert.equal(run.credits,before-20);assert.equal(heat,0);
 bookPlayer();const when=s.minute;intake();devicePick(1);assert.equal(s.minute,when+360);
 assert.equal(room,null);assert.equal(heat,0);assert.equal(s.arrests,2)
}));
test('Daybreak / cabin guests, consequence, first class and licensed flights',()=>simulation(()=>{
 const s=afterHoursSave();toStreet(8);openRoom('lounge');loungeEntry();devicePick(0);leaveRoom();assert.ok(s.upgrade);
 const p=airframes[5];airClock=41;airSchedule(p);avBoard(p,true);assert.ok(av.first);
 av.sit=false;const n=cabinCast(p)[0];av.cabinX=n.x;av.cabinY=-12;avKey('KeyJ');
 assert.ok(av.hits[n.i]);assert.equal(s.harm,1);assert.ok(heat>=3);
 takeCockpit();assert.ok(!av.p.scheduled);assert.ok(heat>=3);
 av=null;heat=0;run.licensed=true;
 for(let i=0;i<2;i++){
  flightJobs();devicePick(i);const j=s.flight,jobPlane=airframes[j.id],before=run.credits;
  assert.equal(jobPlane.type,2+i);
  reportFlight(jobPlane);assert.ok(s.flight);jobPlane.z=90;reportFlight(jobPlane);
  Object.assign(jobPlane,{x:ports[j.dest].x,y:ports[j.dest].y,z:0,s:0});reportFlight(jobPlane);
  assert.ok(!s.flight);assert.equal(run.credits-before,i?180:150)
 }
}));
test('Daybreak / seven files can advance and are only paid once',()=>simulation(()=>{
 const s=afterHoursSave();run.open=255;s.minute=1280;toStreet(0);
 for(let i=0;i<stories.length;i++){
  s.reading=i;const before=run.credits;
  for(let n=0;n<4;n++){
   const f=currentFile();assert.equal(f.n,n);
   if(f.line[0]==='train'){enterStation(stations[0]);rail.aboard=true;hero.x=-120;hero.y=243}
   else{if(rail)toStreet(0);Object.assign(hero,{x:f.point.x,y:f.point.y})}
   const action=fileAction();assert.ok(action,f.name+' '+n);action.act();devicePick(0);
  }
  assert.ok(s.finished[i]);devicePick(0);assert.ok(run.credits>before);assert.equal(currentFile(),null)
 }
 assert.equal(Object.keys(s.finished).length,7)
}));
test('Daybreak / Room 612 keeps directions through arrival, the archive lobby and the return to Jo',()=>simulation(tick=>{
 const s=afterHoursSave();toStreet(0);storyList();devicePick(5);assert.equal(mode,'play');
 const visit=p=>{
  Object.assign(hero,{x:p.x,y:p.y+18});updateGPS();
  assert.ok(pin?.episode,'story route cleared on arrival');
  assert.equal(pin.point,p);assert.equal(actions().text,pin.text);
  interact();devicePick(0)
 };
 visit(storyCast.jo);assert.equal(pin.text,'COLLECT THE INVOICE');
 visit(storyCast.clerk);assert.equal(pin.text,'FIND THE CONSENT FORMS');
 const b=archive();
 Object.assign(hero,{x:b.door.x,y:b.door.y+15});updateGPS();
 assert.ok(pin?.point===b.door);assert.equal(actions().text,pin.text);
 tick(106,'W');assert.equal(floorNow?.b.title,'CITY ARCHIVE');assert.ok(!doorMove);
 assert.ok(pin?.point===b.door);assert.match(trackedRoom(),/LOBBY/);
 assert.equal(actions()?.text,'FIND THE CONSENT FORMS');interact();devicePick(0);
 assert.equal(s.files[5],3);assert.match(trackedRoom(),/EXIT/);
 tick(158,'S');assert.ok(!floorNow&&!doorMove);updateGPS();
 assert.ok(focus?.point===storyCast.jo&&gps.length>0);
 assert.equal(pin.text,'GIVE JO THE FILE');
 visit(storyCast.jo);assert.ok(s.finished[5]);assert.ok(!pin&&!lastPin&&!focus&&!gps.length)
}));
test('Daybreak / hidden, quiet and stopped stories respect the chosen navigation mode',()=>simulation(()=>{
 const s=afterHoursSave();toStreet(0);s.files[5]=2;
 storyList();devicePick(5);
 toggleRoute();Object.assign(hero,archive().door);updateGPS();
 assert.ok(!pin&&lastPin?.episode);interact();devicePick(0);
 assert.ok(!pin&&lastPin?.point===storyCast.jo);
 toggleRoute();assert.equal(pin.text,'GIVE JO THE FILE');
 storyList();devicePick(7);assert.ok(!pin&&lastPin.episode);assert.equal(s.reading,5);
 storyList();devicePick(8);
 assert.ok(!pin&&!lastPin);assert.equal(s.reading,undefined);
 track({text:'CITY ARCHIVE',point:archive().door});updateGPS();
 assert.ok(!pin&&!lastPin,'ordinary waypoints should clear on arrival')
}));
test('Daybreak / an old Room 612 save automatically restores routing and honours T on reload',()=>simulation(()=>{
 const s=afterHoursSave();s.reading=5;s.files[5]=2;
 assert.equal(s.storyRoute,undefined);spawn(true);
 assert.ok(pin?.point===archive().door);assert.equal(pin.text,'FIND THE CONSENT FORMS');
 const count=people.length;toStreet(0);toggleRoute();spawn(true);
 assert.equal(people.length,count);assert.ok(!pin&&lastPin?.episode);
 toggleRoute();toStreet(0);Object.assign(hero,archive().door);
 interact();devicePick(0);assert.ok(pin?.point===storyCast.jo);
 const saved=JSON.parse(localStorage.getItem(storageKey)).run.after;
 assert.equal(saved.files[5],3);assert.equal(saved.storyRoute,true);
 pin=lastPin=null;spawn(true);assert.ok(pin?.point===storyCast.jo)
}));
test('Daybreak / story residents have bodies, start stories in person and remember outcomes',()=>simulation(tick=>{
 toStreet(0);
 for(const n of Object.values(storyCast)){
  assert.ok(people.includes(n)&&!n.down&&fits(n.x,n.y,9),n.name);
  assert.ok(route(stations[0],n).length,n.name);
  assert.ok(occupiedByActor(n.x,n.y),n.name)
 }
 const jo=storyCast.jo;
 assert.ok(!near(jo,zones[0].contact,60));
 Object.assign(hero,{x:jo.x,y:jo.y-24});interact();
 assert.ok(talk?.p===jo);endTalk(0);assert.equal(device?.person?.name,'JO');devicePick(0);
 assert.equal(pin?.point?.name,'REN');assert.equal(afterHoursSave().files[5],1);
 const ren=storyCast.clerk;Object.assign(hero,{x:ren.x,y:ren.y-25});
 frighten(ren,hero,3);assert.equal(actions().text,'CALM REN');interact();
 assert.equal(actions().text,'COLLECT THE INVOICE');interact();devicePick(0);
 Object.assign(hero,archive().door);interact();devicePick(0);
 Object.assign(hero,{x:jo.x,y:jo.y-25});interact();devicePick(1);devicePick(0);
 const credits=run.credits;interact();assert.equal(talk.p.name,'JO');
 assert.match(talk.msg,/gave him our names/);endTalk(0);tick(1);assert.equal(run.credits,credits)
}));
test('Daybreak / all seven stories route between live leads without selecting Follow again',()=>simulation(()=>{
 const s=afterHoursSave();run.open=255;s.minute=1280;toStreet(0);
 for(let i=0;i<stories.length;i++){
  phone();devicePick(1);devicePick(i);
  for(let n=0;n<4;n++){
   const f=currentFile();assert.equal(f.n,n);
   assert.ok(pin?.episode&&pin.point===f.point&&pin.text===f.line[1]);
   if(f.line[0]==='train'){
    enterStation(stations[0]);changeSide(true);hero.x=-120;hero.y=243;
    assert.ok(pin.train&&pin.point===stations[0])
   }else{
    if(rail)toStreet(rail.i);
    Object.assign(hero,{x:f.point.x,y:f.point.y});updateGPS();
    assert.ok(focus?.point===f.point);
    if(f.point.storyRole)assert.ok(people.includes(f.point))
   }
   interact();assert.equal(device?.title,f.line[1]);devicePick(0)
  }
  assert.ok(s.finished[i]);devicePick(0);assert.ok(!pin&&!lastPin)
 }
}));
test('Daybreak / campaign choices, district projects and sunrise coda',()=>simulation(()=>{
 toStreet(0);const s=afterHoursSave();
 for(let i=0;i<8;i++){
  const z=zones[i];for(const g of z.guards)g.hp=0;transmit(z);
  if(s.act!==actNumber()){
   enterAct();assert.ok(device.required);deviceBack();assert.equal(mode,'device');devicePick(0);assert.equal(mode,'film');filmKey('Enter')
  }
  const point=communityPoint(z);assert.ok(fits(point.x,point.y),z.name);
  Object.assign(hero,point);communityAction(z).act();devicePick(0);
  Object.assign(hero,z.shop);communityAction(z).act();Object.assign(hero,point);communityAction(z).act();devicePick(0)
 }
 assert.equal(s.flowers,255);assert.equal(s.community,255);assert.equal(s.act,5);
 assert.equal(ending()[0],'OPEN WINDOWS');s.harm=7;assert.equal(ending()[0],'THE SECOND LIST');
 s.harm=0;s.decisions[5]=1;assert.equal(ending()[0],'ONE VOICE');s.decisions[5]=0;s.trust=0;assert.equal(ending()[0],'EMPTY SEAT');
 const z=zones[8];z.guards.forEach(g=>g.hp=0);transmit(z);resume();assert.equal(s.coda,1);
 Object.assign(hero,cityLinks[0]);interact();assert.equal(film.act,6);filmKey('Enter');assert.equal(s.coda,2);
 enterStation(stations[0]);rail.aboard=true;railAction();assert.equal(film.act,7);assert.equal(deck.id,0);
 filmKey('Enter');assert.equal(s.coda,0);assert.ok(s.dawn);assert.equal(mode,'play');assert.equal(rail,null)
}));
test('Radio / repeated casualties stay on City Wire without replaying the clinic appeal',()=>simulation(()=>{
 toStreet(0);heat=1;
 const heard=[],s=afterHoursSave();
 voices.broadcast=id=>heard.push(id);
 for(let i=0;i<90;i++){
  elapsed=i*10;
  if(i===5){resetVisits();passTime(600)}
  casualty();elapsed+=.25;broadcastStep(.25)
 }
 assert.equal(s.harm,90);assert.equal(s.log.length,12);assert.match(s.log[0],/clinic/);
 assert.deepEqual(heard,['newsMourn']);assert.equal(onAir.length,0);
 elapsed=900;casualty();elapsed+=.25;broadcastStep(.25);
 assert.deepEqual(heard,['newsMourn','newsMourn'])
}));
test('Radio / city news, street speakers and shows share a gap across districts',()=>simulation(()=>{
 toStreet(0);people.length=0;
 globalThis.fetch=()=>new Promise(()=>{});
 voices.init({createGain:()=>({connect(){},gain:{setTargetAtTime(){}}})},{},()=>{});
 voices.frame();
 const heard=[];voices.broadcast=id=>heard.push(id);
 news('Outage','newsGrid');elapsed=.25;broadcastStep(.25);
 elapsed=71;voices.frame();assert.equal(voices.current,undefined);
 toStreet(1);voices.frame();elapsed=110;news('March','newsCrowd');
 nextShow=110;broadcastStep(.1);assert.deepEqual(heard,['newsGrid']);assert.equal(onAir.length,0);
 elapsed=120;broadcastStep(.1);elapsed+=.25;broadcastStep(.25);
 assert.deepEqual(heard,['newsGrid','djNight']);assert.ok(nextShow>=300&&nextShow<=390);
 elapsed=245;news('More outages','newsGrid');assert.equal(onAir.length,0);
 elapsed=260;news('New march','newsCrowd');elapsed+=.25;broadcastStep(.25);
 assert.deepEqual(heard,['newsGrid','djNight','newsCrowd'])
}));
test('Radio / interviews stay in pairs and scripted cues and manual tuning still play',()=>simulation(()=>{
 toStreet(0);
 const heard=[];voices.broadcast=id=>heard.push(id);
 radioTurn=radioProgram.findIndex(b=>b[0]==='askKit');nextShow=0;
 broadcastStep(.01);elapsed=.3;broadcastStep(.1);
 news('Pursuit','newsChase');elapsed=8;broadcastStep(.1);
 airCue('ghostCall');elapsed=16;broadcastStep(.1);
 assert.deepEqual(heard,['askKit','kitTalk','ghostCall']);
 tuneStation(1);elapsed=22;broadcastStep(.1);
 assert.equal(heard.at(-1),'towerFM');
 elapsed=200;deck.play(nextMix());assert.equal(onAir.length,0);
 elapsed=617;deck.play(nextMix());assert.deepEqual(onAir,['towerFM'])
}));
test('Daybreak / each channel advances within its own rotation',()=>simulation(()=>{
 for(let i=1;i<channels.length;i++){
  tuneStation(i);assert.equal(radioLock,true);const n=nextMix();assert.notEqual(n,deck.id);assert.ok(channels[i][2].includes(n))
 }
 tuneStation(0);assert.equal(radioLock,false);assert.equal(afterHoursSave().station,0)
}));


test('Daybreak / cabin desk contracts pay after actual automatic landing',()=>simulation(tick=>{
 toStreet(8);run.licensed=true;
 for(let i=0;i<2;i++){
  const funds=run.credits;flightJobs();devicePick(i);
  const j=afterHoursSave().flight,p=airframes[j.id];
  avBoard(p,false);assert.equal(airFocus,j.dest);toggleAuto();assert.ok(p.auto);
  for(let n=0;n<15000&&p.auto;n++)update(1/120);
  assert.ok(!p.auto);assert.ok(!afterHoursSave().flight);
  assert.equal(run.credits-funds,i?180:150);
  exitFlight();assert.ok(!av)
 }
}));
test('Daybreak / workers ride scheduled trains and reach the next district',()=>simulation(()=>{
 toStreet(0);const s=afterHoursSave();s.minute=370;
 const n=people.find(p=>p.routine===zones[0]&&p.runner==null);assert.ok(n);
 n.phase='INBOUND';startCommute(n,zones[0],false);const j=n.journey;
 lineTime=j.due+4;commuteStep(n);assert.equal(riderFor(0,j.train,j.car),n);assert.ok(n.x<west);
 lineTime=j.off+4;commuteStep(n);assert.equal(n.journey,null);assert.ok(near(n,stations[1],85));
 assert.ok(!travellers.has(n));s.minute=181+1440;enterStation(stations[1]);
 assert.equal(coachRiders(0).length,1);assert.equal(coachRiders(0)[0].name,'LEV')
}));
test('Daybreak / every residential entrance, garage, roof and lounge can be used',()=>simulation((tick,walk)=>{
 const s=afterHoursSave();toStreet(0);run.credits=700;
 for(const p of cityLinks){
  walk(p);const a=actions();assert.equal(a?.text,p.title);interact();if(mode==='device')devicePick(0);
  assert.ok(room,p.title);
  if(room.kind==='flat'){
   const x=room.x;tick(48,'A');assert.ok(room.x<x);tick(95,'W');tick(48,'D');
   assert.equal(closestSpot()?.[2],'BALCONY');specialKey('KeyE');assert.ok(room.balcony);
   specialKey('KeyE');assert.ok(!room.balcony)
  }
  leaveRoom()
 }
 assert.ok(s.suite);assert.ok(s.rent>s.minute)
}));
test('Daybreak / arrest and release persist in the existing save slot',()=>simulation(()=>{
 const s=afterHoursSave();toStreet(0);bookPlayer();
 assert.equal(JSON.parse(localStorage.getItem(storageKey)).run.after.inmate,true);
 start();assert.equal(room.kind,'jail');assert.equal(s.arrests,1);
 releasePlayer();assert.ok(!room&&!rail);assert.equal(s.inmate,false)
}));
test('Block 09 / rooms follow the listener, voice settings and shift',()=>simulation(()=>{
 toStreet(0);afterHoursSave().minute=985;visitBlock();
 assert.ok(spaces.levels(0).shelter&&!spaces.levels(0).wash);
 Object.assign(room,{x:719,y:61});assert.ok(spaces.levels(0).wash>0);
 Object.assign(room,{x:143,y:271});const yard=spaces.levels(0);
 assert.ok(yard.crowd>0&&!yard.wash);
 data.voices=0;assert.equal(spaces.levels(0).crowd,0);
 data.voices=8;afterHoursSave().minute=1380;blockBell(true);
 Object.assign(room,{x:130,y:60});assert.equal(spaces.levels(0).crowd,0);
 releasePlayer();garageEntry();const walk=spaces.levels(0).motor;
 takeWheel(vehicles[0],true);assert.ok(walk>0&&spaces.levels(0).motor>walk)
}));
test('Block 09 / both map routes, public gate, release and paid work',()=>simulation((tick,walk)=>{
 toStreet(0);const s=afterHoursSave();
 for(const drive of [false,true])assert.ok(route(hero,blockGate,terrain.length,drive).length);
 assert.ok(!fits(blockSite.x+100,blockSite.y+80));
 for(const p of blockExits)assert.ok(fits(p.x,p.y));
 walk(blockGate);interact();assert.equal(room.kind,'jail');assert.ok(!s.inmate);
 blockSkip(8);const before=run.credits;blockWork('washer');blockWork('washer');
 assert.equal(run.credits,before+8);assert.ok(!s.inmate);
 useBlockPoint('gate');assert.ok(!room);assert.ok(near(hero,blockGate,60));assert.equal(heat,0);
 bookPlayer();passTime(360);intake();devicePick(0);assert.ok(!room&&!s.inmate);assert.equal(run.credits,before+8)
}));
test('Block 09 / each shift walks through the doors, all contacts and fixtures are reachable',()=>simulation(()=>{
 toStreet(0);bookPlayer();
 for(const [name,[x,y]] of Object.entries(blockApproach)){
  assert.ok(blockClear({x,y}),name);assert.ok(blockPath({x:405,y:302},{x,y}).length,name);
  Object.assign(room,{x,y,focus:name});assert.equal(blockAction()?.[3],name)
 }
 Object.assign(room,{x:405,y:302});
 for(const [h,label,area] of blockHours){
  afterHoursSave().minute=h*60;
  for(let n=0;n<640;n++){
   room.time+=.05;prisonTick(.05);
   for(const p of room.inmates){
    assert.ok(blockClear(p),label+' '+p.name);
    assert.ok(!room.inmates.some(q=>q!==p&&near(q,p,16.9)),label+' crowd overlap')
   }
  }
  for(const p of room.inmates){
   const [x,y]=blockPlaces[area][p.i];
   assert.ok(near(p,{x,y},1),label+' '+p.name);
   assert.ok(blockPath(room,p).length)
  }
 }
}));
test('Block 09 / friends, persisted progress, intercepted cart, airlift and last coach',()=>simulation(()=>{
 const s=afterHoursSave();toStreet(0);bookPlayer();
 const aimAt=k=>{
  const [x,y]=blockApproach[k];
  Object.assign(room,{x,y});blockFocus(k);assert.equal(blockAction()[3],k);interact()
 };
 const talkTo=i=>{blockTalk(room.inmates[i]);devicePick(0)};
 const before=run.credits;
 for(let i=0;i<3;i++){
  talkTo(i);
  if(!i){start();assert.equal(blockGoal(),'soup');assert.equal(s.arrests,1)}
  const job=blockJobs[i];aimAt(job.goals[1]);devicePick(0);
  if(!i)talkTo(3);else{aimAt(job.goals[2]);devicePick(0)}
  assert.equal(blockSave().progress[i],3);
  talkTo(i);assert.equal(blockSave().progress[i],4);
  if(i===0){
   aimAt('cart');assert.ok(room.cart);room.time=0;room.x=412;room.y=154;
   prisonTick(.01);assert.ok(!room.cart);assert.equal(room.y,300);
   aimAt('cart');aimAt('dispatch')
  }else if(i===1){
   aimAt('radio');room.dial=0;interact();assert.equal(room.tuning,1);
   for(let j=0;j<3;j++){room.dial=Math.PI/2;interact()}
  }else{
   blockSkip(11);aimAt('coach');assert.equal(mode,'device');devicePick(0);
   assert.equal(room.period[2],'visits');interact()
  }
  assert.ok(!s.inmate&&!room);assert.equal(heat,3-i);assert.ok(near(hero,blockExits[i],62));
  if(i!==2)bookPlayer()
 }
 assert.equal(run.credits,before+63);assert.equal(s.block09.escapes,3)
}));
test('Motor pool / steer in off the road, park, walk, reverse and drive out',()=>simulation(tick=>{
 for(const ramp of [cityLinks[3],cityLinks[9]]){
  toStreet(ramp.i);heat=transition=0;
  const v=vehicles[1];Object.assign(v,{x:ramp.x,y:ramp.y+90,a:-Math.PI/2,dx:0,dy:0});
  enterCar(v);tick(100,'W');assert.equal(room?.kind,'garage');
  tick(57,'W');tick(108,'A');tick(129,'W');tick(30);
  const x=room.drive.x;assert.equal(parkedBay(room.drive)?.i,1);
  interact();assert.equal(garageList()[0].x,x);assert.ok(!room.drive);
  assert.ok(garageFoot(room));assert.ok(!garageFoot(garageList()[0]));
  assert.equal(JSON.parse(localStorage.getItem(storageKey)).run.after.parking[0].slot,1);
  interact();assert.equal(room.drive.x,x);tick(112,'S');tick(107,'D');tick(165,'S');
  assert.equal(room,null);assert.equal(car.model,'BIKE');assert.ok(roadClear(car));
  assert.equal(garageList().length,0);car=null
 }
}));
test('Motor pool / legacy parking, denied entry, collisions, saved damage and repaint',()=>simulation(()=>{
 toStreet(0);const s=afterHoursSave();heat=1;garageEntry();assert.ok(!room);heat=0;
 s.parking=[{model:'CAR',color:aqua,trim:2,power:1},{model:'TAXI',color:gold}];
 garageEntry();assert.equal(s.parking[1].slot,1);
 takeWheel(s.parking[0]);const v=room.drive;
 assert.ok(!garageClear({...v,x:194}));assert.ok(!garageClear({...v,x:10}));
 assert.ok(!parkedBay({...v,x:194}));assert.ok(!parkedBay({...v,y:164}));
 v.hull=2;v.x=303;v.y=95;v.a=-1.52;
 workshop();devicePick(0);deviceClose();const color=v.color;parkCar();
 assert.equal(s.parking.length,2);assert.equal(s.parking[0].hull,2);assert.equal(s.parking[0].slot,2);
 assert.equal(s.parking[0].trim,2);assert.equal(s.parking[0].color,color);
 takeWheel(s.parking[0]);assert.equal(room.drive.a,-1.52);
 workshop();devicePick(3);deviceClose();assert.equal(room.drive.hull,6)
}));
