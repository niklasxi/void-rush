const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=['core','club','maps','city','layout','transit','game','life','residents','traffic','wardens','interiors','resistance'].map(name=>fs.readFileSync(path.join(__dirname,'../src/'+name+'.js'),'utf8')).join('\n').replace('/*RECORDINGS*/','[]');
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
 for(let i=0;i<9;i++){
  tick(i?1440:210);
  assert.equal(rail.i,i%8);assert.ok(ride.open&&rail.aboard);assert.ok(timetable(i%8).open);
  assert.equal(run.station,i%8);assert.equal(mode,'play');
 }
 tick(1440-425);assert.ok(!ride.open);tick(120,'W');assert.ok(rail.aboard)
}));
test('Street, train, next station and walk back to the street, eight times',()=>simulation((tick)=>{
 for(let i=0;i<8;i++){
  if(i===0)tick(144);
  tick(225,'W');assert.equal(rail,null);assert.ok(near(hero,stations[i],50));
  interact();assert.ok(rail&&!rail.aboard);
  tick(178,'S');assert.ok(rail.aboard);
  let n=0;
  while((!ride.open||rail.i===i)&&++n<1650)tick(1);
  assert.equal(rail.i,(i+1)%8);assert.ok(ride.open)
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
 traffic.length=0;fleet.length=vehicles.length;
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
test('Radio groups cover all 28 local MP3s, with Sperrkreis on Blackout 09',()=>{
 const file=n=>fs.readFileSync(path.join(__dirname,'../src/'+n),'utf8');
 const album=vm.runInNewContext(file('club.js').split('const deck')[0]+';tracks');
 const groups=vm.runInNewContext(file('panels.js').split('let radioGroup')[0]+';radioGroups');
 const list=JSON.parse(fs.readFileSync(path.join(__dirname,'../docs/index.html'),'utf8').match(/const recordings=(\[.*?\]);/)[1]);
 assert.equal(album[0].name,'LEERFAHRT');assert.equal(list[0],'music/fm/10.mp3');
 assert.equal(list.length,28);assert.equal(album.length,list.length);
 assert.equal(new Set(list).size,list.length);
 assert.deepEqual(Array.from(groups[2]),['BLACKOUT',19,28]);
 assert.equal(album[27].name,'SPERRKREIS');assert.equal(album[27].bpm,124);
 assert.equal(list[27],'music/blackout/9.mp3');
 for(const [,first,end] of groups)for(let i=first;i<end;i++){
  assert.ok(album[i].name);
  assert.ok(fs.statSync(path.join(__dirname,'../docs',list[i])).size>1000000)
 }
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
 assert.equal(victim.hp,1);assert.ok(victim.reply>0&&heat>0);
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
 assert.equal(fleet.length,108);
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
 assert.ok(people.length===1&&people[0].fear>0&&heat>0);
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
 Object.assign(a,{x:33,y:722,a:Math.PI,dx:-290,dy:0,spin:0,impact:0});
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
 assert.equal(floors,221)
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
 assert.ok(n.down&&n.hp===0&&bystander.fear>0&&heat===2);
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
 interact();assert.equal(talk.p,n);assert.match(talk.msg,/recorded/);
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
 lineTime+=2*interval;ride=timetable(0);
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
