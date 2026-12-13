function inView(p,r=30){return p.x>cam.x-r&&p.x<cam.x+vw+r&&p.y>cam.y-r&&p.y<cam.y+vh+r}
function drawVenue(z,top){
 const {x,y,w,h}=z.site;
 if(x>cam.x+vw+80||y>cam.y+vh+80||x+w<cam.x-80||y+h<cam.y-80)return;
 bakeSite(z);
 const l=z.pic;
 c.save();c.translate(x,y);
 if(top){
  c.drawImage(l.top,0,0);
  if(l.city){c.save();c.beginPath();c.rect(0,0,w,h);c.clip();animateCity(l);c.restore()}
  if(free(z)&&z.i===7){
   for(const a of [195,405,615]){
    bevel(a-77,3,155,97,aqua,'#10112d');
    for(let i=0;i<24;i++)rect(a-58+i*5,62,3,-7-35*abs(sin(T*4+sin(i*3)+i/11)),i%3?aqua:gold);
    plaque(a===405?'FREE VEYRA':'89.9 FM',a,78,aqua,1.3);
   }
  }
  const u=z.gate.x-x,v=z.gate.y-y,col=free(z)?aqua:gold;
  c.save();c.translate(u,v);if(z.i===3)c.rotate(-Math.PI/2);
  for(let d of [-1,1]){bevel(-10,d*30-4,23,9,'#dab8e3','#292645');tube(-8,d*30-2,18,3,col)}
  c.restore();
  plaque(z.m.title,u+(z.i===3?0:7),v+(z.i===3?16:-56),col);
  for(const [a,b,,t] of l.lights)if(inView({x:x+a,y:y+b}))glow(a,b,24,t,.13+.07*cos(T*2+a))
 }else{
  c.drawImage(l.bg,310,220,w,h,0,0,w,h);
  c.save();c.translate(z.gate.x-x,z.gate.y-y);if(z.i===3)c.rotate(-Math.PI/2);
  rect(-7,-27,19,54,'#333156');for(let j=-6;j<=9;j+=4)rect(j,-27,1,54,'#8686ac');c.restore();
  if(z.i===2)for(let k=0;k<8;k++){
   let x=224+((k*97+floor(deck.beat*2)*36)%215);rect(x,116+(k*36)%142,15,15,k%2?'#ff28966e':'#55e8ea80')
  }
  let a=z.goal.x-x,b=z.goal.y-y,t=free(z)||ready(z)?aqua:pink;
  glow(a,b,34,t,.44);bevel(a-11,b-9,23,20,t,ink);
  for(let i=0;i<6;i++)rect(a-7+i*2.7,b+2,1,-2-6*abs(sin(i+T*3)),t);
  rect(a-7,b+6,14,1,'#94a2bd');if(free(z)||ready(z))plaque(free(z)?'ON AIR':'RELAY',a,b-25,t)
 }
 c.restore()
}
function floatingMark(p,str,col){
 const y=p.y-33+sin(T*4)*1.8;
 plaque(str,p.x,y,col);
 poly([p.x-4,y+12,p.x+4,y+12,p.x,y+16],col)
}
function detail(z){
 frontage(z);signs(z);
 const s=z.stop,lib=free(z);
 if(s){
  const n=z.contact;
  if(inView(n,185)){
   n.a=near(hero,n,77)?angle(n,hero):2.5;
   glow(n.x,n.y,25,aqua,.28);drawResident(n);if(!n.voice)floatingMark(n,n.down?'HELP '+n.name:n.name,pin?.point===n||run.picked&1<<((z.i+7)%8)?gold:aqua);
   for(let j=0;j<3;j++){
    const a=20+wrap(T*16+j*11,33);
    poly([s.x-6,s.y+a,s.x,s.y+a+4,s.x+6,s.y+a,s.x+6,s.y+a+3,s.x,s.y+a+7,s.x-6,s.y+a+3],aqua)
   }
  }
  const p=z.tape;
  if(!(run.tapes&1<<z.i)&&inView(p)){
   const y=p.y+2*sin(4*T);glow(p.x,y,31,gold,.42);bevel(p.x-9,y-6,19,14,white,gold);rect(p.x-7,y-4,15,7,ink);
   for(let d of [-4,4])circ(p.x+d,y-1,2,white);
   floatingMark(p,'TAPE',gold)
  }
 }
 for(const b of z.structures){
  if(b.w<180||b.h<80)continue;
  const x=b.x+b.w*.5,y=b.y+12;
  if(b.kind==='ministry'&&b.h>=190){
   if(inView({x,y:y+74},94))wantedScreen(x-94,y+12,lib,2);
   continue
  }
  if(!inView({x,y},110))continue;
  if(b.kind==='market'||b.kind==='ministry'||b.kind==='factory'||b.seed%5===1){
   const col=lib?aqua:pink;
   bevel(x-77,y-6,154,31,col,'#100d24');
   if(lib)for(let j=0;j<7;j++)rect(x-67+j*3,y+15,2,-3-abs(sin(T*4+j*2))*13,col);
   else seal(x-56,y+9,11,col);
   label(lib?'FREE  /  89.9':(floor(T/6)+z.i)%2?'VOSS SEES YOU':'CURFEW  00.00',x+14,y+5,1.15,col,'center');
   rect(x-74,y-4+(T*11)%25,148,1,'#ffffff3d');glow(x,y,60,col,.14)
  }
 }
}
function drawImpacts(){
 for(let b of shots){
  const u=b.x,v=b.y,col=b.enemy?'#ff2050':gold;
  const tail=b.enemy?.026:.018;
  line(u,v,u-b.vx*tail,v-b.vy*tail,col,2);circ(u,v,b.enemy?3:1.55,white);glow(u,v,9,col,.6)
 }
 for(let e of fx)rect(e.x,e.y,e.size,e.size,e.col);
}
function drawRoads(){
 if(floorNow)paintFloor(false);else{regionGround();drawBlockExterior()}
 const visible=floorNow?[]:zones.filter(z=>cam.x<z.x+DX&&cam.y<z.y+DY&&cam.x+vw>z.x&&cam.y+vh>z.y);
 for(let z of visible){
  if(!z.pavement)districtTile(z);
  c.drawImage(z.pavement,z.x,z.y);drawVenue(z,false);
  if(z.stains&&data.blood)c.drawImage(z.stains,z.x,z.y);
  const x=z.x+480,y=z.y+700;
  if(inView({x,y},85))for(let j=0;j<4;j++){
   const col=redLight(x,y,j%2===1)?pink:aqua;
   c.save();c.translate(x,y);c.rotate(j*Math.PI/2);
   rect(56,56,11,12,ink);rect(58,57,7,5,col);glow(61,59,19,col,.62);c.restore()
  }
 }
 if(!floorNow){
  if(inView({x:WX-136,y:1980},150))avSign('VEX AIRPORT  >',WX-133,1946,aqua,1.36);
  if(ports.some(p=>!p.flyby&&near(hero,p,1400)))drawTravellers();
  for(const p of airframes)if(avVisible(p)&&inView(p,224)&&p.z<16)avPlane(p,p.x,p.y,1)
 }
 for(let b of bodies)if(inView(b))sprite(b,true);
 for(let d of drops)if(inView(d))drawDrop(d);
 if(!floorNow)for(const p of skids)if(inView(p)){
  c.globalAlpha=min(1,p.t);line(p.x,p.y,p.u,p.w,'#030310ce',3);c.globalAlpha=1
 }
 if(!floorNow)for(const p of cityLinks)if(p.title==='P / GARAGE'&&inView(p,99))drawGarageRamp(p);
 if(!floorNow)for(const v of fleet)if(v!==car&&inView(v,93))autoSprite(v);
 for(const p of people)if(p.i==null&&inView(p))drawResident(p);
  storyPeople();
 const available=nearbyAuto();
 if(available)floatingMark(available,available.hull===0?'REPAIR':available.cruise?(touchMode?'TAKE':'G TAKE'):(touchMode?'CAR':'G CAR'),gold);
 for(const z of visible){detail(z);drawEntrances(z)}
 if(!floorNow)for(const h of regions)drawEntrances(h)
 let from=hero;
 if(pin&&!activeSite&&!floorNow)for(let i=0;i<min(gps.length,4);i++){
  const q=gps[i],a=angle(from,q),d=dist(from,q);
  for(let j=(T*18)%13+(i===0?19:0);j<min(139,d);j+=13){
   const x=from.x+cos(a)*j,y=from.y+sin(a)*j;
   if(dist(hero,{x,y})>128)break;
   rect(x-2,y-2,5,5,'#140a2f9a');rect(x-1,y-1,3,3,gold)
  }
  from=q
 }

 for(let p of trails){c.globalAlpha=p.t*2.7;circ(p.x,p.y,10,aqua)}c.globalAlpha=1;
 if(trails.length>1){
  const a=trails[0],b=trails[trails.length-1];
  for(let i of [-9,-3,6,9]){
   let dx=sin(hero.dir)*i,dy=-cos(hero.dir)*i;
   line(a.x+dx,a.y+dy,b.x+dx,b.y+dy,i===-3?white:i===9?pink:aqua,i===6?2:1)
  }
  glow(b.x,b.y,23,aqua,.44)
 }
 for(let e of enemies)if(e.hp>0&&inView(e)){
  if(e.wind>0&&e.kind===1){
   for(const offset of e.role==='bastion'?[-.172,0,.172]:[0]){
    const a=e.lock+offset;
    let r=0;
    while(r<218&&fits(e.x+r*cos(a),e.y+r*sin(a),1))r+=3;
    line(e.x,e.y,e.x+r*cos(a),e.y+r*sin(a),(units[e.role]?.accent||pink)+'a9',1)
   }
  }
  if(e.director){
   glow(e.x,e.y,38,pink,.57);
   c.save();c.translate(e.x,e.y);c.rotate(e.a);poly([-4,-11,-24,-14,-19,0,-24,14,-4,11],pink);
   rect(-15,-8,3,16,'#94214c');c.restore()
  }
  sprite(e);
  if(e.role&&(e.alert>0||e.hp<units[e.role].hp)){
   const u=units[e.role];
   for(let j=0;j<u.hp;j++){
    const x=e.x+j*7-u.hp*3.5;
    rect(x,e.y-18,8,4,ink);rect(x+1,e.y-17,5,2,j<e.hp?u.accent:'#41243e')
   }
  }
  if(e.director){
   seal(e.x,e.y,6,gold);plaque('VOSS',e.x,e.y-40,gold);
   rect(e.x-19,e.y-29,38,5,ink);rect(e.x-18,e.y-28,e.hp*4,3,pink)
  }
  if(e.notify>0||e.wind>0){
   let u=e.x-2,v=e.y-22;
   rect(u-1,v-1,5,11,ink);rect(u,v,3,5,gold);rect(u,v+7,3,2,gold)
  }
  if(e.stun>0)glow(e.x,e.y,13,pink,.6)
 }
 if(car)autoSprite(car);else if(hero.hp>0){
  if(hero.rush>0)glow(hero.x,hero.y,25,aqua,.29);
  if(hero.inv>0&&sin(T*45)>.15)c.globalAlpha=.6;
  sprite(hero);c.globalAlpha=1;

 }
 drawImpacts();
 for(let z of visible)drawVenue(z,true);
 if(floorNow)paintFloor(true);
 if(!floorNow)drawCityAdditions()
}
function world(){
 if(room||rideCraft)return specialWorld();
 if(av){airWorld();if(mode==='play')airExtrasHud();return}
 const s=shock*data.shake,ox=round(cam.x+rand(-s,s)),oy=round(cam.y+rand(-s,s));
 c=scene.getContext('2d');c.imageSmoothingEnabled=false;
 c.save();rect(0,0,vw,vh,ink);
 if(rail)drawRail();else{c.translate(-ox,-oy);drawRoads()}
 c.restore();
 if(!rail&&!floorNow&&avRegion()!=='terminal'&&(!activeSite||['square','river','market'].includes(activeSite.m.city)))streetWeather();
 if(floorNow&&outage(floorNow.z)&&!floorNow.hideout){
  rect(0,0,vw,vh,'#040317ab');glow(hero.x-ox,hero.y-oy,72,'#b7d8f6',.3);
  glow(floorNow.down.x-ox,floorNow.down.y-oy,64,aqua,.45)
 }
 c=ctx;c.imageSmoothingEnabled=false;
 if(doorMove){doorFrame(ox,oy);return}
 c.drawImage(scene,0,0,W,H);
 const edge=c.createRadialGradient(W/2,H/2,125,W/2,H/2,W*.61);edge.addColorStop(0,'#09032100');edge.addColorStop(1,sting>0?'#9605268c':'#06021b91');rect(0,0,W,H,edge);
 if(transition>0){c.globalAlpha=transition*3;rect(0,0,W,H,ink);c.globalAlpha=1}
 if(!rail)for(let p of floaters){
  const u=(p.x-ox)*2.5,v=(p.y-oy)*2.5;
  c.globalAlpha=min(1,p.t*6);loud(p.str,u,v,2.1,p.col,'center');c.globalAlpha=1
 }
 if(mode==='play'){if(car&&dashView)dashboard();hud();drawCompletion()}
}
