// Simulation runs in steps of at most 1/120 s.
function clearAttacks(){
 ptr.l=ptr.r=keys.KeyJ=keys.KeyK=false;ptr.tap=ptr.cut=0;sticks.aim=null;
}
function clearInput(){
 for(let k in keys)keys[k]=false;
 sticks.move=null;clearAttacks()
}
function stainDot(x,y,r,color){
 const z=floorNow||tileAt({x,y});if(z.i>=9&&!floorNow)return;if(!z.stains)z.stains=surface(z.w||DX,z.h||DY);const g=z.stains.getContext('2d');x-=z.x;y-=z.y;g.fillStyle=color;
 for(let i=-r;i<=r;i++){
  const w=round(sqrt(r*r-i*i));g.fillRect(round(x)-w,round(y)+i,2*w+1,1)
 }
}
function splatter(p,a,big=true){
 const full=data.blood===2,N=data.blood?(full?(big?115:44):10):0;
 for(let j=0;j<N;j++){
  const ang=a+rand(-1,1)*(j%3===0?3:.62),s=rand(.04,1)**1.5*(full?(big?68:32):18),x=p.x+s*cos(ang),y=p.y+s*sin(ang);
  const col=pick(['#790428','#960327','#c5032a','#df092d','#ff1839','#680822']);
  if(clearLine(p,{x,y})){
   const r=1+floor(random()**3*3);
   stainDot(x,y,r,col);
   if(full&&j%9===1)for(let k=1;k<11;k++)stainDot(x-k*cos(ang),y-k*sin(ang),max(1,r-floor(k/3)),col)
  }
  if(j%2===0)particle(p,ang,rand(25,240),col,rand(.16,.42),rand(1,3),true)
 }
 if(big&&data.blood){
  pools.push({x:p.x,y:p.y,t:0,r:full?rand(16,25):6});
  for(let j=0;j<(full?17:4);j++){
   const k=rand(0,TAU),d=rand(0,full?17:7);
   stainDot(p.x+d*cos(k),p.y+d*sin(k),floor(rand(2,7)),pick(['#7a0327','#b00229','#d30b34']))
  }
 }
}
function particle(p,a,s,col,t=.23,size=1,wet=false){fx.push({x:p.x,y:p.y,vx:cos(a)*s,vy:sin(a)*s,t,col,size,wet})}
function sparks(p,n=8){
 for(let j=0;j<n;j++)particle(p,random()*TAU,rand(22,146),pick([gold,white,'#ff8151']),rand(.08,.27),rand(.8,2))
}
function note(p,str,col=white){floaters.push({x:p.x,y:p.y-14,t:.68,str,col})}
function damage(p,a,how,power=1){
 if(p.inv>0||p.hp<=0||rail||mode!=='play')return;
 const me=p===hero;
 p.hp=max(0,p.hp-(me?1:power));
 if(p.patrol){alarm(hero,true);p.target={x:hero.x,y:hero.y}}
 splatter(p,a,p.hp<=0);
 shock=max(shock,me?6:3);freeze=max(freeze,me?.056:p.hp?.008:.016);
 deck.fx('hit');
 if(p.hp>0){
  if(me){p.inv=1.25;sting=.5}
  else {p.stun=p.director?.11:p.role?.16:.23;p.wind=p.burst=0;p.alert=3;p.target={x:hero.x,y:hero.y};note(p,p.director?'VOSS':units[p.role]?.name||'BREAK',gold);sparks(p)}
  return
 }
 if(me&&heat>=2&&!floorNow&&!activeSite&&!av&&!run.won){bookPlayer();return}
 if(bodies.length>160)bodies.shift();bodies.push({x:p.x,y:p.y,a:a+rand(-.45,.45),kind:p.kind,role:p.role,bend:random()>.5?1:-1,slide:how==='RUSH'?188:112,dir:a,spin:rand(-2,2)});
 if(me){
  mode='dead';delay=.31;sting=.8;deck.fx('down');clearInput();return
 }
 let w=p.role==='viper'?3:p.role==='bastion'?2:p.kind===0?0:p.kind===1?1:3;
 if(w)drops.push({x:p.x,y:p.y,w,n:gear[w].max});
 combo=meter>0?combo+1:1;bestCombo=max(bestCombo,combo);meter=3.4;
 const bonus=how==='RUSH'?500:how==='CUT'?400:250,pts=bonus*min(8,combo);
 score+=pts;note(p,'+'+pts,how==='RUSH'?aqua:gold);
 if(how==='RUSH')hero.cd=max(.35,hero.cd-.48);
 defeated(p);
}
function scatter(p,a,enemy){
 const item=enemy?null:gear[p.weapon];
 const wings=enemy?(p.role==='bastion'?1:0):p.weapon===2?3:0;
 const speed=enemy?(p.role?244:192+min(8,p.pace||0)*8):item.speed;
 // Resolve the centre hit first. ECHO's outer hits each chip one point.
 for(let j=0;j<=wings*2;j++){
  const offset=j%2?-(j+1)/2:j/2;
  const ang=a+(wings?offset*(enemy?.172:.073):!enemy&&p.weapon===3?rand(-.038,.038):0);
  shots.push({x:p.x,y:p.y,a:ang,vx:cos(ang)*speed,vy:sin(ang)*speed,enemy,
   power:enemy||j?1:item.power,t:enemy?1.4:item.range/speed})
 }
 p.fire=enemy?.09:min(.087,item.rate);
 if(!enemy){
  p.ammo--;p.attack=item.rate;shock=max(shock,p.weapon===2?3.4:p.weapon===3?1.1:1.85);
  if(rail)startleRiders(p);
  else{
   alarm(p);scareStreet(p,140);
   for(let e of enemies)if(e.hp>0&&dist(e,p)<(p.weapon===2?135:96)&&!e.alert){e.target={x:p.x,y:p.y};e.alert=1.6}
  }
 }else if(near(hero,p,295))scareStreet(p,128);
 deck.fx(enemy?'foe':item.sound)
}
// Check short segments even at full speed. Street walls and narrow U1 doors
// must both stop a shot before it can hit a body on the other side.
function stepShots(dt){
 for(const b of shots){
  const travel=min(b.t,dt);
  const steps=Math.ceil(max(abs(b.vx),abs(b.vy))*travel/3);
  for(let i=0;i<steps;i++){
   b.x+=b.vx*travel/steps;b.y+=b.vy*travel/steps;
   if(!(rail?railSpace(b.x,b.y):fits(b.x,b.y,.6))){sparks(b,4);b.t=0;break}
   if(hitTarget(b)){b.t=0;break}
  }
  b.t-=dt
 }
 shots=shots.filter(b=>b.t>0)
}
function strike(){
 hero.swing=.14;hero.attack=gear[0].rate;deck.fx('cut');
 if(rail)return closeRiderAttack(false);
 for(const n of people)if(!n.down&&near(n,hero,36)&&cos(angle(hero,n)-hero.a)>-.08&&clearLine(hero,n))hitResident(n,hero.a,'CUT');
 const v=nearbyAuto();
 if(v&&cos(angle(hero,v)-hero.a)>.05){carHit(v,65,hero);incident(v,false)}
 for(let p of enemies)if(p.hp>0&&dist(p,hero)<36&&cos(angle(hero,p)-hero.a)>-.08&&clearLine(hero,p))damage(p,hero.a,'CUT',gear[0].power)
}
function getDrop(){
 let best=null,dd=25;
 for(let d of drops){
  const n=dist(hero,d);
  if(n<dd&&clearLine(hero,d)){dd=n;best=d}
 }
 return best
}
function swap(){
 if(rail||car)return;
 const d=getDrop();if(!d)return;
 drops.splice(drops.indexOf(d),1);
 if(hero.ammo)drops.push({x:hero.x,y:hero.y,w:hero.weapon,n:hero.ammo});
 hero.weapon=d.w;hero.ammo=d.n;hero.attack=.042;deck.fx('swap');note(hero,gear[d.w].name,aqua)
}
function vec(){
 let x=+(keys.KeyD||keys.ArrowRight||0)-(keys.KeyA||keys.ArrowLeft||0),y=+(keys.KeyS||keys.ArrowDown||0)-(keys.KeyW||keys.ArrowUp||0);
 if(sticks.move){x=sticks.move.dx;y=sticks.move.dy}
 let m=hypot(x,y)||1;return {x:x/m,y:y/m}
}
function dash(){
 const p=hero;if(p.cd>0||mode!=='play'||car||doorMove)return;
 aim(p);
 let {x,y}=vec();p.dir=x||y?atan2(y,x):p.a;
 p.cd=1.25;p.rush=.145;p.inv=max(p.inv,.215);p.attack=0;
 p.hits=new Set();deck.fx('rush');started=true;
}
function aim(p){
 let {x,y}=vec();
 if(rail&&!touchMode){
  const u=railPointer();p.a=angle(p,u)
 }else if(!touchMode)p.a=atan2(ptr.y/2.5+cam.y-p.y,ptr.x/2.5+cam.x-p.x);
 else if(sticks.aim)p.a=atan2(sticks.aim.dy,sticks.aim.dx);
 else if(x||y)p.a=atan2(y,x);
}
function stride(p,x,y,dt){
 const moved=hypot(p.x-x,p.y-y);
 p.gait+=((moved>.01?1:0)-p.gait)*(1-Math.exp(-dt*17));
 p.walk+=moved*.108
}
function combatTimers(p,dt){
 ptr.tap=max(0,ptr.tap-dt);ptr.cut=max(0,ptr.cut-dt);
 for(let k of ['attack','inv','cd','fire','swing','bloody'])p[k]=max(0,p[k]-dt)
}
function attackInput(p){
 if(p.attack>0||!(ptr.l||ptr.r||ptr.tap||ptr.cut||keys.KeyJ||keys.KeyK||sticks.aim))return;
 if(ptr.r||ptr.cut||keys.KeyK||p.ammo<=0)strike();else scatter(p,p.a,false)
 ptr.tap=ptr.cut=0;started=true
}
function player(dt){
 let p=hero,{x,y}=vec();
 aim(p);combatTimers(p,dt);
 if(p.rush>0){
  p.rush=max(0,p.rush-dt);
  trails.push({x:p.x,y:p.y,t:.15});
  walkHero(dt*548*cos(p.dir),dt*548*sin(p.dir));
  for(const n of people)if(!n.down&&!p.hits.has(n)&&near(p,n,bodyGap+1)&&clearLine(p,n)){
   hitResident(n,p.dir,'RUSH');p.hits.add(n)
  }
  for(let e of enemies)if(e.hp>0&&!p.hits.has(e)&&dist(p,e)<bodyGap+1&&clearLine(p,e)){
   damage(e,p.dir,'RUSH');p.hits.add(e)
  }
 }else{
  const speed=activeSite||floorNow?132:162;
  const ox=p.x,oy=p.y;
  walkHero(x*speed*dt,y*speed*dt);stride(p,ox,oy,dt);
  walkThrough(y);
  if(doorMove||mode!=='play')return;
  if(x||y){
   p.step-=dt;
   if(data.blood===2&&pools.some(b=>dist(p,b)<b.r+4))p.bloody=1.55;
   if(p.step<=0&&p.bloody>0){
    p.step=.126;let o=sin(p.walk)>0?3:-3;stainDot(p.x-o*y,p.y+o*x,2,'#aa0327b5')
   }
  }
  attackInput(p)
 }
}
function guard(e,dt){
 const idle=e.patrol&&(!heat||free(tileAt(hero))||activeSite);
 if(idle){e.alert=e.wind=e.burst=0;e.target=null}
 for(let k of ['attack','fire','notify','stun','swing','cd'])e[k]=max(0,e[k]-dt);
 if(e.stun>0)return;
 if(idle){walkBeat(e,dt);return}
 const d=dist(e,hero),a=angle(e,hero),ranged=e.kind===1,unit=units[e.role];
 const visible=d<(e.alert?224:unit?unit.reach:ranged?169:125)&&clearLine(e,hero);
 if(e.burst>0){
  e.follow-=dt;
  if(e.follow<=0){scatter(e,e.lock,true);e.burst--;e.follow=.095}
  return
 }
 if(visible){
  if(!e.alert){e.notify=.36;e.cd=max(.14,e.cd);e.route=0}
  e.alert=2.2;e.target={x:hero.x,y:hero.y};e.a=a
 }else e.alert=max(0,e.alert-dt);
 if(e.patrol){
  if(e.alert)e.chasing=true;
  else if(!e.wind){walkBeat(e,dt);return}
 }
 if(e.wind>0){
  e.wind-=dt;
  if(e.wind<=0){
   if(ranged)discharge(e);
   else {e.swing=.17;e.attack=.43;if(d<26&&visible)hurt(a,'CUT')}
  }
  return
 }
 if(visible&&e.cd<=0&&e.attack<=0&&(ranged||d<21)){
  e.wind=unit?unit.charge:ranged?max(.22,.37-(e.pace||0)*.023):.11;e.lock=a;
  if(ranged)deck.fx('warn');return
 }
 let target=e.alert?e.target:e.dest;
 if(!target||visible&&((ranged&&d<86)||d<15))return;
 if(dist(e,target)<3){
  if(!e.alert){const tmp=e.dest;e.dest=e.home;e.home=tmp}
  return
 }
 e.route=(e.route||0)-dt;
 if(e.route<=0||!e.next||dist(e,e.next)<2){
  e.route=.10;e.next=shortPath(e,target);
 }
 const dir=angle(e,e.next);if(!visible)e.a=dir;
 const sp=(e.alert?chaseSpeed(e):28)*dt;
 let dx=cos(dir)*sp,dy=sin(dir)*sp;
 for(let o of enemies)if(o!==e&&o.hp>0&&near(o,e,16)){
  let away=angle(o,e);dx+=cos(away)*dt*27;dy+=sin(away)*dt*27
 }
 move(e,dx,dy);e.walk+=sp*.16;
}
function animateFx(dt){
 for(let b of bodies)if(b.slide>3){
  b.slide*=1-dt*7;b.a+=b.spin*dt*b.slide/110;
  move(b,cos(b.dir)*dt*b.slide,sin(b.dir)*dt*b.slide,6);
  if(data.blood===2&&b.slide>14&&random()<.58){
   stainDot(b.x+rand(-4,4),b.y+rand(-4,4),floor(rand(4,8)),pick(['#8a001e','#b90624','#df0b31']))
  }
 }
 for(let p of fx){
  p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt*4;p.vy*=1-dt*4;
  if(p.t<=0&&p.wet)stainDot(p.x,p.y,round(p.size),p.col)
 }
 fx=fx.filter(p=>p.t>0);
 for(let p of pools)if(p.t<1){
  const old=floor(p.r*sqrt(p.t));p.t+=dt;
  const r=floor(p.r*sqrt(p.t));
  if(r!==old){
   stainDot(p.x,p.y,r,'#910223');stainDot(p.x-1,p.y-1,max(1,r-2),'#cc0328');stainDot(p.x-r/3,p.y+2,max(1,r-6),'#a0001f');
   if(data.blood===2)for(let j=0;j<12;j++){
    const ang=rand(0,TAU),s=r*rand(.86,1.08);
    stainDot(p.x+cos(ang)*s,p.y+sin(ang)*s,floor(rand(1,5)),pick(['#a40321','#c80626','#ec0b2f']))
   }
  }
 }
 trails=trails.filter(p=>(p.t-=dt)>0);
 floaters=floaters.filter(p=>{p.y-=dt*21;return (p.t-=dt)>0});
 shock=max(0,shock-23*dt);sting=max(0,sting-dt)
}
