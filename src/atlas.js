// Regional scenery shares geometry with the street map and the flight view.
let bigMap=false;
function regionGround(){
 if(cam.x>100&&cam.y>100&&cam.x+vw<WX-100&&cam.y+vh<WY-100)return;
 avBox={l:cam.x-15,t:cam.y-15,r:cam.x+vw+15,b:cam.y+vh+15,k:1};
 airTerrain();
 if(airSeen(AX-440,AY-360,880,565))avLocal(AX,AY,()=>airLobby());
 paintFence(true)
}
function drawRegion(){
 rect(5730,4630,2940,1840,'#1c373f');
 if(airSeen(WX,1650,2350,626)){
  rect(WX,1650,2280,620,'#0a1a34');
  for(let j=0;j<260;j++){
   const x=WX+wrap(j*377+T*9,2240),y=1660+wrap(j*661,584);
   rect(x,y,17+j%22,1,j%3?'#143058':'#213655');rect(x+5,y+5,9,2,'#12506b')
  }
 }
 for(const h of hubs){
  if(!h||!airSeen(h.x-1100,h.y-590,2200,1180))continue;
  const i=h.i-9,{x,y,color}=h;
  rect(x-990,y-390,1980,780,['','#22434c','#47597a','#402938'][i]);
  const rng=prng(117+i);
  for(let n=0;n<310;n++){
   const u=x-968+rng()*1936,v=y-385+rng()*770;
   rect(u,v,25+rng()*31,4,i===2?'#627198':'#11173871');
   if(i===2)rect(u,v+4,18,1,'#a2b3cd')
  }
 }

 for(const h of hubs)if(h&&airSeen(h.x-1200,h.y-700,2400,1360)){waterfront(h);hubDetail(h)}
 if(avBox.k>.38){
  for(const [x,y,title] of [[-176,1920,'< WEST HARBOUR'],[480,-175,'FROST  ↑'],[2160,3917,'LUMEN VIA ECHO  ↓'],[5800,3775,'LUMEN ISL  ↓'],[600,-848,'FRS  /  AIRPORT  ↑'],[8480,6330,'LUM  /  AIRPORT  ↑'],[-1740,3340,'WHF  /  AIRPORT  ↑']]){
   if(airSeen(x-140,y-30,280,60))avSign(title,x,y,aqua,1.27)
  }
 }
}
function hubRoof(b){
 const {x,y,w,h,hub:i,index:n,col}=b;
 const main=['','#914353','#5979a1','#84403d'][i],trim=['','#ffbb48','#a9fbff','#f59956'][i];
 rect(x+11,y+12,w,h,'#060820ac');rect(x,y,w,h,'#0c1028');
 for(let j=0;j<6;j++){
  const u=x+6+22*j;
  rect(u,y+h-21,18,15,'#2a2840');rect(u+1,y+h-18,16,6,j%3?trim:main)
 }
 rect(x,y-12,w,h-12,main);rect(x+4,y-8,w-8,h-21,'#192138');
 if(i===1){
  for(let j=0;j<9;j++){
   const v=y-7+j*11;
   rect(x+5,v,w-10,9,j%2?'#cf5055':'#963648');
   rect(x+9,v,w-18,2,'#fb735e')
  }
  rect(x-5,y+86,w+10,7,ink);rect(x-4,y+86,w+8,2,trim);
  for(let j=0;j<6;j++){
   const u=x+10+j*24;line(u,y+89,u,y+104,ink,1.6);circ(u,y+103,6,'#ff553f');lamp(u,y+103,gold,5)
  }
 }else if(i===2){
  rect(x+4,y-8,w-8,99,'#b3c9df');rect(x+14,y+3,w-28,77,'#637aa3');
  for(let j=0;j<5;j++)rect(x+21+j*21,y+6,10,71,'#344e79');
  circ(x+74,y+38,39,ink);circ(x+74,y+38,34,'#c4ecff');circ(x+74,y+37,28,'#718fbb');
  avLocal(x+74,y+38,()=>{c.rotate(.27*T+n);rect(-32,-2,64,4,ink);lamp(28,0,pink,6)});
  for(let j=0;j<18;j++)rect(x+7+j*7,y+91,3,3+abs(sin(j))*12,'#cee8ff')
 }else{
  for(let j=0;j<4;j++){
   const u=x+6+j*33;
   rect(u,y-7,30,98,j%2?'#ac4c3a':'#41637c');
   for(let a=0;a<6;a++)rect(u+2+a*5,y-3,2,87,'#0f182f66');
   rect(u+2,y,23,6,'#dfaf79')
  }
  for(let j=0;j<13;j++)poly([x+j*11,y+92,x+j*11+6,y+92,x+j*11+1,y+99,x+j*11-5,y+99],gold)
 }
 if(avBox.k>.27){
  avSign(b.title,x+w/2,y+65,trim,1.09);glow(x+w/2,y+h,79,trim,.27)
 }
}
function hubDetail(h){
 const {x,y,color}=h,i=h.i-9,j=cityJobs[i];
 rect(x-218,y+70,436,158,'#141a35');
 for(let a=-210;a<=195;a+=21)for(let b=75;b<216;b+=22)rect(x+a,y+b,20,21,i===2?'#5c7395':'#303456');
 rect(x-214,y+70,426,2,color);
 for(const d of [-1,1]){
  const u=x+d*122;
  for(let n=0;n<6;n++){
   const v=y+116+13*n;
   rect(u-31,v,62,12,n%2?'#252343':'#342453');rect(u-28,v,56,1,color)
  }
  if(i===1){
   line(u-36,y+104,u+36,y+104,ink,2);
   for(let j=-1;j<2;j++){circ(u+22*j,y+111,8,'#fb4e31');lamp(u+22*j,y+111,gold,6)}
  }else if(i===2){
   for(let k=0;k<4;k++)rect(u-22+k*12,y+108,9,-14-abs(28*sin(k+T)),aqua)
  }else{
   rect(u-18,y+96,36,81,'#d3663c');rect(u-9,y+90,93,15,'#f5783b');rect(u+74,y+90,3,79,ink);
   for(let k=0;k<5;k++)rect(u-15,y+102+k*13,30,4,'#4e2532');
   lamp(u+80,y+92,gold,6)
  }
 }
 if(avBox.k<.27)return;
 avSign(['','LUMEN   /   GOLD PIER','FROST   /   RELAY','WHF   /   LOCAL 32'][i],x,y+151,color,1.32);
 for(const d of [-1,1])lamp(x+207*d,y+78,color,6);
 const k=progress(i);
 if(k<=j.steps.length+1)avSign(j.who+'   /   '+(k?'JOB':'TALK'),x-66,y+78,color);
 for(let n=0;n<j.steps.length;n++){
  const [u,v]=j.steps[n],on=k>n+1;
  rect(x+u-11,y+v-12,22,22,ink);rect(x+u-9,y+v-10,18,15,on?color:'#424772');
  lamp(x+u,y+v,on?color:k===n+1?gold:lilac,on?9:4);
  if(k===n+1)avSign(j.steps[n][2],x+u,y+v-34,gold)
 }
 if(i===2&&data.rain)for(let n=0;n<150;n++){
  const a=avBox.l+wrap(n*33.3+T*13,vw),b=avBox.t+wrap(n*83.1+T*(21+n%30),vh);
  rect(a,b,1+n%2,1.8,'#d3efffc0')
 }
}
function regionalTerminal(i,p){
 if(avBox.k<.21)return;
 const x=p.x,y=p.y;
 rect(x-144,y+201,293,56,'#1e2544');rect(x-144,y+201,293,3,p.col);
 for(let j=0;j<13;j++)rect(x-144+j*23,y+205,22,47,'#303960');
 rect(x-49,y+230,102,5,'#3485ae');lamp(x+46,y+232,aqua,4);
 for(const d of [-1,1]){rect(x-111+d*28,y+214,5,39,ink);lamp(x-109+d*28,y+235,p.col,4)}
 avBench(x+73,y+212,3);
 avSign(p.code+'  /  CHECK IN',x,y+208,p.col,1.07);
 avSign(i===3?'FREIGHT':'01  VEX',x-110,y+211,gold);
 for(let n=0;n<6;n++)rect(x-123,y+178+n*4,25,2,'#abb8cd')
}
function securityArt(){
 for(const d of [-1,1]){
  const x=d<0?-380:36;
  rect(x,-49,344,9,ink);rect(x,-48,344,3,'#328fa8');
  for(let k=0;k<19;k++)rect(x+k*18,-50,3,12,'#79bbdc');
  const a=d*35;
  rect(a-7,-61,15,37,ink);rect(a-5,-58,11,30,'#91a7c7');
  lamp(a,-51,clearance?aqua:pink,6,.86);
  for(let k=0;k<3;k++){
   const x=d*(59+15*k);
   rect(x-6,-37,13,28,'#11162b');rect(x-4,-35,9,24,'#464568');
   rect(x-3,-36+wrap(T*14+k*7,18),7,6,coats[k])
  }
 }
 rect(-29,-54,58,18,clearance?'#32ffe43a':'#fe487039');
 rect(-29,-50+sin(T*5)*6,58,2,clearance?aqua:pink);
 avSign(clearance?'CLEARED':scan>0?'SCANNING':'SECURITY',0,-71,clearance?aqua:gold,1.02);
 if(scan>0)rect(-32,-55,64*(1-scan/1.35),3,aqua);
 rect(-128,8,66,21,ink);rect(-126,9,62,5,aqua);
 for(let i=0;i<3;i++){rect(-120+20*i,16,12,9,'#405178');rect(-119+20*i,17,10,4,'#51b5d2')}
 avSign('CHECK IN',-95,-8,aqua,1.07);
 for(const [x,id,txt] of [[0,5,'01   LUMEN'],[-316,6,'02   FROST']]){
  const p=airframes[id],ready=avVisible(p)&&!p.dock&&p.phase==='BOARDING';
  const col=ready?gold:aqua;
  rect(x-33,-157,66,18,ink);for(let n=0;n<5;n++)rect(x-31+n*13,-155,10,12,'#345476');
  avSign(txt,x,-148,col,1.19);avSign(ready?'BOARD '+Math.ceil(p.remaining)+'S':p.code,x,-128,col,.99);
  for(const d of [-1,1])lamp(x+d*43,-144,col,4)
 }
}
function jetways(){
 for(const [x,id] of [[0,5],[-316,6]]){
  const p=airframes[id],dx=p.park.x-AX;
  const pts=jetPath(p,0).slice(0,4);pts[3][1]=-155;
  const extended=avVisible(p)&&near(p,p.park,50);
  pts[0][1]=avLerp(-235,pts[0][1],extended?clamp(1-dist(p,p.park)/44,0,1):0);
  for(const [w,col] of [[33,'#0b1128'],[26,'#496991'],[19,'#233753'],[2,aqua]]){
   for(let i=1;i<4;i++)line(...pts[i-1],...pts[i],col,w)
  }
  for(const [u,v] of pts){rect(u-14,v-13,28,26,'#384767');lamp(u-11,v,aqua,3)}
  for(let i=1;i<4;i++){
   const [u,v]=pts[i-1],[a,b]=pts[i],l=hypot(a-u,b-v);
   for(let j=12;j<l-7;j+=11){
    const t=j/l,xx=u+(a-u)*t,yy=v+(b-v)*t;
    if(u===a){rect(xx-15,yy,5,6,'#73acca');rect(xx+10,yy,5,6,'#73acca')}
    else{rect(xx,yy-15,6,5,'#73acca');rect(xx,yy+10,6,5,'#73acca')}
   }
  }
 }
}
function regionRadar(pt,k){
 if(hero.x>630&&hero.x<WX-630&&hero.y>410&&hero.y<WY-410)return;
 for(const r of roads)line(...pt(r),...pt({x:r.u,y:r.v}),r.bridge?'#365d78':'#343558',k*94);
 line(...pt({x:WX,y:1980}),...pt(taxiBay),'#414465',k*159);
 for(const b of airStructures){
  if(b.type==='city'||abs(b.x-hero.x)>1150||abs(b.y-hero.y)>690)continue;
  const [a,t]=pt(b);rect(a,t,b.w*k,b.h*k,b.type==='terminal'?'#216469':'#56536c')
 }
 for(const p of airframes)if(p.z<16&&avVisible(p)){
  const [x,y]=pt(p);avLocal(x,y,()=>{c.rotate(p.a);rect(-12,-1,24,3,gold);rect(-3,-8,3,16,gold)})
 }
 blockMapIcon(pt,k,false);
 const [a,b]=pt(uRail);rect(a-6,b-6,12,12,cobalt);label('U',a,b-4,1.13,white,'center')
}
function regionalHud(){
 if(!atVex()||car||!inside(hero,terminalBox)||meter>0&&combo>1)return;
 const title=run.pass?(run.pass.id===5?'NA 216  /  01':'KG 404  /  02')+(run.pass.cleared?'   CLEARED':'   SCREENING'):run.licensed?'PILOT PERMIT':'CHECK IN   /   WEST';
 const y=W>940?132:188;
 slashbar(15,y,244,32,'#080720ed');label(title,29,y+10,1.45,aqua)
}
function flipAtlas(){
 bigMap=!bigMap;mapType=0;
 if(!bigMap&&choice>=9)choice=3;
 deck.fx('tap')
}
function atlasToggle(x,y){
 slashbar(x,y,136,35,'#253976');
 label((touchMode?'':'R  /  ')+(bigMap?'CITY':'REGION'),x+68,y+11,1.53,aqua,'center');
 btn(x,y,136,35,flipAtlas)
}
function regionalMap(){
 const w=min(1140,W-56),x=(W-w)*.5,sz=w*.627,u=x+sz+29,sz2=x+w-u,k=sz/(east-west),top=110+(549-(south-north)*k)/2;
 const q=p=>[x+(p.x-west)*k,top+(p.y-north)*k];
 rect(0,0,W,H,'#06071df6');loud('VEYRA',x+6,48,5.9,white);label('REGION',x+249,65,1.78,aqua);
 atlasToggle(x+sz-137,54);label(count(run.open)+' / 8 ON AIR',x+w,65,1.83,gold,'right');
 rect(x,101,w,2,'#373859');rect(x,top,sz,10400*k,'#101630');
 for(let j=0;j<sz;j+=6){
  const y=coast(west+j/k);
  rect(x+j,top+(y-north)*k,6,(south-y)*k,'#06102b')
 }
 for(const h of [regions[1],{x:2730,y:5620},{x:-480,y:6570},{x:9540,y:4960}]){
  const [a,b]=q(h);circ(a,b,k*(h.i?990:430),'#133146')
 }
 for(const r of roads)line(...q(r),...q({x:r.u,y:r.v}),r.bridge?'#3e7895':'#465175',2.3);
 line(...q({x:WX,y:1980}),...q(taxiBay),'#65d4da',4);
 for(const b of airStructures)if(b.type!=='city')rect(...q(b),b.w*k,b.h*k,'#525e89');
 for(const z of zones){
  const [a,b]=q(z);
  rect(a,b,DX*k-1,DY*k-1,z.i===choice?'#725050':'#262340');
  for(const p of z.structures)rect(...q(p),p.w*k,p.h*k,'#433853');
  btn(a,b,DX*k,DY*k,()=>{choice=z.i;mapType=0;bigMap=false})
 }
 for(const id of stopOrder){
  const a=stations[id],b=stations[nextStop(id)];
  line(...q(a),...q(b),'#4e81ff',2.4);circ(...q(a),3,white);
  const t=timetable(id);
  if(t.t>=0&&t.t<interval){const f=t.offset/spacing;circ(...q({x:avLerp(a.x,b.x,f),y:avLerp(a.y,b.y,f)}),4,aqua)}
 }
 blockMapIcon(q,k,true);
 for(const p of ports.slice(0,4)){
  const [a,b]=q(p);rect(a-44,b-2,88,5,'#7586b8');rect(a-41,b,82,1,white)
 }
 for(const h of [...regions,zones[8]]){
  const city=h.i===8,[a,b]=q(city?{x:2460,y:1180}:h),txt=city?'VEYRA':h.name;
  const tx=max(x+50,a),y=b+(h.i===13?31:h.i===11?-12:6),width=txt.length*8.6+17;
  const sel=choice===h.i;
  rect(tx-width/2,y,width,25,sel?gold:ink);rect(tx-width/2,y+23,width,2,h.color);
  label(txt,tx,y+7,1.35,sel?ink:h.color,'center');
  btn(tx-width/2-5,y-6,width+10,38,()=>{if(city){choice=3;bigMap=false}else choice=h.i;mapType=0;deck.fx('tap')})
 }
 const player=rail?stations[rail.i]:floorNow?floorNow.b.door:hero;
 let last=player;
 if(pin&&!rail)for(const p of gps){line(...q(last),...q(p),gold,1.6);last=p}
 let [a,b]=q(player);
 if(rail?.aboard&&ride.offset>0){
  const [u,v]=q(stations[nextStop(rail.i)]);a=avLerp(a,u,ride.offset/spacing);b=avLerp(b,v,ride.offset/spacing)
 }
 circ(a,b,10+sin(4*T)*3,'#ffbd4263');circ(a,b,6,ink);circ(a,b,4,gold);
 destinationCard(mapZone(choice),q,u,sz2,x)
}
function waterfront(h){
 const {x,y,color}=h,i=h.i-9,k=progress(i),detail=avBox.k>.31;
 if(i===1){
  // The promenade faces north over the bay. Each lantern remains lit after
  // the player helps the night ferry find the harbour.
  rect(x-960,y-521,1920,165,'#362335');
  for(let n=0;n<40;n++){
   const a=x-960+n*48;
   rect(a,y-519,46,160,n%2?'#663c49':'#75444c');
   for(let j=0;j<4;j++)rect(a+11*j,y-515,1,153,'#9b6161');
   rect(a,y-520,48,7,'#191836');lamp(a,y-516,gold,4,.65)
  }
  for(const [j,[a,b]] of cityJobs[i].steps.entries()){
   for(const d of [-1,1]){
    const u=x+a+d*84;
    rect(u-38,y-488,76,45,ink);
    for(let n=0;n<7;n++)rect(u-36+n*10,y-486,10,24,n%2?'#f09949':'#bd3355');
    for(let n=0;n<6;n++)circ(u-28+n*11,y-453,4,coats[(j+n)%8]);
    rect(u-38,y-444,75,3,color);glow(u,y-443,78,'#ff6164',.43)
   }
   if(k>j+1){
    const u=x+a;glow(u,y-500,138,gold,.57);
    poly([u-5,y-510,u-92,y-736,u+103,y-736,u+5,y-510],'#ffda681e');
    lamp(u,y-514,gold,10)
   }
  }
  const boat=k>=4?x+sin(T*.12)*170:x-824+wrap(airClock*39,1648);
  avLocal(boat,y-589+sin(T)*4,()=>{
   for(let j=0;j<8;j++)rect(-96-j*16,cos(T*2+j)*6+j*2,28,2,'#90f1ff88');
   poly([-97,-23,59,-23,108,0,59,23,-97,23],'#9290b0');
   rect(-77,-18,126,36,'#333756');rect(-74,-15,116,29,'#233251');
   for(let n=0;n<8;n++)rect(-71+n*14,-12,9,24,gold);
   rect(-13,-21,56,42,'#626686');lamp(98,0,white,6);lamp(-90,-17,pink,5);lamp(-90,17,aqua,5)
  })
 }else if(i===2){
  rect(x-965,y-573,1930,215,'#667fa2');
  for(let n=-10;n<10;n++){
   const u=x+99*n;
   poly([u-43,y-565,u+137,y-565,u+59,y-478-sin(n*5)*40],'#c4deed');
   poly([u+51,y-565,u+137,y-565,u+59,y-478-sin(n*5)*40],'#9fb5cf')
  }
  for(const d of [-1,1]){
   const left=d<0,u=x+d*600;
   for(let j=0;j<3;j++){
    const a=u+d*(j-1)*134;
    circ(a,y-518,58,'#273451');circ(a,y-518,54,'#bfdff9');circ(a,y-518,45,'#557699');
    avLocal(a,y-518,()=>{
     c.rotate(k>(left?1:2)?1.61:T*.61+d+j);
     for(let q=0;q<7;q++)line(-40,q*9-27,40,q*9-27,'#799cba',1.5);
     poly([-9,-2,22,-31,39,0,22,31],'#1b2c4c');rect(-10,-2,52,4,white);
     lamp(41,0,k>(left?1:2)?aqua:pink,7)
    })
   }
   if(detail)avSign(left?'ARRAY 01   /   WEST':'ARRAY 02   /   EAST',u,y-390,color,1.21)
  }
  if(k>=4)for(let j=0;j<5;j++)glow(x-300+150*j,y-425,211,aqua,.23)
 }else{
  // Rail-mounted gantries resume their cycle after the union records return.
  rect(x-936,y+368,1872,181,'#402638');
  for(const a of [384,503]){
   rect(x-925,y+a,1850,7,'#0e122c');rect(x-925,y+a+4,1850,2,'#a76353')
  }
  for(let j=0;j<6;j++){
   const a=x-869+j*306;
   for(let m=0;m<4;m++){
    const u=a+m*35;
    rect(u,y+436,32,89,coats[(m+2*j)%8]);
    for(let n=0;n<6;n++)rect(u+1+n*5,y+441,2,77,'#40173963');
    rect(u+2,y+442,27,6,'#ffe389')
   }
   const u=a+68+(k>=4?sin(T*.47+j)*65:0);
   rect(u+11,y+403,22,163,'#06081789');
   rect(u-10,y+380,20,155,'#e65333');rect(u-18,y+389,128,19,'#ff8b38');
   for(let n=0;n<7;n++)line(u-18+n*18,y+390,u+n*18,y+406,ink,2);
   rect(u+91,y+405,2,62,ink);rect(u+83,y+460,17,17,'#e14532');
   lamp(u+103,y+392,gold,6);lamp(u-4,y+530,pink,6)
  }
  if(detail)avSign(k>=4?'SHIFT RESTORED':'DOCK 32   /   STOP WORK',x,y+420,k>=4?aqua:color,1.2)
 }
}
