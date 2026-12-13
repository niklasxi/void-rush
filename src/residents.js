// Residents never enter the Warden roster. Hurting or helping one cannot
// clear a district, pay out a bounty or remove a courier destination.
function resident(p){
 Object.assign(p,{hp:2,down:0,flinch:0,fear:0,reply:0,voice:0,shove:0,wait:p.wait||0});
 if(p.station==null)people.push(p);
 return p
}
function speak(n,word,time=.92){
 n.word=word;n.voice=time;voices.react(n,word);
 if(n.station!=null)affectedRiders.add(n)
}
function frighten(n,source,time){
 if(n.down)return;
 if(n.station!=null)affectedRiders.add(n);
 n.fear=max(n.fear,time);
 n.avoid=angle(source,n);
 n.wait=0
}
function scareStreet(p,r,except=null){
 const fresh=[];
 for(const n of people){
  if(n!==except&&!n.down&&near(n,p,r)&&clearLine(n,p)){
   if(!n.fear&&!n.voice)fresh.push(n);
   frighten(n,p,rand(1.7,3.8));
  }
 }
 // Terminal passengers have a timetable of their own. Keep their place in
 // the queue while they react, without putting them on the street roster.
 if(atVex()&&inside(p,terminalBox))for(const n of avFolks){
  if(n.i<10||n.i>=32||n.hide||!near(n,p,r)||!audiblePath(n,p))continue;
  if(!(n.startledUntil>elapsed))fresh.push(n);
  n.startledUntil=elapsed+3.1;n.avoid=angle(p,n)
 }
 voices.panic(fresh,except)
}
function incident(p){
 if(!run.won&&!free(tileAt(p))){
  heat=min(5,heat+2);cooling=11;patrolTime=min(.65,patrolTime);
  for(const e of enemies)if(e.hp>0&&e.patrol&&near(e,p,400)){
   e.alert=6;e.target={x:p.x,y:p.y};e.route=0
  }
 }
}
function hitResident(n,a,how){
 const transit=n.station!=null;
 if(n.down||!!rail!==transit||mode!=='play')return;
 n.hp=max(0,n.hp-(how==='shot'||how==='car'?2:1));
 const call=!!n.storyRole||n.i!=null||n.cell!=null||!!n.regional||n.errand!=null||n.witness!=null;
 n.flinch=.2;n.a=a+Math.PI;n.umbrella=false;n.reply=0;
 if(!call&&!transit){
  for(let j=0;j<5;j++)move(n,cos(a)*2,sin(a)*2,6)
 }
 shock=max(shock,2.4);deck.fx('hit');
 if(transit)riderHit(n,a);
 else{
  freeze=max(freeze,.033);
  splatter(n,a,!n.hp);incident(n);scareStreet(n,164,n)
 }
 if(n.hp){
  n.reply=!transit&&(call||n.look%3===0)?1.9:0;
  frighten(n,hero,3);
 }else{
  casualty();n.down=call?16:30;n.fear=n.voice=0;n.shove=0;
  guidance=0;if(!transit)note(n,'DOWN',pink)
 }
}
function helpResident(n,manual){
 const crowded=n.down&&n.station==null&&!rail&&!car&&near(n,hero,bodyGap);
 Object.assign(n,{down:0,hp:2,flinch:0,reply:0,shove:0,fear:0,wait:2,voice:0});
 if(crowded){const {x,y}=safeLanding(n);hero.x=x;hero.y=y}
 if(manual){deck.fx('ok');speak(n,n.i!=null?'WE NEED TO TALK.':'EASY THERE.',1.28)}
 guidance=0
}
function residentAction(n){
 if(!n)return null;
 if(n.down||n.hp===1)return {text:'HELP '+n.name,act:()=>helpResident(n,true)};
 if(n.fear>0&&n.i==null)return {text:'CALM '+n.name,act:()=>{helpResident(n,false);speak(n,'ALL RIGHT.');deck.fx('tap')}};
 return {text:'TALK TO '+n.name,act:()=>talkTo(n)}
}
function tickResidents(dt){
 for(const n of people){
  n.idle=(n.idle||0)+dt;
  const distant=rail||!near(n,hero,545);
  if(distant&&n.idle<.115)continue;
  advanceResident(n,n.idle,distant);n.idle=0
 }
}
function advanceResident(n,dt,distant){
  if(n.down){
   n.down-=dt;
   if(n.down<=0)helpResident(n,false);
   return
  }
  for(const k of residentTimers)if(n[k]>0)n[k]=max(0,n[k]-dt);
  if(n.flinch>0||distant&&n.i!=null)return;
  if(n.cell!=null){n.a=near(hero,n,52)?angle(n,hero):angle(n,{x:238,y:139});return}
  const anchored=!!n.storyRole||n.i!=null||!!n.regional||n.errand!=null||n.witness!=null;
  if(!distant&&n.reply>0&&!car&&near(n,hero,85)&&clearLine(n,hero,5)){
   n.a=angle(n,hero);
   if(near(n,hero,25)){
    n.shove=.21;n.reply=0;n.fear=3;n.avoid=angle(hero,n);
    if(!hero.inv&&hero.rush<=0){
     for(let j=0;j<8;j++)move(hero,cos(n.a)*2,sin(n.a)*2);
     hurt(n.a,'shove')
    }
   }else if(!anchored){move(n,cos(n.a)*68*dt,sin(n.a)*68*dt,6);n.walk+=dt*14}
   return
  }
  if(n.storyRole){storyIdle(n,dt,distant);return}
  if(anchored){n.a=near(hero,n,77)?angle(n,hero):2.5;return}
  const danger=n.fear>0||(car&&car.speed>25&&near(n,hero,79));
  if(!danger&&routine(n,dt))return;
  if(!danger&&(n.wait>0||!distant&&near(n,hero,22))){
   n.wait-=dt;if(near(n,hero,22))n.a=angle(n,hero);return
  }
  if(!danger&&dist(n,n.dest)<3){[n.home,n.dest]=[n.dest,n.home];n.wait=rand(.3,4);return}
  n.a=danger?(n.fear?n.avoid:angle(hero,n)):angle(n,n.dest);
  const step=dt*(danger?93:21),x=n.x,y=n.y;
  move(n,cos(n.a)*step,sin(n.a)*step,6);
  if(x===n.x&&y===n.y){
   if(danger)n.avoid+=1.52;
   else{n.dest={x:n.x+rand(-54,54),y:n.y+rand(-42,42)};n.wait=1}
  }
  n.walk+=step*.2
}
const residentTimers=['fear','flinch','reply','voice','shove'];
function hitTarget(b){
 if(rail)return hitRiderTarget(b);
 // A shot hits a single visible body. A vehicle in front of it takes the hit.
 const v=touchingAuto(b.x,b.y,.6);
 if(v){sparks(b,4);if(!b.enemy){incident(v);carHit(v,87,b)}else if(v===car)hurt(b.a,'shot');return true}
 if(b.enemy){
  if(hero.rush<=0&&near(hero,b,7)){hurt(b.a,'shot');return true}
  return false
 }
 let target,range=10,civilian=false;
 for(const p of enemies)if(p.hp>0&&near(p,b,range)&&clearLine(b,p)){target=p;range=dist(p,b)}
 for(const n of people)if(!n.down&&near(n,b,min(range,9))&&clearLine(b,n)){target=n;range=dist(n,b);civilian=true}
 if(!target)return false;
 if(civilian)hitResident(target,b.a,'shot');else damage(target,b.a,'shot',b.power);
 return true
}
function drawResident(n,local=true){
 if(n.down){
  c.save();c.translate(round(n.x),round(n.y));c.rotate(n.a);
  const col=coats[n.look];
  rect(-17,-5,32,12,'#080616ce');
  for(const d of [-1,1]){
   rect(-16,d*4-2,14,5,ink);rect(-12,d*4-1,8,3,'#493965');
   rect(0,d*7-3,6,7,ink);rect(1,d*7-2,4,5,col);rect(4,d*10-1,4,3,'#c78179')
  }
  rect(-6,-6,16,13,ink);rect(-5,-5,13,10,col);rect(-5,3,13,2,'#23143892');
  if(data.blood)rect(-3,-4,7,5,'#b41439');
  circ(11,1,6,ink);rect(8,-3,6,7,'#ad665c');rect(11,-4,5,8,'#3a1c37');
  c.restore();
  if(local&&(n.i!=null||near(hero,n,68))){
   const y=n.y-19+sin(T*5);rect(n.x-6,y-6,13,13,ink);
   rect(n.x-4,y-1,9,3,aqua);rect(n.x-1,y-4,3,9,aqua)
  }
  return
 }
 if(n.flinch>0){glow(n.x,n.y,19,pink,.69);c.save();c.globalAlpha=.6}
 pedSprite(n);if(n.crew){rect(n.x-8,n.y,3,4,aqua);if(near(hero,n,47))plaque('CREW',n.x,n.y-21,aqua)}
 if(n.flinch>0)c.restore();
 if(n.shove>0)line(n.x,n.y,n.x+cos(n.a)*19,n.y+sin(n.a)*19,gold,2);
 if(n.voice>0)floatingMark(n,n.word,n.reply?pink:gold);
 else if(n.fear>0&&n.i==null)label('!',n.x,n.y-21,1.15,gold,'center');
 else if(local&&(n.storyRole||n.name==='LEV'&&n.seat)){
  const target=pin?.point===n||n.seat&&pin?.train||n===floorNow?.clerk&&pin?.point===floorNow.b.door;
  if(near(hero,n,target?175:82)){
   const col=target?gold:aqua;
   if(abs(n.x-hero.x)<30&&hero.y<n.y-10&&hero.y>n.y-58)plaque(n.name,n.x,n.y+22,col);
   else floatingMark(n,n.name,col)
  }
 }
 else if(offersWork(n)&&near(hero,n,91))floatingMark(n,'WORK ?',aqua);
 else if(n.errand!=null&&caseStage(caseBook[n.errand])<=3&&near(hero,n,139))floatingMark(n,n.name+'  ?',aqua);
 else if(n.station==null&&n.i==null&&n.cell==null&&!touchMode&&!car&&near(n,{x:ptr.x/2.5+cam.x,y:ptr.y/2.5+cam.y},12))floatingMark(n,n.name,white)
}
