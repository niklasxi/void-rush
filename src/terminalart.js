function airportPaving(){
 rect(-1940,-744,4130,1350,'#1e2544');
 rect(-1720,-358,3680,700,'#323957');
 for(let i=-1700;i<2060;i+=82){
  if(i+AX<avBox.l-88||i+AX>avBox.r+20)continue;
  for(let j=-336;j<350;j+=74){
   rect(i,j,81,73,'#282f4f');rect(i+13,j+44,46,2,'#303a5d');
   if(avBox.k>.31&&data.rain){rect(i+24,j+14,34,11,'#181f3e');rect(i+29,j+16,24,1,'#697498')}
  }
 }
 for(const x of [453,972]){
  rect(x-44,-550,88,1030,'#262e4c');rect(x-1,-548,2,1004,'#e2af55');
  for(let j=-536;j<461;j+=43)for(const d of [-1,1])lamp(x+41*d,j,'#2eaaff',2.4,.51)
 }
 for(const y of [-260,201]){rect(-1310,y,2630,3,'#d69243');for(let x=-1310;x<1340;x+=64)rect(x,y+5,28,2,'#f8b352')}
 avStrip(0,-663,1640,'09',true);avStrip(0,517,1690,'09',true);avStrip(1310,0,548,'09',true);

 if(avBox.k>.28){
  for(let j=0;j<10;j++){rect(-926+j*45,174,3,69,'#ced4e8');rect(-909+j*45,240,12,4,gold)}
  for(const [x,y,msg] of [[535,65,'02   X9  >'],[520,267,'03   AERIS'],[561,-153,'04   VT'],[1122,171,'05   ATLAS'],[-1044,-172,'06   KARGON'],[-577,-149,'CARGO'],[-621,171,'TAXI']]){
   rect(x-76,y-2,152,23,'#141a32');label(msg,x,y+4,1.56,'#acbeec','center')
  }
  for(const d of [-1,1])for(let j=0;j<8;j++){
   const x=d*(419+j*16);poly([x,-6,x+6*d,0,x,6,x+2*d,0],gold)
  }
  
  for(let i=0;i<12;i++){
   const x= -1422+i*274,y=328;
   rect(x,y,5,38,ink);rect(x-7,y,19,3,white);glow(x,y,65,'#84bcff',.46)
  }
 }
 for(const b of airStructures)if(b.type==='hangar'){
  const x=b.x-AX,y=b.y-AY;
  rect(x,y,b.w,b.h,'#111a32');rect(x+13,y+15,b.w-26,b.h-28,'#474762');
  for(let j=0;j<6;j++){rect(x+32+j*28,y+20,19,22,'#1a2141');rect(x+32+j*28,y+20,19,4,gold)}
  for(let j=0;j<2;j++){rect(x+24,y+63+j*26,23,22,'#97566a');rect(x+26,y+65+j*26,19,18,'#55365a')}
  rect(x+41,y+b.h-19,137,19,'#404a67');avSign('HANGAR   /   '+pad(abs(x)%13),x+108,y+51,gold)
 }
 apronFixtures();jetways();

}
function avBench(x,y,n){
 for(let j=0;j<n;j++){
  const a=x+j*21;rect(a,y,19,17,ink);rect(a+1,y+1,17,8,'#525e92');rect(a+2,y+2,15,2,'#8097c4');
  rect(a+2,y+11,15,4,'#303967');rect(a+17,y+2,2,9,'#767392')
 }
}
function avBoardText(x,y){
 const p=airframes[5],q=airframes[6];
 rect(x-111,y-3,223,67,ink);rect(x-111,y-3,223,2,aqua);
 label('DEPARTURES',x-104,y+3,1.15,white);label('VEX',x+103,y+3,1.15,aqua,'right');
 const list=[[p,'LUMEN ISL'],[q,'FROST'],[null,avMission()===5?'LIRA VALE':'OVERSEAS']];
 list.forEach(([f,name],i)=>{
  const a=y+17+i*14;
  rect(x-108,a-2,217,12,i%2?'#171932':'#202440');
  label(f?f.code:'EX 009',x-102,a,1,white);label(name,x-54,a,1,white);
  let boarding=f&&avVisible(f)&&!f.dock&&f.time<23;
  label(f?(boarding?'BOARD '+Math.ceil(f.remaining)+'S':f.dock?'INBOUND':'AWAY'):avMission()===5?'LOCATED':'CANCELLED',x+101,a,1,boarding?gold:f?aqua:pink,'right')
 })
}
function airLobby(upper=false){
 const x=-390,y=-157;
 rect(x+9,y+10,781,322,'#09092799');
 rect(x,y,780,314,'#101533');
 for(let i=-384;i<380;i+=32)for(let j=-151;j<150;j+=32){
  rect(i,j,31,31,(i+j)%3?'#293055':'#2d355d');rect(i+2,j+1,28,1,'#40496a')
 }
 for(const d of [-1,1]){
  const a=d<0?-390:36;
  for(const b of [-157,145]){
   rect(a,b,354,12,ink);rect(a,b+1,354,4,'#3685ad');rect(a,b+2,354,1,aqua);
   for(let j=0;j<12;j++)rect(a+j*30,b,3,12,'#666794');
   for(let j=0;j<3;j++)glow(a+58+j*119,b,72,aqua,.22)
  }
  for(const j of [-157,39]){
   rect(d*383-7,j,14,118,ink);rect(d*383-3,j,5,118,d>0?gold:aqua);
   for(let k=0;k<6;k++)rect(d*383-7,j+k*19,14,3,'#616185')
  }
 }
 if(upper){
  for(let j=-326;j<360;j+=62){
   rect(j,-140,59,103,'#101835');rect(j+3,-138,1,99,aqua);
   for(let i=0;i<6;i++)rect(j+i*10,-43,7,-14-45*abs(sin(i+j)),'#203763');
   if(j%3)lamp(j+11,-97,pink,2.4)
  }
  avSign('PANORAMA   /   OBSERVATION DECK',0,-43,gold,1.39);
  for(const x of [-185,-35,115,265]){circ(x,62,23,ink);circ(x,61,20,'#594567');circ(x,61,8,'#473759');avBench(x-21,86,2)}
  avSign('01  ↓',-313,0,aqua,1.4);return
 }
 for(const [x,y,col] of [[-201,-39,pink],[183,-64,'#376fff'],[317,-25,gold],[-282,99,aqua],[0,-151,aqua],[0,138,'#1797ff']]){
  glow(x,y,106,col,.23);
  for(let n=0;n<12;n++)rect(x-29+n%4*11,y+n*4,24-n,1,col+'24')
 }
 for(const d of [-1,1]){
  rect(d*39,-147,2,291,'#49aece');
  for(let y=-130;y<122;y+=26){
   const b=y-wrap(T*21,26);line(d*22,b+5,d*15,b,'#54dfef',2);line(d*15,b,d*8,b+5,'#54dfef',2)
  }
 }
 for(let x of [-280,-133,117,272])for(let y of [-126,126]){
  rect(x-10,y-9,24,21,ink);rect(x-8,y-9,18,18,'#4e5473');rect(x-7,y-9,16,2,pink);glow(x,y,27,pink,.41)
 }
 avBench(-241,36,5);avBench(91,35,5);avBench(141,-93,5);
 avBoardText(-157,-142);
 rect(-361,65,112,42,ink);rect(-356,69,101,33,'#485575');rect(-344,77,78,17,ink);
 for(let i=0;i<5;i++){
  const u=wrap(i*54+airClock*30,260),a=clamp(min(u,226-u),0,100),b=u<100?0:u<130?u-100:u<226?30:260-u;
  rect(-361+a,65+b,12,9,coats[i]);rect(-359+a,65+b,2,9,ink)
 }
 avSign('BAGGAGE',-304,48,white);
 for(const [x,y,name,col] of [[211,71,'NEON CAFE',pink],[284,-34,'KIOSK',gold]]){
  rect(x,y,83,27,ink);rect(x+2,y+2,79,20,'#61385d');
  for(let k=0;k<5;k++)rect(x+7+14*k,y+6,10,9,k%2?white:col);
  avSign(name,x+42,y-11,col);glow(x+40,y+20,44,col,.39)
 }
 avSign('02  ↑  LOUNGE',-309,-23,white);avSign('SERA  /  89.9',-203,-23,pink);
 avSign('<  TAXI',-345,14,gold,1.09);avSign('PERMIT  >',320,14,gold,1.12);
 for(const d of [-1,1]){
  const x=d*102;rect(x-19,78,39,44,ink);rect(x-16,81,32,31,'#03599d');
  label('U1',x,89,2.12,white,'center');glow(x,96,39,'#267fff',.46)
 }
 for(let j=0;j<7;j++)rect(-30,107+j*6,60,5,j%2?'#353b62':'#505677');
 avSign('U1   /   VEYRA  ↓',0,94,aqua,1.24);
 securityArt();counterDetails();
 label('VEX',181,-27,2.52,'#737aaa','center',.94);
 label('NIGHT AIR',181,-5,1.18,'#9b95c1','center');
 avSign('HANGAR DESK',305,-126,aqua);
 for(const f of avFolks)if(f.i>=10&&f.i<32&&!f.hide){
  const n={...f,x:f.x-AX,y:f.y-AY};
  if(f.startledUntil>elapsed)n.a=f.avoid;
  pedSprite(n);
  if(f.captionUntil>elapsed)floatingMark(n,f.word,gold)
 }
 for(const n of avContacts)pedSprite({...n,x:n.x-AX,y:n.y-AY,walk:0,a:n.x<AX?0:Math.PI});
}
function avTerminalArt(){airLobby(true)}
