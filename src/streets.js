// Static street tiles are drawn once, as the camera approaches a district.
function seal(x,y,r,col){
 circ(x,y,r,ink);c.strokeStyle=col;c.lineWidth=2;c.stroke();
 poly([x-r*.72,y-r*.44,x-r*.28,y-r*.44,x,y+r*.07,x+r*.28,y-r*.44,x+r*.72,y-r*.44,x,y+r*.74],col);
 rect(x-2,y-r*.66,4,r*.39,col)
}
function reflection(x,y,w,h,tone,R){
 for(let j=0;j<w*1.35;j++)rect(x+R()*w-7,y+R()*h,2+R()*17,1,tone+(j%3?'22':'53'));
 glow(x+w/2,y+5,73,tone,.22)
}
function avenue(x,y,len,vertical,R){
 c.save();c.translate(x,y);if(vertical)c.rotate(Math.PI*.5);
 rect(0,-54,len,108,'#131630');
 rect(0,-46,len,92,'#0c1026');
 for(let s of [-1,1]){
  rect(0,s*51,len,3,'#635a84');rect(0,s*44,len,1,'#71688b');
  for(let i=0;i<len;i+=15)rect(i,s*51,1,3,'#161937');
  for(let i=15;i<len;i+=145){
   rect(i,s*47,22,2,'#326985');rect(i,s*47,14,1,'#87d8d0');
   glow(i+9,s*47,21,'#00aaff',.25)
  }
  for(let i=0;i<len;i+=60)rect(i,s,27,1,'#b59265');
  for(let i=0;i<len*1.4;i++){
   const k=i%6===1?1:0;rect(R()*len,s*R()*44,k?12:3,1,R()>.4?'#8185b51c':'#06042372')
  }
 }
 c.restore()
}
function junction(x,y,R){
 rect(x-54,y-54,108,108,'#0d1127');
 for(let j=0;j<4;j++){
  c.save();c.translate(x,y);c.rotate(j*Math.PI/2);
  for(let u=-38;u<39;u+=10){
   rect(u,52,6,20,'#736d8c');rect(u,52,5,1,'#a2a3ae');rect(u+1,54+R()*16,3,1,'#393849')
  }
  rect(-44,76,43,2,'#b3a5a9');
  rect(57,57,9,10,ink);tube(58,57,7,3,j%2?pink:aqua);
  c.restore()
 }
}
function rooftop(b,z,R){
 const {x,y,w,h,kind}=b,col=kind==='market'?z.color:kind==='ministry'?pink:[z.color,'#ff315b','#00e6ea','#899cff','#f28350'][floor(R()*5)];
 const face=min(h-14,kind==='market'?105:58);
 const mid=y+h-face;
 rect(x+10,y+16,w+8,h+9,'#03041e84');
 rect(x-3,y-3,w+6,h+7,ink);
 bevel(x,y,w,h,'#756996','#282342');
 bevel(x+4,y+5,w-8,h-face-7,'#594e77','#171630');
 for(let v=y+9;v<mid-8;v+=13){
  rect(x+8,v,w-16,1,'#302948');
  for(let i=0;i<w/23;i++)rect(x+7+R()*(w-22),v+R()*8,8,2,'#41376566')
 }
 for(let i=x+21;i<x+w-20;i+=34)if(h-face>45){
  const v=mid-26;
  bevel(i-14,v-15,29,30,'#686897','#363653');circ(i,v,11,ink);
  for(let a=0;a<6;a++){const r=a*TAU/6;line(i,v,i+cos(r)*10,v+sin(r)*10,'#444573',3)}
  circ(i,v,2,'#706c9a')
 }
 if(h-face>80){
  const y1=y+27;
  for(let j=0;j<4;j++)rect(x+10,y1+j*6,w-20,4,'#0a0c24');
  for(let j=x+20;j<x+w-10;j+=35)rect(j,y1-4,2,29,'#47426a');
  tube(x+5,y+5,3,h-face-9,col);tube(x+w-8,y+5,3,h-face-9,col)
 }
 if(h-face>150){
  const mx=x+w*.5,my=y+80;
  circ(mx,my,35,'#312445');circ(mx,my,32,'#130d2d');
  for(let j=0;j<5;j++)rect(mx-24,my-14+6*j,48,3,col+'83');
  label('V',mx,my-18,5,white,'center',1)
 }
 rect(x,mid,w,face,'#171630');
 for(let i=x+3;i<x+w-16;i+=24){
  for(let v=mid+5;v<y+h-22;v+=33){
   const on=R()<.69,t=on?col:'#4a436c',hh=min(31,y+h-v-3);
   bevel(i,v,21,hh,'#635077','#080b24');
   rect(i+2,v+2,17,hh-7,t+'93');rect(i+2,v+3,4,hh-7,t+'74');
   for(let j=4;j<hh-4;j+=4)rect(i+2,v+j,18,1,'#0804245a');
   rect(i+9,v+2,2,hh-6,ink);rect(i+3,v+hh-6,4,1,milk);
   if(on)glow(i+8,v+15,20,t,.19)
  }
 }
 tube(x+1,y+h-4,w-2,3,col);
 reflection(x+2,y+h,w-8,55,col,R);
 const mx=x+w/2,my=y+h-47;
 const txt=b.title||addresses[b.seed%addresses.length];
 if(w>75){
  const size=kind==='market'?1.65:1;
  stationSign(mx,my,min(w-10,max(58,txt.length*6*size+19)),'#110e2a','');
  label(txt,mx,my+6-3.5*size,size,col,'center',.18,1);
  for(let d of [-1,1])tube(mx+d*(w/2-4),my+4,2,39,col)
 }
 if(kind==='market'){
  const k=z.shop.x,f=y+h;
  bevel(k-22,f-33,44,33,'#58ccff','#132340');rect(k-16,f-30,31,26,'#087a86');rect(k-13,f-29,9,24,'#094565');
  stationSign(k,f-52,68,'#036d82','+ CLINIC');
  tube(k-20,f-5,40,3,aqua);glow(k,f,66,aqua,.38);
  if(z.i!==0)for(let j=0;j<3;j++){
   const u=x+w-64+j*18;
   bevel(u,f-30,16,30,'#ea93b6','#70224e');rect(u+3,f-25,10,8,ink);rect(u+5,f-23,6,3,gold);rect(u+3,f-12,9,2,pink)
  }
 }
}
function surfaceStop(z,R){
 const s=z.stop,{x,y}=s;
 for(let j=0;j<13;j++){
  rect(x-35,y-30+j*3,70,2,'#998aa061');rect(x-34,y-30+j*3,68,1,'#b1a1b452')
 }
 bevel(x-59,y+4,118,97,'#a8b8da','#171836');
 for(let k=0;k<16;k++){
  const t=125-k*7;
  rect(x-43,y+6+k*5,86,4,'rgb('+t+','+t+','+(t+41)+')')
 }
 for(let d of [-1,1]){
  bevel(x+d*48-6,y+5,13,91,'#6175cb','#213062');tube(x+d*48-1,y+7,3,81,aqua);
  glow(x+d*48,y+24,60,'#235bff',.53)
 }
 for(let k=0;k<4;k++)rect(x-51,y+k*2,102,1,k%2?'#966539':'#ffce46');
 stationSign(x,y+76,110,'#1051b4','U1  /  '+s.name);
 for(let d of [-1,1]){
  bevel(x+d*63-13,y+1,27,30,'#6be8ff',cobalt);
  label('U',x+d*63,y+7,2.4,white,'center',.35);glow(x+d*63,y+10,33,'#1b75ff',.56)
 }
}
function districtTile(z){
 const old=c,R=prng(7842+z.i*335),{x,y}=z;
 z.pavement=surface(DX,DY);c=z.pavement.getContext('2d');c.translate(-x,-y);
 rect(x,y,DX,DY,'#15142f');
 for(let j=0;j<DY;j+=16)for(let k=0;k<DX;k+=30){
  const u=x+k,v=y+j;
  rect(u,v,29,15,R()<.41?'#242442':'#22203e');rect(u,v,28,1,'#414362');
  rect(u+R()*19,v+R()*14,R()*7+1,1,'#05062658')
 }
 for(let k of [0,480,DX])avenue(x+k,y,DY,true,R);
 avenue(x+1080,y+700,580,true,R);
 for(let j of [0,700,DY]){
  avenue(x,y+j,DX,false,R);
  for(let k of [0,480,DX])junction(x+k,y+j,R);
  if(j)junction(x+1080,y+j,R)
 }
 for(let k=0;k<630;k++){
  let u=x+R()*DX,v=y+R()*DY;
  rect(u,v,R()*12,1,R()<.7?'#05081c6a':'#aa91b835');
  if(k%18===0){rect(u,v,5,4,'#baaac676');rect(u,v+1,4,1,ink)}
 }
 for(let j=0;j<5;j++){
  let u=x+384,v=y+115+j*100;
  rect(u,v,57,1,'#e2af6f77');rect(u+56,v,1,38,'#e2af6f77')
 }
 for(let u of [x+559,x+1149,x+1603])for(let v of [y+291,y+789,y+1133]){
  rect(u-5,v-2,9,6,ink);rect(u-3,v-12,5,15,'#443451');tube(u-8,v-15,16,4,z.color);glow(u,v,64,z.color,.4);
  reflection(u-9,v,18,60,z.color,R)
 }
 for(const b of z.structures)rooftop(b,z,R);
 for(const [kind,u,v,w,h] of z.props){
  bevel(u,v,w,h,'#404668',kind==='garden'?'#153038':'#2a2543');
  for(let a of [0,w-45])for(let b of [0,h-45]){
   if(kind==='garden')tree(u+a,v+b,45,45,R);
   else cityProp(kind==='yard'?'crate':'fountain',u+a,v+b,45,45,R)
  }
  glow(u+w/2,v+h/2,80,z.color,.2)
 }
 if(z.stop)surfaceStop(z,R);
 const g=z.gate;
 c.save();c.translate(g.x,g.y);if(z.i===3)c.rotate(-Math.PI/2);
 for(let i=0;i<15;i++)rect(-102+i*7,-26,4,53,'#7970976a');
 for(let d of [-1,1]){tube(-68,d*29,68,3,z.color);glow(-13,d*31,44,z.color,.3)}
 c.restore();
 const l=z.site;
 rect(l.x-5,l.y-5,l.w+10,l.h+10,ink);
 c=old
}
function pedSprite(p){
 const col=coats[p.look],step=sin(p.walk)*3;
 c.save();c.translate(round(p.x),round(p.y));c.rotate(p.a);circ(0,2,9,'#04031cb5');
 for(let d of [-1,1]){
  rect(-5+step*d,d*4-2,11,5,ink);rect(2+step*d,d*4-2,4,4,'#8e7697')
 }
 rect(-6,-8,13,16,ink);rect(-5,-7,11,14,col);rect(-4,-6,2,12,'#150c2c66');
 for(let d of [-1,1]){
  rect(-4-d*step,d*7-2,9,5,ink);rect(-3-d*step,d*7-1,6,3,col);rect(3-d*step,d*7-1,2,3,'#feb88b')
 }
 const hair=['#29102e','#823753','#170f38','#d4c2b9'][p.look%4];
 circ(0,0,6.6,ink);rect(0,-4,6,9,p.look%3?'#da8765':'#89546a');rect(-5,-4,8,9,hair);rect(-2,-5,6,3,hair);
 rect(-4,-3,2,5,col);rect(3,-4,1,7,ink);
 if(p.storyRole)storyCostume(p);
 if(p.umbrella&&data.rain){
  for(let i=0;i<8;i++){
   const a=TAU*i/8;poly([-4,0,-4+cos(a)*13,sin(a)*13,-4+cos(a+.79)*13,sin(a+.79)*13],i%2?col:'#303558')
  }
  circ(-4,0,1.4,white)
 }
 c.restore()
}
function autoSprite(v){
 if(v.model==='BIKE')return bikeSprite(v);
 const col=v.hull===0?'#423656':v.color;
 c.save();c.translate(round(v.x),round(v.y));c.rotate(v.a);
 for(let d of [-1,1]){
  const y=8*d;
  if(!v.hull)continue;
  poly([19,y-2,77,y-13,77,y+13,19,y+2],'#8ce9fc19');
  glow(30,y,35,aqua,.17);glow(-19,y,v.braking?30:19,pink,v.braking?.89:.28)
 }
 rect(-21,-10,44,23,'#04031aad');rect(-21,-10,42,20,ink);
 for(let d of [-1,1])for(let x of [-16,9])rect(x,d*11-2,8,4,ink);
 bevel(-20,-10,41,21,white,col);
 rect(-12,-9,24,17,'#12132a');rect(7,-7,5,14,'#146781');
 for(let y=-6;y<=6;y++)rect(7+(6-abs(y))*.23,y,1,1,'#4e98ab');
 rect(-7,-7,13,14,col);rect(-6,-6,11,2,'#fffada88');
 rect(-18,-7,4,14,'#180b23');rect(-17,-6,1,12,col);
 for(let i=0;i<3;i++)rect(13+i*2,-6,1,11,ink+'65');
 for(let s of [-1,1]){rect(-21,s*7-3,3,6,v.braking?'#fff5b5':v.hull?pink:ink);rect(19,s*7-3,2,5,v.hull?white:ink);rect(3,s*10-1,4,3,col)}
 if(car===v){glow(0,0,29,gold,.17);rect(-3,-6,3,12,ink)}
 vehicleArt(v);
 if(v.braking)rect(-19,-4,2,8,'#ff334d');
 if(v.hull<6){
  const x=round(cos(v.damage)*16),y=round(sin(v.damage)*8);
  for(let j=v.hull;j<6;j++){
   const dx=x+(j*5%7)-3,dy=y+(j*7%5)-2;
   rect(dx-2,dy-1,4,3,'#20162e');rect(dx-1,dy,2,1,'#8497ab')
  }
  if(v.hull<4){line(9,-6,11,0,white);line(11,0,8,4,aqua);line(11,0,15,2,ink)}
 }
 c.restore();
 if(v.hull<3){
  for(let j=0;j<5;j++){
   const f=wrap(T*1.03+j/5,1),x=v.x+15*cos(v.a)+sin(7*f+j)*3-6*f,y=v.y+15*sin(v.a)-25*f;
   c.globalAlpha=(1-f)*.67;circ(x,y,2+6*f,v.hull?'#9ea0bc':'#403d5a')
  }
  c.globalAlpha=1
 }
}
// District-specific shopfronts and the public addresses at the crossings.
function frontage(z){
 const s=z.stop;if(!s)return;
 const x=s.x,y=s.y-94;
 if(!inView({x,y},250))return;
 c.save();c.translate(x,y);
 const col=z.color;
 if(z.i===0||z.i===6){
  for(const a of [-53,69]){
   for(let j=0;j<4;j++){
    const t=wrap(T*.42+j*.25,1);
    c.globalAlpha=(1-t)*.12;circ(a+sin(j*3+t*4)*6,6-t*41,4+t*8,milk)
   }
   c.globalAlpha=1;
   bevel(a-9,3,18,8,'#82759a','#242248');
   for(let k=0;k<4;k++)rect(a-7+4*k,4,2,5,ink)
  }
  for(let j=0;j<12;j++){
   const k=j*9-47;rect(k,-67,6,9,col);rect(k,-63,6,1,white)
  }
 }
 if(z.i===1||z.i===7){
  for(let d of [-1,1]){
   c.beginPath();c.moveTo(-145,-80);c.quadraticCurveTo(-40,-31+10*d,137,-80);c.lineWidth=2;c.strokeStyle=ink;c.stroke()
  }
  for(let a of [-61,64]){rect(a,-62,3,52,ink);tube(a-1,-50,4,29,col)}
 }
 if(z.i===2||z.i===3){
  for(let j=0;j<26;j++){
   const h=4+round(22*abs(sin(j*.21+deck.beat*.4)+cos(j*.34+deck.beat*.73))*.5);
   rect(-78+j*6,-60,4,-h,j%4?col:aqua)
  }
  glow(0,-62,63,col,.23)
 }
 if(z.i===4){
  for(let a of [-27,19,63]){
   const y=-13+sin(2*T+a)*2;
   rect(a-3,y-17,7,26,ink);circ(a,y,7,pink);rect(a-5,y-3,10,6,'#ffb347');rect(a-2,y-6,3,11,milk);glow(a,y,27,rose,.55)
  }
  for(let j=0;j<19;j++)rect(-139+wrap(55*j-12*T,288),wrap(33*j+20*T,140)-35,3,1,j%2?'#ff88c4':milk)
 }
 if(z.i===5)for(let k=0;k<132;k++)rect(k-62,-14+6*sin(k*.11+2*T),1,3,k%3?col:aqua);
 c.restore()
}
// Ministry transmission. The same 94 x 62 LED panel feeds the street display
// by Redline and its double-size counterpart on the Axiom intake building.
const rusherPanels=[];
function rusherPortrait(){
 const black='#060711',shadow='#211531',slate='#252745',edge='#525674',
       sun='#ffdf31',amber='#ff9f0e',rust='#c24c14',lemon='#fff782';
 // Upturned jacket collar, quilted shoulders and asymmetric lapels.
 poly([0,58,1,44,5,39,12,36,9,28,30,30,36,27,34,37,42,45,43,58],black);
 poly([26,38,34,31,33,38,40,44,42,58,32,58],amber);
 poly([29,38,35,29,34,36,30,44],lemon);
 poly([30,43,34,38,36,44,33,47,38,58,32,58],rust);
 poly([0,58,1,46,5,40,14,37,22,44,20,58],rust);
 poly([0,58,2,45,6,40,13,39,18,45,12,50,10,58],sun);
 poly([0,54,4,43,9,40,6,44],lemon);
 poly([11,58,13,50,18,45,21,49,19,58],amber);
 poly([15,40,9,30,9,27,16,30,28,46,28,58,22,58],black);
 poly([10,28,17,31,28,47,17,41],sun);
 poly([11,29,21,36,28,46,16,34],lemon);
 poly([17,43,26,48,21,56],sun);
 poly([1,50,12,53,11,56,1,54],black);
 poly([2,55,10,57,9,58,1,57],milk);
 poly([30,58,29,47,32,42,32,54],amber);
 rect(23,49,2,2,black);rect(14,35,2,2,rust);
 // Black full-face helmet, recessed chin guard and pink rim light.
 poly([7,20,8,14,12,7,18,4,26,4,33,7,37,14,37,24,35,26,36,33,32,39,25,38,17,34,10,30],black);
 poly([7,21,8,13,13,6,19,3,26,3,31,5,18,5,11,12], '#ffd1c2');
 poly([8,22,9,13,14,7,22,5,31,6,19,9,14,15,12,26],slate);
 poly([8,24,8,15,12,10,10,19,12,28],pink);
 poly([12,11,17,6,24,5,20,7,15,12],edge);
 poly([19,10,24,6,31,7,35,12,32,10,26,9],slate);
 poly([15,14,21,11,33,11,36,14,28,13,19,16],edge);
 poly([22,29,30,31,35,27,35,32,32,36,26,35],slate);
 poly([23,31,27,33,31,34,33,32,32,36,26,36],black);
 rect(14,18,4,9,slate);rect(13,20,6,5,edge);rect(14,20,4,4,black);
 rect(13,20,1,3,pink);rect(15,21,1,2,rose);
 poly([13,27,18,25,26,34,22,33],shadow);
 rect(27,30,4,1,black);rect(28,32,3,1,black);
 // The turquoise slit bends round the visor, just like the street sprite.
 poly([18,17,27,15,36,15,38,18,36,25,28,27,22,24], '#073149');
 poly([18,17,26,15,36,15,38,18,36,21,34,18,25,19,21,22], '#00c6ed');
 poly([20,17,27,15,36,15,37,17,29,17,23,19],aqua);
 rect(27,15,8,1,white);rect(22,17,4,1,white);
 poly([30,18,33,18,29,24,27,24], '#116583');
 rect(32,25,4,1,'#117497');rect(34,24,2,1,aqua);
 rect(34,34,1,2,aqua);rect(32,37,2,1,'#4e7596');
 glow(29,17,11,'#07efff',.22)
}
function rusherPanel(open){
 const key=Number(open);
 if(rusherPanels[key])return rusherPanels[key];
 const old=c,panel=surface(94,62),red='#ff304e',accent=open?aqua:red;
 c=panel.getContext('2d');
 bevel(0,0,94,62,'#837998','#28243a');rect(2,2,90,57,'#0e091b');
 rect(3,3,41,55,open?'#09586c':'#af143b');
 c.save();c.beginPath();c.rect(3,3,41,55);c.clip();c.translate(2,2);
 for(let i=0;i<60;i+=5)rect(1,i,42,1,'#160e3680');
 circ(23,22,20,accent);rusherPortrait();c.restore();
 for(const x of [4,43])for(const y of [4,56]){
  rect(x,y,x===4?5:-5,1,white);rect(x,y,1,y===4?4:-4,white)
 }
 for(let x=48;x<90;x+=5)poly([x,8,x+2,4,x+5,4,x+3,8],accent);
 c.save();c.translate(69,11);c.scale(1,2);
 label(open?'ON AIR':'WANTED',0,0,1,open?aqua:'#ff5364','center',.61,2);c.restore();
 label('VOID',68,29,1,white,'center',0,2);
 label('RUSHER',68,39,1,white,'center',0,2);
 rect(47,49,43,8,accent);label(open?'89.9 FM':'VOSS #1',69,50,1,ink,'center',0,1);
 for(let j=4;j<57;j+=2)rect(3,j,88,1,'#0a032022');
 rect(4,59,86,1,accent);c=old;
 return rusherPanels[key]=panel
}
function wantedScreen(x,y,open,size=1){
 const accent=open?aqua:'#ff204a';
 c.save();c.translate(x,y);c.scale(size,size);
 glow(49,33,76,accent,.25);
 c.imageSmoothingEnabled=false;c.drawImage(rusherPanel(open),0,0);
 if(!open&&reputation()){rect(4,44,86,10,ink);label('BOUNTY '+reputation()*10+' CR',46,46,.84,gold,'center')}
 const scan=floor(wrap(T*14,71));
 if(scan<55)rect(3,3+scan,88,1,'#fffada39');
 glow(66,17,25,accent,.12+.04*sin(T*3));glow(30,19,10,aqua,.12);
 c.restore()
}
function signs(z){
 if(z.i===0&&inView(z.stop,235))wantedScreen(z.stop.x+45,z.stop.y-161,free(z));
 // Keep the approach to both underground ramps unobstructed.
 const x=z.x+568,y=z.y+(z.i===0||z.i===4?462:652);
 if(inView({x,y},120)){
  bevel(x-1,y-48,4,49,'#76668a','#282743');
  stationSign(x,y-48,98,'#191234',z.name,z.color);
  stationSign(x,y-32,100,'#111430',z.i===8?'MINISTRY  ↑':'<  U1   /   '+pad(z.i+1),aqua);
  glow(x,y-42,44,z.color,.27)
 }
 // Roadside screens run filmed messages until the local signal is freed.
 const ad=z.structures.find(b=>b.x-z.x>=1184&&b.y-z.y<844&&b.y-z.y>794&&b.w>256);
 if(!ad)return;
 const q={x:ad.x+86,y:ad.y+44};
 if(!inView(q,144))return;
 const open=free(z),col=open?aqua:pink;
 c.save();c.translate(q.x,q.y);
 rect(-6,16,12,15,'#2d2850');bevel(-62,-32,127,59,col,ink);
 if(open){
  for(let j=0;j<18;j++)rect(-55+j*6,5,4,-3-abs(sin(T*2+j*.25)+cos(T*6+j*.4))*12,aqua);
  label('YOU ARE ON AIR',0,11,1,white,'center')
 }else{
  c.save();c.translate(-59,-27);c.scale(.53,.53);
  portrait({look:6},0,0);c.restore();
  label('VOSS',20,-17,2.1,col,'center');label('ONE VOICE',21,7,1,milk,'center')
 }
 rect(-59,-30+wrap(T*19,54),120,2,'#fec3d84f');glow(0,0,66,col,.15);c.restore()
}
