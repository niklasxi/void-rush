// Pixel environments: bake the architecture once per city.
const floors={
 oak:['#573451','#623952','#442c49','#68394b'],check:['#302a52','#706083','#4b446d','#6d5982'],
 violet:['#43275a','#4d2a61','#302044','#542f65'],teal:['#184059','#20495e','#0f2c46','#294964'],
 tile:['#505477','#545d80','#323454','#586285'],platform:['#414563','#454b6d','#282944','#535273'],
 train:['#375373','#41617a','#1f3252','#4a6781'],dance:['#642269','#9a2772','#281841','#303d89']
};
function bake(){
 if(level.city){Object.assign(level,district(level));return}
 const l=level,R=prng(8317+chapter),{w,h}=l,before=c;
 l.bg=surface(w+620,h+440);l.top=surface(w,h+10);
 c=l.bg.getContext('2d');c.translate(310,220);
 rect(-310,-220,w+620,h+440,'#0c0c25');
 // Wet pavement, road markings and neon scattered in the rain.
 for(let y=-220;y<=h+220;y+=19)for(let x=-310;x<=w+310;x+=39)
  rect(x+(abs(y)%2)*19,y,38,18,R()>.4?'#15162f':'#161830');
 for(let y of [-95,h+27]){
  rect(-310,y,w+620,72,'#090d21');rect(-310,y-4,w+620,4,'#282543');rect(-310,y+72,w+620,4,'#252341');
  for(let i=-300;i<w+310;i+=62)rect(i,y+36,32,2,'#483145');
 }
 for(let x of [-112,w+36]){
  rect(x,-220,76,h+440,'#080d21');
  for(let i=-200;i<h+210;i+=49)rect(x+37,i,2,27,'#40304c');
  for(let i=0;i<8;i++)rect(x+7+i*9,99,5,39,'#292740')
 }
 for(let i=0;i<11600;i++){
  const x=R()*(w+540)-270,y=R()*(h+430)-215;
  rect(x,y,R()*8+1,1,R()>.55?'#6765ae16':'#07051844')
 }
 for(let x=-165;x<w+205;x+=101){
  let col=R()<.5?'#ff095b':'#126ecb',y=R()<.5?h+12:-122;
  for(let j=0;j<90;j++)rect(x+R()*35-17,y+R()*90,R()*14,1,col+'33');
  glow(x,y+30,78,col,.21);rect(x-9,y,23,2,col)
 }
 if(chapter===1)for(let i=0;i<2;i++){
  let y=h+8+i*57;rect(-300,y,w+600,54,'#0c0c21');
  for(let j=-300;j<w+300;j+=10)rect(j,y+4,4,43,'#242039');
  for(let n of [10,38]){rect(-300,y+n,w+600,6,'#050411');rect(-300,y+n,w+600,2,'#444058')}
 }
 for(let x of [-22,w+5])for(let y=32;y<h-28;y+=99){
  rect(x-2,y-2,21,35,'#050619');rect(x,y,17,30,'#313457');
  for(let j=3;j<29;j+=3)rect(x+2,y+j,13,2,'#11152f');
  rect(x+1,y+1,14,1,'#73628b');rect(x+13,y+1,2,1,pink)
 }
 for(let [x,y,a,b,key] of l.rooms){
  let p=floors[key],oak=key==='oak',size=oak?7:key==='dance'?18:14;
  c.save();c.beginPath();c.rect(x,y,a,b);c.clip();rect(x,y,a,b,p[2]);
  for(let j=0;j<=b/size;j++){
   let step=oak?45:size;
   for(let i=-1;i<=a/step;i++){
    let u=x+i*step+(oak?(j%3)*15:0),v=y+j*size;
    rect(u,v,step-1,size-1,key==='check'?p[(i+j)&1]:p[key==='dance'&&R()<.24?3:floor(R()*2)]);
    rect(u,v,step-2,1,'#ffbedd11');rect(u,v+1,1,size-3,'#ffced611');
    if(oak)for(let z=0;z<4;z++)rect(u+R()*30,v+1+R()*5,4+R()*7,1,'#250d2b32');
   }
  }
  for(let j=0;j<a*b/20;j++)rect(x+R()*a,y+R()*b,R()*3,1,R()>.6?'#150d232c':'#f9d1c810')
  if(key==='platform'&&chapter===1)for(let j of [y+8,y+b-12]){
   rect(x,j,a,3,'#e9983c');for(let i=0;i<a;i+=4)rect(x+i,j,2,3,'#6a4451')
  }
  if(key==='dance'){
   glow(x+a/2,y+b/2,115,'#ef0b63',.24);
   for(let i of [1,5,10]){c.strokeStyle='#ff97d63d';c.lineWidth=1;c.strokeRect(x+i,y+i,a-2*i,b-2*i)}
  }
  c.restore();
 }
 for(let [x,y,a,b,n] of l.rugs){
  const tone=n?'#147183':'#a52c5e',dark=n?'#203757':'#481d45',mid=n?'#194d64':'#702146';
  for(let [d,color] of [[0,dark],[2,tone],[3,dark],[6,tone],[7,mid]])rect(x+d,y+d,a-2*d,b-2*d,color);
  c.save();c.beginPath();c.rect(x+8,y+8,a-16,b-16);c.clip();
  for(let j=0;j<b;j+=10)for(let i=0;i<a;i+=10){
   poly([x+i+5,y+j,x+i+10,y+j+5,x+i+5,y+j+10,x+i,y+j+5],dark+'80');
   rect(x+i+4,y+j+4,2,2,tone)
  }
  c.restore();
 }
 if(l.units)interiorTrim(l);
 for(let b of l.blocks){
  for(let n of [1,4,8,13])rect(b.x-n,b.y-n,b.w+2*n,b.h+2*n,'#0803211f')
  rect(b.x+3,b.y+5,b.w,b.h,'#05021891');
 }
 // Details on the floor, including scuffs, bottles and discarded flyers.
 for(let i=0;i<91;i++){
  let x=R()*w,y=R()*h;
  rect(x,y,2,2,'#10082891');rect(x,y,1,1,'#fdb58887')
  if(i%5===0){rect(x,y,5,4,'#b1b1b970');rect(x,y+1,4,1,'#302341a3')}
 }
 for(let [x,y,a,b] of l.walls){
  rect(x,y+b,a,5,'#1b112e');rect(x,y+b+1,a,1,'#392147')
 }
 l.lights=[];
 for(let [kind,x,y,a,b] of l.props){
  if(kind==='bar'&&a>b)for(let j=x+10;j<x+a-2;j+=21){
   circ(j,y+b+9,6,ink);circ(j,y+b+8,5,'#862659');rect(j-3,y+b+4,6,1,'#eb5498')
  }
  if(kind==='pool'||kind==='server'||kind==='booth')glow(x+a/2,y+b/2,60,aqua,.17)
 }
 // Embedded neon tubes cast colored light onto both sides of the walls.
 for(let [x,y,a,b] of l.walls){
  let horiz=a>b,n=horiz?a:b;
  if(n<50)continue;
  for(let k=28;k<n-14;k+=104){
   let X=x+(horiz?k:4),Y=y+(horiz?4:k),color=l.units?l.b.tone:[['#ff0a62','#0bd8ff'],['#ff8b16','#0befff'],['#ff0a73','#8d50ff'],['#ff2041','#23f1c1']][chapter%4][R()<.48?0:1];
   l.lights.push([X,Y,horiz,color]);glow(X,Y,62,color,.28);glow(X,Y,31,color,.33)
  }
 }
 for(let [x,y,txt,color] of l.signs)glow(x,y,51,color,.26);
 c=l.top.getContext('2d');
 for(let [kind,x,y,a,b] of l.props)furniture(kind,x,y,a,b,R);
 for(let d of [0,1,2,3])for(let [x,y,a,b] of l.walls)
  rect(x+d,y+d,a-d*2,b-d*2,[ink,'#847395','#302648','#151326'][d]);
 for(let [x,y,a,b] of l.walls){
  let horiz=a>b,n=horiz?a:b;
  for(let k=14;k<n-7;k+=29){
   let u=x+(horiz?k:1),v=y+(horiz?1:k);
   rect(u,v,horiz?2:a-2,horiz?b-2:2,'#362d51');rect(u,v,1,1,'#a09dbc')
  }
 }
 for(let [x,y,horiz,color] of l.lights){
  rect(x-(horiz?13:2),y-(horiz?2:13),horiz?26:5,horiz?5:26,'#050121');
  rect(x-(horiz?11:1),y-(horiz?1:11),horiz?22:3,horiz?3:22,color);
  rect(x-(horiz?10:0),y-(horiz?0:10),horiz?20:1,horiz?1:20,white);
  glow(x,y,21,color,.35)
 }
 for(let [x,y,txt,color] of l.signs){
  let n=txt.length*7+6;
  rect(x-n/2,y-6,n,13,ink);rect(x-n/2,y+5,n,1,color);
  label(txt,x,y-3,1,color,'center',0,2)
 }
 c=before;
}
function furniture(kind,x,y,w,h,R){
 if(bespoke(kind,x,y,w,h,R))return;
 c.save();c.translate(x,y);
 const vertical=h>w;
 if(vertical){c.translate(w,0);c.rotate(Math.PI/2);[w,h]=[h,w]}
 function box(m,col){rect(m,m,w-m*2,h-m*2,col)}
 box(0,'#09061b');box(1,'#393354');box(2,'#131630');
 switch(kind){
 case 'arcade':
  for(let i=0;i<3;i++){
   const col=[pink,aqua,gold][i],u=i*25;
   rect(u+1,1,23,20,ink);rect(u+3,2,19,3,col);
   rect(u+4,6,17,8,'#373559');rect(u+7,9,10,2,col);
   rect(u+2,15,21,5,'#615487');circ(u+7,17,2,ink);rect(u+13,16,2,2,pink);rect(u+17,16,2,2,aqua);
   glow(u+12,7,17,col,.43)
  }break;
 case 'bed':
  box(2,'#763c64');box(4,'#e1cde3');rect(5,5,w-38,h-10,'#4e518f');
  for(let i=7;i<w-36;i+=6)rect(i,5,2,h-10,'#7173a5');
  for(let i of [6,h/2+1]){
   rect(w-25,i,17,13,'#b598bb');rect(w-25,i,16,11,'#ffecdb')
  }
  rect(w-35,5,4,h-10,'#aba8d0');break;
 case 'plant':
  circ(w/2,h/2,7,'#683c49');
  for(let j=0;j<19;j++){
   let a=j*2.4,r=12-j*.36,u=w/2,v=h/2;
   poly([u,v,u+cos(a-.51)*r*.69,v+sin(a-.51)*r*.69,u+cos(a)*r,v+sin(a)*r,u+cos(a+.43)*r*.75,v+sin(a+.43)*r*.75],['#064450','#098671','#35b989','#13565d'][j%4])
  }break;
 case 'seat':case 'sofa':case 'bench':{
  const colors=kind==='sofa'?['#5c1744','#a12b59','#ec447d','#ff8b95']:['#133053','#1d5784','#2b89a0','#67d7c8'];
  box(1,colors[0]);box(2,colors[1]);rect(2,1,w-4,2,colors[2]);
  for(let j=5;j<w-5;j+=15){let a=min(14,w-4-j);rect(j,5,a,h-7,colors[0]);rect(j,5,a,h-9,colors[2]);rect(j,5,a,1,colors[3]);rect(j,7,a-1,h-12,colors[1])}
  for(let j of [1,w-5]){rect(j,2,4,h-4,colors[2]);rect(j,2,3,1,colors[3])}
  break}
 case 'pool':
  box(1,'#854359');box(2,'#d57b4d');box(3,'#4e283f');box(5,'#0f574e');box(7,'#13826b');
  for(let i of [5,w/2,w-5])for(let j of [5,h-5])circ(i,j,2.4,ink);
  for(let j=0;j<8;j++){
   let u=10+R()*(w-20),v=9+R()*(h-18);
   circ(u+1,v+1,2,'#083b39');circ(u,v,1.8,[pink,gold,white,ink][j%4]);rect(u-1,v-1,1,1,white)
  }
  line(w-7,h-8,20,h-15,'#edc78d');break;
 case 'bar':case 'table':
  box(1,'#743850');box(2,'#b96651');box(3,'#8e4a4b');
  for(let i=6;i<h-3;i+=5)rect(3,i,w-6,1,'#723743');
  if(kind==='bar')rect(2,h-3,w-4,2,pink);
  for(let j=0;j<w/14;j++){
   let u=5+floor(R()*(w-11)),v=5+floor(R()*(h-9));
   circ(u+1,v+1,3,'#52253b');circ(u,v,2.5,j%2?'#0c4343':'#f6dcc2');circ(u,v,1.45,j%2?'#12ad70':'#db8032');rect(u-1,v-1,1,1,white)
  }break;
 case 'rack':
  for(let j=2;j<h-1;j+=6){
   rect(2,j,w-4,1,'#8a4c67');
   for(let i=3;i<w-3;i+=4)if(R()>.22){
    rect(i,j+1,2,4,[aqua,'#25a18e','#e57062','#916091',gold][floor(R()*5)]);rect(i,j+2,2,1,white)
   }
  }break;
 case 'pillar':case 'crate':
  box(1,'#ada0a1');box(2,'#524560');box(4,'#262539');
  if(kind==='crate'){line(3,3,w-3,h-3,'#957171',2);line(3,h-3,w-3,3,'#957171',2)}
  else box(5,'#716684');
  rect(4,1,w-8,1,gold);break;
 case 'speaker':
  for(let j of [w*.27,w*.73]){
   circ(j,h/2,7.8,'#443451');circ(j,h/2,6,'#100a23');circ(j,h/2,3,'#71204d');circ(j,h/2,2,pink)
  }break;
 case 'booth':case 'server':
  rect(2,1,w-4,2,'#337a98');
  for(let i=0;i<2;i++){
   let u=6+i*w*.5;rect(u,5,w*.38,h-10,'#040b1b');rect(u,6,w*.34,2,aqua);
   for(let j=0;j<11;j++)rect(u+R()*w*.31,9+R()*(h-16),R()*4+1,1,[pink,gold,aqua][j%3]);
  }break
 }
 c.restore()
}

