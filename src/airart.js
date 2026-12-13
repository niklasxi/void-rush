// The landscape is drawn in world units. Only tiles in the camera frustum
// are visited. The projected aircraft has a minimum on-screen wingspan.
let avBox;
function airSeen(x,y,w=0,h=w){return x+w>avBox.l&&x<avBox.r&&y+h>avBox.t&&y<avBox.b}
function avLocal(x,y,paint){c.save();c.translate(x,y);paint();c.restore()}
function lamp(x,y,col,s=4,power=.53){
 rect(x-s*.5,y-s*.5,s,s,col);glow(x,y,s*4,col,power)
}
function avSign(msg,x,y,col=aqua,s=1){
 const w=msg.length*6.6*s+15;
 rect(x-w/2-2,y-3,w+4,15*s+4,ink);rect(x-w/2,y-1,w,14*s,'#10142d');
 rect(x-w/2,y-2,w,1,col);label(msg,x,y+2*s,s,col,'center',.33)
}
function avPlane(p,x,y,scale,shadow=false){
 const v=p.m,l=v.len/2,s=v.span/2,kind=p.type,wide=kind===2||kind===3,vt=kind===4;
 const base=shadow?'#05041d':!p.hp?'#393155':kind===3?'#a1a1b9':kind===4?'#5e69a0':'#dedcf1';
 const col=shadow?base:kind===2&&p.id!==5?'#17c7cf':v.col,edge=shadow?base:'#151432',dark=shadow?base:'#605c91',hi=shadow?base:'#f9fff9',r=l*(wide?.108:vt?.21:.136);
 c.save();c.translate(x,y);c.rotate(p.a);c.scale(scale,scale*(1-abs(p.b)*.29));c.transform(1,0,p.b*.069,1,0,0);
 const engines=kind===2?2:kind===0?0:1;
 if(!shadow&&p.hp&&p.s>40){
  const length=l*(.25+p.s/v.top)*(1+.08*sin(41*T));
  for(const d of [-1,1]){
   const y=d*s*(kind===1?.185:.36);
   poly([-l*.4,y-4,-l*.4-length,y,-l*.4,y+4],'#5fbcff44');
   if(p.power>.69)glow(-l*.6,y,r*1.6,'#539fff',.41)
  }
 }
 for(const d of [-1,1]){
  c.save();c.scale(1,d);
  const a=kind===0?.12:kind===3?.02:.38;
  poly([l*.33,3,-l*a,s,-l*(a+.11),s,-l*.24,s*.27,-l*.4,3],edge);
  poly([l*.29,2,-l*a,s-2,-l*(a+.07),s-2,-l*.22,s*.27,-l*.36,2],base);
  poly([l*.09,3,-l*a,s-3,-l*(a+.07),s-2,-l*.22,s*.25,-l*.36,3],dark);
  poly([l*.07,5,-l*a,s*.9,-l*.14,s*.26],col);
  line(l*.28,4,-l*a,s-2,hi,1.3);
  poly([-l*.6,2,-l*.96,s*.4,-l*1.06,s*.4,-l*.96,0],edge);
  poly([-l*.64,2,-l*.96,s*.36,-l*1.01,s*.36,-l*.92,1],col);
  if(!shadow&&p.hp){
   const led=wingLight(d);
   lamp(-l*(a+.04),s-1,led,3.8,.74);
   if(wrap(airClock*1.1,1)<.068)glow(-l*a,s,18,white,.95)
  }
  for(let j=0;j<engines;j++){
   const k=kind===1?.18:vt?.65:.33+j*.265,u=kind===1?-l*.54:l*(.22-k*.53),y=s*k;
   if(vt){
    circ(u,y,r,edge);circ(u,y,r*.82,col);circ(u,y,r*.67,edge);
    if(!shadow)for(let f=0;f<3;f++)line(u,y,u+cos(T*32+f*2.09)*r*.77,y+sin(T*32+f*2.09)*r*.77,hi,2)
   }else{
    rect(u-l*.16,y-r*.56,l*.35,r*1.12,edge);rect(u-l*.13,y-r*.45,l*.29,r*.9,dark);rect(u-l*.1,y-r*.4,l*.19,r*.42,hi);
    rect(u+l*.11,y-r*.46,2,r*.92,col);
    if(!shadow&&p.hp)glow(u-l*.17,y,r*1.12,aqua,.23+p.power*.66)
   }
  }
  c.restore()
 }
 const body=[l,0,l*.91,-r*.73,l*.7,-r,-l*.55,-r,-l*.95,-r*.33,-l,0,-l*.95,r*.33,-l*.55,r,l*.7,r,l*.91,r*.73];
 poly(body,base);c.strokeStyle=edge;c.lineWidth=1.6;c.closePath();c.stroke();
 if(!shadow){
  poly([l*.91,r*.5,l*.68,r,-l*.55,r,-l*.93,2,-l*.35,r*.23,l*.76,r*.29],dark);
  rect(-l*.62,-r*.57,l*1.35,r*.35,hi);
  poly([-l*.12,-r,-l*.37,r,-l*.65,r*.75,-l*.42,-r],col);
  poly([-l*.57,1,-l*.92,-r*.62,-l*1.04,-r*.37,-l*.89,2],edge);
  line(-l*.62,0,-l,-r*.5,col,2.4);
  poly([l*.84,0,l*.78,-r*.74,l*.6,-r*.8,l*.66,0,l*.6,r*.8,l*.78,r*.74],ink);
  line(l*.79,-r*.53,l*.825,0,aqua,1.6);line(l*.825,0,l*.79,r*.53,aqua,1.5);
  if(wide)for(let i=-l*.48;i<l*.55;i+=6)for(const d of [-1,1])rect(i,d*r*.68,3,2,i%5>1?gold:ink);
  if(wide)label(airline(p),l*.18,-3,.82,ink,'center');
  if(kind===0)line(l,-sin(T*36)*15,l,sin(T*36)*15,white,2);
  if(p.hp&&sin(T*7)>.45)lamp(0,0,pink,3.1,.69);
  if(!p.hp)for(let j=0;j<7;j++)glow(l*.34+j*2,-wrap(T*25+j*17,51),13,j<3?'#ff8b23':'#9b789e',.38)
 }
 c.restore()
}
function avStrip(x,y,r,num,local=false){
 const u0=local?AX:0,v0=local?AY:0;
 if(!airSeen(x+u0-r-190,y+v0-124,r*2+380,248))return;
 rect(x-r-40,y-87,2*r+80,174,'#222947');rect(x-r,y-72,r*2,144,'#111427');
 for(const d of [-1,1]){
  rect(x-r,y+d*61,2*r,3,'#696686');
  for(let j=0;j<9;j++)rect(x+d*(r-94),y+j*11-46,64,5,'#c7c7d7');
  for(let i=0;i<5;i++){
   const u=x+d*(r-140+i*58);rect(u,y-54,2,111,'#3b5f718a');
   for(let j=-2;j<3;j++)lamp(u,y+j*24,i>2?pink:aqua,4,.63)
  }
  avLocal(x+(r-166)*d,y,()=>{c.rotate(d>0?-Math.PI/2:Math.PI/2);label(d>0?'27':num,0,-12,4,'#e1e3ea','center')})
 }
 for(let u=-r;u<=r;u+=48){
  if(x+u0+u<avBox.l-30||x+u0+u>avBox.r+30)continue;
  const col=abs(u)>r-181?pink:'#62b5ff';
  for(let d of [-1,1]){
   lamp(x+u,y+69*d,col,5,.78);
   rect(x+u-2,y+69*d,3,13,col+'40');
   if(u%3===0)rect(x+u+7,y+d*36,30,1,'#5653806b')
  }
  if(abs(u)<r-208){rect(x+u,y-2,26,4,'#dfdae5');if(wrap(u-T*186,384)<65)lamp(x+u,y,white,5)}
 }
}
function airRoof(b){
 const {x,y,w,h,top,type,col}=b;
 if(!airSeen(x-80,y-100,w+160,h+200))return;
 if(type==='regional')return hubRoof(b);
 const hi=avBox.k>.32,dep=min(h*.31,top*.47,45),roofH=h-dep;
 rect(x+6,y+7,w+2,h+2,'#03051bac');
 rect(x,y,w,h,'#090d24');
 for(let j=1;j<dep;j+=hi?7:13){
  rect(x+3,y+h-j,w-6,2,'#252440');
  for(let i=7;i<w-9;i+=hi?13:24)if((floor(x+i*7+j*3)%11+11)%11<6)rect(x+i,y+h-j,hi?6:14,hi?3:6,i%5?col:'#ffd879')
 }
 rect(x,y,w,roofH,'#343553');rect(x+6,y+6,w-12,roofH-12,'#212442');
 rect(x,y,w,3,col);rect(x,y,3,roofH,col+'87');
 for(let i=0;i<4;i++){rect(x+14+i*11,y+10,8,24,'#464866');rect(x+14+i*11,y+11,5,21,'#181d38')}
 rect(x+w-45,y+h-dep-44,32,31,'#4e4b73');circ(x+w-29,y+h-dep-29,13,ink);
 lamp(x+w-8,y+5,pink,5,sin(T*4+x)*.34+.5);
 if(w>115)glow(x+w*.53,y+h-dep,w*.56,col,.21);
 if(type==='city'||type==='block')nightRoof(x,y,w,roofH,top,col);
 if(b.door&&hi)avSign(b.title,x+w/2,y+roofH-14,b.tone,1.08);
 if(type==='relay')avSign('ARCHIVE',x+w/2,y+26,gold);
 if(type==='tower'){circ(x+w/2,y+h/2-60,51,ink);circ(x+w/2,y+h/2-60,46,'#224262');circ(x+w/2,y+h/2-60,39,'#12203f');
  for(let j=0;j<9;j++)line(x+w/2,y+h/2-60,x+w/2+cos(T+j*.038)*43,y+h/2-60+sin(T+j*.038)*43,'#55ffd577',2);
  avSign('VEX TOWER',x+w/2,y+h-14)}
}
function airTerrain(){
 const {l,t,r,b,k}=avBox,detail=k>.32;
 rect(l-20,t-10,r-l+40,b-t+20,'#141a32');
 for(let i=floor(l/320);i<=floor(r/320);i++)for(let j=floor(t/320);j<=floor(b/320);j++){
  const g=prng(20143+i*3177+j*122),x=i*320,y=j*320;
  rect(x,y,321,321,g()<.53?'#161c32':'#1a2039');
  for(let n=0;n<10;n++){
   const u=x+g()*320,v=y+g()*320,s=g()*24+13;
   poly([u-s,v+4,u-5,v-s*.7,u+s,v,u,v+s],'#10192c');
   line(u-s,v+4,u-5,v-s*.7,'#253751',2)
  }
 }
 if(b>3770){
  const u=floor(l/50)*50;
  for(let x=u;x<r;x+=50){
   const y=max(3970,coast(x)),y2=max(3970,coast(x+50));
   poly([x-1,y,x+51,y2,x+51,7950,x-1,7950],'#07152f');line(x,y,x+51,y2,'#2ba3ad',9)
  }
  for(let i=floor(l/180);i<=floor(r/180);i++)for(let j=floor(max(t,3800)/148);j<=floor(b/148);j++){
   const x=i*180+sin(j*128+i)*68+32*sin(T+i),y=j*148+cos(i*732+j)*37;
   if(y>coast(x)){rect(x,y,82,4,'#1b3859');rect(x+51,y-7,56,3,'#12506b')}
  }
  for(const [x,y,w,h] of [[7200,5980,1830,717],[2730,5620,742,489],[-480,6570,1010,439],[9540,4960,402,321]]){
   if(!airSeen(x-w-60,y-h-40,w*2+120,h*2+80))continue;
   for(const [add,col] of [[36,'#144964'],[14,'#2a9cac'],[0,'#1a3043']]){
    const pts=[];for(let j=0;j<=96;j++){
     const a=j*TAU/96,z=1+.028*sin((x+cos(a)*w)*.012+(y+sin(a)*h)*.008);
     pts.push(x+cos(a)*(w*z+add),y+sin(a)*(h*z+add))
    }poly(pts,col)
   }
  }
 }
 if(t< -2130)for(let i=-300;i<4240;i+=230){
  const y=-2690+sin(i)*156;
  poly([i-344,-2220,i,y-170,i+356,-2230],'#353856');poly([i,y-170,i+356,-2230,i-34,-2210],'#10192c');poly([i-134,y+41,i,y-170,i+105,y-16,i+16,y-56,i-34,y+33,i-55,y-16],'#888ab5')
 }
 drawRegion();
 if(av&&airSeen(0,0,WX,WY)){
  for(const z of zones){
   if(!airSeen(z.x,z.y,DX,DY))continue;
   rect(z.x,z.y,DX,DY,'#252343');
  }
 }
 for(let i=1;i<=3;i++){
  const p=ports[i],x=p.x,y=p.y;
  if(!airSeen(x-1430,y-310,2860,720))continue;
  airBeacon(i,p);
  rect(x-910,y-309,1820,690,'#2a2e47');rect(x-876,y-104,1752,301,'#3b4054');avStrip(x,y-212,i===3?753:810,'09');
  for(let j=-850;j<860;j+=48){rect(x+j,y+113,25,2,gold);lamp(x+j,y+124,p.col,2)}
  if(i<3)for(const [w,col] of [[35,ink],[29,'#536689'],[22,'#1b3450'],[2,aqua]])line(x-108,y+42,x-108,y+204,col,w);
  regionalTerminal(i,p);fieldFurniture(i,p);
 }
 if(airSeen(AX-2200,AY-967,4610,1890))avLocal(AX,AY,airportPaving);
 drawStreets();motorwaySigns();paintFence();
 for(const q of airStructures)if((av||q.type!=='city')&&q.type!=='terminal'&&q.type!=='hangar')airRoof(q);
 if(av)for(const v of fleet)if(airSeen(v.x-25,v.y-25,50,50)){
  if(k>.3)autoSprite(v);
  else avLocal(v.x,v.y,()=>{c.rotate(v.a);rect(-16,-7,32,14,v.color);rect(12,-5,4,10,white)})
 }
 for(const town of avTowns)if(airSeen(town.x,town.y,town.w*260,town.h*230)&&k>.17)avSign(town.name,town.x+67,town.y+12,gold,1.09);
}

