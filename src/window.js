// The window sits just above the apron. Height controls the transition,
// including manual landings and taking a window seat partway through a leg.
const viewFromSeat=z=>eased((z-26)/73);
let lowView;
function sideView(p){
 const port=ports.slice(0,4).reduce((a,b)=>dist(p,a)<dist(p,b)?a:b);
 const i=ports.indexOf(port),h=117-p.z*.44,scroll=av.travel||0;
 const haze=['#a54186','#e57a75','#6688c7','#bb5b67'][i],col=port.col;
 const sky=c.createLinearGradient(0,0,0,h+25);
 sky.addColorStop(0,'#080d2c');sky.addColorStop(.46,'#232258');sky.addColorStop(.84,haze);sky.addColorStop(1,'#e9988e');
 rect(0,0,vw,vh,sky);
 const dots=prng(2723);
 for(let j=0;j<82;j++)rect(dots()*vw,dots()*92,1,1,j%5?'#b3c4ff47':'#ffcead90');
 for(let j=0;j<32;j++){
  const x=wrap(dots()*(vw+240)-scroll*.009+airClock*.6,vw+240)-120;
  rect(x,29+dots()*74,32+dots()*120,1+dots()*3,'#937db225')
 }
 const moon=vw*.69;
 glow(moon,h-63,36,'#ffb5ce',.35);circ(moon,h-63,10,'#ffc6ce');circ(moon+3,h-66,9,'#8273a3');
 if(i===2)for(let j=-1;j<9;j++){
  const x=j*94-wrap(scroll*.031,94);
  poly([x-90,h,x,h-71,x+76,h],'#515185');poly([x-32,h-45,x,h-71,x+21,h-51,x+4,h-55,x-9,h-48,x-12,h-53],'#a2b7d5')
 }
 // Two continuous layers of windows, with distinct skylines at each port.
 for(let k=0;k<2;k++){
  const u=scroll*(k?.039:.016)+sin(p.a)*53,step=k?18:12;
  for(let n=floor(u/step)-1;n<=(vw+u)/step;n++){
   const r=prng(55471+i*781+n*37+k*2889),x=n*step-u;
   const roof=h-9-floor(r()*(k?32:59)*(i===2?.51:1)),w=step-2;
   rect(x,roof,w,h-roof,k?'#171a3c':'#3e3467');
   rect(x+2,roof-4,w-5,5,k?'#242146':'#46396c');
   if(n%7===0){rect(x+w/2,roof-16,1,15,'#433964');lamp(x+w/2,roof-16,pink,2,.56)}
   for(let j=roof+3;j<h;j+=5){
    if(r()<.48)rect(x+2,j,2+r()*(w-5),1,r()>.56?'#ffb98a99':'#96aeef90')
   }
   if(k&&n%4===0)rect(x+1,roof+3,1,h-roof-8,col+'a1')
  }
 }
 const asphalt=c.createLinearGradient(0,h,0,vh);
 asphalt.addColorStop(0,'#59648c');asphalt.addColorStop(.2,'#262d50');asphalt.addColorStop(1,'#0e122c');rect(0,h,vw,vh-h+1,asphalt);
 for(let j=0;j<12;j++){
  const depth=1+j*j*.85,y=h+depth;
  rect(0,y,vw,j<5?1:2,j%2?'#151c38':'#4a5470');
  if(j===4||j===7)for(let k=-1;k<vw/55+1;k++)rect(k*55-wrap(scroll*depth*.004,55),y,31,2,'#cfdbec')
 }
 // Project fixed landmarks onto the side of the aircraft that faces them.
 function project(x,y,paint){
  const u=x-p.x,v=y-p.y,depth=v*cos(p.a)-u*sin(p.a);
  if(depth<=0||depth>3400)return;
  const scale=clamp(296/(depth+116),.09,1.36),cx=vw*.5+scale*(u*cos(p.a)+v*sin(p.a));
  if(cx<-235*scale||cx>vw+235*scale)return;
  c.save();c.globalAlpha=eased(depth/60)*eased((3400-depth)/760);
  c.translate(round(cx),round(h+(28+p.z*1.35)*scale));c.scale(scale,scale);paint();c.restore()
 }
 const anchor=i?port.x-200:AX,front=i?port.y+198:AY-157;
 project(anchor+205,front+137,()=>{
  rect(-7,-94,14,94,'#171938');rect(-3,-93,4,91,'#575485');
  rect(-1,-130,2,34,'#1c2041');lamp(0,-130,pink,3,.44+.34*cos(T*3));
  poly([-22,-107,22,-107,15,-87,-15,-87],ink);rect(-24,-108,48,3,col);
  for(let x=-17;x<19;x+=6)rect(x,-102,4,8,'#6be3f8');
  rect(-13,-85,26,2,pink);glow(0,-101,37,col,.27)
 });
 for(let n=-1;n<=1;n++){
  if(i&&n!==0)continue;
  const gx=anchor+(n<0?-562:n*558);
  project(gx,front,()=>windowTerminal(port,n===-1?2:n===1?3:1))
 }
 // Taxiway lamps pass the window at the speed of the aircraft. Reflections
 // stay rooted to each light in the wet concrete.
 for(const j of [0,1]){
  const spacing=j?94:33,y=h+(j?78:39)+p.z*.84;
  for(let t=-1;t<=vw/spacing+1;t++){
   const x=t*spacing-wrap(scroll*(j?.83:.41),spacing),tone=j?gold:'#73caff';
   rect(x-3,y-2,7,3,ink);lamp(x,y-2,tone,j?4:3,.74);
   if(data.rain)for(let m=0;m<7;m++)rect(x-1+sin(m+x)*1.5,y+2+m*m*.7,3+m%3,2,tone+(m<4?'60':'27'))
  }
 }
 const ground=h+54+p.z;
 for(let j=-1;j<vw/111+1;j++){
  const x=j*111-wrap(scroll*.64,111);
  line(x,ground-14,x+(x-vw/2)*2.1,vh,'#141a34',1);
  rect(x,ground,73,3,'#ce9658')
 }
 if(dist(port,p)<1600&&p.z<67){
  const x=wrap(airClock*19-scroll*.59+vw*.18,vw+210)-64;
  avLocal(round(x),round(ground-4),()=>{
   for(let j=0;j<3;j++){
    const u=-33*j;
    rect(u-19,-4,33,3,ink);rect(u-14,-9,28,8,j?'#8f91ae':'#eb9b40');
    for(const d of [-8,8]){circ(u+d,-1,4,ink);circ(u+d,-1,2,'#616979')}
    if(!j){rect(u-8,-20,15,12,ink);rect(u-6,-18,11,8,'#32a6c1');lamp(u+13,-7,white,3);lamp(u,-21,gold,3,.6+.36*sin(T*14))}
    else for(let j=0;j<4;j++)rect(u-13+j*7,-14,6,8,['#343859',pink,'#d7c8ac','#2d81bd'][j])
   }
  })
 }
}
function windowTerminal(port,gate){
 const col=port.col;
 rect(-222,-60,444,60,'#10142f');rect(-224,-65,448,6,'#717595');
 rect(-224,-61,448,2,col);rect(-223,-20,446,2,'#808cb3');
 for(let j=-13;j<=12;j++){
  const x=j*17;
  rect(x,-56,15,32,'#214572');rect(x+1,-53,13,22,j%3?'#285d83':'#976973');
  rect(x,-55,14,2,'#adfaff');rect(x+1,-36,13,5,'#18305a');
  rect(x,-43,16,2,'#101e3d');rect(x+1,-15,14,14,'#323854');
  if(j%2===0){rect(x+2,-13,10,2,'#ffdeae');glow(x+7,-14,12,gold,.19)}
  if(data.rain)rect(x+1,1,12,6+abs(j*13%19),col+'14')
 }
 rect(-199,-89,165,24,ink);rect(-198,-88,162,2,col);
 label(port.code+'   /   NIGHT AIR',-116,-82,1.32,white,'center');
 glow(-110,-80,64,col,.16);
 rect(-32,-64,58,43,ink);rect(-29,-61,52,36,'#1e2544');
 label(pad(gate),-4,-55,3.55,gold,'center');rect(-28,-28,49,2,gold);
 for(const d of [-1,1]){
  const a=d>0?60:-177;
  rect(a,-31,104,17,'#161f3d');rect(a,-30,103,3,'#6983a9');
  for(let j=0;j<9;j++)rect(a+3+j*11,-25,9,6,'#4196b3');
  rect(a+13,-14,6,14,'#22203d');rect(a+84,-14,6,14,'#22203d');
  lamp(a+49,-34,pink,3)
 }
 for(const x of [-205,42,183]){
  rect(x,-83,2,83,'#272e4d');rect(x-7,-84,16,4,'#e9fff7');
  poly([x-6,-80,x+6,-80,x+28,3,x-29,3],'#b2dfff19');glow(x,-82,33,'#abe3ff',.6)
 }
}
function seatWing(p,blend){
 const col=p.m.col,m=vw/2,span=min(1.28,vw/512);
 const end=167-blend*37+sin(airClock*3.1)*(.18+blend*.6)-p.b*12;
 avLocal(m,end,()=>{
  c.scale(span,1);
  const root=vh-end+10;
  poly([-157,root,94,0,147,-5,57,root],'#17182f');
  poly([-150,root,95,2,141,-2,49,root],'#8c91b9');
  poly([-150,root,95,2,107,1,-101,root],'#e1e4fa');
  poly([-104,root,103,5,129,2,-20,root],'#b8badd');
  poly([90,3,131,-36,146,-38,139,-2],col);
  poly([131,-36,146,-38,140,-29,121,-25],'#fffbf277');
  poly([108,-3,142,-6,139,-2,90,3],'#403a63');
  for(const t of [.18,.39,.62,.86]){
   const y=root*t;
   line(99-239*t,y,136-92*t,y+4,'#676989',1);line(99-239*t,y+2,136-92*t,y+6,'#d1d1ee',1)
  }
  line(126,12,-16,root,'#525880',2);line(124,13,38,root,'#454e69',1);
  const pulse=sin(T*5)>.84;
  lamp(145,-36,pulse?white:pink,4,.85);glow(131,-24,36,pink,pulse?.55:.23)
 })
}
function windowRim(){
 const edge=min(48,vw*.085),w=vw-2*edge;
 for(const d of [-1,1]){
  const x=d===-1?edge:edge+w;
  for(let j=0;j<5;j++){
   const u=x+d*(j-4)*3;
   c.beginPath();c.moveTo(u+d*64,-2);c.lineTo(u-d*36,-2);
   c.quadraticCurveTo(u,4,u,89);c.lineTo(u,vh-89);
   c.quadraticCurveTo(u,vh-4,u-d*36,vh+2);c.lineTo(u+d*64,vh+2);c.closePath();
   c.fillStyle=['#090d23','#485377','#1a2141','#242842','#0a0a22'][j];c.fill()
  }
 }
 const shade=c.createLinearGradient(0,0,0,vh);
 for(const [v,col] of [[0,ink],[.2,'#131e3a06'],[.76,'#131e3a06'],[1,ink]])shade.addColorStop(v,col);
 rect(0,0,vw,vh,shade)
}
function skyWindow(p){
 const blend=viewFromSeat(p.z);
 if(blend>0)avBackdrop(p,p.z,max(.06,.27-p.z*.00065));
 if(!blend)sideView(p);
 else if(blend<1){
  if(!lowView||lowView.width!==vw)lowView=surface(vw,vh);
  const dest=c;c=lowView.getContext('2d');sideView(p);c=dest;
  c.save();c.globalAlpha=1-blend;c.drawImage(lowView,0,0);c.restore()
 }
 seatWing(p,blend);
 if(data.rain&&blend<1){
  c.save();c.globalAlpha=.46*(1-blend);
  for(let j=0;j<59;j++){
   const t=wrap(airClock*(1+j%4)+j*61,vh),u=wrap(j*79-t*.13-(av.travel||0)*.021,vw);
   line(u,t,u+1+p.s*.015,t-3,'#b2dafa99',1);rect(u,t,1,1,white)
  }
  c.restore()
 }
 windowRim()
}
function cabinSurround(p){
 const blend=viewFromSeat(p.z);
 if(blend)avBackdrop(p,p.z,.18);
 if(blend<1){
  c.save();c.globalAlpha=1-blend;rect(0,0,vw,vh,'#252c49');
  for(let j=0;j<=vw/106+1;j++){
   const x=j*106-wrap(av.travel||0,106);
   rect(x,0,2,vh,'#151931');rect(x+11,19,64,3,'#ddbf75');rect(x+31,vh-26,65,3,'#c7c7db');
   lamp(x+12,vh-17,'#55bcff',5)
  }
  c.restore()
 }
}

