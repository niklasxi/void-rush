// Landmark-specific props. This artwork is in the room's 480 x 260 space.
function roomBackdrop(r,lo,w){
 const {kind,id}=r;
 if(kind==='garage'||kind==='jail'){
  rect(lo,0,w,78,kind==='garage'?'#161a30':'#231c36');
  for(let i=lo;i<lo+w-5;i+=18){rect(i,8,2,68,'#131329');rect(i+2,9,1,65,'#352844')}
  for(let y=15;y<29;y+=5){rect(lo,y,w,4,ink);rect(lo,y,w,1,'#65546a')}
  for(let j=0;j<4;j++){
   const x=lo+18+j*110;
   rect(x,29,76,5,ink);rect(x+4,30,68,2,'#83adbf');glow(x+36,31,42,aqua,.23)
  }
  if(kind==='garage'){
   for(let j=0;j<3;j++){
    const x=43+j*145;rect(x,39,103,34,ink);rect(x+4,42,95,30,'#38445e');
    for(let i=0;i<7;i++)rect(x+5,43+i*4,93,1,'#242a3d');
    label('B '+pad(j+1),x+51,51,1.56,'#acbcc7','center');
    for(const d of [1,97])for(let i=0;i<6;i++)rect(x+d,43+i*5,4,3,i%2?gold:ink)
   }
   for(let i=0;i<4;i++){
    rect(50+i*98,154,84,43,'#0e1224a8');
    for(const d of [0,83])rect(50+i*98+d,151,1,48,'#d7c88e');
    rect(58+i*98,157,68,1,'#ece8b475');label('0'+(i+1),124+i*98,186,.81,'#dddacc','right')
   }
   for(let i=0;i<3;i++){rect(29+i*6,110,4,19,['#d95251','#577799',gold][i]);rect(29+i*6,107,2,4,ink)}
  }else{
   for(let j=0;j<6;j++){
    const x=32+j*73;
    rect(x,37,56,35,ink);rect(x+3,39,50,31,'#151430');
    for(let k=0;k<6;k++)rect(x+3+k*9,39,3,33,'#696178');
    rect(x+18,47,19,10,ink);label(pad(j+1),x+27,49,.92,lilac,'center');
    rect(x+38,40,9,2,pink);glow(x+44,44,12,pink,.54)
   }
   for(let i=0;i<28;i++)rect(33+i*15,170,7,2,'#edc857');
   for(let i=0;i<3;i++){rect(60+i*7,85,5,4,white);rect(60+i*7,85,4,1,pink)}
   pedSprite({x:55,y:122,look:2,a:0,walk:0});pedSprite({x:65,y:210,look:6,a:.6,walk:0});
   for(let j=0;j<3;j++){bevel(411,95+12*j,19,11,aqua,'#304475');rect(414,96+j*12,12,4,'#abb8e5')}
  }
 }else if(kind==='roof'){
  for(let i=0;i<4;i++){
   const x=lo+31+354*(i%2),y=98+76*floor(i/2);
   bevel(x-20,y,38,31,'#494d68','#2e334a');circ(x,y+15,13,ink);
   for(let j=0;j<8;j++)line(x,y+15,x+12*cos(T*3+j*.785),y+15+12*sin(T*3+j*.785),'#59617a',2)
  }
  for(const x of [133,347])for(const y of [83,209])lamp(x,y,pink,5,.43+.25*sin(T*5));
  for(let j=0;j<10;j++)rect(151+j*19,183,11,2,gold);
  for(let y=192;y<220;y+=8)rect(239,y,2,4,white);
  label('SKY LIFT   /   '+stations[id].name,240,167,1.22,white,'center')
 }else if(kind==='lounge'){
  rect(27,78,425,136,'#59303e88');
  for(let j=0;j<18;j++)rect(28+j*24,80,2,133,'#a8837239');
  for(let i=0;i<2;i++){
   const x=70+i*228;rect(x-9,148,128,56,'#130e20');rect(x-6,151,122,50,'#473040');
   for(let j=0;j<4;j++){
    const a=x+28*j;bevel(a,158,24,36,'#c68653','#875443');rect(a+3,162,19,5,'#ffc788');rect(a+4,182,17,9,'#573444');
    if((i+j)%3===1)pedSprite({x:a+12,y:176,walk:0,a:-1.55,look:i+j})
   }
   glow(x+51,151,58,gold,.19)
  }
  for(let j=0;j<3;j++){circ(230+j*8,107,3,white);circ(230+j*8,107,2,'#562846')}
  for(let i=0;i<2;i++){pedSprite({x:124+225*i,y:98,walk:0,a:1.55,look:i+4});tube(42+376*i,86,17,2,gold)}
  const x=135+wrap(airClock*22,350);
  poly([x,35,x+14,34,x+23,24,x+26,24,x+23,34,x+35,35,x+33,38,x+10,38,x+4,34],'#bcd4f8');lamp(x+3,35,pink,2)
 }else if(kind==='flat'){
  if(!id){
   for(let j=0;j<7;j++){rect(100+j*6,77,5,6,'#49465a');rect(100+j*6,79,4,1,'#878099')}
   for(const [a,b] of [[178,112],[173,117],[306,199],[302,207],[316,205]]){
    rect(a+1,b+1,9,6,ink);rect(a,b,8,6,'#a68f81');rect(a+1,b+2,5,1,'#594858')
   }
   for(let i=0;i<6;i++)rect(106+i*4,207-i,3,9,['#854966','#4d4369','#ce9552'][i%3]);
   rect(103,216,30,4,ink);rect(349,202,26,13,'#6b4251');rect(350,204,24,2,'#ac7061');
   line(365,108,376,118,'#131120');line(376,118,376,143,'#131120');
   for(let i=0;i<18;i++)rect(96+wrap(i*73,281),81+wrap(i*93,130),2,1,'#d9bce344')
  }else if(id===1){
   rect(lo+2,77,w-4,145,'#91405e52');
   for(let i=0;i<12;i++)for(let j=0;j<5;j++){
    const x=lo+16+i*31,y=93+j*28;poly([x,y-6,x+6,y,x,y+6,x-6,y],'#ad637145')
   }
   for(let i=0;i<5;i++){rect(75+i*5,83,4,5,'#dbbd98');rect(75+i*5,84,3,2,pink)}
   bevel(288,181,31,23,'#d69960','#582739');rect(292,189,22,6,ink);label('612',303,189,.88,gold,'center')
  }else{
   rect(lo+18,89,82,125,'#61345661');
   for(let i=0;i<3;i++){
    const x=310+i*30;bevel(x,192,27,17,'#e1aca6','#7f6685');rect(x+2,194,23,2,white)
   }
   for(const x of [29,449])for(const y of [92,203]){circ(x,y,10,'#945864');for(let i=0;i<6;i++)circ(x+cos(i)*6,y+sin(i)*6,6,i%2?'#1f6054':'#48aa8d')}
   rect(191,101,96,7,'#543551');rect(191,101,96,1,gold);
   for(let i=0;i<19;i++){rect(192+i*5,102,4,4,dyes[i%6]);glow(193+i*5,101,9,gold,.24)}
  }
 }
}
function roomOverlay(r){
 if(r.kind==='garage'&&garageVehicle){
  const v=garageVehicle;
  rect(174,49,132,27,'#0c1027');rect(175,50,130,2,v.color);
  autoSprite({...v,x:200,y:62,a:0,hull:6});
  label(v.model,259,59,1.03,white,'center');
  label(v.power?'TUNED':'STOCK',259,68,.76,aqua,'center')
 }
 if(r.kind==='roof')rotor(240,118,0,gold);
 if(r.kind==='lounge')plaque('VEX   /   SKY CLUB',240,54,gold)
}