// Sprites are drawn in local space, with separate leg and arm animation.
const suits=[
 ['#eb810d','#ffcb26','#fff275','#101127','#0af5ff'],
 ['#ae1253','#ff3058','#ff997e','#24162e','#ffbd6d'],
 ['#7864a0','#eee5d9','#ffffff','#261435','#ff2a62'],
 ['#501468','#9636c4','#e05cfb','#1c0c33','#ff4536']
];
const rankColors={
 viper:['#b72838','#fe532f','#ffbc78','#351331','#fff2c0'],
 bastion:['#274b94','#477ae4','#a3e6ff','#0c123a','#81eeff']
};
// Shoulder, elbow and glove swing opposite the foot on the same side.
function freeArm(p,m,shade,base,light){
 const swing=-m*sin(p.walk)*p.gait,breath=sin(T*2.7)*.55*(1-p.gait);
 const elbow=round(-1+swing*5),hand=round(4+swing*7+breath);
 const y=m*(9+round(1-abs(swing)+breath)),end=m*(10-round(swing*2));
 line(-2,m*8,elbow,y,ink,9);line(elbow,y,hand,end,ink,7);
 line(elbow,y,hand,end,shade,5);
 rect(hand-3,end-3,6,6,ink);rect(hand-2,end-2,4,4,'#423251');
 rect(hand,end-1,2,2,light);
 rect(elbow-3,y-3,6,6,shade);rect(elbow-2,y-2,4,4,base);
 rect(-6,m*8-4,9,8,ink);rect(-5,m*8-3,7,6,base);
 rect(-4,m*8-3,4,2,light);rect(-4,m*8+2,5,1,shade);rect(0,m*8-2,1,4,ink)
}
function sprite(p,fallen=false){
 const me=p.kind<0,pal=me&&!p.disguise?coatPalette():rankColors[p.role]||suits[p.kind+1],[shade,base,light,dark,eye]=pal;
 const relaxed=me&&!fallen&&p.swing<=0&&(doorMove||(!p.ammo&&p.fire<=0)||(!activeSite&&!floorNow?.hostile&&(!heat||rail)&&p.attack<=0));
 const shot=!fallen&&(me?!relaxed&&p.swing<=0:p.kind===1);
 c.save();c.translate(round(p.x),round(p.y));c.rotate(p.a);
 if(!fallen){circ(-1,2,11,'#06042186');circ(-4,1,10,'#03031da6')}
 if(p.kind===2||p.role==='bastion')c.scale(1.13,1.13);
 if(fallen){
  for(let m of [-1,1]){
   c.save();c.translate(-3,m*4);c.rotate(-m*.46);
   rect(-16,-3,15,7,ink);rect(-12,-2,10,5,'#352040');rect(-17,-3,5,6,'#110e23');rect(-17,-2,2,3,shade);c.restore();
   c.save();c.translate(2,m*6);c.rotate(m*(p.bend===m?1.7:.72));
   rect(-2,-4,16,7,ink);rect(0,-3,10,5,shade);rect(1,-2,7,2,base);rect(12,-2,3,3,'#ec9377');c.restore()
  }
  rect(-7,-8,17,17,ink);rect(-5,-6,14,13,shade);rect(-3,-5,9,10,base);
  if(data.blood){rect(1,0,9,4,'#a40628');rect(3,-4,4,9,'#c90928');rect(0,-4,2,2,'#87001f')}
  c.translate(10,p.bend*2)
 }else{
  for(let m of [-1,1]){
   let stride=sin(p.walk)*4*m*(me?p.gait:1);
   rect(stride-7,m*5-3,11,6,ink);rect(stride,m*5-3,4,5,'#53476a');
   rect(stride+3,m*5-2,1,3,light)
  }
  rect(-7,-9,12,18,ink);rect(-6,-8,9,16,shade);
  // Follow the flash with a brief kick in both hands, even on the last round.
  if(shot){
   c.save();
   const kick=clamp(p.fire/.085,0,1)**2;
   c.translate(-round(kick*(me&&p.weapon===2?4:2.5)),0)
  }
  for(let m of [-1,1]){
   if(relaxed){freeArm(p,m,shade,base,light);continue}
   c.save();c.translate(0,m*8);
   if(m===1&&p.swing>0)c.rotate(-2+p.swing*(me?15:12));
   else c.rotate(m*(shot?-.42:-.25));
   rect(-5,-4,16,8,ink);rect(-4,-3,11,6,shade);rect(-4,-3,8,5,base);rect(-3,-3,5,1,light);
   if(me||p.kind===2||p.role){rect(0,-3,2,6,dark);rect(-3,-3,1,6,dark)}
   rect(8,-2,4,4,'#272038');rect(10,-2,2,3,me?gold:'#f6a185');
   if(!shot&&!relaxed&&m===1){rect(11,-12,4,14,ink);rect(12,-11,2,10,me?aqua:'#ff4259');rect(12,-11,1,8,white)}
   c.restore()
  }
  if(shot){
   let len=me&&p.weapon===2?14:me&&p.weapon===3?12:9;
   rect(8,-3,len,6,ink);rect(9,-2,len-1,2,'#9394ab');rect(10,0,len-4,2,'#383357');rect(9,-2,3,2,eye);
   if(p.fire>.025){poly([8+len,-4,12+len,-1,22+len,0,13+len,2,8+len,5],gold);rect(len+8,-2,7,4,white)}
   c.restore()
  }
  if(p.swing>0){
   c.beginPath();c.arc(0,0,28,-1.45,1.5);c.strokeStyle=me?'#a5fff2':'#ffce94';c.lineWidth=2;c.stroke();
   poly([0,0,5,-27,22,-16,30,0,22,16,5,27],me?'#5affea51':'#ff485455')
  }
 }
 if(me&&!fallen)wearPack();
 if(me&&afterHoursSave().coda===2){
  circ(0,0,7,'#151326');rect(-3,-6,6,2,'#36243a');rect(-4,3,7,2,'#2d253d');c.restore();return
 }
 // The black visor, bright jacket and stripe motif match the cover.
 rect(-6,-6,12,12,ink);rect(-7,-4,15,8,ink);rect(-4,-7,9,14,ink);
 rect(-5,-5,10,10,dark);rect(-3,-6,6,2,p.kind===0?'#d72b46':'#50466b');
 rect(-5,-4,2,5,me?'#395d82':'#402447');rect(-4,-4,3,1,me?'#93b7d4':shade);
 rect(3,-5,2,10,eye);rect(5,-4,1,8,eye);rect(4,-3,1,4,white);
 if(me){rect(-7,-3,1,5,pink);rect(-5,4,4,1,'#a52153')}
 if(p.role){rect(-5,-4,3,8,shade);rect(-4,-3,1,6,light);if(p.role==='bastion')rect(-1,-5,2,10,base)}
 else if(p.kind===1){rect(-2,-5,2,10,'#f72159');rect(-4,-4,1,8,'#ff7789')}
 if(p.kind===2){rect(-4,-3,4,7,'#68369e');rect(-3,-2,1,5,'#ff659c')}
 c.restore()
}
function drawDrop(d){
 let {x,y,w}=d;
 glow(x,y,15,aqua,.23);
 c.save();c.translate(round(x),round(y));c.rotate(-.43);
 const l=w===1?10:15;rect(-6,-3,l,5,ink);rect(-4,0,4,6,ink);rect(-5,-2,l-2,2,aqua);rect(-3,0,2,4,'#578da2');
 if(w===3)rect(1,1,2,4,white);if(w===2)rect(-6,-1,7,2,gold);
 c.restore();
 const a=sin(T*5)*1.5;rect(x-9,y+8+a,18,1,aqua);
}
