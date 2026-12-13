// The cabin faces +X on the map. A right-hand window looks along +Y,
// so forward is screen LEFT. The two sides share a world, not a mirrored
// image: signs stay readable and only landmarks on the visible side appear.
const viewFromSeat=z=>eased((z-26)/73);
const seatSide=()=>av.cabinY<0?-1:1;
const seatDirection=(heading,side,target)=>yawDelta(target-heading-(side+1)*halfTurn);
function seatCamera(p,side=seatSide(),row=av.cabinX/avCabinLength()){
 const x=cos(p.a),y=sin(p.a),height=viewFromSeat(p.z);
 const ahead=clamp(row,-1,1)*p.m.len*.35;
 const focal=clamp(vw*.53,206,356);
 return {side,row,height,focal,eye:32+p.z*1.16,
  x:p.x+x*ahead,y:p.y+y*ahead,dx:-side*y,dy:side*x,rx:-side*x,ry:-side*y,
  horizon:round(116-height*39-side*p.b*69),
  tilt:-side*clamp(p.vz/max(120,p.s),-.3,.3)*.51,
  bearing:p.a+side*halfTurn}
}
function seatProject(cam,x,y,z=0){
 const u=x-cam.x,v=y-cam.y,depth=u*cam.dx+v*cam.dy;
 if(depth<0||depth>5100)return null;
 const scale=cam.focal/(depth+34);
 return {x:vw/2+(u*cam.rx+v*cam.ry)*scale,y:cam.horizon+(cam.eye-z)*scale,scale,depth}
}
const runwayStrips=()=>[[AX,AY-663,1640],[AX,AY+517,1690],[AX+1310,AY,548],
 ...[1,2,3].map(i=>[ports[i].x,runwayY(i),i===3?753:810])];

