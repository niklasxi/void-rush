// Arrival is drawn into the same low-resolution canvas as the playable street.
// Cache the skyline, then move the layers, cables and passing lights independently.
let arrival=0,panorama=null;
const arrivalLength=10.8;
function arrive(){
 clearInput();arrival=0;mode='arrival';deck.dim(false);deck.play(0);deck.fx('trainOut')
}
function endArrival(){
 if(mode!=='arrival')return;
 panorama=null;start();transition=.27
}
function backdrop(){
 const old=c,layers=[];
 for(let j=0;j<3;j++){
  const R=prng(855+j*143),layer=surface(vw+250,288);
  layers.push(layer);c=layer.getContext('2d');
  for(let x=-15;x<layer.width;){
   const w=round(8+j*4+R()*(12+10*j)),h=round((.24+R()*.76)*[84,102,77][j]);
   const y=206-h,body=['#522652','#221742','#0d0b26'][j],edge=['#962756','#402052','#261441'][j];
   const lit=R()>.65?['#44adc6','#66efff','#29abd2']:['#e74b75','#ff8357','#ff245e'];
   rect(x,y,w,h+15,body);rect(x,y,w*.18,h,edge);
   rect(x+w*.24,y-4,w*.59,5,body);
   for(let b=0;b<3;b++){
    const u=x+2+floor(R()*(w-5)),high=round(5+R()*14);
    rect(u,y-high,1,high,body);if(R()<.25)rect(u,y-high,1,1,pink)
   }
   for(let a=3;a<w-1;a+=4)for(let k=4;k<h;k+=5){
    if(R()>.52)continue;
    rect(x+a,y+k,2,R()>.94?3:1,R()>.47?edge:lit[floor(R()*3)]+(j?'b3':'8a'))
   }
   if(j===1&&R()<.52){
    const col=lit[1];
    rect(x+1,y+2,1,h*.7,col);rect(x+1,y+2,w-3,1,col);
    glow(x,y+3,18,col,.34)
   }
   if(j===2&&R()>.47){
    const col=lit[2];
    rect(x+3,y+1,w-5,14,'#170826');rect(x+4,y+2,w-7,1,col);
    for(let b=0;b<w-10;b+=3)rect(x+6+b,y+5,2,2+R()*6,b%2?col:lit[1]);
    glow(x+w*.5,y+7,27,col,.52)
   }
   x+=w+floor(R()*4)
  }
 }
 c=old;return layers
}
function needle(x,y,h,col,t){
 c.save();c.translate(round(x),y);
 const dark='#100927';
 rect(-12,19,24,h,dark);rect(-9,6,18,h,dark);rect(-5,-1,10,14,dark);
 rect(-1,-30,2,31,dark);rect(0,-29,1,20,col);
 for(let d of [-1,1]){
  rect(d*7,8,1,h*.75,col);
  rect(d*10,20,1,h*.54,col);
  for(let j=0;j<9;j++)rect(d*3-1,15+j*6,2,2,j%2?'#773869':col)
 }
 rect(-6,3,12,2,col);rect(-13,26,26,1,col);
 glow(0,-30,9,col,.8+.18*sin(6*t));
 rect(-1,-31,3,2,white);c.restore()
}
function express(x,y){
 c.save();c.translate(round(x),y);
 // Connected cars, the courier in the lead window, light spilling onto the rail.
 for(let j=0;j<6;j++){
  const u=-129*j-125;
  rect(u-5,4,8,22,ink);rect(u,-2,119,30,'#09091f');rect(u,0,119,24,'#35487a');
  rect(u,0,118,2,'#8298c2');rect(u,3,120,14,'#111330');
  rect(u,18,119,3,'#e91c64');rect(u,21,119,1,'#ff815e');
  for(let k=0;k<8;k++){
   let l=u+4+k*14;
   const door=k===1||k===5;
   if(door){
    rect(l-1,2,13,22,'#202e57');rect(l+5,2,1,22,ink);
    for(let d of [0,6])rect(l+d,5,4,10,'#3596b8')
   }else{
    rect(l,5,11,10,'#37c4e6');rect(l,5,11,2,'#b3fff8');
    rect(l+1,7,3,7,'#79ecea');rect(l+6,10,1,5,'#228bb8');
    if((j+k)%3===1){
     const courier=j===0&&k===7;
     rect(l+3,9,5,4,ink);rect(l+2,12,7,3,courier?gold:'#214370');
     if(courier)rect(l+6,10,2,1,aqua)
    }
   }
  }
  for(const a of [9,94]){rect(u+a,24,16,6,ink);rect(u+a,25,11,1,'#6d4681')}
  rect(u+5,0,26,1,white);glow(u+60,11,55,aqua,.15)
 }
 poly([-8,-2,-1,-2,6,13,6,22,1,26,-8,26],'#263767');
 poly([-7,2,-1,2,4,13,-7,13],'#0a0b27');rect(-6,4,7,2,aqua);
 poly([4,16,90,6,108,23,4,20],'#92f3ff26');glow(6,18,40,aqua,.72);rect(1,16,6,3,white);
 c.restore()
}
function arrivalFrame(dt){
 arrival+=dt;
 if(arrival>=arrivalLength){endArrival();world();return}
 const t=arrival,mid=vw/2,R=prng(612);
 const ease=n=>{n=clamp(n,0,1);return n*n*(3-2*n)};
 c=scene.getContext('2d');c.imageSmoothingEnabled=false;
 if(!panorama||panorama[0].width!==vw+250)panorama=backdrop();
 const sky=c.createLinearGradient(0,0,0,201);
 for(const [k,col] of [[0,'#020117'],[.38,'#100d36'],[.58,'#552058'],[.81,'#ec2455'],[1,'#ff7b5e']])sky.addColorStop(k,col);
 rect(0,0,vw,288,sky);
 for(let j=0;j<130;j++)rect(R()*vw,R()*116,1,1,'#ccd5ff62');
 const moon=vw*.766-t*1.1;
 glow(moon,115,130,'#ff2159',.69);
 for(let i=-49;i<=49;i++){
  const w=sqrt(49*49-i*i);
  if(i<0||i%6>i/22)rect(moon-w,115+i,w*2,1,i<-22?'#ff876d':i<5?'#ff5463':'#fa265d')
 }
 for(let i=0;i<36;i++)rect(wrap(R()*(vw+98)-t*3,vw+98)-94,62+R()*92,20+R()*100,1+R()*3,'#2813394d');
 c.drawImage(panorama[0],round(-2*t),0);
 needle(mid+vw*.265-4*t,81,120,'#ff3067',t);
 needle(mid-vw*.31-3*t,105,107,'#37d8ff',t);
 c.drawImage(panorama[1],round(-6*t),0);
 for(let i=0;i<8;i++){
  const x=wrap(74+i*113+t*(i%2?42:-26),vw+90)-45,y=88+(i*29)%65;
  rect(x,y,6,2,ink);rect(x+1,y,1,1,aqua);rect(x+5,y,1,1,pink);glow(x,y,6,pink,.54)
 }
 c.drawImage(panorama[2],round(-19*t),0);
 rect(0,200,vw,88,'#080721');
 for(let i=0;i<400;i++){
  const x=R()*vw,y=R()*65;
  rect(x+3*sin(t*4+y),200+y,1+R()*11,1,i%3?'#5ea7f144':'#ef195c63')
 }
 // Viaduct and water reflections.
 rect(0,228,vw,11,'#060413');rect(0,227,vw,1,'#9b477e');
 for(let u=-wrap(t*75,96);u<vw;u+=96){
  poly([u,238,u+42,238,u+29,250,u+29,280,u+14,280,u+14,250],'#070416');
  rect(u+4,231,83,1,'#43254d');rect(u+13,236,4,1,pink);glow(u+15,238,11,pink,.49)
 }
 for(let u=-wrap(t*81,135);u<vw+135;u+=135){
  rect(u,152,3,74,ink);rect(u-5,155,27,3,ink);
  line(u,160,u+68,169,ink);line(u+68,169,u+135,160,ink);
  rect(u+8,158,13,2,aqua);glow(u+15,159,21,aqua,.5)
 }
 express(-35+(vw*.82+35)*ease((t+.15)/5.5)+vw*.5*ease((t-6)/3.7),197);
 for(let u=-wrap(t*227,246);u<vw+23;u+=246){
  rect(u,5,6,264,'#050417');rect(u+6,83,3,66,'#050417');
  rect(u+1,99,1,38,'#af1651');rect(u-6,146,11,28,'#050417')
 }
 if(data.rain)for(let i=0;i<245;i++){
  const x=wrap(R()*vw-t*249,vw),y=wrap(R()*288+t*131,288);
  line(x,y,x-5,y+3,'#99c2f743',.65)
 }
 // The first and last tunnels mask the cut to the carriage.
 const tunnel=vw*(1-ease((t-.36)/1.9)),exit=vw*ease((t-8.98)/1.52);
 if(tunnel>0){rect(0,0,tunnel,288,'#030418');rect(tunnel-3,0,2,288,'#1d1842')}
 if(exit>0)rect(vw-exit,0,exit,288,'#030418');
 if(t<1.81||t>9.2)for(let i=0;i<4;i++){
  const u=wrap(234*i-637*t,vw+280)-155;
  if(u+124<tunnel||u>vw-exit){rect(u,173,124,2,aqua);rect(u,176,115,3,'#1178ab');glow(u+65,175,84,aqua,.39)}
 }
 c=ctx;c.imageSmoothingEnabled=false;c.drawImage(scene,0,0,W,H);
 const vignette=c.createRadialGradient(W/2,360,127,W/2,360,W*.66);
 vignette.addColorStop(0,'#05031200');vignette.addColorStop(1,'#030112cc');rect(0,0,W,H,vignette);
 c.save();c.globalAlpha=ease((t-2.27)/.71)*(1-ease((t-7.35)/.78));
 c.translate(W/2,157);c.scale(1.03+t*.018,1);c.transform(1,0,-.17,1,0,0);
 label('VEYRA',-3,4,12,pink,'center',.97,2.1);
 label('VEYRA',3,-1,12,aqua,'center',.97,2.1);
 label('VEYRA',0,0,12,white,'center',.97,2.1);
 c.restore();
 c.save();c.globalAlpha=ease((t-3.1)/.7)*(1-ease((t-7.18)/.7));
 label('THE CITY THAT NEVER SLEEPS',W/2,269,2.14,ink,'center',.5,2.9);
 label('THE CITY THAT NEVER SLEEPS',W/2,267,2.14,white,'center',.22,2.9);c.restore();
 scans();
 rect(0,0,W,74,'#02020c');rect(0,H-74,W,74,'#02020c');
 rect(38,30,6,13,pink);label('U1    /    NIGHT SERVICE',61,30,1.77,aqua);
 label('2089    /    03.17',W-38,30,1.77,lilac,'right');
 const sub=t<3.25?'THE DIRECTORATE HAS DECLARED A CURFEW.':t<7?'ONLY THE NIGHT LINE IS STILL RUNNING.':'NEXT STOP   /   '+maps[run.station].name;
 label(sub,38,H-45,1.88,t<7?white:aqua);
 label(touchMode?'TAP TO SKIP':'ENTER  /  SKIP',W-38,H-45,1.64,lilac,'right');
 rect(0,H-2,W*t/arrivalLength,2,pink);
 btn(0,0,W,H,endArrival)
}
