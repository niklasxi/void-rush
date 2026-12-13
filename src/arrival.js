// Arrival is drawn into the same low-resolution canvas as the playable street.
// Cache the skyline, then move the layers, cables and passing lights independently.
let arrival=0,panorama=null;
const addressStart=11.39,signalStart=16.42,signalEnd=20.04,arrivalLength=20.79;
// Mouth opening sampled every 50 ms from the spoken address.
const addressMouth='0224444301332222112122111233222221210000132221211100000';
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
function express(x,y,arrival=true){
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
     const courier=arrival&&j===0&&k===7;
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
function nightTrain(t,mid,R,ease){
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
}
function arrivalFrame(dt){
 const before=arrival;
 arrival+=dt;
 if(before<10&&arrival>=10)deck.fx('address');
 if(before<16&&arrival>=16)deck.fx('intercept');
 if(arrival>=arrivalLength){endArrival();world();return}
 const t=arrival,mid=vw/2,R=prng(612);
 const ease=n=>{n=clamp(n,0,1);return n*n*(3-2*n)};
 c=scene.getContext('2d');c.imageSmoothingEnabled=false;
 if(!panorama||panorama[0].width!==vw+250)panorama=backdrop();
 if(t<10||t>=signalEnd){
  nightTrain(t,mid,R,ease)
 }else{
  cityBroadcast(t);
  c.save();c.globalAlpha=1-ease((t-10)*5)+ease((t-signalEnd+.38)/.38);
  rect(0,0,vw,288,'#030418');c.restore()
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
 const interruption=t>=10&&t<signalEnd,station=t<16?'STATE BROADCAST':'UNLICENSED SIGNAL';
 rect(38,30,6,13,pink);label(interruption?station:'ACT 01    /    CITY OF FREEDOM',61,30,1.77,interruption&&t<16?'#ff6480':aqua);
 label('2089    /    '+watch().replace(':','.'),W-38,30,1.77,lilac,'right');
 const sub=t<3.25?'THE DIRECTORATE HAS DECLARED A CURFEW.':
  t<7?'ONLY THE NIGHT LINE IS STILL RUNNING.':
  t<10||t>=signalEnd?'NEXT STOP   /   '+(run.station===8?'VEX':maps[run.station].name):
  t<16?(voiceBank.welcome?.[1]||'Welcome to the city of freedom.'):(voiceBank.signal?.[1]||'89.9 is still transmitting.');
 label(sub,38,H-45,min(1.88,(W-260)/(7*sub.length)),t<7||interruption&&t<16?white:aqua);
 label(touchMode?'TAP TO SKIP':'ENTER  /  SKIP',W-38,H-45,1.64,lilac,'right');
 rect(0,H-2,W*t/arrivalLength,2,pink);
 btn(0,0,W,H,endArrival)
}

// The train's display cuts from the timetable to a compulsory city address.
// Artwork uses the same swept hair, dark visor and cyan rim as the street screens.
function directorPortrait(t){
 const black='#060517',navy='#15102e',wine='#681137',red='#cb1645',hot='#ff3555',lit='#ff906c';
 const chalk='#ffd3a0',slate='#344563',ice='#89e7ed';
 c.save();c.translate(0,round(sin(t*1.95)));
 // High collar, shoulder seams and the Directorate pin.
 poly([-126,137,-117,95,-101,84,-58,68,-50,37,32,35,43,65,84,86,103,135],black);
 poly([-119,105,-112,94,-57,72,-42,93,-84,88],slate);
 poly([-120,110,-113,98,-71,83,-97,98],ice);
 poly([-57,70,-51,38,-42,36,-50,64,-25,92,6,119,-26,100],slate);
 poly([-50,39,35,36,29,79,10,106,-19,84],wine);
 poly([-29,45,24,51,13,91,-22,73],navy);
 poly([35,46,46,64,88,87,94,105,73,86,32,76,15,99],red);
 poly([35,49,42,65,74,81,44,74,31,70],hot);
 poly([-40,55,-4,88,17,99,36,67,61,83,27,118,-4,139,-51,76],navy);
 poly([-52,62,-4,98,14,107,4,126,-58,78],black);
 poly([18,105,63,80,54,93,26,108,11,123],wine);
 for(let j=0;j<3;j++)poly([-97+j*10,112,-90+j*10,109,-94+j*10,118,-101+j*10,121],j===2?hot:slate);
 seal(55,107,13,hot);
 // Hard side lighting on the cheek, jaw and temple.
 poly([-40,-46,-22,-71,22,-68,44,-49,48,-17,40,4,40,36,23,65,5,66,-28,43,-42,12,-49,-11],black);
 poly([-31,-45,10,-61,40,-47,43,-14,36,8,36,37,21,59,3,58,-26,39,-36,3],wine);
 poly([-16,-40,38,-49,40,-18,33,3,35,34,21,57,9,57,4,43,-9,36,-16,11],red);
 poly([3,-45,35,-48,42,-30,37,-12,28,2,34,20,30,34,21,54,12,52,10,40,1,25],lit);
 poly([7,-34,29,-43,36,-38,37,-25,21,-24],chalk);
 poly([24,4,35,2,35,19,29,25],hot);
 poly([-14,1,10,6,1,16,-12,20,-7,31,-20,17],hot);
 poly([-23,13,-14,26,-9,43,-25,37],navy);
 poly([13,1,19,1,22,17,28,21,23,25,11,23,16,19],wine);
 poly([20,1,23,2,29,20,22,20],chalk);
 poly([6,19,14,25,2,36],red);
 poly([9,27,30,29,27,32,5,32],hot);
 poly([7,40,27,40,21,44,9,44],wine);
 const mouth=Number(addressMouth[floor((t+10-addressStart)*20)]||0);
 poly([4,33,13,31,30,32,27,34+mouth,9,34+mouth],black);
 if(mouth>1)rect(11,33,14,1,chalk);
 rect(15,38,10,1,chalk);
 // Silver quiff with a cold edge and one loose lock.
 poly([-49,5,-58,-40,-49,-55,-53,-70,-30,-66,-13,-79,19,-83,46,-71,54,-58,43,-40,31,-39,18,-48,-8,-38,-24,-27,-29,9],black);
 poly([-45,-8,-54,-41,-43,-52,-48,-64,-27,-59,-13,-73,20,-78,44,-67,50,-58,41,-45,25,-52,-12,-39,-31,-22,-31,1],slate);
 poly([-48,-46,-40,-54,-31,-51,-7,-68,13,-72,34,-66,2,-64,-23,-47,-38,-40,-47,-18],ice);
 poly([-16,-71,16,-80,36,-72,-3,-69,-24,-58],white);
 poly([-43,-37,-20,-42,0,-55,19,-56,-16,-34,-32,-25,-33,-7,-42,-20],navy);
 poly([10,-63,38,-64,48,-57,40,-48,42,-57],hot);
 poly([-37,-36,-20,-36,-36,-28,-42,-10],aqua);
 poly([-39,1,-46,-2,-47,10,-38,24,-28,19,-29,3],black);
 poly([-40,2,-43,9,-38,18,-35,17,-37,9,-31,7],slate);
 rect(-38,18,4,12,ice);rect(-37,25,2,7,aqua);
 // The sweep is reflected in the glass, under the black frame.
 poly([-41,-19,-10,-20,10,-15,46,-21,44,1,28,8,15,4,8,1,0,9,-21,8,-33,-3,-41,-4],black);
 poly([-26,-13,4,-10,5,-1,-1,5,-18,4],slate);
 poly([-22,-12,4,-9,0,-6,-17,-8],ice);
 poly([15,-10,42,-16,40,-10,20,-7],aqua);
 poly([-16,-9,-9,-8,-15,2,-20,0],aqua);
 const glint=-24+wrap(t*17,82);
 if(glint<4||glint>17&&glint<37)rect(glint,-9,2,9,white);
 rect(-36,-16,6,2,hot);rect(29,-10,7,2,white);
 glow(29,-9,24,aqua,.42);glow(-11,-9,30,aqua,.24);
 c.restore()
}
function cityBroadcast(t){
 const u=t-10,link=u>=6,accent=link?aqua:pink,mid=vw*.5;
 const R=prng(273+floor(t*15)),signal=link?u-6:u;
 const glitch=signal<.34||!link&&u>5.76;
 c.save();
 const bg=c.createLinearGradient(0,0,vw,0);
 bg.addColorStop(0,link?'#07172a':'#410d2a');bg.addColorStop(.83,'#080519');
 rect(0,0,vw,288,bg);
 c.save();c.translate(mid,144);const scale=min(1,vw/432);c.scale(scale,scale);
 if(!link){
  c.translate(-105,0);
  glow(0,-8,173,pink,.54);
  for(let i=0;i<5;i++){
   c.strokeStyle=i===3?'#fe305a':'#d11a4d76';c.lineWidth=i===3?3:1;
   c.beginPath();c.arc(0,0,87+i*7,0,TAU);c.stroke()
  }
  for(let j=0;j<44;j++){
   const k=j*TAU/44+u*.049;rect(108*cos(k),108*sin(k),2,2,'#ff8483')
  }
  c.save();c.translate(0,1);c.scale(.98+.016*u,.98+.016*u);directorPortrait(u);c.restore();
  c.translate(123,0);
  seal(10,-63,12,pink);label('DIRECTORATE',32,-69,1.66,pink,'left',.42,2.1);
  rect(0,-42,177,1,'#963350');
  label('DIRECTOR',2,-25,2.1,'#ff8395','left',.38,3);
  label('VOSS',0,1,6.65,pink,'left',.97,1.9);label('VOSS',2,-1,6.65,white,'left',.97,1.9);
  rect(2,58,173,1,pink);label('MINISTRY OF VOICE',3,69,1.26,'#ff90a4','left',.22,2);
 }else{
  const k=signal;
  glow(0,0,160,'#0860cc',.43);
  for(let j=-128;j<=128;j++){
   const wind=(1+sin(j*.21+k*8)*cos(k*3+j*.06))*.5;
   const h=1+wind*wind*(2+28*sin(j*.069-k*5)**2);
   rect(j*2,-h,1,h*2,abs(j)<48?'#3ae8ff33':accent)
  }
  label('89.9',0,-24,6.1,aqua,'center',.87,1.82);
  label('PIRATE RADIO',0,42,1.56,white,'center',.25,2.2);
  label('NIX',0,-66,1.9,pink,'center',.5,2.8)
 }
 c.restore();
 const band=wrap(t*64,267);
 rect(0,band,vw,6,accent+'0c');
 for(let i=0;i<68;i++)rect(R()*vw,R()*288,R()*21,1,'#e3efff1f');
 if(glitch)for(let i=0;i<38;i++){
  const y=30+R()*228;
  rect(R()*vw*.5,y,R()*vw,R()*4+.6,i%2?accent+'51':'#050417ee')
 }
 for(let y=0;y<288;y+=3)rect(0,y,vw,1,'#03031040');
 c.restore()
}