// A small night chart baked once from the game's coastline, road graph,
// towns and runways. No labels, HUD or overhead aircraft in the passenger view.
let nightChart,seatPixels;
function makeNightChart(){
 const unit=7,w=round((east-west)/unit),h=round((south-north)/unit);
 const g=surface(w,h).getContext('2d',{willReadFrequently:true});
 const rng=prng(170027);
 g.scale(1/unit,1/unit);g.translate(-west,-north);
 function fill(x,y,w,h,tone){g.fillStyle=tone;g.fillRect(x,y,w,h)}
 function stroke(x,y,u,v,size,tone){
  g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=tone;g.lineWidth=size;g.stroke()
 }
 fill(west,north,east-west,south-north,'#151931');
 for(let i=0;i<4200;i++){
  const x=west+rng()*14900,y=north+rng()*10400;
  fill(x,y,55+rng()*289,85+rng()*155,rng()>.55?'#1e2544':'#12162e')
 }
 for(let x=west;x<east;x+=14){
  const y=max(3970,coast(x));
  fill(x,y,15,south-y,'#09162e');fill(x,y,15,12,'#24789a')
 }
 for(const [x,y,a,b] of [[7200,5980,1830,717],[2730,5620,742,489],[-480,6570,1010,439],[9540,4960,402,321]]){
  g.beginPath();g.ellipse(x,y,a,b,0,0,TAU);g.fillStyle='#192940';g.fill();
  g.lineWidth=18;g.strokeStyle='#35a6ba';g.stroke()
 }
 for(let j=0;j<3900;j++){
  const x=west+rng()*14750,y=3970+rng()*3500;
  if(sea(x,y))fill(x,y,19+rng()*72,5,'#2c5276')
 }
 function roadLights(x,y,u,v){
  stroke(x,y,u,v,48,'#080e23');stroke(x,y,u,v,8,'#97664b');
  const steps=hypot(u-x,v-y)/58;
  for(let j=0;j<steps;j++)fill(avLerp(x,u,j/steps),avLerp(y,v,j/steps),13,10,rng()<.8?'#ffd291':'#c3eeff')
 }
 for(const r of roads)roadLights(r.x,r.y,r.u,r.v);
 for(const z of zones){
  roadLights(z.x,z.y+700,z.x+DX,z.y+700);
  roadLights(z.x+480,z.y,z.x+480,z.y+DY)
 }
 for(const b of airStructures){
  const {x,y,w,h,col}=b;
  fill(x-10,y-10,w+20,h+20,'#0e1229');fill(x,y,w,h,'#252441');
  fill(x,y,w,8,col);
  for(let i=0;i<12;i++){
   const j=i%6;
   fill(x+j*w/6,y+(i>=6?h:0),rng()*27+9,10,rng()>.6?col:'#fdaf7a')
  }
 }
 for(const [i,p] of ports.slice(0,4).entries()){
  const x=i?p.x:AX,y=i?p.y:AY,l=i?900:1940;
  fill(x-l,y-(i?320:740),l*2,i?688:1350,'#2b3251');
  for(let j=-l;j<l;j+=54)fill(x+j,y+(i?91:-254),21,8,p.col)
 }
 for(const [x,y,len] of runwayStrips()){
  fill(x-len,y-79,len*2,158,'#0d1127');
  for(const s of [-1,1])fill(x-len,y+s*65,len*2,7,'#405285');
  for(let j=-len;j<len;j+=48)fill(x+j,y-3,24,7,'#d7dcff')
 }
 return {unit,w,h,pixels:new Uint32Array(g.getImageData(0,0,w,h).data.buffer)}
}
// Invert seatProject for one horizontal scanline at a time. Even in a turn,
// a field, runway stripe and its lights all move in the same coordinate frame.
function seatGround(cam,margin){
 const atlas=nightChart??=makeNightChart(),{unit,w,h,pixels}=atlas;
 const width=vw+2*margin,height=vh+margin-cam.horizon;
 if(!seatPixels||seatPixels.width!==width||seatPixels.sheet.height<height){
  const sheet=surface(width,vh+120),g=sheet.getContext('2d');
  const image=g.createImageData(width,sheet.height);
  seatPixels={sheet,g,image,width,dst:new Uint32Array(image.data.buffer)}
 }
 const {sheet,g,image,dst}=seatPixels;
 for(let j=0,index=0;j<height;j++){
  const step=cam.overhead||cam.eye/(j+1);
  const d=cam.overhead?(j-vh/2)*step:cam.focal*step-34;
  const dx=step*cam.rx/unit,dy=step*cam.ry/unit;
  let x=(cam.x+cam.dx*d-west)/unit-width*.5*dx;
  let y=(cam.y+cam.dy*d-north)/unit-width*.5*dy;
  for(let i=0;i<width;i++,x+=dx,y+=dy){
   dst[index++]=x>=0&&y>=0&&x<w&&y<h?pixels[(y|0)*w+(x|0)]:0xff2e170e
  }
 }
 g.putImageData(image,0,0,0,0,width,height);
 c.save();c.globalAlpha=.88*cam.height;
 c.drawImage(sheet,0,0,width,height,-margin,cam.horizon,width,height);c.restore()
}
function seatSky(cam,p,i,margin){
 const h=cam.horizon,high=cam.height,left=-margin,width=vw+margin*2;
 const sky=c.createLinearGradient(0,-25,0,h+7);
 sky.addColorStop(0,'#040820');sky.addColorStop(.41,'#152153');sky.addColorStop(.8,'#59366b');
 sky.addColorStop(1,'#ff836f');rect(left,-margin,width,h+margin+1,sky);
 const dots=prng(2723);
 const at=bearing=>vw/2+cam.focal*Math.tan(yawDelta(bearing-cam.bearing));
 for(let j=0;j<370;j++){
  const angle=dots()*TAU,y=h-22-dots()*152;
  if(cos(angle-cam.bearing)>.47)rect(at(angle),y,1,1,j%5?'#b3c4ff63':'#ffcead90')
 }
 if(cos(cam.bearing-1.91)>.48){
  const moon=at(1.91);
  glow(moon,h-61,39,'#ffb5ce',.48);circ(moon,h-61,10,'#ffc6ce');circ(moon+3,h-64,9,'#8273a3')
 }
 // Distant layers follow bearing continuously across north and both sides.
 const arc=TAU*cam.focal;
 for(let j=0;j<110;j++){
  const x=wrap(dots()*arc-cam.bearing*cam.focal+airClock*.95+200,arc)-200;
  rect(x,h-12-dots()*95,29+dots()*98,1+dots()*2,'#ac84cd2e')
 }
 const frost=eased((3000-dist(p,ports[2]))/2000);
 if(frost>0){
  c.save();c.globalAlpha=frost;
  for(let j=0;j<20;j++){
   const x=wrap(j*arc/20-cam.bearing*cam.focal+130,arc)-130;
   poly([x-90,h,x,h-71,x+76,h],'#515185');poly([x-32,h-45,x,h-71,x+21,h-51,x+4,h-55,x-9,h-48,x-12,h-53],'#a2b7d5')
  }
  c.restore()
 }
 for(let k=0;k<2;k++){
  const count=k?103:147,step=arc/count;
  const u=(cam.bearing*cam.focal-vw*.5)/step;
  for(let n=floor(u-margin/step)-1;n<=(vw+margin)/step+u;n++){
   const rand=prng(55201+wrap(n,count)*887+k*2889),x=(n-u)*step;
   const roof=h-3-floor((8+rand()**2*(k?32:44))*(1-.74*high)*(1-.46*frost)),w=step-1;
   rect(x,roof,w,h-roof,k?'#171a3c':'#483863');
   rect(x+2,roof-3,w-5,4,k?'#252448':'#4b416e');
   if(wrap(n,count)%7===0){
    rect(x+w/2,roof-12,1,12,'#433964');lamp(x+w/2,roof-12,pink,2,.56)
   }
   for(let j=roof+3;j<h;j+=5){
    if(rand()<.55)rect(x+2,j,2+rand()*(w-5),1,rand()>.56?'#ffba93ba':'#96aeef90')
   }
   if(k&&n%4===0)rect(x+1,roof+3,1,max(0,h-roof-8),ports[i].col+'a1')
  }
 }
 const ground=c.createLinearGradient(0,h,0,vh);
 ground.addColorStop(0,'#444a73');ground.addColorStop(.33,'#20294c');ground.addColorStop(1,'#0c1128');
 rect(left,h,width,vh+margin-h,ground);
 if(high>0)seatGround(cam,margin);
 const haze=c.createLinearGradient(0,h-21,0,h+14+high*62);
 haze.addColorStop(0,'#ae497800');haze.addColorStop(.2,'#ed818737');
 haze.addColorStop(21/(35+high*62),'#765384');haze.addColorStop(1,'#42376a00');
 rect(left,h-21,width,35+high*62,haze)
}
function windowPavement(cam,p,i){
 const {horizon:h,height:high}=cam;
 // On the ground, use the same world axes for the concrete joints and paint.
 // Clip the near end before projecting instead of sliding a flat overlay.
 function stripe(x,y,u,v,col,size){
  const a=(x-cam.x)*cam.dx+(y-cam.y)*cam.dy,b=(u-cam.x)*cam.dx+(v-cam.y)*cam.dy;
  if(max(a,b)<1)return;
  const t=a<1?(a-1)/(a-b):0,q=b<1?(a-1)/(a-b):1;
  const start=seatProject(cam,avLerp(x,u,t),avLerp(y,v,t)),end=seatProject(cam,avLerp(x,u,q),avLerp(y,v,q));
  if(!start||!end)return;
  line(start.x,start.y,end.x,end.y,col,size)
 }
 c.save();
 if(high<1){
  c.globalAlpha=1-high;
  const x=floor(cam.x/84)*84,y=floor(cam.y/84)*84;
  for(let k=-8;k<=8;k++){
   stripe(x+k*84,y-780,x+k*84,y+780,'#1115319c',.85);
   stripe(x-780,y+k*84,x+780,y+k*84,'#1115319c',.85)
  }
  const port=ports[i],u=i?port.x:AX,v=i?port.y+105:AY-265;
  stripe(u-1150,v,u+1150,v,'#e3944f',2);
  stripe(u-1150,v+4,u+1150,v+4,'#e3944f',1)
 }
 c.restore();
 const wet=airWeather(p);
 function groundLamp(x,y,tone){
  const q=seatProject(cam,x,y);
  if(!q||q.x< -30||q.x>vw+30||q.y>vh+30||q.depth>2550)return;
  const s=clamp(q.scale*1.63,.88,4.2);
  if(s<1.38){rect(q.x,q.y,1,1,tone);return}
  rect(q.x-s*.86,q.y-s*.55,s*1.96,s*.71,ink);
  lamp(q.x,q.y-s*.7,tone,s,.73);
  if(wet>.03&&high<1){
   c.save();c.globalAlpha=wet*(1-high)*.64;
   for(let j=1;j<=6;j++){
    rect(q.x+sin(j*3+x)*1.5,q.y+j*j*.27*s,s*.95+cos(j),1+s*.44,tone);
    c.globalAlpha*=.78
   }
   c.restore()
  }
 }
 for(const [x,y,len] of runwayStrips()){
  if(abs(p.x-x)>len+2600||abs(p.y-y)>2690)continue;
  for(let d of [-1,1]){
   const v=y+65*d;
   if(high<1)stripe(x-len,v,x+len,v,'#abb8ca',1);
   for(let j=-len;j<=len;j+=48)groundLamp(x+j,v,abs(j)>len-176?pink:'#70ccff')
  }
  if(high<1)for(let j=-len+110;j<len-160;j+=72)stripe(x+j,y,x+j+38,y,'#dcdcf0',2.2)
 }
 const port=ports[i],x=i?port.x:AX,y=i?port.y:AY;
 if(abs(p.x-x)<2150&&abs(p.y-y)<1720){
  for(const [v,col] of [[i?100:-255,gold],[i?157:-199,'#62cbff'],[i?-87:-490,'#58a1ff']]){
   const limit=i?865:1540;
   for(let j=-limit;j<=limit;j+=53)groundLamp(x+j,y+v,col)
  }
 }
}
// The gate faces run along the terminal, so each column has a different
// depth on a turn. Project short strips of the facade using the same camera
// as its roof. Text reads normally from either side of the runway.
const gateFaces=new Map();
function seatGate(cam,port,gate,x,y){
 const key=port.code+gate+!!data.rain;
 if(!gateFaces.has(key)){
  const face=surface(896,254),dest=c;
  c=face.getContext('2d');c.scale(2,2);c.translate(224,102);
  windowTerminal(port,gate);c=dest;gateFaces.set(key,face)
 }
 const face=gateFaces.get(key),dir=cam.y<y?-1:1;
 const front=y+(dir>0?118:0),back=y+(dir>0?0:118);
 const project=(u,v,z=0)=>seatProject(cam,x+dir*u,v,z);
 const a=project(-224,front),b=project(224,front);
 if(!a&&!b)return;
 const left=project(-224,back,65),right=project(224,back,65);
 if(left&&right&&a&&b){
  const u=project(-224,front,65),v=project(224,front,65);
  if(left.x<u.x)poly([left.x,left.y,u.x,u.y,u.x,a.y,left.x,left.y+65*left.scale],'#181938');
  if(right.x>v.x)poly([right.x,right.y,v.x,v.y,v.x,b.y,right.x,right.y+65*right.scale],'#181938');
  if(cam.eye>65){
   poly([left.x,left.y,right.x,right.y,v.x,v.y,u.x,u.y],'#35385d');
   line(left.x,left.y,right.x,right.y,port.col,.8);
   for(let j=-210;j<220;j+=49){
    const l=project(j,front,65),r=project(j,back,65);
    line(l.x,l.y,r.x,r.y,'#202641',1)
   }
  }
 }
 const strips=abs(cam.dx)<.002?1:112;
 let from=a;
 for(let j=1;j<=strips;j++){
  const to=project(448*j/strips-224,front);
  if(from&&to&&to.x> -34&&from.x<vw+34&&from.x<to.x){
   const w=to.x-from.x,scale=(from.scale+to.scale)*.5;
   const slope=(to.y-from.y-45*(to.scale-from.scale))/w;
   c.save();c.transform(1,slope,0,scale,from.x,from.y+45*(scale-from.scale));
   c.drawImage(face,(j-1)*896/strips,0,896/strips,254,0,-102,w+.48,127);c.restore()
  }
  from=to
 }
}
function seatBlock(cam,b){
 const {x,y,w,h,top,col}=b;
 const corners=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(([u,v])=>seatProject(cam,u,v,top));
 if(corners.some(q=>!q))return;
 const [a,d,e,f]=corners;
 function facade(l,r,length,shade){
  const n=prng(237+floor(x*31+y*71));
  poly([l.x,l.y,r.x,r.y,r.x,r.y+r.scale*top,l.x,l.y+l.scale*top],shade);
  line(l.x,l.y,r.x,r.y,col,min(2,.8+l.scale));
  // Keep the same lit windows as the plane turns past this wall.
  const count=clamp(round(length/20),2,18);
  const panel=abs(l.x-r.x)/count;
  if(panel<1)return;
  for(let i=0;i<count;i++){
   const t=(i+.5)/count,u=avLerp(l.x,r.x,t),v=avLerp(l.y,r.y,t),scale=avLerp(l.scale,r.scale,t);
   for(let j=12;j<top-4;j+=16)if(n()>.47)rect(u,v+j*scale,max(1,min(panel*.47,scale*7)),max(1,scale*3),n()>.65?col:'#f7b478')
  }
 }
 if(cam.x<x)facade(a,f,h,'#171734');else if(cam.x>x+w)facade(d,e,h,'#171734');
 if(cam.y<y)facade(a,d,w,'#0f1028');else if(cam.y>y+h)facade(f,e,w,'#0f1028');
 if(cam.eye>top){
  poly([a.x,a.y,d.x,d.y,e.x,e.y,f.x,f.y],'#333453');
  line(a.x,a.y,d.x,d.y,'#585783',1);
  line(f.x,f.y,e.x,e.y,col,.75);
  const mid=seatProject(cam,x+w*.5,y+h*.5,top);
  rect(mid.x-w*mid.scale*.09,mid.y-1,w*mid.scale*.17,max(1,mid.scale*6),'#1c1c38')
 }
}
function windowLandmarks(cam,p){
 const objects=[];
 function add(x,y,width,paint,world=false){
  const q=seatProject(cam,x,y);
  if(!q||q.x< -44-width*q.scale||q.x>vw+44+width*q.scale)return;
  objects.push({...q,paint,world})
 }
 for(const [i,port] of ports.slice(0,4).entries()){
  const x=i?port.x-200:AX,y=i?port.y+198:AY-157;
  if(dist(port,p)>5300)continue;
  for(const j of i?[0]:[-1,0,1]){
   add(x+j*562,y+59,335,()=>seatGate(cam,port,j<0?2:j>0?3:1,x+j*562,y),true)
  }
  add(i?port.x+111:AX+871,i?y+63:AY-223,28,()=>{
   rect(-7,-94,14,94,'#171938');rect(-3,-93,4,91,'#575485');
   rect(-1,-130,2,34,'#1c2041');lamp(0,-130,pink,3,.44+.34*cos(T*3));
   poly([-22,-107,22,-107,15,-87,-15,-87],ink);rect(-24,-108,48,3,port.col);
   for(let x=-17;x<19;x+=6)rect(x,-102,4,8,'#6be3f8');
   rect(-13,-85,26,2,pink);glow(0,-101,37,port.col,.27)
  });
  if(p.z<85&&dist(port,p)<1600){
   const u=wrap(airClock*23+460,1040)-520;
   add(x+u,y-50,93,()=>{
    // The tug drives toward +X. Its trailers follow the projected road.
    const front=seatProject(cam,x+u+1,y-50),back=seatProject(cam,x+u,y-50);
    c.scale(front&&front.x<back.x?-1:1,1);
    for(let j=0;j<3;j++){
     const v=-33*j;
     rect(v-19,-4,33,3,ink);rect(v-14,-9,28,8,j?'#8f91ae':'#eb9b40');
     for(const d of [-8,8]){circ(v+d,-1,4,ink);circ(v+d,-1,2,'#616979')}
     if(!j){rect(v-8,-20,15,12,ink);rect(v-6,-18,11,8,'#32a6c1');lamp(v+13,-7,white,3);lamp(v,-21,gold,3,.6+.36*sin(T*14))}
     else for(let j=0;j<4;j++)rect(v-13+j*7,-14,6,8,['#343859',pink,'#d7c8ac','#2d81bd'][j])
    }
   })
  }
 }
 // The flight map supplies each district's actual footprint and height.
 // Draw back-to-front, with the roofs becoming visible above the skyline.
 for(const b of airStructures){
  if(b.type==='terminal'||b.type==='tower')continue;
  add(b.x+b.w/2,b.y+b.h/2,max(b.w,b.h),()=>seatBlock(cam,b),true)
 }
 objects.sort((a,b)=>b.depth-a.depth);
 for(const q of objects){
  c.save();
  c.globalAlpha=eased(q.depth/70)*eased((5100-q.depth)/3300)*(1-.18*cam.height);
  if(!q.world){c.translate(round(q.x),round(q.y));c.scale(q.scale,q.scale)}
  q.paint();c.restore()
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
 rect(-147,-86,133,21,ink);rect(-146,-85,131,2,col);
 label(port.code+'  /  NIGHT AIR',-80,-80,1.05,white,'center');
 glow(-80,-80,50,col,.16);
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
function seatWing(p,cam){
 const {side,row,height}=cam,flight=eased(p.z/32),thrust=clamp(p.s/p.m.top,0,1);
 const flex=sin(airClock*3.1)*(.14+flight*.71)+sin(airClock*17)*thrust*.39;
 const end=163-flight*21-thrust*6+flex;
 const col=p.m.col,light=wingLight(side),strobe=wrap(airClock*1.1,1)<.068;
 const span=min(1.23,vw/512),sweep=p.type===0?.34:p.type===3?.48:p.type===4?.65:1;
 // The wing belongs to the cabin. It flexes under load but doesn't rotate
 // with the ground, and a row aft of the wing sees more of its trailing edge.
 avLocal(vw/2+side*row*span*66,end,()=>{
  c.scale(span*side,1);
  const root=vh-end+28,tip=107*sweep-row*31;
  const leading=t=>avLerp(tip-21,-184+row*58,t);
  const trailing=t=>avLerp(tip+21,67+row*47,t);
  const point=(u,t)=>[avLerp(leading(t),trailing(t),u),root*t];
  function panel(a,b,u,v,tone){
   poly([...point(a,u),...point(b,u),...point(b,v),...point(a,v)],tone)
  }
  const metal=c.createLinearGradient(0,0,0,root);
  for(const [t,tone] of [[0,'#e5e9ff'],[.14,'#bfc4ee'],[.42,'#868dbd'],[.76,'#56608f'],[1,'#343862']])metal.addColorStop(t,tone);
  const flap=(1-height)*(.02+thrust*.12);
  panel(0,1+flap,0,1,'#101229');
  panel(.025,.972+flap,.012,1,metal);
  panel(.044,.144,.012,1,'#dfeaffb5');panel(.152,.163,0,1,'#454e69');
  panel(.745,.766,.032,1,'#35375b');panel(.784,.94,.06,1,'#44487064');
  panel(.948,.974+flap,0,1,'#303353');
  if(flap>.027)panel(.984,.99+flap,.41,1,'#9b9dcc');
  for(const t of [.09,.18,.31,.47,.68,.85]){
   line(...point(.055,t),...point(.99+flap,t),'#474d73',1);
   line(...point(.07,t+.009),...point(.95+flap,t+.009),'#ebf3ff7a',1);
   for(let j=0;j<7;j++)rect(...point(.18+j*.08,t+.021),1,1,'#343d65')
  }
  for(const t of [.22,.49,.73]){
   panel(.56,.71,t,t+.065,'#424d794a');panel(.60,.67,t+.012,t+.024,'#363e63')
  }
  // Lift dumpers rise on the landing roll and settle before the taxi turn.
  const lift=p.phase==='BRAKING'?eased((136-p.s)/19)*eased((p.s-54)/32):0;
  for(const t of [.31,.47,.68]){
   const far=t===.31?.46:t===.47?.67:.85;
   panel(.77,.925,t+.012,far,'#202344');
   const a=point(.77,t+.012),b=point(.92,t+.012),d=point(.92,far),e=point(.77,far);
   b[1]-=lift*(5+14*t);d[1]-=lift*(5+14*far);
   poly([...a,...b,...d,...e],lift>.025?'#6c73a3':'#8084aa');
   line(...b,...d,'#c7cbea',1)
  }
  panel(.23,.248,.18,.61,'#fff2cd8a');panel(.24,.48,.60,.61,'#fff2cd8a');
  panel(.028,.22,.034,.063,col);
  avLocal(tip,0,()=>{
   poly([-23,4,22,-37,37,-39,28,2,17,6],'#171921');
   poly([-19,2,23,-35,35,-37,26,0],col);
   poly([23,-35,35,-37,29,-29,12,-24],'#fffbf277');
   poly([-19,1,25,-5,25,0,-12,4],'#54537a');
   lamp(33,-35,strobe?white:light,3,.83);
   glow(21,-22,27,strobe?white:light,strobe?.49:.19);
   glow(-4,10,37,light,.12)
  });
  const flash=wrap(airClock*1.1+.19,1);
  if(flash<.13)panel(.15,.83,.03,1,'rgba(255,29,79,'+(.22*(1-flash/.13))+')')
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
 const cam=seatCamera(p);
 const i=ports.slice(0,4).reduce((a,b,j)=>dist(p,b)<dist(p,ports[a])?j:a,0);
 const margin=Math.ceil(max(vw,vh)*abs(cam.tilt)*.61)+5;
 c.save();c.translate(vw/2,cam.horizon);c.rotate(cam.tilt);c.translate(-vw/2,-cam.horizon);
 seatSky(cam,p,i,margin);seatLightning();
 windowPavement(cam,p,i);
 windowLandmarks(cam,p);
 // Thin drifting cloud banks below the aircraft. Their apparent motion
 // follows the same sightline as landmarks instead of the HUD's map axes.
 const cover=eased((p.z-105)/118);
 if(cover>0){
  // Sample a drifting world grid. Rotating the view doesn't drag the
  // clouds around the aircraft or teleport them across the window.
  const wind=airClock*3.2,col=floor((cam.x-wind)/520),row=floor(cam.y/520);
  for(let i=col-7;i<=col+7;i++)for(let j=row-7;j<=row+7;j++){
   const r=prng(88131+i*2671+j*5089);
   if(r()<.3)continue;
   const q=seatProject(cam,(i+r())*520+wind,(j+r())*520,86+r()*89);
   if(!q||q.x<-220||q.x>vw+220||q.y>vh+105||q.depth>3500)continue;
   const size=min(2.4,q.scale*6);
   const opacity=cover*eased((3500-q.depth)/1100)*(.052+r()*.078);
   c.save();c.translate(q.x,q.y);c.scale(3.9*size,size);
   for(let n=0;n<6;n++)glow(n*7-18,r()*7-3,6+8*r(),'#afa9fe',opacity);
   c.restore()
  }
 }
 c.restore();
 seatWing(p,cam);
 const rain=['RAIN','DOWNPOUR','STORM'].includes(weather())?airWeather(p)*(1-cam.height*.85):0;
 if(weather()==='SNOW'&&cam.height<.8)precipitation(0,0,vw,vh,cam.side*av.travel);
 if(rain>.015){
  c.save();c.globalAlpha=.7*rain;
  const travel=av.travel||0;
  for(let j=0;j<89;j++){
   const v=wrap(airClock*(1+j%4)+j*61,vh);
   const u=wrap(j*79+cam.side*(travel*(.016+.002*(j%8))+v*.13),vw);
   line(u,v,u-cam.side*(1+p.s*.024),v-3,'#b2dafa99',1);rect(u,v,1,1,white)
  }
  c.restore()
 }
 windowRim()
}
function cabinSurround(p){
 const high=viewFromSeat(p.z);
 rect(0,0,vw,vh,'#252c49');
 if(high>0){
  // Looking down on the aisle, the nose is always on the right.
  const dx=cos(p.a),dy=sin(p.a);
  seatGround({x:p.x,y:p.y,horizon:0,height:high,rx:dx,ry:dy,dx:-dy,dy:dx,overhead:3+p.z*.012},0)
 }
 if(high<1){
  c.save();c.globalAlpha=1-high;
  for(let j=0;j<=vw/106+1;j++){
   const x=j*106-wrap(av.travel||0,106);
   rect(x,0,2,vh,'#151931');rect(x+11,19,64,3,'#ddbf75');rect(x+31,vh-26,65,3,'#c7c7db');
   lamp(x+12,vh-17,'#55bcff',5)
  }
  c.restore()
 }
}

