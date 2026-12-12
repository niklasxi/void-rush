// Every street address owns its floor plans and residents. The active floor
// borrows the simulation and renderer, with separate walls, actors and effects.
let floorNow=null,streetState=null,doorMove=null;
const addresses=['SODA','ECHO','LYRA','NIGHT OWL','OZONE','AXIS','GHOST','ATLAS','TANGRAM','MOTEL','CABLE','TAIKO','SLEEP','VELVET','LIFT'];
const floorStyles={
 market:['ARCADE','CAFE','STUDIOS'],shop:['STORE','LOUNGE','APARTMENTS'],
 lofts:['LOBBY','APARTMENTS','STUDIOS'],club:['LOUNGE','DANCE HALL','BACKSTAGE'],
 depot:['FREIGHT','DISPATCH','RECORDS'],factory:['WORKSHOP','CONTROL','LAB'],
 ministry:['INTAKE','ARCHIVES','OFFICES'],shaft:['RECEPTION','OFFICES','SERVER HALL']
};
function openBlocks(){
 for(const z of zones)for(const b of z.structures){
  if(b.w<80||b.h<64)continue;
  const {x,y,w,h,kind}=b;
  b.title=kind==='market'?shops[z.i]:kind==='ministry'?'VOSS':addresses[b.seed%addresses.length];
  const R=prng(93877+b.seed*11213);
  b.high=kind==='shaft'?4:kind==='lofts'||kind==='market'?3:2+floor(R()*2);
  b.secure=kind==='factory'||kind==='ministry'||kind==='depot'||kind==='shaft';
  b.levels=[];
  // Leave the clinic and station paths clear.
  for(const ratio of [.5,.33,.68,.22,.78]){
   const p={x:round(x+ratio*w),y:y+h+14};
   if(!fits(p.x,p.y,11)||touchingAuto(p.x,p.y,9))continue;
   if(z.stop&&[z.shop,z.contact,z.stop,z.tape].some(q=>near(q,p,43)))continue;
   b.door=p;break
  }
 }
}
function makeFloor(b,index){
 const z=tileAt(b.door),id=roofs.indexOf(b)*10+index;
 const R=prng((b.seed+61)*893+index*51299),top=index===b.high-1;
 const hostile=b.secure&&!free(z)&&!(run.secured||[]).includes(id);
 const w=b.w>248?660:560,h=R()>.48?448:390,m=w/2,k=h/2;
 const style=b.high===4&&top?'PENTHOUSE':floorStyles[b.kind][min(index,2)];
 const left=R()>.5,down={x:m,y:h-24},up=top?null:{x:left?69:w-69,y:43};
 const cache=top?{x:left?w-69:69,y:43}:null;
 const walls=[[0,0,w,10],[0,0,10,h],[w-10,0,10,h],[0,h-10,w,10]];
 const rooms=[[0,0,w,h,b.secure?'tile':'violet']],props=[],rugs=[];
 const signs=[[m,6,b.title,b.secure?pink:aqua]];
 const club=b.kind==='club',home=b.kind==='lofts'||b.kind==='shop'&&index>0;
 const plan=(id+b.seed)%4;
 for(const d of [-1,1]){
  const offset=65+floor(R()*26),edge=m+d*offset,wx=d<0?edge:edge-10;
  const span=m-offset,ox=d<0?0:edge;
  const cut=65+floor(R()*45),lower=h-144-floor(R()*44);
  // A pair of wide doorways into each wing. Some floors have open foyers.
  walls.push([wx,8,10,cut-8],[wx,cut+70,10,lower-cut-70]);
  if(plan!==0)walls.push([wx,lower+73,10,h-73-lower]);
  if((plan+d+4)%3!==0){
   const opening=73+floor(R()*43);
   walls.push([ox,k-5,opening,10],[ox+opening+59,k-5,span-opening-59,10])
  }
  rooms.push([ox,0,span,k,club?'dance':b.secure?(d<0?'platform':'teal'):home?'oak':'check']);
  rooms.push([ox,k,span,k,home?'oak':b.secure?'train':d<0?'teal':'violet']);
  const sideX=(u,width)=>d<0?u:w-u-width;
  const upper=b.secure?'server':club?'speaker':home?'bed':'rack';
  props.push([upper,sideX(27,40),94,40,67],
   [b.secure?'crate':'plant',sideX(29,22),k+31,22,22],
   [b.secure?'server':home?'sofa':club?'booth':'bar',sideX(31,107),h-49,107,23]);
  if(plan!==1)props.push([b.secure?'crate':club?'pool':'table',sideX(131,44),k+40,44,28]);
  // Foyer furniture and workstations vary with the business on this floor.
  const item=style==='ARCADE'?'arcade':home?'rack':b.secure?'server':club?'speaker':'seat';
  props.push([item,sideX(25,75),k-33,75,22]);
  if(plan===0||plan===2)props.push([b.secure?'crate':'plant',sideX(m-122,21),h-45,21,21]);
  if(!b.secure)rugs.push([sideX(60,106),k+28,106,108,d===1?1:0])
 }
 if(!b.secure)rugs.push([m-43,h-129,86,86,index%2]);
 if(plan===0)props.push(['pool',m-32,k-18,64,36]);
 else if(plan===1)props.push(['pillar',m-39,k-32,21,21],['pillar',m+20,k+10,21,21]);
 else if(plan===2)walls.push([m-32,k-4,63,9]);
 else props.push([b.secure?'server':'sofa',m-24,k-33,48,20]);
 return {z,b,id,index,hostile,style,x:0,y:0,w,h,rooms,props,rugs,signs,walls,up,down,cache,
  passage:b===redline()&&!index?{x:m,y:21}:null,log:b===archive()&&index===1?{x:m,y:48}:null,
  people:[],enemies:[],bodies:[],drops:[],pools:[]}
}
function moveIn(f){
 const {w,h,b,index}=f;
 const positions=f.hostile?[[145,109],[w-145,109],[103,h-95],[w-103,h-95],[w/2,80]]:
  [[w/2-26,h-106],[w-145,109],[103,h-95],[145,109]];
 const stories=[
  'I can hear the last train from my kitchen. The glasses rattle before the lights sweep the ceiling.',
  'Someone left a radio on in the flat upstairs. We all sit by the pipes to listen.',
  'My shift ended six hours ago. I am waiting for the patrol to move on.',
  'A neighbor hid supplies on the top floor. Take what you need.',
  'I used to paint the signs along this street. These days the Directorate chooses every word.',
  'We keep the lights on so people on the night train know there is still somebody here.'
 ];
 const total=f.hostile?min(5,3+index):2+f.id%3;
 for(let j=0;j<total;j++){
  const [x,y]=positions[j],p={x,y};
  const dest=[{x:x-39,y},{x:x+39,y},{x,y:y+41},{x,y:y-40}].find(q=>clearLine(p,q,8))||p;
  if(f.hostile){
   const e=agent(x,y,j%3===0?0:1,dest.x,dest.y,1+index);
   if(j===1||j===4)specialize(e,j===4||index%2?'bastion':'viper');
   e.tenant=true
  }else if(!b.secure||free(f.z)){
   resident({...p,home:p,dest,walk:j,a:j*2,look:(f.id+j)%8,name:handles[(f.id+3*j)%handles.length],
    story:f.passage&&j===0?'The machines go quiet after curfew, but listen at the back wall. Follow the sound of 89.9. Walk right through.':stories[(f.id+j)%stories.length],line:j,wait:j*.5})
  }
 }
 f.populated=true
}
function snapshotStreet(){
 return {people,enemies,drops,bodies,pools,blocks,spatial,terrain}
}
function restoreStreet(){
 if(!streetState)return;
 ({people,enemies,drops,bodies,pools,blocks,spatial,terrain}=streetState);
 streetState=floorNow=null;level=null
}
function loadFloor(b,index){
 if(!streetState)streetState=snapshotStreet();
 const f=b.levels[index]??=(index===b.high?makeRefuge(b):makeFloor(b,index));
 floorNow=f;
 ({people,enemies,drops,bodies,pools}=f);
 blocks=[];spatial=new Map();terrain=new Uint8Array(cols*rows);
 for(const box of f.walls)solid(...box);
 for(const [,x,y,w,h] of f.props)solid(x,y,w,h);
 // Rebuild only the current floor's art. Cleared rooms keep their occupants.
 level=null;
 if(f.hostile&&free(f.z)){
  enemies.length=0;f.populated=f.hostile=false
 }
 if(!f.populated){if(f.hideout)gatherCrew(f);else moveIn(f)}
}
// Only deliberate motion into a threshold can change spaces. Walking across
// the sidewalk, drifting on a stick, or being shoved past a door cannot.
function walkThrough(direction){
 if(abs(direction)<.6||activeSite)return;
 if(floorNow){
  const {b,up,down,index,passage,hideout}=floorNow;
  if(direction<0&&passage&&abs(hero.x-passage.x)<=16&&hero.y<=passage.y+4)useDoor(b,b.high,true);
  if(direction>0&&abs(hero.x-down.x)<=22&&hero.y>=down.y-9)useDoor(b,hideout?0:index-1,false);
  if(direction<0&&up&&abs(hero.x-up.x)<=22&&hero.y<=up.y+7)useDoor(b,index+1,true);
  return
 }
 if(direction>0)return;
 const z=tileAt(hero);
 const aligned=(p,w)=>p&&abs(hero.x-p.x)<=w&&hero.y>=p.y-9&&hero.y<=p.y+1&&clearLine(hero,p,6);
 for(const b of z.structures){
  if(aligned(b.door,14)&&!touchingAuto(b.door.x,b.door.y,6))return useDoor(b,0,true)
 }
 if(aligned(z.shop,17))supplies(z)
}
function buildingAction(){
 if(!floorNow)return null;
 const job=resistanceAction();if(job)return job;
 const {cache,id}=floorNow;
 if(cache&&near(hero,cache,34)&&!run.finds?.includes(id))return {text:'OPEN STASH',act:()=>{
  (run.finds??=[]).push(id);run.credits+=18;hero.hp=min(hero.maxHp,hero.hp+1);
  notify('STASH   /   +18 CR    +1 HP');deck.fx('swap');save()
 }}
}
function useDoor(b,target,up){
 if(car||rail||doorMove)return;
 const from=floorNow?(up?(target===b.high?floorNow.passage:floorNow.up):floorNow.down):b.door;
 const to={x:from.x,y:from.y+(up?-21:15)};
 doorMove={b,target,up,leavingHQ:floorNow?.hideout,t:0,x:hero.x,y:hero.y,to};
 // Preserve movement keys and the left stick, including any release mid-step.
 clearAttacks();hero.rush=hero.fire=hero.swing=hero.attack=0;
 deck.fx('door')
}
function safeLanding(p,stop=null){
 let fallback;
 for(const dy of [0,12,-12,24,-24,36,-36,48,-48,60])for(const dx of [0,-19,19,-38,38,-57,57]){
  const x=p.x+dx,y=p.y+dy;
  if(fits(x,y)&&!touchingAuto(x,y,7)&&!occupiedByActor(x,y)&&clearLine(p,{x,y},6)){
   if(!stop||near({x,y},stop,49))return {x,y};
   fallback??={x,y}
  }
 }
 return fallback||p
}
function crossDoor(dt){
 const a=doorMove;
 a.t+=dt;
 if(a.t>=.32&&!a.entered){
  a.entered=true;
  const {b,up,target}=a;
  if(target<0)restoreStreet();else loadFloor(b,target);
  const p=floorNow?(up?floorNow.down:a.leavingHQ?floorNow.passage:floorNow.up):safeLanding(b.door);
  if(floorNow)clearDestination(b.door);
  a.x=p.x;a.y=p.y;
  a.to={x:p.x,y:p.y+(up?-48:32)};
  if(!fits(a.to.x,a.to.y)||!clearLine(p,a.to,7)||touchingAuto(a.to.x,a.to.y,7))a.to=p;
  if(occupiedByActor(a.to.x,a.to.y))a.to=safeLanding(a.to);
  Object.assign(hero,{x:a.x,y:a.y,inv:max(1,hero.inv),bloody:0});
  shots=[];fx=[];floaters=[];trails=[];gps=[];focus=null;activeSite=null;
  bannerTime=noticeTime=shock=0;guidance=0;moveCamera(1);
  if(floorNow?.hostile)deck.fx('warn')
 }
 const n=clamp((a.t-(a.entered?.32:0))/.32,0,1);
 const u=a.entered?1-(1-n)**2:n;
 const x=hero.x,y=hero.y;
 hero.x=a.x+(a.to.x-a.x)*u;hero.y=a.y+(a.to.y-a.y)*u;
 hero.a=a.up?-Math.PI/2:Math.PI/2;
 stride(hero,x,y,dt);moveCamera(dt);
 if(a.t>=.64){doorMove=null;clearAttacks();guidance=0}
}

