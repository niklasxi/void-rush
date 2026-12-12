// Pixel-art cutaway. Carriage, doors, platform lights and rain animate
// separately from the district backdrop so the journey shares one camera.
function stationSign(x,y,w,bg,txt,col=white){
 rect(x-w/2-2,y-2,w+4,18,ink);rect(x-w/2,y,w,13,bg);
 rect(x-w/2,y,w,1,'#fafaff4a');rect(x-w/2,y+13,w,1,'#03041e');
 label(txt,x,y+3,1,col,'center',0,1)
}
function tube(x,y,w,h,tone){
 rect(x-1,y-1,w+2,h+2,ink);rect(x,y,w,h,tone);
 if(w>h)rect(x+1,y+1,w-2,1,white);else rect(x+1,y+1,1,h-2,white);
 glow(x+w/2,y+h/2,min(125,max(w,h)*.82),tone,.3)
}
function paintStation(s){
 const {color,name}=s,old=c,R=prng(518+s.i*241);
 const bg=s.bg=surface(1120,440);
 c=bg.getContext('2d');c.translate(560,0);
// Platform tiles and track bed.
 rect(-560,51,1120,391,'#08091c');
 for(let i=-560;i<560;i+=11){
  rect(i,208,6,116,'#24223b');rect(i+1,208,1,116,'#4d3953');
  rect(i,331,5,109,'#201e37')
 }
 for(let y of [224,292,346,413]){
  rect(-560,y-2,1120,9,'#040415');rect(-560,y,1120,4,'#352f4d');
  rect(-560,y,1120,1,'#8983a0')
 }
 for(let y=126;y<202;y+=13)for(let x=-560;x<560;x+=22){
  rect(x,y,21,12,['#35395d','#34395b','#403e65','#3a3b61'][floor(R()*4)]);
  rect(x,y,21,1,'#c6daff24')
 }
 rect(-560,128,1120,10,'#09082762');
 for(let j=0;j<1750;j++)rect(R()*1120-560,135+R()*65,1+R()*5,1,j%2?'#10113c32':'#c8dffe29');
 for(let d of [-1,1]){
  const cx=d*128;
  // Ribbed station wall and colored line band.
  const start=d<0?-560:40;
  rect(start,51,520,82,'#1c2046');
  for(let x=start;x<start+520;x+=8){
   rect(x,53,7,67,'#3f4576');rect(x,56,1,63,'#7a7fb4');
   rect(x,54,4,12,'#191a3e');rect(x,110,5,17,'#171938')
  }
  rect(start,81,520,24,color);rect(start,83,520,1,'#ffffff8a');
  rect(start,104,520,2,'#14152c');rect(start,128,520,4,ink);
  for(let j=0;j<3;j++){
   const u=cx+d*149*j;
   tube(u-58,69,116,3,aqua);glow(u,120,87,color,.34);
   stationSign(u,86,124,'#10112d',name);
   for(let k=0;k<10;k++)rect(u-59+R()*113,136+R()*52,1,4+R()*15,color+'45');
   if(j===0){
    const text=d<0?s.line+'  '+s.dest:'STREET    ↑';
    stationSign(u-d*5,109,max(91,text.length*6+8),'#151430',text,d<0?gold:aqua)
   }
  }
  const u=d*83;
  bevel(u-14,50,28,30,'#9cddff',cobalt);label('U',u,56,2.4,white,'center',.35);
  glow(u,62,32,'#1e70ff',.48);
  for(let x of [d*132,d*244,d*373]){
   bevel(x-8,126,16,47,'#abc7ef','#253661');
   rect(x-5,128,3,36,'#52648a');rect(x-6,130,12,19,color);
   label(s.line,x,136,.84,white,'center',0,1);
   tube(x-5,162,10,3,pink);glow(x,161,26,pink,.41)
  }
  // Outer-car wayfinding and the end of the platform.
  stationSign(d*coachWidth,107,105,'#111731',d<0?'STREET   >>':'<<   STREET',gold);
  stationSign(d*476,108,72,'#151430',d<0?'CAR  01':'CAR  03',aqua);
  const end=d*547;
  bevel(end-7,50,14,154,'#7795b4','#1d2740');
  for(let i=0;i<9;i++)rect(end-5,57+i*8,10,3,'#334471');
  tube(end-1,136,3,44,pink);
  for(let k=0;k<4;k++)rect(end-d*11,151+k*8,5,4,gold);
  furniture('bench',d*169-30,146,60,14,R);
  // Ticket machine, map and posters.
  const v=d*199;
  bevel(v-12,79,25,55,'#90abce','#173d69');
  rect(v-9,82,19,10,'#00a8ea');rect(v-7,84,12,3,white);
  rect(v-8,96,16,15,ink);rect(v-6,98,12,7,'#f17180');
  for(let i=0;i<4;i++)rect(v-6+3*i,107,2,2,gold);
  rect(v-7,120,14,4,ink);rect(v-5,120,10,1,aqua);
  for(let k=0;k<3;k++){
   let x=d*(55+15*k);
   rect(x-6,140,11,2,'#938bb0');
   rect(x-6,143,6,1,'#151839')
  }
  for(let x of [d*40,d*46]){
   bevel(x-3,51,7,87,'#718eca','#1c2951');tube(x-1,56,3,78,x===d*40?aqua:'#466fff')
  }
 }
 for(let i=0;i<16;i++){
  const y=54+i*5;
  rect(-36,y,73,5,'#14172e');rect(-36,y,73,3,i%2?'#464d78':'#515683');
  rect(-36,y,73,1,'#a9afda');rect(-36,y,73,4,'#06021b'+(15+i*5).toString(16).padStart(2,'0'))
 }
 for(let x of [-28,26])rect(x,53,2,81,'#fcc054af');
 for(let x of [-35,35])glow(x,86,64,'#0084ff',.47);
 rect(-560,194,1120,10,'#12162e');rect(-560,194,1120,3,'#ffd472');
 rect(-560,202,1120,1,'#7bbad2');
 for(let x=-560;x<560;x+=5){
  rect(x,194,2,3,'#926742');rect(x,187,3,4,'#968975');rect(x,187,2,1,milk)
 }
 for(let d of [-1,1])for(let i=0;i<3;i++){
  const x=d*(60+i*135);
  tube(x-14,199,28,3,aqua);glow(x,185,42,aqua,.28)
 }
 for(let d of [-1,1])for(let x of [d*209,d*334]){
  for(let i=0;i<4;i++)rect(x-9,170+i*3,17,1,'#aab7ca');
  glow(x,160,40,color,.34)
 }
 for(const id of coachIds){
  const u=id*coachWidth;
  for(const d of [-1,1]){
   rect(u+31*d-2,185,4,13,'#fff2bd');
   rect(u+31*d-2,184,9*d,3,'#fff2bd');
   for(let j=0;j<3;j++)rect(u+d*(50+6*j),189,3,3,'#fdb943')
  }
 }
 paintCar(s);
 c=old
}
function paintCar(s){
 const R=prng(41);
 s.car=surface(336,111);c=s.car.getContext('2d');c.translate(168,0);
 // Roof cut away above the aisle. Steel blue lower body, cream window
 // band and glass reflections stay visible from the street side.
 bevel(-168,4,336,91,'#8293ab','#0f142e');
 for(let x of [-166,159])for(let y=12;y<77;y+=6)rect(x,y,7,3,'#3d4161');
 bevel(-158,1,316,100,'#b1ceee','#1e5190');
 rect(-155,5,310,65,'#304675');
 for(let i=-153;i<151;i+=10){
  rect(i,11,9,57,i%3?'#46648f':'#44618f');
  rect(i,33,9,1,'#d4e5ff45');rect(i,53,9,1,'#16245039')
 }
 for(let d of [-1,1]){
  const k=d<0?-154:30;
  rect(k,2,124,11,'#ccdeef');rect(k,3,124,6,'#163561');
  tube(k+4,3,114,3,'#6befff');
  for(let j of [0,1]){
   const x=d*(62+60*j);
   for(let y of [12,54])furniture('seat',x-24,y,48,13,R);
   for(let i of [-26,26]){circ(x+i,39,3,ink);circ(x+i,39,2,'#fec654');rect(x+i-1,38,2,1,white)}
  }
  for(let i=0;i<45;i++)rect(k+R()*115,13+R()*49,R()*5,1,'#d8dcf531');
  glow(d*91,21,72,'#2fb8ff',.28);
  rect(d*29-2,1,4,15,ink);rect(d*29-1,1,2,13,gold)
 }
 rect(-155,66,310,17,'#d4e5ef');rect(-155,83,310,14,'#1461b3');
 rect(-154,66,308,2,white);rect(-154,95,308,2,'#2a91e4');
 for(let d of [-1,1]){
  for(let i of [0,1,2,3]){
   const x=d*(47+29*i);
   bevel(x-13,68,26,15,'#345282','#071b39');
   rect(x-10,70,20,7,'#2786b4');
   poly([x-9,70,x+3,70,x-4,78,x-11,78],'#75e4ff');
   rect(x-11,77,22,3,'#114068');rect(x-3,73,5,6,'#143057')
  }
  for(let i=0;i<3;i++)slashbar(d*122-12+i*7,84,7,10,i===0?aqua:white);
  for(let x of [58,125]){rect(d*x-13,98,26,7,ink);rect(d*x-10,100,20,2,'#3a3955')}
  rect(d*150-2,70,5,13,'#fe3866');glow(d*150,78,19,pink,.43);
  rect(d*150-2,71,4,5,white)
 }
 stationSign(0,69,60,'#0b2454','U-BAHN',white);
 label('VEYRA  /  '+s.line,0,87,1,white,'center',0,1)
}
