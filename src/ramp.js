// Turnaround equipment. Everything here is tied to the live service clock.
function apronFixtures(){
 if(avBox.k<.19)return;
 for(const p of airframes.slice(0,7)){
  const x=p.park.x-AX,y=p.park.y-AY,a=p.m.len*.51+12,d=p.m.span*.51+8;
  if(!airSeen(x+AX-a-90,y+AY-d-60,2*a+180,2*d+120))continue;
  const occupied=p.z<=1&&near(p,p.park,11)&&avVisible(p);
  for(const s of [-1,1]){
   const u=x+s*a;
   for(const v of [y-d,y+d]){
    line(u,v,u-s*31,v,'#a8b6c8',1.8);
    line(u,v,u,v+(v>y?-22:22),'#a8b6c8',1.8);
    lamp(u,v,occupied?'#ffba47':'#66bdec',3)
   }
  }
  rect(x-a,y,2*a,2,'#dca459');rect(x+a-19,y-22,2,44,'#dca459');
  for(let i=0;i<5;i++)rect(x+a-14+i*4,y-15,2,30,i%2?white:'#ef544f');
  if(!occupied)label('P'+pad(p.id+1),x,y-34,2.1,'#8599bb','center');
  if(p.scheduled&&p.phase==='BOARDING'&&occupied){
   for(const d of [-1,1]){
    const u=x+a+21,v=y+d*24;
    rect(u-5,v-2,10,6,'#120d26');rect(u-3,v-4,6,6,'#ff732f');rect(u-2,v-3,4,2,white)
   }
   const floorY=y+75;
   turnAround(x+a-115,floorY,p)
  }
 }
 for(const [x,y,msg] of [[789,105,'B  12  >'],[-850,-166,'<  A  09'],[-211,-470,'A1'],[1109,-136,'C  06']]){
  rect(x-19,y-2,62,18,ink);rect(x-17,y,58,14,'#de9d46');label(msg,x+11,y+3,1,ink,'center')
 }
 // Ground-service lanes stay entirely inside the perimeter.
 for(let x=-1660;x<1580;x+=27){
  if(x>540&&x<970)continue;
  rect(x,-499,14,1,'#dce4f582');rect(x,-464,14,1,'#dce4f582')
 }
 const l=wrap(airClock*33,3320)-1660;
 if(airSeen(AX+l-190,AY-512,382,74))baggageTrain(l,-483);
 for(const d of [-1,1]){
  const x=AX+1752*d;
  if(!airSeen(x-56,AY-800,112,248))continue;
  for(let j=0;j<7;j++){
   rect(1752*d-6,-730+j*23,12,2,'#989ebe');lamp(1752*d,-730+j*23,j===floor(airClock*7)%7?white:pink,4)
  }
 }
}
function baggageTrain(x,y){
 for(let i=0;i<4;i++){
  const u=x-i*36;
  rect(u-17,y-5,36,13,ink);rect(u-12,y-11,24,21,ink);
  rect(u-14,y-8,29,16,i?'#647390':'#f3bf52');
  if(!i){rect(u,y-7,8,14,'#1a2636');rect(u+1,y-6,3,12,'#267995');rect(u+11,y-6,3,12,white);lamp(u-7,y,sin(T*14)>.2?gold:white,4)}
  else for(let j=0;j<3;j++){
   rect(u-12+j*8,y-6,7,12,ink);rect(u-11+j*8,y-5,5,10,coats[(i+j*3)%8]);rect(u-11+j*8,y-2,5,2,'#aeabb6')
  }
 }
}
function turnAround(x,y,p){
 const q=p.time;
 if(q<.5||q>22)return;
 const t=min(1,(q-.5)/2,(22-q)/2);
 const u=x+61,v=y+23;
 for(const [w,col] of [[17,ink],[14,'#878fa4'],[11,'#232a44']])line(u,v,u+34*t,v-69*t,col,w);
 for(let i=0;i<4;i++){
  const k=wrap((i*.25+(q<9?-1:1)*T*.25),1)*t;
  const a=u+34*k,b=v-69*k;
  rect(a-5,b-4,11,9,ink);rect(a-4,b-3,8,7,coats[i]);rect(a-3,b-3,1,6,white)
 }
 const a=u+26,b=v-14;
 pedSprite({x:a,y:b,a:Math.PI,look:3,walk:0});
 rect(a-3,b-7,6,14,'#ffc547');rect(a-2,b-6,1,12,white);
 for(const d of [-1,1])line(a-5,b+d*11,a-14+3*sin(T*6),b+d*16,gold,2)
}
function fieldFurniture(i,p){
 if(avBox.k<.25)return;
 const {x,y,col}=p;
 for(const sign of [-1,1]){
  const dx=x+sign*64;
  rect(dx-5,y+217,10,33,'#0c1829');rect(dx-4,y+220,8,12,'#375172');lamp(dx,y+222,col,4)
 }
 for(let n=0;n<3;n++){
  const u=x-556+n*202,v=y+228;
  rect(u-37,v-9,74,19,ink);label(['RAMP '+pad(i),'BAGGAGE','DISPATCH'][n],u,v-4,1,col,'center')
 }
 for(let j=0;j<2;j++){
  const u=x+185+j*81;
  for(let k=0;k<8;k++)rect(u,y+261+12*k,2,7,'#b3c5ce')
 }
 for(let j=0;j<6;j++){
  rect(x-450+j*160,y-118,109,2,'#ba9b69');lamp(x-450+j*160,y-112,'#3d8cff',3)
 }
 if(i!==3){
  const f=airframes[i+4],open=f.dock===i&&f.phase==='BOARDING'&&avVisible(f);
  for(const d of [-1,1]){
   rect(x-110+17*d,y+197,3,17,ink);lamp(x-108+17*d,y+198,open?aqua:pink,4)
  }
  if(open)turnAround(x-156,y+94,f);
  else rect(x-126,y+191,36,4,pink)
 }
}
function counterDetails(){
 for(const x of [-105,-79]){
  rect(x-7,12,15,12,'#17213b');rect(x-6,13,12,7,'#0583aa');rect(x-5,14,9,1,white);
  rect(x-3,25,7,2,metalGrey)
 }
 for(const x of [-142,-50]){
  for(let i=0;i<3;i++){
   const y=34+i*12;
   rect(x-3,y-2,7,5,ink);rect(x-2,y-2,5,2,'#b1b8cf');if(i<2)rect(x,y+3,2,8,'#376ed7')
  }
 }
 for(let j=0;j<5;j++)rect(-125+15*j,64,8,2,'#69dfd5');
 for(const d of [-1,1]){
  rect(370,26*d,6,4,'#141a35');
  lamp(373,26*d,gateClosed(barriers[1])?pink:aqua,3)
 }
}
const metalGrey='#8fa3b6';