function drawEntrances(z){
 for(const b of z.structures){
  if(!b.door||!inView(b.door,60))continue;
  const x=b.door.x,y=b.door.y-14,col=b.secure&&!free(z)?pink:aqua;
  const proximity=car?0:clamp((43-dist(b.door,hero))/30,0,1);
  const gap=round(11*(doorMove?.b===b?1:proximity*proximity));
  bevel(x-18,y-32,36,33,'#625f93','#100d29');
  rect(x-13,y-27,26,27,'#040419');rect(x-9,y-19,18,18,col+'26');
  for(const d of [-1,1]){
   const u=x+(d<0?-13:gap);
   rect(u,y-26,13-gap,25,'#363666');rect(u,y-24,12-gap,12,'#151834');
   if(gap<9)rect(u+1,y-22,10-gap,1,col);
   rect(x+d*16-1,y-29,2,28,col);rect(x+d*16-1,y-10,2,6,white)
  }
  rect(x-16,y-32,32,3,col);rect(x-13,y-1,26,2,white);
  for(let i=0;i<b.high;i++)rect(x-10+i*6,y-30,4,1,ink);
  for(let j=1;j<=6;j++)rect(x-14+j,y+3*j,28-2*j,1,col+'48');
  glow(x,y,37,col,.3+proximity*.25)
 }
}
function paintFloor(top){
 const f=floorNow;
 if(!level){
  chapter=9+f.id;level={...f,blocks};bake()
 }
 if(top){
  c.drawImage(level.top,0,0);
  plaque(f.hideout?'ARCADE':f.index?'DOWN  '+f.index+'F':'STREET',f.down.x,f.h-6,'#ff986d');
  if(f.hideout)drawHideout(f);else drawPassage(f);
  for(const [x,y,,col] of level.lights)if(inView({x,y}))glow(x,y,27,col,.2+.04*cos(T*3+x));
  return
 }
 c.drawImage(level.bg,310,220,f.w,f.h,0,0,f.w,f.h);
 const tint=f.hostile?pink:aqua;
 if(!f.hideout){
  for(const d of [-1,1]){
   const x=f.w/2+d*52;
   for(let n=0;n<8;n++)rect(x-1,f.h-140+n*14,2,7,n%3?tint+'63':tint);
   glow(x,f.h-86,55,tint,.19)
  }
  label('0'+(f.index+1),f.w/2,f.h-121,3.8,'#faf1ff6f','center',.6);
 }
 if(f.stains&&data.blood)c.drawImage(f.stains,0,0);
 const stairs=(p,up,sign)=>{
  const {x,y}=p,tint=up?aqua:'#ff986d';
  rect(x-28,y-21,56,41,'#0a0a23');
  for(let j=0;j<9;j++){
   const k=up?8-j:j;
   rect(x-23,y-20+k*4,46,3,'rgb('+(35+j*6)+','+(39+j*6)+','+(64+j*8)+')')
  }
  for(const d of [-1,1]){rect(x+25*d-1,y-20,2,38,tint);glow(x+25*d,y,21,tint,.32)}
  for(let j=0;j<2;j++){
   const v=(up?-1:1),u=y-2+v*((T*11+j*11)%22-10);
   poly([x-6,u-4*v,x,u,x+6,u-4*v,x+6,u-v,x,u+3*v,x-6,u-v],white)
  }
  if(up)plaque(sign,x,y-31,tint)
 };
 if(f.up)stairs(f.up,true,'UP  '+(f.index+2)+'F');
 stairs(f.down,false);
 if(f.cache){
  const {x,y}=f.cache,empty=run.finds?.includes(f.id);
  bevel(x-15,y-11,30,22,empty?lilac:aqua,'#10203e');rect(x-13,y-2,26,4,ink);
  if(!empty){
   rect(x-6,y-2,12,4,aqua);rect(x-2,y-6,4,12,aqua);
   glow(x,y,33,aqua,.42);plaque('STASH',x,y-24,aqua)
  }
 }
}
function floorRadar(){
 const f=floorNow,k=min(190/f.w,120/f.h),w=f.w*k,h=f.h*k,x=W-23-w,y=touchMode?98:H-24-h;
 const point=p=>[x+p.x*k,y+p.y*k];
 rect(x-5,y-5,w+10,h+10,'#05051cea');rect(x,y,w,h,'#10142c');
 for(const b of blocks)rect(...point(b),max(2,b.w*k),max(2,b.h*k),'#675990');
 for(const p of people)circ(...point(p),2,p.down?lilac:aqua);
 for(const e of enemies)if(e.hp>0)circ(...point(e),3,pink);
 for(const p of [f.up,f.down,f.cache])if(p){
  const [a,b]=point(p);
  label(p===f.up?'↑':p===f.down?'↓':'+',a,b-6,1.58,p===f.down?'#ff986d':aqua,'center')
 }
 circ(...point(hero),4,gold);
 btn(x-5,y-5,w+10,h+10,()=>openPanel('map'))
}
// Carry the same moving focal point through both halves of a doorway.
// The door fills the view for a few frames while the floor is swapped.
function doorFrame(ox,oy){
 const d=doorMove,t=clamp(1-abs(d.t/.32-1),0,1),blend=t*t*(3-2*t);
 const px=(hero.x-ox)*W/vw,py=(hero.y-oy)*H/vh,zoom=1+.38*blend;
 c.save();
 c.translate(px+(W/2-px)*blend,py+(H/2-py)*blend);
 c.scale(zoom,zoom);c.drawImage(scene,-px,-py,W,H);c.restore();
 const shade=clamp((blend-.35)/.57,0,1);
 c.save();c.globalAlpha=shade;rect(0,0,W,H,'#050519');c.restore();
 const w=round(W*.5*blend),col=d.b.secure&&!free(tileAt(hero))?pink:aqua;
 for(const x of [w,W-w]){
  if(w>1&&t<.96){glow(x,H/2,125,col,.18);rect(x-1,H*.33,2,H*.34,col+'9a')}
 }
 rect(0,0,w,H,'#050519');rect(W-w,0,w,H,'#050519')
}
