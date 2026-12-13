// The logotype is typeset from custom cut shapes at a low resolution.
function buildLogo(){
 let old=c,canvas=surface(245,141);c=canvas.getContext('2d');
 let R=prng(8319);
 const letters={
 V:[49,'0,0 17,0 24,32 32,0 49,0 35,48 13,48'],
 O:[46,'0,7 7,0 39,0 46,7 46,41 39,48 7,48 0,41','17,12 29,12 29,36 17,36'],
 D:[46,'0,0 37,0 46,9 46,39 37,48 0,48','17,12 29,12 29,36 17,36'],
 I:[20,'0,0 20,0 20,48 0,48'],
 S:[45,'7,0 45,0 45,12 16,12 16,18 38,18 45,25 45,41 38,48 0,48 0,36 29,36 29,30 7,30 0,23 0,7'],
 A:[47,'7,0 40,0 47,7 47,48 30,48 30,34 17,34 17,48 0,48 0,7','17,12 30,12 30,23 17,23'],
 R:[46,'0,0 39,0 46,7 46,24 39,31 47,48 29,48 22,32 17,32 17,48 0,48','17,12 30,12 30,21 17,21'],
 U:[46,'0,0 17,0 17,35 29,35 29,0 46,0 46,41 39,48 7,48 0,41'],
 H:[46,'0,0 17,0 17,17 29,17 29,0 46,0 46,48 29,48 29,30 17,30 17,48 0,48']
 };
 function word(txt,x,y,color,shadow,rim){
  let path=new Path2D(),start=x;
  for(let char of txt){
   const [w,...paths]=letters[char];
   for(let coords of paths){
    let first=true;
    for(let pair of coords.split(' ')){
     let [a,b]=pair.split(',').map(Number);
     if(first)path.moveTo(x+a,y+b);else path.lineTo(x+a,y+b);
     first=false
    }
    path.closePath()
   }
   x+=w+3;
  }
  for(let i=0;i<32;i++){
   let yy=y+floor(R()*49),xx=start-floor(R()*30);
   rect(xx,yy,start-xx+floor(R()*11),R()*1.7+.3,i%4===0?rim:i%3===0?color:shadow)
  }
  for(let [dx,dy,col] of [[3,5,ink],[0,4,shadow],[-2,2,rim],[2,1,shadow],[0,0,color]]){
   c.save();c.translate(dx,dy);c.fillStyle=col;c.fill(path,'evenodd');c.restore()
  }
  c.save();c.clip(path,'evenodd');
  for(let i=0;i<112;i++){
   const h=i%5?1:2;
   rect(start+floor(R()*(x-start)),y+floor(R()*48),1+R()**3*6,h,i%3===0?ink+'80':shadow+'88')
  }
  for(let i=0;i<5;i++)rect(start,y+R()*46,22+R()*30,1,ink+'a0');
  c.restore();
 }
 c.translate(39,20);c.transform(1,-.068,-.30,1,0,0);
 word('VOID',16,0,'#fffbed','#af1467','#1bdfed');
 word('RUSH',9,52,'#ff175e','#810d57','#df084f');
 for(let i=0;i<55;i++){
  const x=12+floor(R()*174),h=1+R()**3*10;
  rect(x,103,1,h,'#ca0b4e');if(i%3===0)rect(x+1,104+h,1,1,'#ff2567')
 }
 rect(34,110,135,1,'#ff1d5d');rect(54,111,72,1,'#ad0d50');
 c=old;return canvas
}
const logo=buildLogo();
function sky(){
 const scale=max(W/1672,H/941),iw=1672*scale,ih=941*scale;
 const dx=(W-iw)*.37,dy=(H-ih)*.23;
 rect(0,0,W,H,ink);
 if(cover.naturalWidth){
  c.imageSmoothingEnabled=true;c.drawImage(cover,dx,dy,iw,ih);c.imageSmoothingEnabled=false
 }
 let g=c.createLinearGradient(0,0,W*.6,0);g.addColorStop(0,'#03031c62');g.addColorStop(.57,'#05031830');g.addColorStop(1,'#05031800');rect(0,0,W,H,g);
 let r=prng(1213);
 for(let i=0;i<280;i++){
  let v=160+r()*310,x=((r()*W-T*v*.28)%W+W)%W,y=(r()*H+T*v)%H,len=4+v*.025;
  line(x,y,x-len*.28,y+len,i%6===0?'#99c9ff6c':'#869def38',i%3===0?1.4:.75)
 }
 for(let i=0;i<36;i++){
  let y=dy+ih*(.72+.26*r()),x=dx+iw*(.3+r()*.29);
  c.globalAlpha=.22+.20*sin(i+T*3.5);rect(x+sin(i+T)*7,y,3+r()*15,1.6,i%2?pink:aqua)
 }c.globalAlpha=1;
 for(let i=0;i<23;i++){
  let x=W*(.25+r()*.81),y=(H*2-(r()*H+T*(12+24*r()))%H)%H;
  c.globalAlpha=.44+.44*sin(2*T+i);rect(x+sin(T+i)*18,y,2,2,gold)
 }c.globalAlpha=1;
 const fade=c.createLinearGradient(0,590,0,720);fade.addColorStop(0,'#02011a00');fade.addColorStop(1,'#03021abd');rect(0,590,W,130,fade);
}
function scans(){
 for(let i=1;i<H;i+=3)rect(0,i,W,1,'#0e001c14')
}
function arrowIcon(x,y,col,s=2.6){
 for(let j=0;j<7;j++)rect(x+j*s,y+j*s,Math.ceil(s),(13-2*j)*s,col)
}
function keycap(x,y,txt){
 let w=max(23,txt.length*9+13);
 rect(x,y,w,23,'#0a0a23bc');c.strokeStyle='#aba9d5';c.lineWidth=1.5;c.strokeRect(x+.75,y+.75,w-1.5,21.5);
 label(txt,x+w/2,y+6,1.48,white,'center',.18,1);
 return w
}
function footer(x){
 let y=663;
 if(touchMode){label('TAP TO SELECT',x,y+5,1.75,lilac);return}
 keycap(x,y,'â†‘');keycap(x+28,y,'â†“');label('SELECT',x+62,y+6,1.65,lilac);
 x+=149;x+=keycap(x,y,'ENTER')+11;label('CONFIRM',x,y+6,1.65,lilac);
}
function iconButton(x,y,type){
 const hover=abs(ptr.x-x)<23&&abs(ptr.y-y)<23;
 let col=hover?gold:white;
 rect(x-20,y-20,40,40,hover?'#100b26ec':'#06051ba6');
 if(type==='full'){
  for(let a of [-1,1])for(let b of [-1,1]){rect(x+a*8-1,y+b*8-1,-a*6+2,3,col);rect(x+a*8-1,y+b*8-1,3,-b*6+2,col)}
  btn(x-22,y-22,44,44,fullscreen)
 }else if(type==='sound'){
  rect(x-11,y-3,6,7,col);for(let i=0;i<4;i++)rect(x-6+i*1.6,y-4-i*1.6,2,9+i*3.2,col);
  if(data.mute){line(x+4,y-4,x+12,y+4,pink,2.4);line(x+4,y+4,x+12,y-4,pink,2.4)}
  else for(let r of [6,11]){c.beginPath();c.arc(x,y,r,-.81,.81);c.strokeStyle=col;c.lineWidth=2.6;c.stroke()}
  btn(x-22,y-22,44,44,mute)
 }else{
  rect(x-8,y-9,6,18,col);rect(x+3,y-9,6,18,col);btn(x-24,y-24,48,48,pause)
 }
}
function eq(x,y,col){
 for(let j=0;j<7;j++){
  const h=deck.active?4+abs(sin(T*6+j*2.7))*15*(.75+.25*sin(j*2.6+T*13)): [6,12,17,8,14,10,5][j];
  rect(x+4*j,y+18-h,2.6,h,col)
 }
}
function menuItem(x,y,w,index,txt,fn,small=false,trailing='',locked=false){
 const on=choice===index,s=small?2.54:3.14,h=small?43:48,color=on?ink:locked?'#867da2':white;
 if(on){
  slashbar(x-5,y+4,w,h,pink);slashbar(x,y,w,h,gold);
  for(let j=0;j<3;j++)slashbar(x+w+4+j*9,y,7+h*.24,h,j===2?'#ffbf2f68':j===1?'#ffc42eb6':gold);
  rect(x-7,y+6,w*.34,2,gold);rect(x-12,y+h-6,43,2,gold);
  arrowIcon(x+20+2*sin(T*6),y+h/2-9.5,ink,1.49);
 }
 let xx=x+49;
 c.save();c.translate(xx,y+(h-7*s)*.5);c.transform(1,0,-.12,1,0,0);
 if(!on)label(txt,2,3,s,ink,'left',.7,2.15);
 label(txt,0,0,s,color,'left',.7,2.15);c.restore();
 if(trailing)label(trailing,x+w-23,y+h/2-7,1.95,on?ink:locked?'#9388af':aqua,'right',.32,1.7);
 btn(x-6,y,w+28,h,()=>{choice=index;fn(index)},index)
}
function radar(){
 const w=194,h=122,u=W-w-22,v=touchMode?98:H-h-24,k=.186;
 rect(u-5,v-5,w+10,h+10,'#05051cea');c.save();c.beginPath();c.rect(u,v,w,h);c.clip();rect(u,v,w,h,'#10142c');
 const pt=p=>[u+w/2+(p.x-hero.x)*k,v+h/2+(p.y-hero.y)*k];
 for(const z of zones){
  const [x,y]=pt(z);
  if(x>W||y>v+h||x+DX*k<u||y+DY*k<v)continue;
  for(let a of [0,480])rect(x+(a-49)*k,y,k*98,DY*k,'#343558');
  rect(x+1031*k,y+700*k,98*k,580*k,'#343558');
  for(let a of [0,700])rect(x,y+(a-49)*k,k*DX,k*98,'#343558');
  const [a,b]=pt(z.site);rect(a,b,z.site.w*k,z.site.h*k,free(z)?'#144644':'#381b39');
  for(let f of z.structures){const [p,q]=pt(f);rect(p,q,f.w*k,f.h*k,'#282748')}
  for(let f of z.blocks)rect(a+f.x*k,b+f.y*k,max(2,f.w*k),max(2,f.h*k),'#786c9f');
  for(let obj of [z.stop,z.contact,z.goal,z.shop])if(obj){
   const [r,t]=pt(obj);
   if(obj===z.stop){rect(r-8,t-8,16,16,cobalt);label('U',r,t-5,1.56,white,'center')}
   else if(obj===z.shop)label('+',r,t-6,1.78,aqua,'center');
   else circ(r,t,3.8,obj===z.goal&&!free(z)?pink:aqua)
  }
 }
 regionRadar(pt,k);
 for(const v of fleet)if(v!==car&&near(v,hero,660)){const [x,y]=pt(v);rect(x-2,y-2,5,5,v.cruise?'#8a99d1':v.hull?lilac:'#65577a')}
 let from=hero;
 if(pin&&!activeSite)for(let p of gps){line(...pt(from),...pt(p),gold,1.6);from=p}
 for(let e of enemies)if(e.hp>0){const [x,y]=pt(e);if(e.role)poly([x,y-4,x+4,y,x,y+4,x-4,y],units[e.role].accent);else rect(x-2,y-2,5,5,e.patrol&&!heat?'#ce7895':pink)}
 const [a,b]=pt(hero);c.translate(a,b);c.rotate(hero.a);
 poly([9,0,-6,6,-3,0,-6,-6],gold);c.restore();
 rect(u,v+h-2,w,2,aqua);
 btn(u-6,v-6,w+12,h+12,()=>openPanel('map'))
}
function controls(){
 const rider=nearbyRider();
 let act=nearReceiver()?'TUNE RECEIVER':rider?residentAction(rider).text:rail?railPrompt():actions()?.text;
 if(act){
  const txt=(touchMode?'':'E  /  ')+act,w=txt.length*12+46;
  const x=W/2-w/2,y=W<890&&!rail?H-186:touchMode?H-92:H-80;
  slashbar(x,y,w,42,'#040519f5');rect(x+15,y+40,w-30,2,aqua);label(txt,W/2,y+14,1.86,aqua,'center');
  btn(x,y-8,w,60,interact)
 }
 if(touchMode){
  for(const [k,u] of [['move',108],['aim',W-108]]){
   if(car&&k==='aim')continue;
   const st=sticks[k],x=st?st.x:u,y=st?st.y:H-(k==='move'&&!rail?207:171);
   circ(x,y,62,'#0d0a3161');c.strokeStyle='#ffffff61';c.lineWidth=2;c.stroke();
   circ(x+(st?st.dx*36:0),y+(st?st.dy*36:0),20,'#ffffff51');
   if(!st)label(k,x,y-6,1.7,white,'center')
  }
  if(!car){
   circ(W-249,H-119,43,'#0b0921bd');label('RUSH',W-249,H-126,2,aqua,'center');btn(W-294,H-165,90,90,dash)
  }
  if(act){
   circ(W-117,H-55,44,'#04061ef2');label('USE',W-117,H-62,2.1,gold,'center');btn(W-165,H-103,96,96,interact)
  }
 }else if(!car){
  let x=ptr.x,y=ptr.y;
  for(let i=0;i<4;i++){c.save();c.translate(x,y);c.rotate(i*TAU/4);rect(5,-2,10,5,ink);rect(6,-1,8,3,white);c.restore()}
  rect(x-1,y-1,3,3,pink)
 }
}
function hud(){
 if(!rail&&!floorNow)regionalHud();
 const z=rail?stopZone(rail.i):tileAt(hero),col=free(z)?aqua:z.color;
 slashbar(15,18,262,57,'#050417f2');slashbar(9,18,18,57,col);
 if(rail){
  const next=stations[nextStop(rail.i)],moving=rail.aboard&&!ride.open&&ride.t>waitAtStop-.28;
  rect(38,31,44,29,cobalt);label('U1',60,38,2,white,'center',.35);
  label(moving?next.name:z.name,96,29,1.92,white);
  label(moving?'NEXT STOP':ride.open?'DOORS OPEN':'U-BAHN',96,52,1.63,aqua);
  const fromDoor=hero.x-doorX(hero.x);
  const exit=abs(fromDoor)<34?'â†‘  EXIT AT '+z.name:fromDoor<0?'TRAIN EXIT  >':'<  TRAIN EXIT';
  const board=abs(fromDoor)<34?'â†“  BOARD U1':fromDoor<0?'BOARD U1  >':'<  BOARD U1';
  const title=rail.aboard?moving?'IN TRANSIT':ride.open?exit:'ARRIVING':atStairs(hero)?'â†‘  TO STREET':ride.open?board:'TRAIN IN '+Math.ceil(ride.eta)+'S';
  const sub=rail.aboard&&ride.open?'STAY FOR '+next.name+'  /  '+Math.ceil(ride.eta)+'S':moving?'ARRIVAL IN '+Math.ceil(interval-ride.t)+'S':!rail.aboard&&abs(hero.x)>45?(hero.x>0?'<<  STREET EXIT':'STREET EXIT  >>'):'CLOCKWISE  /  '+next.name;
  const y=W<992?83:18;
  slashbar(W/2-167,y,334,57,'#050417f2');
  label(title,W/2,y+10,1.95,gold,'center',.31);label(sub,W/2,y+34,1.5,white,'center');
  if(rail.aboard&&ride.open)rect(W/2-156,y+54,300*ride.eta/waitAtStop,3,aqua);
  if(pin){const d=tileAt(pin.point);const count=wrap(stopIndex(d.stop?.i)-stopIndex(rail.i),stopOrder.length);const clue=!d.stop?d.name+'  /  BY ROAD':count?d.name+'  /  '+count+(count===1?' STOP':' STOPS'):moving?d.name+'  /  NEXT LOOP':'EXIT HERE  /  '+d.name;slashbar(W/2-171,y+65,342,36,ink);label(clue,W/2,y+77,1.76,aqua,'center')}
  if(noticeTime>0){
   const width=min(W-56,notice.length*10.6+54),ny=afterCompletion(y+(pin?110:68));
   slashbar(W/2-width/2,ny,width,34,ink);label(notice,W/2,ny+11,min(1.6,(width-38)/(notice.length*6.6)),gold,'center')
  }
  if(!touchMode){
   const hint=W>1060?'WASD MOVE    E USE    J FIRE    K MELEE    TAB MAP    Q RADIO':'E USE   J FIRE   K MELEE   TAB MAP';
   const cx=W>1060?W/2:W/2+96,span=hint.length*8.9+22;
   slashbar(cx-span/2,H-33,span,25,'#040519e0');label(hint,cx,H-25,1.34,aqua,'center')
  }
  if(rail.aboard){
   const car=coachAt(hero.x);
   slashbar(W-179,76,151,35,'#050417ed');
   label('CAR '+pad(car+2),W-163,88,1.35,white);
   rect(W-96,93,55,2,'#68678e');
   for(const id of coachIds){
    const u=W-77+id*19;
    rect(u,88,16,11,car===id?aqua:'#4c5375');
    rect(u+3,91,10,3,ink)
   }
  }
  const armed=hero.ammo>0;
  const statsY=W<992?144:84;
  slashbar(15,statsY,heat?302:166,31,'#050417ed');
  label(armed?gear[hero.weapon].name+'  '+pad(hero.ammo)+' / '+pad(gear[hero.weapon].max):'MELEE',33,statsY+10,1.49,gold);
  if(heat){
   label('HEAT',176,statsY+10,1.46,pink);
   for(let j=0;j<5;j++)slashbar(222+j*15,statsY+10,14,10,j<heat?pink:'#513053')
  }
  musicBar(17,H-68,W>970?259:222)
 }else{
  const locality=floorNow?.b.town||(!floorNow&&z.i>=9?avTowns.find(t=>hero.x>=t.x-51&&hero.y>=t.y-51&&hero.x<t.x+t.w*260-51&&hero.y<t.y+t.h*230-51)?.name:null);
  label(locality||z.name,40,28,2.22,white);label(locality?'VEYRA   /   OUTER BELT':z.i>=9?z.subtitle:(free(z)?'FREE':'OCCUPIED')+'  /  '+count(run.open)+' OF 8',40,53,1.53,col);
  const task=floorNow?.hideout?{text:'THE HOLLOW'}:floorNow?{text:floorNow.b.title+'  /  '+(floorNow.index+1)+'F'}:activeSite&&!free(z)?{text:ready(z)?'RELAY READY':'WARDENS  /  '+z.guards.filter(e=>e.hp>0).length}:focus;
  if(task){
   const y=W<989?83:18;
   slashbar(W/2-156,y,312,55,'#050417ed');
   label(task.text,W/2,y+11,1.85,gold,'center',.31);
   const detail=floorNow?.hideout?'RESISTANCE   /   '+count(run.cell.paid)+' OF 3':floorNow?trackedRoom()||floorNow.style+'   /   '+(floorNow.hostile?'WARDENS '+enemies.filter(e=>e.hp>0).length:(floorNow.index+1)+' OF '+floorNow.b.high):activeSite&&!free(z)?(z.i===8&&run.open!==255?'LINK ALL 8 DISTRICTS':ready(z)?'USE THE RELAY':'FREE THE SIGNAL'):round(dist(hero,task.point)*.12)+' M  /  '+(touchMode?'WAYPOINT':'T HIDE');
   label(detail,W/2,y+34,1.42,white,'center')
  }
  if(floorNow?.hideout)meetingHUD();else if(floorNow)floorRadar();else radar();
  musicBar(13,H-130,279);
  slashbar(13,H-82,279,63,'#050417eb');
  const gun=hero.ammo?hero.weapon:0;
  loud(car?'DRIVE':gear[gun].name,39,H-70,2.52,white);
  label(car?round(car.speed*.32)+' KM/H':gun?pad(hero.ammo)+' / '+pad(gear[gun].max):'MELEE',144,H-69,2.13,gold);
  for(let j=0;j<(car?6:hero.maxHp);j++)slashbar(36+j*10,H-40,10,12,j<(car?car.hull:hero.hp)?pink:'#503058');
  rect(166,H-39,97,8,'#39304b');rect(166,H-39,97*(car?car.speed/415:1-hero.cd/1.25),8,aqua);
  if(meter>0&&combo>1){loud('X'+combo,44,95,4.7,gold);rect(40,138,84*meter/3.4,4,pink)}
  if(heat||W>1010){
   const y=touchMode?248:91;
   slashbar(W-200,y,178,38,'#050417ed');
   if(heat){label('HEAT',W-178,y+12,1.59,pink);for(let n=0;n<5;n++)slashbar(W-120+n*16,y+11,14,16,n<heat?pink:'#513053')}
   else label(run.credits+' CR',W-112,y+11,2,gold,'center')
  }
  if(bannerTime>0){
   c.globalAlpha=clamp(bannerTime*2,0,1);const s=min(4.5,(W-190)/(banner.length*7+1));
   loud(banner,W/2,H-195,s,white,'center');c.globalAlpha=1
  }
  if(noticeTime>0){
   const scale=min(1.63,(W-92)/(notice.length*6.6));
   const span=notice.length*scale*6.6+36;
   // Leave the Redline facade visible on arrival at Cinder.
   const ny=afterCompletion(!floorNow&&bannerTime<=0&&z.i===0&&near(hero,z.stop,138)?H-208:151);
   slashbar(W/2-span/2,ny,span,34,ink);label(notice,W/2,ny+11,scale,gold,'center')
  }else if(!touchMode&&W>1020&&!floorNow?.hideout){
   label('E USE   SPACE RUSH   TAB MAP   T ROUTE   N NOTES   Q RADIO',W/2,H-26,1.41,white,'center')
  }
 }
 iconButton(W-40,44,'pause');
 slashbar(W-179,24,106,42,'#07061df1');label(touchMode?'MAP':'TAB MAP',W-125,39,1.62,aqua,'center');
 btn(W-182,20,110,50,()=>openPanel('map'));controls()
}
