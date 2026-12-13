// Pixel art drawn at the game's native resolution. Static art is baked once
// per floor. Only the tiny lights, moving water and doors animate at runtime.
function bespoke(kind,x,y,w,h,R){
 if(!level?.units||['table','bar','pool','server','sofa','booth','rack','speaker','plant','seat','bench','crate','pillar'].includes(kind))return false;
 const unit=level.units.find(r=>inside({x:x+w/2,y:y+h/2},r));
 const col=unit?.color||level.b.tone,shade='#10132b',cream='#ffe4b4',metal='#8b90ac',wood='#773a44',steel='#454c69';
 const roll=n=>floor(R()*n),item=()=>roomTones[roll(9)];
 c.save();c.translate(x,y);
 if(h>w){c.translate(w,0);c.rotate(Math.PI/2);[w,h]=[h,w]}
 const a=w/2,b=h/2,t=min(w,h),base=(k,s)=>rect(k,k,w-2*k,h-2*k,s);
 const knob=(i,j,s)=>{circ(i+1,j+1,3,ink);circ(i,j,2,s);rect(i-1,j-1,2,1,white)};
 const discs=(i,j,r,s)=>{for(const [d,color] of [[1,s],[.83,ink],[.7,steel],[.52,shade],[.27,s]])circ(i,j,r*d,color)};
 const keypad=(i,j,n)=>{for(let k=0;k<n;k++)for(let q=0;q<3;q++)rect(i+3*k,j+3*q,2,2,q===2?metal:cream)};
 const pot=(i,j,r,s)=>{circ(i,j,r+2,'#170f23');circ(i,j,r+1,cream);circ(i,j,r,s);rect(i-r*.65,j-r*.6,r*.77,1,white)};
 base(0,ink);base(2,steel);base(3,shade);rect(2,1,w-4,1,col);
 switch(kind){
 case 'duvet':case 'cot':{
  const sheet=kind==='cot'?'#86cbcb':col;
  base(2,wood);base(4,'#e1dded');rect(4,4,8,h-8,'#926378');
  for(const yy of [6,b+1]){
   rect(8,yy+1,15,b-7,'#998aaa');rect(9,yy,13,b-9,'#fff0dd');rect(11,yy+3,1,b-17,'#e3c9cc')
  }
  rect(26,3,w-29,h-6,sheet);rect(31,3,w-35,h-6,'#2616366b');
  switch(unit.seed%5){
   case 0: for(let i=37;i<w-3;i+=8)rect(i,5,3,h-10,sheet+'78');break;
   case 1: for(let u=34;u<w-8;u+=10)for(let v=8;v<h-5;v+=10)poly([u,v-4,u+4,v,u,v+4,u-4,v],sheet+'9b');break;
   case 2: rect(31,b-7,w-34,14,sheet);rect(31,b-2,w-34,5,cream);break;
   case 3: for(let v=10;v<h-6;v+=8)rect(31,v,w-36,2,cream+'7a');break;
   case 4: for(let i=0;i<20;i++)circ(34+roll(w-39),8+roll(h-18),2,sheet+'87')
  }
  rect(26,5,4,h-10,white);rect(3,h-8,w-6,5,'#1413346b');rect(w-9,3,3,h-6,cream);
  if(kind==='cot'){rect(w-21,b-2,12,4,pink);rect(w-17,b-6,4,12,pink)}
  else{rect(w-25,b+5,13,9,cream);rect(w-24,b+10,11,1,'#907272');knob(w-18,b+9,pink)}
  break}
 case 'keys':case 'desk':case 'charts':case 'books':case 'loom':case 'tools':{
  base(2,'#c27b61');base(4,wood);for(let i=8;i<h-4;i+=5)rect(4,i,w-8,1,'#935354');
  if(kind==='desk'||kind==='keys'){
   rect(6,6,w-12,11,ink);rect(9,8,w-18,6,'#137881');
   for(let j=12;j<w-15;j+=5)rect(j,9,3,1,aqua);
   keypad(8,20,7);rect(w-18,21,9,9,cream);rect(w-17,23,6,1,pink);
   if(kind==='keys')for(let j=8;j<w-6;j+=9){knob(j,h-14,gold);rect(j,h-12,2,6,gold)}
   glow(a,11,19,aqua,.23)
  }else if(kind==='tools'){
   for(let j=8;j<w-6;j+=9){
    const l=7+roll(6);rect(j,l,3,h-l-8,metal);rect(j-1,h-19,5,11,item());circ(j+1,l,3,cream);circ(j+1,l-1,2,wood)
   }
  }else if(kind==='loom'){
   rect(9,9,w-18,h-18,shade);for(let j=11;j<w-10;j+=3)rect(j,8,2,h-15,item());
   rect(7,b,w-14,4,cream);rect(a-7,b,14,4,pink)
  }else{
   rect(7,8,w-14,h-16,cream);
   for(let j=10;j<h-9;j+=4){
    rect(10,j,a-13,1,wood);rect(a+3,j,a-15,1,wood)
   }
   rect(a,8,2,h-16,wood);
   if(kind==='charts')for(let j=0;j<6;j++)line(10+roll(w-20),10+roll(h-20),10+roll(w-20),10+roll(h-20),j%2?pink:'#159caa',1.5);
   knob(w-11,9,col)
  }
  break}
 case 'arcade':case 'claw':{
  const n=kind==='claw'?1:2;
  for(let j=0;j<n;j++){
   const k=j*w/n,l=w/n;
   rect(k+1,1,l-2,h-2,ink);rect(k+3,3,l-6,4,j?gold:col);rect(k+3,8,l-6,h-19,'#193255');
   if(n===2){for(let q=0;q<17;q++)rect(k+5+roll(l-11),10+roll(max(1,h-24)),2,2,item())}
   else{for(let q=0;q<14;q++)circ(k+7+roll(l-14),h-15-roll(max(1,h*.24)),3,item());line(a,8,a,b-3,white,1);line(a,b-3,a+6,b+2,white,2);line(a,b-3,a-6,b+2,white,2)}
   rect(k+3,h-11,l-6,8,steel);knob(k+8,h-8,pink);knob(k+l-8,h-8,gold);glow(k+l/2,9,26,col,.39)
  }break}
 case 'teaTray':case 'ramen':case 'stove':case 'drinks':case 'market':{
  base(2,'#cd8761');base(4,'#75463b');for(let j=5;j<h-5;j+=4)rect(5,j,w-10,1,'#8a5043');
  if(kind==='teaTray'){
   const k=t*.21,s=R()>.5?'#4c8f89':'#af5453';
   circ(a+k,b,k*.63,cream);circ(a+k,b,k*.42,wood);poly([a-k*.5,b-3,a-1.6*k,b-6,a-k*.65,b+5],cream);
   pot(a,b,k,s);circ(a,b,k*.7,'#392438');circ(a,b,k*.59,s);knob(a,b,cream);
   for(const u of [8,w-8])for(const v of h<32?[b]:[9,h-9])pot(u,v,3,'#da802e')
  }else if(kind==='ramen'||kind==='stove'){
   if(kind==='stove'){base(4,metal);for(const j of [a-12,a+12])for(const k of [b-11,b+11])discs(j,k,10,'#ee6d35')}
   else{pot(a,b,t*.34,'#eb8b36');for(let j=0;j<9;j++)line(a-10+roll(7),b-9+roll(19),a+9,b-11+roll(19),cream,2);
    circ(a+7,b-4,5,white);circ(a+7,b-4,3,gold);rect(a-6,b-4,4,3,'#60cc66');
    for(let i of [1,5])line(w-8-i,6,w-15-i,h-6,ink,2)}
  }else{
   for(let j=5;j<w-7;j+=11){
    const color=item();rect(j,4,1,h-8,cream);
    for(let i=8;i<h-5;i+=8)if(kind==='market')knob(j+5,i,color);
    else{rect(j+3,i-3,6,7,ink);rect(j+4,i-4,4,6,color);rect(j+5,i-6,2,3,cream)}
   }
  }break}
 case 'bamboo':case 'leaves':case 'pond':case 'bath':case 'tub':{
  const garden=kind==='leaves'||kind==='bamboo';
  base(2,garden?'#8a5347':'#ead9d4');base(4,garden?'#37273d':'#21637b');
  for(let i=0;i<w*h/45;i++){
   const u=7+roll(w-14),v=7+roll(h-14);
   if(garden||kind==='pond'){
    circ(u,v,4,'#123b42');circ(u-1,v-1,3,['#278065','#25b185','#337554'][roll(3)]);
    if(i%5===1)knob(u,v,R()>.4?pink:gold)
   }else rect(u-2,v,5,1,aqua)
  }
  if(kind==='bath'||kind==='tub'){
   rect(3,b-3,8,6,metal);knob(7,b-5,pink);knob(7,b+5,aqua);rect(w-10,4,5,h-8,white)
  }
  if(kind==='bamboo')for(let i=7;i<w-6;i+=9){rect(i,3,3,h-6,'#8cba61');rect(i,b,3,2,'#366756')}
  break}
 case 'piano':case 'synth':case 'decks':case 'gramophone':case 'vinyl':{
  if(kind==='synth'||kind==='piano'){
   for(let i=5;i<w-5;i+=4){rect(i,h*.39,3,h*.61-3,cream);if(i%7>1)rect(i+2,h*.39,2,h*.34,ink);rect(i,5,2,3,item())}
   rect(a-7,5,14,5,col);glow(a,7,17,col,.43)
  }else if(kind==='vinyl'){
   for(let j=6;j<w-9;j+=10)for(let k=5;k<h-7;k+=6){rect(j,k,9,5,item());rect(j+2,k,6,1,cream)}
  }else{
   const dj=kind==='decks';for(const i of dj?[w*.26,w*.74]:[a]){
    const radius=min(dj?w*.19:w*.36,b-4);discs(i,b,radius,dj?aqua:col);
    line(i+radius,b-radius,i+radius*.4,b,cream,1)
   }
   if(dj)for(let i=6;i<h-7;i+=4)rect(a-2,i,4,2,item());
   glow(a,b,w*.6,col,.24)
  }break}
 case 'tanks':case 'scope':case 'engine':case 'wash':case 'med':case 'barrel':{
  base(2,metal);base(4,steel);
  if(kind==='med'){
   base(4,cream);rect(5,b-2,w-10,4,pink);rect(a-2,5,4,h-10,pink)
  }else{
   const count=w>1.65*h?2:kind==='engine'?3:1;
   for(let j=0;j<count;j++){
    const u=(j+.5)*w/count,rad=min(w/count,h)*.35;
    discs(u,b,rad,kind==='wash'?white:col);knob(u,b,col);rect(u-rad*.59,b-3,rad*.48,2,white)
   }
   for(let i=5;i<w-4;i+=5)rect(i,4,3,2,i%4?ink:gold);
   if(kind==='tanks'||kind==='scope')glow(a,b,35,col,.45)
  }break}
 case 'easel':case 'sculpture':{
  base(3,cream);base(6,shade);for(let i=0;i<13;i++){
   const u=8+roll(w-16),v=8+roll(h-16);poly([a,b,u,v,8+roll(w-16),8+roll(h-16)],kind==='sculpture'?(i%2?'#a9674d':gold):item())
  }break}
 case 'luggage':case 'cargo':case 'cushion':case 'fabric':case 'shelf':{
  if(kind==='shelf'||kind==='fabric'){
   for(let i=4;i<w-5;i+=5){const height=h-10-roll(6);rect(i,h-height-4,4,height,item());rect(i,h-10,4,2,cream)}
  }else{
   base(3,col);base(5,'#2619336b');
   for(const i of [w*.23,w*.77])rect(i,2,3,h-4,ink);rect(a-4,0,8,3,metal);
   rect(a-3,b-3,6,5,cream);rect(a-2,b-2,4,1,pink)
  }break}
 default:
  discs(a,b,t*.38,kind==='clock'?cream:gold);if(kind==='clock'){line(a,b,a,b-6,white,1);line(a,b,a+5,b,pink,2)}
  else{circ(a,b,t*.24,cream);glow(a,b,33,gold,.57)}
 }
 c.restore();return true
}
function interiorTrim(f){
 const creamPaint='#ffe3ba',metalPaint='#728cb6';
 const {w,h,b,theme,seed}=f;
 const rug=theme==='suite'||theme==='reception',m=w/2,col=b.tone;
 if(rug){
  rect(m-36,10,72,h-20,'#431b3b');rect(m-33,11,66,h-22,'#681b3a');
  for(const d of [-1,1]){rect(m+d*31,10,2,h-20,'#cf8352');rect(m+d*26,10,1,h-20,'#ffb566')}
  for(let j=32;j<h-22;j+=30){
   poly([m,j-13,m+21,j,m,j+13,m-21,j],'#a83a4d');poly([m,j-10,m+18,j,m,j+10,m-18,j],'#591b39');
   rect(m-2,j-2,4,4,gold)
  }
 }
 for(const r of f.units){
  const {x,y,w,h,color,theme}=r,t=prng(r.seed);
  rect(x,y,w,h,color+'0c');
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  const top=r.across?x+12:x+(r.side<0?8:w-14),left=r.across?y+(r.topSide?7:h-14):y+11;
  for(let i=0;i<4;i++){
   const u=top+(r.across?i*26:0),v=left+(r.across?0:i*26);
   rect(u,v,r.across?23:5,r.across?5:23,ink);rect(u+1,v+1,r.across?21:2,r.across?2:21,color);
   glow(u,v,56,color,.38)
  }
  const tone=theme==='suite'?'#ff8b67':color;
  for(let i=0;i<2;i++)glow(x+w*t(),y+h*t(),100,tone,.14);
  const u=r.spot.x,v=r.spot.y;
  // Each room has a persistent framed print and its own set of belongings.
  const vertical=r.across,edge=r.side<0,hu=r.seed%5,ink2='#222238';
  const picture=(i,j,angle)=>{
   c.save();c.translate(i,j);c.rotate(angle);
   rect(-23,-10,49,22,ink);rect(-22,-9,46,19,color);rect(-21,-8,44,17,ink2);
   if(hu===0||hu===3){
    circ(12,-2,5,hu?pink:gold);
    for(let k=0;k<8;k++){const a=floor(t()*12);rect(-19+k*5,7-a,4,a,'#384a75');rect(-19+k*5,6-a,3,1,color)}
   }else if(hu===1){
    for(let k=0;k<7;k++)poly([-19+k*5,5,-12+k*5,1-k,-6+k*5,6],k%2?color:'#d8ebff')
   }else for(let k=0;k<12;k++)rect(-17+t()*33,-6+t()*9,5,3,k%3?color:creamPaint);
   c.restore()
  };
  if(r.across)picture(x+w*.5,y+(r.topSide?9:h-10),0);
  else picture(x+(edge?10:w-10),y+h*.5,Math.PI*.5);
  const a=r.center.x,b=r.center.y;
  // Loose cables, slippers, paper, speaker leads, flowers and flight cases.
  if(['sound','records','dance','server','games','machines'].includes(theme)){
   c.beginPath();c.moveTo(r.focus.x,r.focus.y);
   c.bezierCurveTo(u,v+62,a+47,b+23,x+w*.17,y+h-14);c.strokeStyle=ink;c.lineWidth=2;c.stroke();
   for(let j=0;j<3;j++){const v1=a-15+j*11;rect(v1,b+22,9,10,ink);rect(v1+1,b+23,7,6,j%2?color:metalPaint)}
  }else if(theme==='home'||theme==='suite'){
   for(let j=0;j<2;j++){rect(a+8*j,b+20+j*2,6,11,ink);rect(a+8*j,b+21+j*2,6,6,color)}
   if(r.seed%2)for(let j=0;j<7;j++)rect(u-20+t()*47,v-22+t()*36,3,2,pink)
  }else if(['diner','tea','garden','bar'].includes(theme)){
   for(const d of [-1,1]){
    const xx=r.focus.x+(r.across?d*46:0),yy=r.focus.y+(!r.across?d*46:0);
    rect(xx-10,yy-9,20,20,ink);rect(xx-9,yy-9,18,17,color);rect(xx-7,yy-7,14,13,'#591e39');rect(xx-2,yy-2,4,3,color)
   }
  }else{
   rect(a-12,b+15,19,15,'#312446');rect(a-10,b+17,19,13,'#fcead6');
   for(let j=0;j<4;j++)rect(a-7,b+18+j*3,11*t()+2,1,ink)
  }
  rect(x+4,y+h-9,w-9,1,color+'55');rect(x+4,y+4,w-9,1,color+'55');
  for(let j=0;j<3;j++){
   const dx=u+t()*14-7,dy=v+t()*19-8;
   if(theme==='garden'||theme==='tea')poly([dx,dy,dx+2,dy-5,dx+4,dy,dx+2,dy+5],'#76a942');
   else{rect(dx,dy,6,4,'#eee0bc8a');rect(dx+1,dy+1,3,1,ink)}
  }
  if(theme==='machines'||theme==='cargo')for(let i=0;i<9;i++)line(u+i*7-35,v+28,u+i*7-29,v+22,gold,2);
  c.restore()
 }
}
function roomLights(f){
 for(const door of f.portals){
  const {x,y,wide,r,across,sliding}=door;
  const close=clamp((dist(hero,door)-24)/39,0,1),col=r.color;
  if(sliding){
   c.save();c.translate(x,y);if(!across)c.rotate(Math.PI/2);
   for(const d of [-1,1]){
    const start=d<0?-wide/2:(1-close)*wide/2;
    rect(start,-4,wide*.5*close,9,ink);rect(start,-2,wide*.5*close,5,'#787187');rect(start,1,wide*.5*close,1,col);
    rect(d*(wide/2+1)-2,-5,4,10,col)
   }
   c.restore()
  }
  const u=across?x+wide/2+8:x+r.side*28,v=across?y+(r.topSide?-15:15):y-wide/2-9;
  const text=r.theme==='suite'||r.theme==='home'?String(r.no):r.no+' '+r.tag;
  if(sliding||dist(hero,door)<130||trackedRoom())avSign(text,u,v,r.adjoining?pink:col,.92);
  if(r.adjoining){lamp(x,y-20,pink,3);if(dist(hero,door)<86)avSign('DND',u,v+14,pink,.88)}
 }
 for(const r of f.units){
  const {spot:p,color}=r;
  if(!inView(p,148))continue;
  const level=1+sin(T*1.7+r.seed)*.1;
  glow(p.x,p.y,77,color,.17*level);
  if(['tea','diner','spa','kitchen','garden'].includes(r.theme)){
   for(let j=0;j<4;j++){
    const t=wrap(T*.49+j*.25,1);
    circ(r.focus.x+sin(t*6+j)*5,r.focus.y-37*t-5,2+t*4,'rgba(215,251,255,'+(.34*(1-t))+')')
   }
  }
  if(['dance','games','sound'].includes(r.theme)){
   c.save();c.beginPath();c.rect(r.x,r.y,r.w,r.h);c.clip();
   for(let i=0;i<3;i++){
    const a=sin(T*.82+r.seed)+i*2.1,d=166;
    poly([p.x,p.y,p.x+cos(a)*d,p.y+sin(a)*d,p.x+cos(a+.23)*d,p.y+sin(a+.23)*d],[pink,aqua,color][i]+'28')
   }
   c.restore()
  }
  if(near(hero,p,82)){rect(p.x-2,p.y-2,4,4,color);glow(p.x,p.y,10,color,.6)}
 }
}
