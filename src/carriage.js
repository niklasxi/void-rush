// The art is authored at 1672 by 941. Keep the stencil paths, the suspension
// pivots and the vanishing point in those units regardless of screen size.
const sky=(()=>{
 const panes=new Path2D(`
  M501 198Q505 172 522 187L647 270Q661 280 661 296V539Q661 563 643 564L523 570Q502 569 501 542Z
  M706 325L767 364Q776 370 776 387V542Q776 558 765 558L710 562L706 556Z
  M798 387L829 407Q834 411 834 424V548L831 556L799 558Z
  M846 420L857 429V554H846Z M873 439L878 444V552H873Z M884 448L893 455V551H884Z
  M1103 458L1109 453V550H1103Z M1115 450L1122 444V553H1115Z M1136 430L1149 422V553H1136Z
  M1163 415L1196 390V554H1166Q1163 548 1163 532Z
  M1220 384Q1220 374 1229 368L1305 296Q1311 290 1311 313V559L1231 557Q1220 557 1220 543Z
  M1344 290Q1344 279 1351 272L1457 205V478L1432 460Q1424 457 1419 462L1394 484V556H1344Z
  M1518 178Q1519 148 1540 136L1672 56V577L1589 573Q1566 522 1518 499Z`);
 // The seat, folded arms and boots share the carriage's coordinates. Only
 // the helmet moves against the raised collar, pivoting just behind the ear.
 const helmet=new Path2D(`
  M1281 535C1281 501 1314 463 1349 463Q1376 462 1400 487Q1406 497 1406 533
  L1392 561L1398 563Q1399 583 1393 601Q1389 611 1367 609L1345 606L1323 599
  Q1281 578 1281 535Z`);
 const collarEdge=new Path2D('M1260 442H1423V470L1392 560L1400 563V628H1260Z');
 const visor=new Path2D('M1345 548L1363 558Q1370 578 1364 607Q1345 606 1327 599Q1339 591 1345 548Z');
 const floorGlass=new Path2D('M718 941L773 811L957 624H1043L1215 851L1167 900L1164 941Z');
 const mod=(a,b)=>a-b*floor(a/b);
 const random=prng(3119);
 const beads=Array.from({length:390},()=>[random()<.5?-1:1,96+random()*572,random(),random(),random()]);
 const lightCache=new Map();
 function spill(x,y,rx,ry,col,opacity){
  if(opacity<.003)return;
  if(!lightCache.has(col)){
   const tile=surface(128,128),p=tile.getContext('2d'),g=p.createRadialGradient(64,64,0,64,64,64);
   g.addColorStop(0,col);g.addColorStop(.21,col+'ad');g.addColorStop(.49,col+'4a');g.addColorStop(1,col+'00');
   p.fillStyle=g;p.fillRect(0,0,128,128);lightCache.set(col,tile)
  }
  const old=c.globalAlpha;
  c.globalAlpha=old*min(1,opacity);
  c.drawImage(lightCache.get(col),x-rx,y-ry,rx*2,ry*2);
  c.globalAlpha=old
 }
 // A row of Veyra office blocks. Different depths move at different speeds,
 // with the near edge of a building hiding the next one.
 const towers=Array.from({length:16},(_,i)=>{
  const tile=surface(104,264),p=tile.getContext('2d');
  p.fillStyle=['#090e29','#090d25','#131e40','#08122c'][i%4];p.fillRect(0,0,104,264);
  p.fillStyle='#182948';p.fillRect(0,0,73,3);p.fillRect(1,0,2,264);
  p.fillStyle='#00071b9c';p.fillRect(73,0,31,264);
  const lit=['#2d8ec4','#32dfff','#ee4463','#ffad69','#83bfff','#009cdf'];
  for(let j=0;j<33;j++){
   const col=lit[random()>.84?(j+i)%6:i%2],full=random()<.14;
   for(let k=0;k<11;k++)if(full||random()<.37){
    p.globalAlpha=.16+random()*.83;
    p.fillStyle=col;p.fillRect(k*9+4,6+j*8,6,2+round(random()))
   }
  }
  p.globalAlpha=1;
  if(i%3===0){p.fillStyle=lit[i%6];p.fillRect(68,3,2,112);p.fillRect(70,4,10,2)}
  return tile
 });
 function city(side,meters){
  c.save();
  c.translate(1000,510);c.scale(side,1);
  // A 288 m circuit at 15 m/s. All scenery is projected toward the end door.
  for(const [b,pitch] of [[54,24],[19,36]]){
   const f=b*850;
   for(let j=floor((meters+f/690)/pitch);j<=(meters+f/92)/pitch;j++){
    const id=mod(j,288/pitch),texture=towers[(id*5+(side+1)*3+(b===19?1:0))%16];
    const z=max(.1,j*pitch-meters),far=f/(j*pitch+pitch*.85-meters);
    if(far<0||far>687)continue;
    const edge=min(1180,f/z),r=(far+edge)*.5/b;
    const top=-(b===54?(7+(id*9)%27):(2+(id*11)%16))*r;
    c.drawImage(texture,far-1,top,edge-far+1,40*r);
    if(id%3===1)rect(far+4,top-3,3,2,'#ff424e')
   }
  }
  // Project a strip lying parallel to the tracks, clipped before the camera.
  function band(a,b,y,h,col){
   if(b<=a||a>=690||b<90)return;
   const lo=max(89,a),hi=min(690,b);
   poly([lo,lo*y,hi,hi*y,hi,hi*(y+h),lo,lo*(y+h)],col)
  }
  // Retaining wall and service tunnel. Its mouth approaches first through
  // the far windows, then closes over the nearest seat.
  const entrance=mod(99-meters+144,288)-144;
  const near=2880/max(entrance,.1),far=2880/max(entrance+55,.1);
  if(far<690){
   band(far,near,-1,1.3,'#02091b');
   band(far,near,-.48,.085,'#091734');
   band(far,near,-.23,.025,'#070f29');
   band(far,near,-.12,.044,'#111831');
   band(far,near,.021,.022,'#234370');
   for(let z=entrance;z<entrance+55;z+=2.5)if(z>3&&z<33){
    const d=2880/z;
    rect(d,-d,d*.036,d*1.3,'#16305065')
   }
  }
  band(89,690,.055,.23,'#040c22');band(89,690,.058,.015,'#055487');
  for(let i=0;i<3;i++)band(89,690,-.36+i*.05,.01,'#060921cf');
  // A lit train on the adjacent track, moving toward the viewer at a
  // relative speed of 30 m/s. The four coaches have alternating dark doors.
  if(side<0){
   const nose=mod(411-meters*2+288,576)-288;
   for(let j=3;j>=0;j--){
    const z=nose+16*j;
    if(z>53||z<-10)continue;
    const a=4210/(z+15.65),b=4210/max(z,1);
    band(a,b,-.55,.8,'#0e1e35');band(a,b,-.524,.044,'#e54043');
    band(a,b,-.45,.029,'#acb8cc');band(a,b,.012,.037,'#f8354c');
    for(let k=0;k<8;k++){
     const l=4210/max(1,z+k*1.9+2),r=4210/max(1,z+k*1.9+.38);
     if(k%4===0){band(l,r,-.42,.61,'#30495e');band(l,r,-.33,.24,'#0e2136');continue}
     band(l,r,-.38,.29,'#c7ab86');band(l,r,-.38,.045,'#fffada');
     band(l,r,-.314,.17,'#fac282');band(l,r,-.16,.077,'#784750');
     if(k%3===2&&r<800){
      const x=l*.4+r*.6;
      circ(x,-x*.196,x*.034,'#17192b');rect(x-x*.048,-x*.17,x*.096,x*.091,'#17192b')
     }
    }
    if(!j&&b<760)spill(b,-.06*b,132,90,'#fffac7',.96)
   }
  }
  // Trackside cables and light strips. The apparent trail length is
  // projected along the rail, so the closest lamps streak the fastest.
  for(let j=0;j<4;j++){
   const z=mod((side===1?3.5:5)-meters,9)+j*9;
   if(z<.1||z>32)continue;
   const a=3070/(z+4.4),b=min(850,3070/z),blue=(a+b)*.5>far&&(a+b)*.5<near;
   const y=blue?-.158:-.207,col=blue?'#8beeff':'#ff485a';
   const core=blue?'#caffff':'#ff957c';
   band(a,b,y,.046,blue?'#06468888':'#cb104c45');
   band(a,b,y+.008,.013,col);band(a*.48+b*.52,b,y+.009,.009,core);
   band(a,(a+b)*.5,y+.034,.004,col);
   for(let j=0;j<5;j++){
    const r=3070/(z+.68*j+.31);
    band(r*.989,r,y+.005,.019,core)
   }
   spill((a+b)*.5,(a+b)*.5*y,(b-a)*.86,b*.085,col,.46)
  }
  // Contact poles in front of the lamps, at two different track offsets.
  for(let j=0;j<5;j++){
   const z=mod((side===1?4:0)-meters,9)+j*9;
   if(z<3.6||z>32)continue;
   const d=2690/z;
   rect(d,-d,max(3,d*.056),d*1.25,'#02051ae8');
   rect(d,-d,max(1,d*.005),d*1.25,'#27629b');
  }
  for(let j=0;j<6;j++){
   const z=mod((side===1?2:0)-meters,6)+j*6;
   if(z<1.2||z>32)continue;
   const i=round((meters+z-(side===1?2:0))/6);
   const d=min(850,2430/z),cold=d>far&&d<near;
   const y=cold?-.355:i%3===1?-.10:-.035;
   const col=cold?'#45cfff':i%3===1?'#1fdbff':'#ff2b50',r=2430/(z+2.35);
   band(r,d,y,.018,col);band(r,d,y+.025,.006,col);
   band(.55*r+.45*d,d,y,.009,cold?'#e7ffff':i%3===1?'#a1faff':'#ffad93');
   spill((r+d)/2,(r+d)*y/2,(d-r)*.91,d*.087,col,.78);
   if(i%2===0){
    const l=2430/(z+3.4);
    band(l,r,-.197,.01,'#fc3755');
    spill((l+r)*.5,-(l+r)*.097,.2*r,.046*r,'#ff3056',.4)
   }
  }
  c.restore()
 }
 function outside(phase,meters){
  c.save();c.clip(panes);
  c.globalAlpha=.88;
  city(-1,meters);city(1,meters);
  c.globalAlpha=1;
  // The glass is part of the car so drops descend independently of scenery.
  if(data.rain){
   for(const [side,d,a,b,k] of beads){
    const x=1000+side*d,y=510+d*(mod(a+phase*(1+floor(3*k)),1)-.78);
    const len=(3+b*24)*d/540;
    line(x,y,x-1,y-len,b>.8?'#67caffb7':'#70a6ed66',.65+k);
    if(b>.59)rect(x-1,y,1,2,'#bcfaffdc')
   }
  }
  c.restore()
 }
 // The straps hang on fixed brackets. Two slightly detuned pendulum modes
 // model lateral sway and a little braking along the carriage.
 const hooks=[[777,188,1],[840,286,.67],[874,346,.44],[907,398,.29],[931,438,.18]];
 function straps(q,surge){
  for(const side of [-1,1])for(let i=hooks.length-1;i>=0;i--){
   const [u,y,s]=hooks[i],x=1000+(1000-u)*side;
   const theta=.122*sin(q*9-i*.23+side*.08)+.053*sin(q*6+.4)+.034*sin(q*13+i*1.1)+.022*surge;
   c.save();c.translate(x,y);c.scale(s,s);
   rect(-6,-9,12,17,'#011023');rect(-3,-8,8,13,'#657c90');rect(3,-8,2,14,'#defffb');
   c.rotate(theta);
   const length=53+side*2*sin(q*7+.25);
   rect(-7,1,14,length,'#030417');rect(-4,3,7,length-3,'#493744');
   rect(2,4,2,length-7,'#c7c3b9');rect(-5,17,10,5,'#05081b');
   c.translate(0,length);c.scale(.98+.055*cos(q*9),1);
   c.beginPath();c.moveTo(-2,1);c.lineTo(-25,48);c.quadraticCurveTo(-28,56,-17,56);
   c.lineTo(18,56);c.quadraticCurveTo(28,56,24,48);c.lineTo(2,1);c.closePath();
   c.lineJoin='round';
   c.strokeStyle='#010514';c.lineWidth=12;c.stroke();
   c.strokeStyle='#296072';c.lineWidth=7;c.stroke();
   c.strokeStyle='#68f3de';c.lineWidth=2;c.stroke();
   rect(-16,53,33,5,'#bbfff1');rect(-6,-7,12,13,'#08091c');rect(-4,-5,9,6,'#755962');
   c.restore()
  }
 }
 // The light cast onto the seats, posts and polished floor follows the
 // same track fixtures as the outside streaks. No external video decoder.
 function lightCar(q,meters,dim,warm){
  c.save();
  if(dim>.001)rect(0,0,1672,941,'rgba(0,4,26,'+(.29*dim)+')');
  c.globalCompositeOperation='lighter';
  spill(1000,97,181,511,'#26ffe9',.086+.012*sin(q*69)+.05*dim);
  spill(1000,445,47,19,'#ff7609',.16+.065*sin(q*5));
  spill(1000,805,58,272,'#33fff2',.11+.04*sin(q*9));
  for(let side of [-1,1]){
   const offset=side===1?2:0;
   for(let j=0;j<4;j++){
    const z=mod(offset-meters,6)+6*j;
    const d=2450/(z+1);
    if(d>885||d<110)continue;
    const amount=min(1,(885-d)/150,(d-110)/130),i=round((meters+z-offset)/6);
    const col=dim>.6?'#61bbff':i%3===1?'#14ceff':'#ff1747';
    spill(1000+side*d,520+.22*d,d*.61,d*.49,col,amount*.36);
    for(const pole of side<0?[307,137,93]:[137,93]){
     const v=max(0,1-abs(d-pole)/(pole*.47));
     spill(1000+side*pole,493,pole*.065,pole*1.02,col,amount*v*.52)
    }
    const x=1000+side*d*.44,y=563+d*.62;
    c.save();c.clip(floorGlass);
    spill(x,y,.23*d,d*.43,col,amount*.34);
    for(let k=0;k<8;k++){
     const w=2+sin(q*18+k)*1.3;
     c.globalAlpha=amount*(.10+.12*abs(sin(k*17+q*7)));
     rect(x+side*4*(k-3),y+22*sin(k*9),w,d*(.07+.23*abs(sin(k))),col)
    }
    c.globalAlpha=1;c.restore()
   }
  }
  if(warm>0){
   spill(711,503,510,490,'#ffb566',warm*.23);
   spill(934,810,270,240,'#ff8331',warm*.19)
  }
  c.restore()
 }
 function bowedHead(q,meters,dim,warm,surge){
  // A slow exhale as the car goes dark. Keep the weight on the bench,
  // with only a small response to the suspension at the neck.
  const breath=sin(q*4-.4)+.27*sin(q*8+.4);
  const dip=((1-cos(q))*.5)**3;
  const angle=.012*breath-.055*dip+.002*surge;
  c.save();c.clip(collarEdge);
  c.translate(1357,536+.55*breath);
  c.rotate(angle);c.scale(1.045,1.045);c.translate(-1357,-536);
  c.clip(helmet);
  c.drawImage(cover,1275,455,138,165,1275,455,138,165);
  c.globalCompositeOperation='lighter';
  const flash=(.5+.5*cos(q*16+1.75))**3;
  spill(1371,465,64,33,dim>.5?'#5eafff':'#ff2a51',.26*flash);
  spill(1298,524,29,53,'#ffb666',warm*.36);
  c.clip(visor);
  // The downturned visor catches the floor reflections at a grazing angle.
  const y=623-mod(meters+4,12)*9;
  const hue=warm>.45?'#ffe9b0':'#56faff';
  spill(1349,y,41,20,hue,.48);
  poly([1320,y-18,1374,y+11,1374,y+16,1320,y-13],'#ddfffd9c');
  line(1320,y-21,1374,y+8,hue,1.2);
  c.restore();
  c.save();c.globalCompositeOperation='lighter';
  spill(1286,710,83,98,'#34dacc',.044+.04*flash);
  spill(1305,626,152,195,'#ff9b47',warm*.20);
  c.restore()
 }
 return function sky(sun=0){
  const phase=titlePhase(),q=phase*TAU,meters=phase*288;
  const dim=clamp(min(meters-91,147-meters)/6,0,1);
  const warm=clamp(min(meters-195,236-meters)/5,0,1)*(.78+.14*sin(q*36));
  const surge=data.shake?sin(q*32)+.37*sin(q*64+.54):0;
  // Frame the right bench even on a tablet. Ultrawide screens reveal
  // more of the dark partition instead of cropping the passenger's legs.
  const scale=clamp(W/1672,H/941,H/820)*1.026;
  const sway=data.shake?5.8*sin(q*6)+1.4*sin(q*9)+.36*sin(q*54):0;
  const bob=data.shake?1.6*sin(q*9+.27)+.86*surge+.36*sin(q*91):0;
  rect(0,0,W,H,'#020619');
  c.save();c.imageSmoothingEnabled=true;
  if(cover.naturalWidth){
   c.save();c.translate(W-672*scale+14+sway,H-471*scale+10+bob);
   if(data.shake)c.rotate(.0033*sin(q*6+.76)+.00085*sin(q*17));
   c.scale(scale,scale);c.translate(-1000,-470);
   c.drawImage(cover,0,0,1672,941);
   outside(phase,meters);
   if(sun){c.save();c.clip(panes);morningPanes(sun,meters);c.restore()}
   straps(q,surge);
   bowedHead(q,meters,dim,warm,surge);
   lightCar(q,meters,dim,warm);
   c.restore()
  }
  const shade=c.createLinearGradient(0,0,max(W*.47,485),0);
  shade.addColorStop(0,'#00041684');shade.addColorStop(.49,W<1110?'#00051ac7':'#01041b59');shade.addColorStop(1,'#01031a00');
  rect(0,0,W,H,shade);
  const fade=c.createLinearGradient(0,586,0,720);
  fade.addColorStop(0,'#02051b00');fade.addColorStop(1,'#010316af');rect(0,586,W,134,fade);
  c.restore()
 }
})();
