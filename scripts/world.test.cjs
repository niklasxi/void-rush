const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=['core','maps','city','layout','transit','game','life'].map(name=>fs.readFileSync(path.join(__dirname,'../src/'+name+'.js'),'utf8')).join('\n');
const canvas=()=>({getContext:()=>({fillRect(){}})});
function simulation(check){
 const bag=new Map();
 const context=vm.createContext({console,assert,innerWidth:1280,innerHeight:720,devicePixelRatio:1,
  matchMedia:()=>({matches:false}),window:{addEventListener(){}},document:{querySelector:canvas,createElement:canvas},
  localStorage:{getItem:k=>bag.get(k),setItem:(k,v)=>bag.set(k,v)},deck:{fx(){},play(){},dim(){}},radioLock:false,tracks:Array(27).fill({name:'x'})});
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
    walkHero(cos(a)*1.12,sin(a)*1.12);i++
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
 tick(380,'W');walk(vehicles[0]);interact();assert.ok(car);
 tick(46,'D');tick(435,'S');
 assert.ok(hero.y>DY);interact();assert.equal(car,null);assert.ok(fits(hero.x,hero.y));
}));
test('Contacts, courier jobs, purchases, and recovery use the same save',()=>simulation((tick,walk)=>{
 tick(380,'W');walk(zones[0].contact);interact();assert.equal(mode,'talk');endTalk(1);assert.equal(run.picked,1);
 walk(zones[1].contact);interact();endTalk(0);assert.equal(run.sent,1);assert.equal(run.credits,90);
 walk(zones[1].shop);interact();endTalk(2);assert.equal(run.bonus,1);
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
test('Radio groups reference 27 local MP3s and match every displayed track',()=>{
 const file=n=>fs.readFileSync(path.join(__dirname,'../src/'+n),'utf8');
 const album=vm.runInNewContext(file('club.js').split('const deck')[0]+';tracks');
 const groups=vm.runInNewContext(file('panels.js').split('let radioGroup')[0]+';radioGroups');
 const list=JSON.parse(fs.readFileSync(path.join(__dirname,'../docs/index.html'),'utf8').match(/const recordings=(\[.*?\]);/)[1]);
 assert.equal(album[0].name,'LEERFAHRT');assert.equal(list[0],'music/fm/10.mp3');
 assert.equal(list.length,27);assert.equal(album.length,27);
 assert.equal(new Set(list).size,27);
 for(const [,first,end] of groups)for(let i=first;i<end;i++){
  assert.ok(album[i].name);
  assert.ok(fs.statSync(path.join(__dirname,'../docs',list[i])).size>1000000)
 }
});
