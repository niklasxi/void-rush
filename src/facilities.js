// Street frontage and overhead art for the two larger walkable interiors.
function blockMapIcon(project,k,interactive){
 const [x,y]=project(blockSite),w=k*blockSite.w,h=k*blockSite.h;
 rect(x,y,w,h,'#4c2947');rect(x,y,w,2,pink);
 rect(x+2,y+h*.51,w*.32-2,h*.45,'#224058');
 const s=clamp(w/61,.77,1.44);
 plaque(w<49?'09':'BLOCK 09',x+w*.5,y+h*.5-3*s,'#ff7091',s);
 if(interactive)btn(x-2,y-2,w+4,h+6,()=>{
  bigMap=false;choice=0;mapType=mapOptions(zones[0]).findIndex(o=>o.point===blockGate);deck.fx('tap')
 })
}
function hazard(x,y,w,col=gold){
 rect(x,y,w,5,ink);
 for(let i=0;i<w-6;i+=9)poly([x+i,y+5,x+i+4,y,x+i+8,y,x+i+4,y+5],col)
}
function exhaustFan(x,y){
 bevel(x-13,y-13,26,26,'#596282','#222641');circ(x,y,10,ink);
 c.save();c.translate(x,y);c.rotate(T*2.7);
 for(let i=0;i<6;i++){poly([0,0,9,-3,9,2,0,2],'#445875');c.rotate(TAU/6)}
 c.restore();circ(x,y,2,'#7983a1')
}
function drawGarageRamp(p){
 const x=p.x,y=p.y,open=!heat&&near(hero,p,90),col=heat?pink:aqua;
 rect(x-26,y-25,52,55,ink);
 for(let j=0;j<8;j++){
  const v=y-23+7*j;
  rect(x-23,v,46,6,'#30354c');rect(x-23,v,46,1,'#515473')
 }
 for(const d of [-1,1]){
  rect(x+25*d-2,y-27,4,58,ink);rect(x+25*d-1,y-26,2,54,col);
  glow(x+24*d,y,23,col,.24)
 }
 for(let i=0;i<3;i++){
  const v=y+17-i*12;
  c.globalAlpha=.4+.53*abs(sin(i+T*3));line(x-9,v,x,v-5,col,2);line(x,v-5,x+9,v,col,2)
 }
 c.globalAlpha=1;
 if(!open)for(let i=0;i<7;i++){rect(x-23,y-25+i*4,46,4,ink);rect(x-23,y-25+i*4,46,3,'#454662')}
 hazard(x-25,y-27,50);plaque(heat?'LOCKED':'P / GARAGE',x,y-39,col);
 glow(x,y-30,31,col,.26)
}
function drawBlockExterior(){
 const {x,y,w,h}=blockSite;
 if(cam.x>x+w+110||cam.x+vw<x-110||cam.y>y+h+130||cam.y+vh<y-110)return;
 c.save();c.translate(x,y);
 rect(-17,-15,w+34,h+29,'#1c1c37');rect(302,h,210,41,'#2c2d48');
 for(let i=0;i<8;i++)rect(381+i*8,h,5,38,'#777692');
 for(let u=0;u<w;u+=31){rect(u,h+2,18,2,'#bf6873');rect(u,0,18,2,pink)}
 rect(0,0,w,h,'#111426');
 for(const [u,v,a,b] of [[15,14,254,110],[276,14,254,110],[538,14,261,110],[282,202,240,143],[532,202,267,143]]){
  bevel(u,v,a,b,'#545471','#24273e');
  for(let i=5;i<a-8;i+=13){rect(u+i,v+6,10,b-14,'#2b2c4a');rect(u+i,v+6,10,1,'#535371')}
  for(let j=0;j<2;j++)exhaustFan(u+30+32*j,v+31);
  for(let i=10;i<a-23;i+=24){rect(u+i,v+b-9,15,3,i%4?pink:aqua);glow(u+i+8,v+b-8,20,pink,.17)}
 }
 rect(15,129,786,64,'#262843');
 for(let j=22;j<790;j+=29)rect(j,159,15,2,'#d89055');
 yardArt();
 if(blockPeriod()[2]==='yard')blockPlaces.yard.forEach(([u,v],i)=>pedSprite({x:u,y:v,a:i+sin(T),look:blockPeople[i][1],walk:0}));
 label('09',654,230,9,'#515375','center');
 for(const [u,v] of [[0,0],[w,0],[0,h],[w,h],[273,h],[532,h]]){
  bevel(u-14,v-15,28,30,'#686585','#30354d');circ(u,v,8,ink);circ(u,v,4,pink);
  glow(u,v,32,pink,.48+.35*sin(T*3+u))
 }
 for(const u of [0,w-7]){
  rect(u,0,7,h,'#494c68');
  for(let v=10;v<h;v+=13)rect(u,v,8,5,ink)
 }
 for(let u=15;u<w-20;u+=19){
  if(u>355&&u<458)continue;
  rect(u,h-7,18,10,'#555976');rect(u+1,h-6,16,6,'#16132e')
 }
 bevel(334,256,148,48,'#985378','#100e27');label('BLOCK 09',408,266,2.4,'#ff5488','center');
 label('CINDER   /   CORRECTIONS',408,290,.84,lilac,'center');
 glow(405,278,86,pink,.22);
 rect(354,310,108,52,ink);
 for(let u=358;u<460;u+=8)rect(u,312,4,47,'#646483');
 hazard(354,351,108);
 for(const u of [348,467]){
  rect(u-3,316,6,42,'#6291bf');rect(u-1,317,2,36,aqua);
  glow(u,338,36,aqua,.5);rect(u-7,369,14,3,gold)
 }
 plaque(heat?'INTAKE ONLY':'VISITING   /   09',408,331,heat?pink:aqua,1.06);
 for(let i=0;i<2;i++){
  const u=i?523:291,d=(i?-1:1)*(.35+.26*sin(T*.76));
  poly([u,331,u+d*113-32,439,u+d*113+32,439],'#91cafa23');
  glow(u,331,19,'#d2efff',.55)
 }
 c.restore()
}
function facilityPlayer(){
 const r=room;
 sprite({...hero,x:r.x,y:r.y,a:r.a,walk:r.walk,gait:vec().x||vec().y?1:0,attack:0,swing:0,fire:0,rush:0,ammo:0,inv:0,kind:-1})
}
function paintGarage(){
 const r=room,v=r.drive,selected=v&&parkedBay(v),cars=garageCars();
 const k=min(1,vw/500);
 c.save();c.translate(round((vw-500*k)/2),round((vh-288*k)/2));c.scale(k,k);
 rect(0,0,500,288,'#101129');
 for(let x=14;x<485;x+=26)for(let y=40;y<248;y+=26){
  rect(x,y,25,25,(x+y)%4?'#252641':'#24243c');
  rect(x,y,24,1,'#383850')
 }
 for(let i=0;i<7;i++){rect(8,3+i*6,484,4,'#2d3150');rect(10,3+i*6,480,1,'#4a4569')}
 for(const x of [36,464])exhaustFan(x,24);
 for(const o of garageWalls)if(o.y>0||o.w<500)bevel(o.x,o.y,o.w,o.h,'#464561','#141329');
 for(const x of [54,242,434]){
  hazard(x,47,15);rect(x+3,54,9,48,ink);rect(x+5,57,4,42,'#77c3dc');glow(x+7,80,31,aqua,.18)
 }
 for(const b of garageBays){
  const o=cars.find(q=>q.slot===b.i),x=b.x,y=b.y,ready=b===selected;
  const col=ready?'#60ffb0':o?o.color:aqua;
  rect(x-32,y-41,64,82,ready?'#153b42':o?'#151528':'#1d203b');
  for(let j=-1;j<2;j++)rect(x-29,y+32*j,58,1,'#383651');
  for(const d of [-1,1]){
   rect(x+d*32-1,y-41,2,83,ready?col:'#9595b5');
   rect(x+(d<0?-32:22),y+40,11,2,ready?col:gold);
   rect(x+d*14-6,y-38,12,4,ink);rect(x+d*14-6,y-38,12,1,gold)
  }
  rect(x-32,y-41,64,2,col);
  bevel(x-36,28,72,24,'#484866','#0d0e25');
  label('B'+(b.i+1),x-30,33,1.55,col);rect(x-8,31,1,16,'#3f445f');
  label(o?o.model:ready?'PARK':'OPEN',x+14,35,.88,col,'center');
  rect(x-31,49,62,2,col);glow(x,51,43,col,.33);
  for(let i=0;i<12;i++)rect(x-28+i*5,54,2,6+i%3*3,col+'20');
  if(!o)label('0'+(b.i+1),x,y-13,3.8,'#393e5e','center');
  if(ready)glow(x,y,46,col,.21)
 }
 for(let x=65;x<442;x+=18)rect(x,187,10,1,'#ac8c68');
 for(const x of [115,158,343,386]){
  const d=x<250?-1:1;
  for(let j=0;j<3;j++)poly([x+j*d*6,176,x+5*d+j*d*6,185,x+j*d*6,194,x-4*d+j*d*6,194,x+d+j*d*6,185,x-4*d+j*d*6,176],'#6c6478')
 }
 for(const [x,col,name] of [[35,pink,'PAINT'],[465,aqua,'JOBS']]){
  bevel(x-14,158,28,60,col,'#201e3e');
  for(let j=0;j<6;j++){rect(x-10,164+j*8,20,6,ink);rect(x-7,165+j*8,14,2,x<100?dyes[j]:aqua)}
  glow(x,185,48,col,.47);plaque(name,x,144,col)
 }
 for(const d of [-1,1]){
  const x=250+d*45;
  rect(x-2,237,4,51,aqua);glow(x,252,31,aqua,.33);
  for(let j=0;j<7;j++)rect(x+d*8-2,245+j*7,4,4,j%2?gold:ink)
 }
 for(let i=0;i<10;i++)rect(208,242+i*5,84,3,'#363957');
 for(const x of [45,344])hazard(x,247,114);
 plaque('STREET  ↓',250,265,aqua,1.15);
 for(const o of cars)autoSprite(o);
 if(v)autoSprite(v);else facilityPlayer();
 c.restore()
}
function yardArt(){
 const day=daylight();
 rect(12,203,260,145,'#1c3447');
 for(let i=0;i<13;i++)rect(14+i*20,206,1,141,'#39495d');
 for(let y=211;y<348;y+=18)rect(13,y,257,1,'#2e4454');
 c.save();c.globalAlpha=.22*day;rect(12,203,260,145,'#91cee4');c.restore();
 c.strokeStyle='#7193a0';c.lineWidth=1.5;c.strokeRect(29,219,224,111);
 c.beginPath();c.arc(141,274,26,0,TAU);c.stroke();
 rect(140,219,2,111,'#7193a0');
 for(const x of [30,213]){rect(x,252,40,44,'#1a2636a5');c.strokeRect(x,252,40,44)}
 label('09',141,266,2.4,'#62798e','center');
 for(let i=0;i<2;i++){
  const x=i?254:28;rect(x-2,221,4,22,white);glow(x,232,55,aqua,.28)
 }
}
function blockFixture(o){
 const {x,y,w,h,kind}=o;
 if(kind==='wall'){
  rect(x,y+3,w,h,'#07071c9c');bevel(x,y,w,h,'#68607b','#38344f');
  if(w>h)rect(x+3,y+h-3,w-6,1,'#121329');
  return
 }
 const col=kind==='cart'||kind==='radio'?aqua:kind==='desk'||kind==='coach'?gold:lilac;
 bevel(x,y,w,h,col,'#26233f');
 switch(kind){
  case 'bed':
   rect(x+3,y+3,22,48,'#899ab0');rect(x+5,y+5,18,8,'#d7c8c0');
   rect(x+3,y+16,22,36,'#455176');rect(x+3,y+18,22,3,'#626d99');
   for(let j=0;j<4;j++)rect(x+5,y+26+j*6,18,2,'#303a5e');
   break;
  case 'table':
   rect(x+2,y+2,w-4,h-4,'#555878');
   for(const a of [x+6,x+w-15]){
    rect(a,y-3,10,5,'#31385d');rect(a,y+h-2,10,5,'#31385d');
    circ(a+4,y+h/2,4,'#a8b0be');circ(a+4,y+h/2,2,'#b76b48')
   }
   break;
  case 'washer':
   for(let i=0;i<4;i++){
    const u=x+15+i*27;bevel(u-12,y+2,24,25,lilac,'#34425a');circ(u,y+15,9,ink);
    circ(u,y+15,6,'#1685a7');circ(u+3*cos(T*4+i),y+15+sin(T*4+i)*3,3,'#60d2ea');
    rect(u-7,y+3,6,2,gold)
   }
   break;
  case 'cart':
   rect(x+2,y+2,28,16,'#1266e0');rect(x+4,y+4,24,8,'#c7edff');
   for(let j=0;j<4;j++)rect(x+6+5*j,y+6,3,7,'#8ab2de');
   glow(x+16,y+11,24,aqua,.31);break;
  case 'glass':
   for(let j=0;j<3;j++){rect(x+8,y+5+j*16,27,11,'#327489');rect(x+7,y+6+j*16,30,2,aqua)}
   rect(x+18,y+3,4,h-6,'#13253b');glow(x+20,y+26,35,aqua,.3);break;
  case 'weights':
   for(let j=0;j<2;j++){rect(x+4,y+7+12*j,30,3,lilac);for(let i=0;i<2;i++)rect(x+5+i*21,y+4+12*j,6,10,ink)}
   break;
  case 'bench':
   for(let i=0;i<3;i++)rect(x+2,y+2+i*4,w-4,2,'#be815c');break;
  case 'coach':break;
  case 'locker':
   for(let i=0;i<4;i++){rect(x+3+i*11,y+2,9,20,'#59657f');rect(x+4+i*11,y+6,7,3,ink)}
   break;
  case 'soup':
   for(let i=0;i<4;i++){circ(x+10+12*i,y+11,5,lilac);circ(x+10+i*12,y+11,3,brass)}break;
  default:
   rect(x+4,y+4,w-8,h-8,ink);rect(x+5,y+5,w-10,3,col);
   for(let j=12;j<h-5;j+=5)rect(x+6,y+j,w-13,2,j%2?'#576286':'#277d8a');
   glow(x+w/2,y+h/2,28,col,.24)
 }
}
// The same people occupy the common rooms on the bell. Show their activity
// only after they arrive, so nobody starts playing ball in the corridor.
function blockLife(r){
 const area=r.period[2],t=r.time;
 if(area==='cells'){
  for(const x of [37,123,209]){
   rect(x-9,24,16,2,'#ffb452');glow(x,32,28,'#ff994a',.19)
  }
 }else if(area==='mess'){
  for(const i of [0,1,2,3]){
   const p=r.inmates[i];
   if(p.path.length)continue;
   const x=p.x,y=p.y+(i<2?13:-13);
   rect(x-7,y-4,14,9,'#a19387');circ(x,y,4,'#212439');circ(x,y,3,'#eb9a4f');
   for(let j=0;j<3;j++)rect(x+j*3-3+sin(t*3+j),y-6-wrap(t*5+j*3,8),1,3,'#dbedff60')
  }
 }else if(area==='yard'){
  const a=r.inmates[0],b=r.inmates[2];
  if(!a.path.length&&!b.path.length){
   const f=.5-.5*cos(t*2.7),x=avLerp(a.x,b.x,.13+f*.74),y=avLerp(a.y,b.y,f);
   circ(x,y+5,4,'#07082485');const top=y-8*abs(sin(t*5.4));
   circ(x,top,4.6,ink);circ(x,top,3.8,'#ff9149');line(x-3,top,x+3,top,'#913837')
  }
 }else if(area==='visits'){
  for(let i=0;i<2;i++){
   const x=763,y=242+i*35;
   pedSprite({x,y,look:i?0:7,walk:0,a:Math.PI+.23*sin(t)});
   rect(749,y-8,3,17,aqua)
  }
 }
 const lines={
  cells:['They left the lights on.','Hear that train?','I kept your note.'],
  mess:['Two spoons, please.','Pass the salt?','Sit by me.'],
  work:['Mind the steam.','Listen. A four beat.','Fold along the seam.'],
  yard:['One more game?','The sky looks close.','Over here!'],
  visits:['You came.','Still on the air?','I wore the blue one.']
 };
 const i=floor(t/7)%3,p=r.inmates[i];
 if(t%7>4.1&&!p.path.length&&near(p,r,144)&&!near(p,r,36)){
  const line=lines[area][i];
  plaque(line,clamp(p.x,64,752),p.y>60?p.y-38:p.y+16,white,.84)
 }
}
function blockPed(p,staff=false){
 pedSprite(p);
 c.save();c.translate(round(p.x),round(p.y));c.rotate(p.a);
 if(staff){
  rect(-7,-6,9,12,'#141633');rect(-3,-6,5,12,'#34385a');
  rect(2,-5,3,10,ink);rect(2,-4,2,8,pink);rect(-6,0,3,2,gold)
 }else{
  for(const d of [-1,1]){rect(-5,d*6-1,8,2,'#d76f42');rect(-1,d*6-1,2,2,white)}
  rect(-7,-4,3,8,'#e48548')
 }
 c.restore()
}
function paintBlock(){
 const r=room;
 const ox=round(clamp(r.x-vw*.5,min(-12,(816-vw)*.5),max(828-vw,(816-vw)*.5)));
 const oy=round(clamp(r.y-139,-32,110));
 c.save();c.translate(-ox,-oy);
 rect(-32,-40,880,483,'#0e1027');
 // A glimpse of the entrance under the cutaway floor.
 rect(12,360,792,42,'#17192e');
 for(let i=0;i<42;i++){rect(13+i*19,373,17,5,'#33344d');rect(14+i*19,370,15,3,'#22253b')}
 rect(365,360,86,42,'#2c3049');
 for(let i=0;i<8;i++)rect(381+i*8,360,5,38,'#676682');
 for(const u of [365,450]){rect(u,361,3,29,aqua);glow(u,362,49,aqua,.38)}
 for(const [x,y,w,h,base] of [[0,0,274,127,'#313451'],[276,0,262,127,'#333851'],[536,0,280,127,'#1c3045'],[0,126,816,75,'#292442'],[275,201,260,153,'#342843'],[536,201,280,153,'#282846']]){
  rect(x,y,w,h,base);
  for(let i=x;i<x+w;i+=19)for(let j=y;j<y+h;j+=19){
   rect(i,j,18,18,'#07071f31');rect(i,j,18,1,'#79769927')
  }
 }
 for(const x of [279,535])for(let i=0;i<3;i++){
  rect(x+7+i*5,8,2,110,'#090d2559');rect(x+10+i*5,207,2,137,'#090d2559')
 }
 yardArt();
 for(const y of [134,188]){
  for(let x=45;x<794;x+=24)rect(x,y,13,2,'#ed937277')
 }
 for(const x of [77,161,246,403,652]){
  for(const y of [120,200]){
   if(y===200&&x<300)continue;
   rect(x-17,y,34,2,'#5a7b93');rect(x-8,y+3,16,1,aqua);
   glow(x,y,31,'#399cd8',.22)
  }
 }
 for(const o of blockObjects)blockFixture(o);
 for(let i=0;i<3;i++){
  const x=18+86*i;
  for(let j=0;j<7;j++)rect(x+j*5,117,2,10,'#8390a9');
  plaque('0'+(i+1),x+54,15,'#a4b8ff');glow(x+40,51,60,'#4e69c8',.24)
 }
 for(const [x,y,text,col] of [
  [53,4,'CELLS',aqua],[354,4,'CANTEEN',gold],[623,4,'WORK',aqua],
  [567,19,'LOCKERS',white],[744,19,'LAUNDRY',aqua],[756,66,'CART',aqua],
  [50,127,'DISPATCH',gold],[303,131,'89.9',aqua],[51,209,'YARD',aqua],
  [229,279,'BENCH',gold],[52,258,'GYM',lilac],[317,234,'INTAKE',gold],
  [493,239,'SHIFTS',aqua],[566,277,'PHONE',aqua],[735,216,'VISITS',lilac],
  [780,296,'COACH',gold],[405,338,'GATE  ↓',white]
 ])plaque(text,x,y,col,.93);
 for(const x of [117,351,563,708]){
  rect(x-20,129,42,2,'#fc5776');glow(x,130,52,pink,.23);
  rect(x-20,194,42,2,'#2edecf');glow(x,193,51,aqua,.16)
 }
 hazard(377,345,59);hazard(776,244,27);
 for(let j=0;j<4;j++)rect(797,249+j*10,5,7,gold);
 for(const [x,y] of [[463,325],[553,235],[353,219],[482,90],[107,316]])glow(x,y,65,'#8464ec',.17);
 label('09',410,247,4,'#524260','center');
 for(const p of r.guards){
  glow(p.x,p.y,25,pink,.24);blockPed(p,true);
  if(near(p,r,109)||r.cart)plaque('WARDEN',p.x,p.y-23,'#ff577d',.78)
 }
 for(const p of r.inmates){
  blockPed(p);
  const target=p.name===blockGoal();
  if(target||near(p,r,43)||p.i<3)plaque(p.name,p.x,p.y-22,target?gold:p.i<3?aqua:white,.82)
 }
 blockLife(r);
 const guide=r.guide;
 if(guide){
  const next=guide.next;
  if(!near(guide,r,27)){
   const a=angle(r,next);c.save();c.translate(r.x,r.y);c.rotate(a);
   poly([19,-5,28,0,19,5,21,0],gold);c.restore()
  }
  glow(guide.x,guide.y,27,gold,.17+.08*sin(T*3))
 }
 if(r.cart){
  c.save();c.translate(r.x,r.y);c.rotate(r.a);
  bevel(8,-10,17,20,'#a3edff','#1666de');rect(11,-7,11,14,'#5da6ff');rect(12,-5,5,9,white);c.restore()
 }
 facilityPlayer();
 if(r.period[2]==='cells')rect(13,13,258,104,'#0b092f5e');
 c.save();c.beginPath();c.rect(12,205,260,143);c.clip();precipitation(12,205,260,143);c.restore();
 c.restore()
}
function blockRadar(){
 const k=.207,x=24,y=H-140,r=room;
 rect(x-6,y-6,181,86,'#040418e8');
 for(const b of blockObjects)rect(x+b.x*k,y+b.y*k,max(1,b.w*k),max(1,b.h*k),b.kind==='wall'?'#777294':'#454866');
 for(const p of r.inmates)circ(x+p.x*k,y+p.y*k,1.7,aqua);
 for(const p of r.guards)circ(x+p.x*k,y+p.y*k,2.4,pink);
 if(r.guide){const {x:u,y:v}=r.guide;circ(x+u*k,y+v*k,4+sin(T*5),gold)}
 circ(x+r.x*k,y+r.y*k,4,ink);circ(x+r.x*k,y+r.y*k,2.7,white)
}
function facilityHud(){
 const r=room,jail=r.kind==='jail',s=afterHoursSave(),v=r.drive;
 const action=jail?blockAction():garageAction(),compact=W<990;
 const tint=jail?'#ff648f':aqua;
 slashbar(12,15,compact?202:253,58,'#06071cf2');
 label(jail?'BLOCK 09':'P / GARAGE',31,25,2.04,tint);
 label(jail?watch()+' / '+r.period[1]:s.parking.length-(r.source?1:0)+' OF 4   /   '+run.credits+' CR',31,51,1.28,white);
 btn(12,15,compact?202:253,58,phone);iconButton(W-40,41,'pause');
 const banner=jail?r.cart?'DELIVER CART / WEST':r.guide?'FIND  /  '+r.guide.text:'TALK TO THE INMATES':v?parkedBay(v)?'BAY B'+(parkedBay(v).i+1)+'   /   IN POSITION':s.parking.length===4&&!r.source?'GARAGE FULL  /  DRIVE OUT':'DRIVE INTO AN OPEN BAY':s.parking.length?'WALK TO A VEHICLE':'BRING A VEHICLE TO THE RAMP';
 const status=jail?s.inmate?sentenceLeft()?'RELEASE '+watch(blockSave().until):'TIME SERVED / INTAKE':'VISITOR PASS':v?'WASD   /   SPACE BRAKE':'E   /   DRIVE OR USE';
 const w=min(392,W-395),u=compact?W/2-w/2+42:W/2-w/2;
 slashbar(u,15,w,57,'#06071cee');
 label(banner,u+w/2,25,min(1.81,(w-32)/(banner.length*6.6)),white,'center');
 label(status,u+w/2,50,1.36,jail?gold:aqua,'center');
 if(jail)blockRadar();
 const button=jail?'TAB   /   BLOCK LOG':'R   /   WORKSHOP';
 slashbar(W-220,H-56,207,41,ink);label(button,W-118,H-41,1.49,aqua,'center');
 btn(W-221,H-63,218,58,jail?blockJournal:workshop);
 if(!jail&&v&&touchMode){
  slashbar(W-165,H-116,152,45,pink);label('BRAKE',W-89,H-100,1.72,white,'center');
  btn(W-165,H-116,152,45,()=>{v.speed=0})
 }
 musicBar(13,H-54,compact?183:230);
 if(action){
  const n=min(344,W-426);
  slashbar((W-n)/2,H-65,n,46,ink);
  const title='E   /   '+action[0];
  label(title,W/2,H-49,min(1.74,(n-36)/(title.length*6.6)),gold,'center');
  btn((W-n)/2,H-69,n,58,()=>specialKey('KeyE'))
 }
 if(r.tuning){
  rect(W/2-148,H-131,296,54,ink);
  label('LOCK 0'+r.tuning+' / 03    E IN CYAN',W/2,H-122,1.44,white,'center');
  const half=r.fed?68:47;
  rect(W/2-130,H-102,260,11,'#44375e');rect(W/2-half,H-102,2*half,11,aqua);
  rect(W/2-3+130*cos(r.dial),H-105,6,17,gold)
 }
 if(noticeTime>0&&!completions.length){
  const a=min(558,W-100);slashbar((W-a)/2,86,a,32,ink);
  label(notice,W/2,97,min(1.48,(a-31)/(notice.length*6.6)),gold,'center')
 }
 drawCompletion();
 if(transition>0){c.save();c.globalAlpha=min(1,transition*3.4);rect(0,0,W,H,ink);c.restore()}
}
