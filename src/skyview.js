function avClouds(a,z,k){
 if(z<45)return;
 const time=airClock;
 c.save();
 c.globalAlpha=clamp((z-45)/145,0,1)*(.46+.54*airWeather(a));
 for(let j=0;j<18;j++){
  const x=wrap(j*237.2+time*3-a.x*k*.6,vw+245)-125,y=wrap(j*83.43-a.y*k*.6,vh+107)-53;
  for(let i=0;i<5;i++){
   const h=14+sin(j*3+i*8)*7;
   c.save();c.translate(x+i*18,y+sin(i*j)*11);c.scale(2.82,1);glow(0,0,h*2,'#7662a3',.145);c.restore()
  }
 }
 c.restore()
}
function avBackdrop(a,z,k,dx=0,dy=0){
 const left=a.x-(vw/2+dx)/k,top=a.y-(vh/2+dy)/k;
 avBox={l:left,t:top,r:left+vw/k,b:top+vh/k,k};
 c.save();c.translate(vw/2+dx,vh/2+dy);c.scale(k,k);c.translate(-a.x,-a.y);
 airTerrain();
 if(airSeen(AX-425,AY-390,850,606)){
  if(k>.32&&av.zone==='pilot'&&z<28)avLocal(AX,AY,()=>airLobby());
  else {
   const q={x:AX-390,y:AY-157,w:780,h:314,col:aqua,top:58,type:'terminal'};airRoof(q);
   label('VEX',AX,AY-91,13,white,'center',.94);rect(AX-223,AY+32,446,6,aqua)
  }
 }
 if(k>.3){paintFence(true);drawTravellers()}
 for(const p of airframes){
  if(!avVisible(p)||p===av.p&&av.zone==='cabin'||!airSeen(p.x-206,p.y-206,412,412))continue;
  const scale=p===av.p?min(1.7,max(.75,49/(p.m.len*k))):1;
  c.save();c.globalAlpha=.58-p.z*.0014;
  avPlane(p,p.x+6+p.z*.55,p.y+9+p.z*.69,scale,true);c.restore();
  if(p!==av.p)avPlane(p,p.x,p.y,min(1.95,max(.89,18/(p.m.len*k))))
 }
 c.restore();
 if(z>6){
  const g=c.createLinearGradient(0,0,0,vh);g.addColorStop(0,'#98409552');g.addColorStop(.46,'#48368824');g.addColorStop(1,'#06429c3b');
  c.globalAlpha=min(1,z/200);rect(0,0,vw,vh,g);c.globalAlpha=1;
  avClouds(a,z,k)
 }
}
function airCabin(p){
 const half=avCabinLength(),manifest=airManifest(p);
 if(av.sit){skyWindow(p);return}
 cabinSurround(p);
 rect(0,0,vw,vh,'#0713344d');
 avLocal(vw/2-clamp(av.cabinX,-max(0,half-vw*.31),max(0,half-vw*.31)),vh/2+sin(T*2),()=>{
  for(const d of [-1,1])poly([-135,70*d,-42,214*d,85,214*d,88,70*d],'#646691');
  rect(-half-15,-102,half*2+30,204,ink);rect(-half-8,-97,half*2+16,194,'#66578b');
  rect(-half,-86,half*2,172,'#1c1c3e');rect(-half,-17,half*2,34,'#353252');
  for(const d of [-1,1]){
   rect(-half,17*d,half*2,2,p.m.col);
   for(let j=-half+23;j<half-68;j+=35){
    rect(j-8,d*92-4,17,9,ink);rect(j-6,d*92-2,13,5,aqua);glow(j,d*91,24,aqua,.45);
    if(abs(j)<26||j< -half+39)continue;
    if(p.type===2&&j>=86)continue;
    if(p.type===3){
     rect(j-16,d*53-26,32,52,ink);rect(j-14,d*53-24,28,48,'#985131');
     for(let q=-1;q<=1;q++)rect(j+q*10,d*53-24,2,49,gold);
     rect(j-8,d*53-7,17,14,'#ebe2d3');label('KG',j,d*53-3,.9,ink,'center');continue
    }
    if(p.type===1){
     rect(j-13,d*49-24,28,48,ink);rect(j-11,d*49-21,24,42,'#847390');rect(j-9,d*49-19,19,37,'#c8bbc2');
     rect(j-8,d*49-14,6,29,'#776780');rect(j-12,d*74-1,27,3,gold);continue
    }
    if(p.type===4){
     circ(j,d*54,17,ink);circ(j,d*54,13,p.m.col);circ(j,d*54,10,'#121630');rect(j-4,d*54-6,9,13,'#553c94');continue
    }
    for(let i=0;i<(p.type===0?1:2);i++){
     const y=d*(35+i*28);rect(j-12,y-11,23,23,ink);rect(j-9,y-9,18,19,'#555486');rect(j-10,y-8,6,16,'#7f83b1');rect(j-7,y+6,3,4,gold);
    }
   }
  }
  rect(half-53,-81,48,162,'#090e25');
  for(let j=-3;j<=3;j++){rect(half-28,j*19,18,13,'#244161');rect(half-25,j*19+3,11,5,j%2?aqua:pink)}
  if(p.type===2){
   const ready=p.scheduled&&p.phase==='BOARDING';
   if(ready){rect(-13,82,28,21,ink);for(let j=0;j<4;j++)rect(-11,83+j*5,24,3,'#818ab4');lamp(-14,87,aqua,4)}
   drawCabinGuests(p)
  }
  if(noticeTime<=0)avSign(airline(p)+'  /  '+(p.code||p.m.name),av.cabinX>128?162:0,-109,white);
  label('EXIT',0,47,1.19,gold,'center');label('>',half-62,-5,1.7,gold);
  sprite({...hero,x:av.cabinX,y:av.cabinY,gait:1})
 })
}
function airWorld(){
 av.frameTime=clamp(T-(av.lastFrame??(T-.016)),.001,.066);av.lastFrame=T;
 c=scene.getContext('2d');c.imageSmoothingEnabled=false;c.save();
 rect(0,0,vw,vh,ink);
 const p=av.p,z=p?.z||0;
 if(av.zone==='cabin'){c.save();c.translate(0,av.bump||0);airCabin(p);c.restore()}
 else if(av.zone==='tower'||av.zone==='upper'&&av.view){
  avBackdrop(apron(0,-95),82,.184);
  for(let i=0;i<5;i++)rect(i*vw/4-3,0,6,vh,'#08132f');
  for(let i=0;i<3;i++){rect(0,vh-35+i*7,vw,4,'#070d25')}
  avSign('VEX    /    LIVE APRON',vw/2,43,gold,1.34)
 }else if(av.zone==='upper'){
  avLocal(vw/2-(hero.x-AX),vh/2-(hero.y-AY),()=>{avTerminalArt();sprite({...hero,x:hero.x-AX,y:hero.y-AY})})
 }else{
  const a=p||hero,k=p?clamp((p.type===2?.55:.82)/(1+z*.028+min(p.s,250)*.0024),.072,1):1;
  // Follow the turn with a little lag in look-ahead. Initialise at the
  // correct scale when switching views at altitude or stepping on board.
  const x=p?-cos(p.a)*min(p.s*.16,46):0,y=p?-sin(p.a)*min(p.s*.13,34):0;
  if(!av.cam){av.cam={x,y};av.zoom=k}
  const follow=1-Math.exp(-5.4*av.frameTime);
  av.zoom+=(k-av.zoom)*(1-Math.exp(-7.3*av.frameTime));
  const u=av.cam.x=avLerp(av.cam.x,x,follow),v=av.cam.y=avLerp(av.cam.y,y,follow);
  avBackdrop(a,z,av.zoom,u,v);
  if(p){
   if(p.s>152){
    const len=clamp(p.s*.22,23,90),x=vw/2+u,y=vh/2+v;
    line(x,y,x-cos(p.a)*len,y-sin(p.a)*len,'#b3ecff43',3)
   }
   avPlane(p,vw/2+u,vh/2+v,max(45/p.m.len,av.zoom*(1+min(.28,z*.006))));
  }
  else sprite({...hero,x:vw/2,y:vh/2});
  if(['RAIN','STORM','DOWNPOUR'].includes(weather())&&z<129&&avRegion()!=='terminal'){
   for(let i=0;i<38+airWeather(a)*114;i++){
    const x=wrap(i*403-T*78,vw),y=wrap(i*133+T*232,vh);line(x,y,x-2-(p?.s||0)*.009,y+5,'#abd4ff4e',.7)
   }
  }
 }
 c.restore();c=ctx;c.imageSmoothingEnabled=false;c.drawImage(scene,0,0,W,H);
 const edge=c.createRadialGradient(W/2,H/2,138,W/2,H/2,W*.6);edge.addColorStop(0,'#05041d00');edge.addColorStop(1,'#05041dad');rect(0,0,W,H,edge);
 if(transition>0||av.damage){c.globalAlpha=clamp(transition*3+av.damage,0,1);rect(0,0,W,H,av.damage?pink:ink);c.globalAlpha=1}
 if(mode==='play'){airHUD();drawCompletion()}
}
function avButton(msg,x,y,w,fn,col=white){
 rect(x,y,w,36,'#080820ee');rect(x,y+34,w,2,col);
 label(msg,x+w/2,y+12,min(1.63,(w-10)/(6.6*msg.length)),col,'center');
 btn(x,y,w,37,fn)
}
function airHUD(){
 const p=av.p,pos=p||hero,k=avMission(),terminal=avRegion()==='terminal',pilot=av.zone==='pilot';
 const nearest=ports.reduce((a,b)=>dist(pos,a)<dist(pos,b)?a:b);
 const title=p?p.m.name:({upper:'SKY LOUNGE',tower:'VEX TOWER'})[av.zone]|| (terminal?'VEX  /  T1':nearest.name);
 const desc=p?(p.auto?'AUTO  /  ':p.scheduled?p.code+'  /  ':'')+p.phase:terminal?'DEPARTURES   /   01':'AIRFIELD';
 slashbar(12,17,279,63,'#07061df1');slashbar(12,17,12,63,p?.m.col||aqua);
 label(title,42,29,1.96,white);label(desc,42,54,1.41,p?.hp===0?pink:aqua);
 avButton(touchMode?'CHART':'TAB CHART',W-182,21,106,()=>openPanel('map'),aqua);
 avButton('II',W-67,21,44,pause);
 if(p){
  const dest=ports[p.auto?.index??(p.scheduled?p.dest:airFocus)];
  const bearing=angle(p,dest);
  const d=av.zone==='cabin'?(av.sit?seatDirection(p.a,seatSide(),bearing):bearing-p.a):bearing;
  if(W>877){
   slashbar(W/2-158,19,316,52,'#080822ec');
   avLocal(W/2-124,45,()=>{c.rotate(d);poly([-9,-8,12,0,-9,8,-4,0],gold)});
   label(dest.name,W/2-99,29,1.65,white);label((dist(p,dest)/1000).toFixed(2)+' KM     '+pad(wrap(round(p.a*360/TAU+90),360),3)+' DEG',W/2-99,50,1.34,gold)
  }
  if(pilot){
   flightInstruments(p);
   const x=21,y=99;rect(x,y,162,132,'#090720e6');rect(x,y,3,132,p.m.col);
   for(const [i,[msg,v,col]] of [['SPD',pad(round(p.s),3),white],['ALT',pad(round(p.z),3),aqua],['GEAR',p.gear?'DOWN':'UP',p.gear?gold:lilac],['HULL',round(p.hp)+'%',p.hp<40?pink:white]].entries()){
    label(msg,x+13,y+12+i*23,1.41,lilac);label(v,x+144,y+11+i*23,1.74,col,'right')
   }
   rect(x+13,y+109,129,8,'#39365b');rect(x+13,y+109,129*p.power,8,gold);
   if(p.m.lift)rect(x+13+129*p.m.lift/p.m.top,y+105,2,16,white);
   if(p.auto||p.scheduled){
    label('AUTO',W-178,93,1.57,gold);
    label(p.scheduled?'X  TAKE OVER':'R  MANUAL',W-178,114,1.5,white)
   }
  }
 }else if(W>982){
  const msg=k>0&&k<5?routeStory[k][0]:'NIGHT AIR   /   VEX';
  slashbar(W/2-170,21,340,43,'#080820eb');label(msg,W/2,36,1.72,k&&k<5?gold:lilac,'center')
 }
 const a=avAct();
 if(a){
  const w=max(164,a.text.length*12+79),x=W/2-w/2;
  avButton((touchMode?'':'E   /   ')+a.text,x,606,w,()=>avKey('KeyE'),gold)
 }
 if(noticeTime>0){
  const w=min(W-56,notice.length*11.4+73),ny=afterCompletion(95);slashbar((W-w)/2,ny,w,38,'#080820ed');
  label(notice,W/2,ny+13,min(1.62,(w-41)/notice.length/6.6),gold,'center')
 }
 musicBar(18,H-60,min(244,W*.235));
 let hint=av.zone==='tower'?'E  RETURN':'WEST LIFT  /  E TO RETURN';
 if(p){
  hint=av.zone==='cabin'?(p.scheduled?'A D  AISLE    C  VIEW    X  TAKE CONTROL':'A D  AISLE    C  COCKPIT    R  AUTO'):(p.scheduled?'C  CABIN     X  TAKE CONTROL':p.auto?'R  MANUAL    C  CABIN    B  RADIO':p.z>0?'A D  BANK    SPACE / SHIFT  ALT    G  GEAR    C  CABIN    R  AUTO':'W S  THRUST    A D  TURN    SPACE  LIFT    C  CABIN    R  AUTO');
 }
 if(av.zone==='cabin'&&av.sit){
  const field=p.phase==='BOARDING'?ports[p.dock]:nearest;
  const side=seatSide()<0?'LEFT':'RIGHT';
  avButton(touchMode?'SWITCH SIDE':side+'  /  W S',W-182,68,159,()=>changeWindow(-seatSide()),aqua);
  hint=p.phase==='BOARDING'?field.code+'   /   GATE '+pad(!p.dock&&p.id===6?2:1)+'    DEPARTS IN '+Math.ceil(p.remaining)+' S     C  VIEW':
   p.z<1?field.code+'    /    '+p.phase+'    C  VIEW':p.scheduled?'C  VIEW    X  TAKE CONTROL':'C  COCKPIT    R  AUTO'
 }
 if(!touchMode){
  const x=W*.25,w=W-x-20;slashbar(x,H-59,w,42,'#07061de6');label(hint,x+w*.5,H-44,min(1.54,(w-31)/(hint.length*6.6)),white,'center')
 }else{
  const opts=p?[['CABIN','KeyC'],[p.scheduled?'CLAIM':'AUTO',p.scheduled?'KeyX':'KeyR'],['GEAR','KeyG']]:[['U1','KeyV']];
  opts.forEach(([s,k],j)=>avButton(s,W-94,260+j*46,76,()=>avKey(k)));
  if(pilot)for(let i=0;i<2;i++){
   const k=i?'ShiftLeft':'Space';avButton(i?'DOWN':'UP',W-118,439+i*56,96,()=>{keys[k]=true;setTimeout(()=>keys[k]=false,900)},aqua)
  }
  circ(99,532,53,'#08082477');circ(99,532,14,'#5cf5fa99')
 }
}
function airChart(){
 rect(0,0,W,H,'#05061af7');
 const x=45,y=130,w=W*.515,h=465,u=x+w+39,side=W-u-28;
 loud('AIRSPACE',x,47,5.25,white);label('VEYRA   /   NIGHT AIR',u,65,1.9,aqua);
 const xy=p=>[x+(p.x+2300)/14800*w,y+(p.y+2900)/10400*h];
 rect(x,y,w,h,'#101937');
 rect(x,y+h*.68,w,h*.32,'#052340');
 for(let i=0;i<14;i++){rect(x+i*w/14,y,1,h,'#293157');rect(x,y+i*h/14,w,1,'#293157')}
 for(const [a,b,r] of [[7200,5950,49],[-480,6570,30],[2730,5620,24]]){const [m,n]=xy({x:a,y:b});circ(m,n,r*.7,'#2a455b')}
 for(const z of zones){const [m,n]=xy(z);rect(m,n,DX/14800*w-2,DY/10400*h-2,'#303055');rect(m,n,DX/14800*w-2,2,z.color)}
 for(const r of roads)line(...xy(r),...xy({x:r.u,y:r.v}),r.bridge?'#2d5876':'#454763',1.25);
 for(const q of airframes)if(avVisible(q)){
  const [i,j]=xy(q);rect(i-2,j-2,4,4,q.scheduled?pink:lilac)
 }
 const [a,b]=xy(av.p||hero),[j,k]=xy(ports[choice]);line(a,b,j,k,'#ffcb4796',2);
 for(const [i,p] of ports.entries()){
  const [m,n]=xy(p);circ(m,n,choice===i?10:6,p.col);circ(m,n,4,ink);label(p.code,m,n+14,1.32,white,'center');
  btn(m-24,n-24,48,48,()=>choice=i);
  const v=y+45*i;rect(u,v,side,41,i===choice?gold:'#18172f');
  label(p.code,u+12,v+14,1.54,i===choice?ink:p.col);label(p.name,u+73,v+14,min(1.66,(side-85)/124),i===choice?ink:white);
  btn(u,v,side,41,()=>select(i),i)
 }
 circ(a,b,6,white);glow(a,b,16,white,.49);
 const info=avMission(),story=routeStory[info];
 label(story[0],u,y+252,1.87,gold);
 textLines(info?story[1]:'Talk to Sera at the west desk inside VEX to start Night Service.',u,y+282,floor(side/10.8),1.58,lilac,20);
 const guide=av.p?'Set a destination, then press R for auto flight. VYR takes a scenic route across the city and returns to VEX.':'Gate 01 for Lumen. Gate 02 for Frost. Check in at the west counter. South stairs for U1.';
 textLines(guide,u,515,floor(side/10.6),1.52,white,20);
 avButton('ESC   /   BACK',x,632,164,back);avButton('SET DESTINATION',u,632,min(side,294),()=>select(choice),gold)
}

