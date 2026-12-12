// Veyra after midnight. Draw the silhouettes and materials at 1 world pixel.
const districts=new Map();
const cobalt='#1265ca',milk='#ffecc3',night='#100e29',rose='#ff485f',brass='#ef9f37';
function bevel(x,y,w,h,top,face,low=night){
 rect(x,y,w,h,low);rect(x+1,y+1,w-2,h-3,face);rect(x+2,y+1,w-4,1,top);rect(x+1,y+1,1,h-4,top)
}
function plaque(text,x,y,col=milk,s=1){
 const n=text.length*6*s+9;
 rect(x-n/2-1,y-2,n+2,7*s+6,night);rect(x-n/2,y+7*s+2,n,1,col);
 label(text,x,y,s,col,'center',0,1)
}
function stringLights(x,y,w,sag,flags=false){
 let y1=y;
 for(let i=0;i<=w;i++){
  const h=round(y+sag*sin(i*Math.PI/w));
  rect(x+i,h,1,max(1,h-y1),night);y1=h;
  if(i%11===5){
   if(flags)poly([x+i-5,h,x+i+5,h,x+i,h+10],i%2?pink:aqua);
   else{rect(x+i,h,1,3,night);rect(x+i-1,h+3,3,3,milk);glow(x+i,h+4,11,'#ff9942',.66)}
  }
 }
}
function tree(x,y,w,h,R){
 const u=x+w/2,v=y+h/2;
 circ(u,v,w*.52,'#0b2232');circ(u,v,w*.49,'#13363e');
 for(let i=0;i<110;i++){
  const a=R()*TAU,d=R()**.5*w*.51,xx=u+cos(a)*d,yy=v+sin(a)*d;
  const pal=yy>v+3?['#091e32','#0e3940','#145054']:['#115044','#1e7153','#28885c'];
  const col=pal[floor(R()*3)],z=2+R()*4;
  rect(xx-z,yy-z,z*2,z*1.6,col);rect(xx-z*.67,yy-z-1,z*1.3,1,col);
  if(R()<.51)rect(xx-1,yy-z-1,3,2,yy<v?'#64b464':'#258075');
  if(R()<.09)rect(xx,yy,2,2,'#d7c668')
 }
}
function diamonds(x,y,w,h){
 rect(x,y,w,h,ink);for(let i=1;i<h-1;i+=5)rect(x+1,y+i,w-2,3,i%2?pink:aqua)
}
function mug(x,y){
 rect(x+4,y+1,3,4,milk);rect(x+5,y+2,1,2,'#864a3d');rect(x-1,y-1,6,8,'#49263b');
 rect(x,y,4,6,brass);rect(x,y+1,1,4,'#ffe876');rect(x-1,y-1,5,2,white);rect(x,y-2,3,1,milk)
}
function snack(x,y){
 for(let off of [-2,2]){
  circ(x+off,y,2.9,'#75361f');circ(x+off,y,2.3,'#e5842f');rect(x+off-1,y-1,2,2,'#84441c');rect(x+off,y-2,1,1,white)
 }
 rect(x-3,y+2,7,2,'#f6942c');rect(x-1,y+3,3,1,brass)
}
function booth(name,w,h,R){
 let [txt,top,shade]=({obst:['FRUIT','#ff4e56','#a92339'],kaese:['CURD',gold,'#d97933'],honig:['NECTAR','#ffa733','#914633'],blumen:['BLOOM','#fa3f92','#92265e'],brot:['RAMEN','#3482e6','#1c397e']})[name];
 bevel(0,0,w,h,'#e8915f','#874343');
 rect(3,14,w-6,h-20,'#31162e');
 for(let i=2;i<w-3;i+=8){
  let a=(i-2)%16===0;
  rect(i,1,8,17,a?top:milk);rect(i,14,8,6,a?shade:'#af9588');rect(i+1,20,6,2,a?shade:'#af9588');
  rect(i,2,8,2,'#fff6dc55')
 }
 for(let i=5;i<w-18;i+=23){
  bevel(i,26,21,h-31,'#df9f5d','#512633');
  for(let j=0;j<6;j++){
   let x=i+5+j%3*5,y=31+floor(j/3)*7;
   if(name==='brot'){if(j%3!==1)snack(x,y)}
   else if(name==='honig'){rect(x-2,y-2,4,5,'#feb629');rect(x-2,y-2,4,1,milk)}
   else if(name==='kaese'){poly([x-2,y+2,x+1,y-3,x+4,y+2],gold);rect(x,y,1,1,'#d96839')}
   else{
    const col=(name==='obst'?['#ff3e46','#ff942a','#a4d94c','#ff4954']:['#f275dc','#c49aff','#f53275','#ffdf61'])[floor(i/23)%4];
    circ(x,y,2.85,col);rect(x-1,y-2,2,1,white);rect(x+1,y-3,2,1,'#6fad43')
   }
  }
 }
 plaque(txt,w/2,4,white);rect(5,h-3,w-10,1,brass);glow(w/2,24,36,'#ff9132',.2)
}
function waterFeature(w,h,fish){
 let a=w/2,b=h/2;
 for(let [r,col] of [[0,'#1f1835'],[2,'#d69f84'],[5,'#7c5e70'],[7,'#252345'],[9,'#126788'],[11,'#1fa4ab']])circ(a,b,a-r,col);
 for(let i=0;i<8;i++){
  let t=i*TAU/8,u=a+cos(t)*(a-11),v=b+sin(t)*(a-11);
  line(a,b-5,(a+u)/2,(b+v)/2-5,'#8bdadf',1.2);line((a+u)/2,(b+v)/2-5,u,v,'#a4f6e8',1.2);
  rect(u-2,v,5,2,white)
 }
 circ(a,b,10,'#255461');circ(a,b-2,8,'#4c988e');circ(a,b-2,6,'#286166');
 rect(a-3,b-15,6,17,'#30746b');
 if(fish){
  poly([a-10,b-13,a-5,b-19,a+2,b-18,a+6,b-15,a+11,b-20,a+11,b-9,a+6,b-13,a,b-10,a-6,b-10],'#65c6a5');
  rect(a-6,b-16,2,2,ink);rect(a-7,b-18,8,1,milk)
 }else{circ(a,b-13,5,'#61ba99');rect(a-2,b-14,4,1,milk)}
}
function cityProp(kind,x,y,w,h,R){
 c.save();c.translate(x,y);
 switch(kind){
 case 'obst':case 'kaese':case 'honig':case 'brot':case 'blumen':booth(kind,w,h,R);break;
 case 'tree':tree(0,0,w,h,R);break;
 case 'fish':case 'fountain':waterFeature(w,h,kind==='fish');break;
 case 'totem':case 'beacon':{
  const col=kind==='totem'?pink:aqua;
  bevel(0,h-24,w,24,'#8861a7','#272242');
  bevel(4,21,w-8,h-31,'#af99ce','#171832');
  for(let i=0;i<5;i++){rect(8,28+i*10,w-16,6,col+'88');rect(8,28+i*10,w-16,2,col)}
  for(const x of [3,w-6])tube(x,15,3,h-31,col);
  seal(w/2,18,18,col);glow(w/2,19,57,col,.35);break
 }
 case 'parasol':{
  let u=w/2;
  for(let j=0;j<12;j++){
   let a=j*TAU/12,b=a+TAU/12;
   poly([u,u,u+u*cos(a),u+u*sin(a),u+u*cos(b),u+u*sin(b)],j%2?rose:'#592755');
   line(u,u,u+u*cos(a),u+u*sin(a),'#24306299')
  }
  circ(u,u,3,brass);break
 }
 case 'bier':
  for(let v of [0,h-6])bevel(6,v,w-12,7,'#cf814d','#8b4932');
  bevel(0,6,w,h-12,'#ffc079','#b76c3d');rect(3,14,w-6,1,'#85452e');
  for(let i=0;i<w/3;i++)rect(3+R()*(w-10),9+R()*(h-18),R()*5,1,'#845237');
  for(let i=8;i<w-8;i+=24){mug(i,11+round(R()*5));if(i<w-19)snack(i+12,15)}
  break;
 case 'boards':
  for(let i=0;i<3;i++){let a=5+i*9;poly([a,0,a+4,7,a+4,h-8,a+2,h,a-3,h-1,a-4,h-8,a-4,9],[milk,rose,gold][i]);rect(a,7,1,h-10,ink);rect(a-4,13+i*3,9,4,cobalt)}
  break;
 case 'kiosk':
  bevel(0,0,w,h,'#82c4e7','#233449');rect(4,4,w-8,16,'#184f61');rect(6,7,w-12,8,aqua);
  for(let i=23;i<h-5;i+=7){rect(4,i,w-8,5,night);for(let j=6;j<w-6;j+=5)rect(j,i,3,4,[pink,gold,aqua][floor(R()*3)])}
  break;
 case 'kegs':
  for(let u of [w*.25,w*.73])for(let v of [h*.27,h*.72]){
   for(let [r,col] of [[.25,night],[.21,'#db9243'],[.18,'#69393c'],[.14,'#bd743c']])circ(u,v,min(w,h)*r,col);
   rect(u+2,v-2,2,2,milk)
  }break;
 case 'arch':
  bevel(0,0,w,h,milk,'#ba7454');bevel(3,3,w-6,h-6,brass,'#623047');circ(w*.5,h*.5,7,'#c8966d');circ(w*.5,h*.5,5,'#ffb84e');glow(w/2,h/2,32,brass,.55);break;
 case 'stage':
  bevel(0,0,w,h,brass,'#6b2334');bevel(4,4,w-8,h-8,milk,'#87293d');
  for(let i=0;i<4;i++){let x=i%2?42:66,y=i<2?24:42;circ(x,y,10,night);circ(x,y-1,9,brass);circ(x,y-1,7,'#c19a7b');rect(x-3,y-6,6,1,milk)}
  for(let u of [24,83]){
   circ(u,30,10,'#462036');circ(u,29,9,gold);circ(u,29,6,'#782639');rect(u-7,17,3,12,gold);rect(u-10,14,9,4,milk);rect(u+6,21,3,10,brass)
  }
  plaque('VOICE',w/2,57,gold);break;
 case 'stairs':
  bevel(0,0,w,h,'#ccbed1','#111027');
  for(let i=0;i<12;i++){
   rect(4+i*4,5,3,h-10,'rgb('+(123-i*9)+','+(123-i*9)+','+(153-i*9)+')');
  }
  for(let j of [3,h-5,h/2-1])rect(3,j,w-6,2,'#81bad3');
  plaque('VENT',w-26,21,pink);
  break;
 case 'flowers':
  bevel(0,0,w,h,'#b69082','#544453');
  for(let i=0;i<w*h/10;i++){
   let u=4+R()*(w-8),v=4+R()*(h-8);
   rect(u-2,v-2,5,5,'#287760');rect(u,v,2,2,R()>.4?rose:gold)
  }break;
 case 'tram':
  bevel(0,0,w,h,'#d79f94','#442349');rect(3,2,w-6,13,'#962550');
  for(let u=4;u<w-5;u+=10)rect(u,2,4,14,milk);plaque('CHAI',w/2,17,milk);break;
 default:furniture(kind,0,0,w,h,R)
 }
 c.restore()
}

function stones(w,h,R,type){
 const hall=type==='hall',park=type==='river',market=type==='market';
 const pal=hall?['#543040','#724044','#6c3e45','#743b3e']:market?['#363352','#4e4764','#584c62','#53435b']:['#242944','#3e4264','#444966','#444260'];
 rect(-310,-220,w+620,h+440,park?'#102737':'#15132d');
 if(!park)for(let y=-180;y<h+200;y+=hall?9:10)for(let x=-254;x<w+280;x+=hall?50:20){
  const u=x+(y%20?10:0);
  rect(u,y,hall?49:19,hall?8:9,pal[1+floor(R()*3)]);rect(u,y,hall?47:18,1,'#ffe6c51a');
  if(hall)for(let j=0;j<4;j++)rect(u+R()*28,y+1+R()*5,2+R()*14,1,'#46162756')
 }
 if(park){
  rect(-210,-150,w+390,h+310,'#204144');
  for(let i=0;i<14800;i++){
   let x=R()*(w+280)-140,y=R()*(h+260)-130;
   rect(x,y,1+R()*4,1+R()*2,R()<.6?'#12333a':'#2e5e4d');
   if(i%4===0)rect(x+3,y,1,2,'#569159')
  }
  for(let [x,y,a,b] of [[-120,122,1050,48],[175,81,173,39],[138,184,68,124],[352,260,650,40],[262,336,119,38],[444,135,675,26],[524,253,443,41]]){
   line(x,y,a===1050?a:x,y,'#b6977744',b)
  }
  for(let coords of [[-50,114,817,114],[168,118,168,287],[20,204,240,204],[-45,323,856,323],[45,380,264,380],[600,147,600,451],[476,240,724,240],[485,131,485,276],[279,317,235,423]]){
   line(...coords,'#785e6066',43);line(...coords,'#7f676b9c',34)
  }
  for(let i=0;i<3600;i++)rect(R()*w,R()*h,R()*3,1,R()>.4?'#fcbc8257':'#16244588')
 }else{
  for(let x=14;x<w-20;x+=hall?114:130)for(let y=50;y<h;y+=120){
   c.strokeStyle=hall?'#e98a5347':'#c3abaf37';c.lineWidth=1;
   c.strokeRect(x,y,hall?112:129,119);c.strokeRect(x+3,y+3,hall?106:123,113)
  }
  for(let i=0;i<6700;i++)rect(R()*w,R()*h,1+R()*2,1,R()>.45?'#ffeaca26':'#1f0a2e77')
 }
 for(let y of [-35,h-1])rect(-288,y,w+600,39,'#030720af');
 for(let x of [-59,w-2])rect(x,-155,61,h+300,'#020420a8')
}
function bay(x,y,w,h,lit){
 let u=x+w/2;
 poly([x,y+h,x,y+7,u,y,x+w,y+7,x+w,y+h],'#baa7a0');
 poly([x+2,y+h-2,x+2,y+8,u,y+3,x+w-2,y+8,x+w-2,y+h-2],night);
 for(let j=0;j<2;j++)for(let i=0;i<3;i++)
  rect(x+3+j*(w/2-2),y+9+i*6,w/2-4,5,lit?['#f5885a','#ffcf86','#e57a52'][i]:'#304366');
 rect(u-1,y+4,2,h-5,'#746078');rect(x-1,y+h,w+2,2,'#dca79e');
 if(lit)glow(u,y+15,19,'#ff9348',.29)
}
function citadel(w,R){
 bevel(0,0,w,110,'#754276','#201932');
 for(let i=6;i<w;i+=42){
  bevel(i,1,39,105,'#92688e','#492047');
  for(let k=5;k<96;k+=6)rect(i+3,k,31,3,R()>.4?'#a41952':'#381139');
  tube(i+2,24,2,70,pink);
 }
 for(let x of [195,405,615]){
  bevel(x-77,3,155,97,'#ffb2b5','#10112d');
  seal(x,39,30,pink);glow(x,43,60,pink,.41);
  plaque(x<300?'ONE VOICE':x>500?'ONE WILL':'VOSS PLAZA',x,78,gold,1.35)
 }
}
function cityWall(l,R){
 const w=l.w;
 if(l.city==='square'){
  citadel(w,R);
  for(let x of [0,728]){bevel(x,111,86,57,milk,'#714257');for(let j=0;j<3;j++)bay(x+6+25*j,118,20,32,true);plaque(x?'RIFT':'ARCADE',x+43,151)}
  for(let x of [0,670]){bevel(x,401,144,74,milk,'#a04f57');for(let i=0;i<5;i++)bay(x+7+i*27,421,21,32,true);plaque(x?'ULTRA':'STRATA',x+71,408)}
 }else if(l.city==='market'){
  for(let i=-1;i<9;i++){
   let x=i*89;
   bevel(x,-16,89,58,'#be8284','#894954');
   for(let j=0;j<5;j++)bay(x+j*17+2,0,15,28,j%2);
   rect(x,29,90,9,'#285855');rect(x,29,90,2,'#63ac84')
  }
  for(let x=10;x<w-20;x+=116)stringLights(x,39,116,13);
  plaque('NIGHT BAZAAR',246,32,milk);plaque('RICE CLUB',600,32,gold)
 }else if(l.city==='hall'){
  c.save();c.beginPath();c.rect(0,-42,w,105);c.clip();
  rect(0,-42,w,105,'#67382f');
  for(let x=-5;x<w;x+=84){
   circ(x+42,58,47,'#d69469');circ(x+42,58,43,'#763941');circ(x+42,58,39,'#492135');
   for(let u of [16,36,56])bay(x+u,26,14,30,true);
   bevel(x-2,10,9,51,milk,'#c98e62');
   diamonds(x+4,18,10,30);glow(x+43,44,47,'#fe8e49',.31)
  }
  c.restore();rect(0,60,w,2,'#321523');rect(0,61,w,3,'#814641');
  for(let i=0;i<9;i++)stringLights(i*84,49,85,11,true);
  plaque('UNION HALL',363,33,gold);plaque('CANTEEN',654,35,milk);
  for(let [x,y,a,b] of l.walls.slice(1))bevel(x,y,a,b,'#f8ac61','#772d35')
 }else{
  rect(-120,-40,408,109,'#2d273b');
  for(let x=-117;x<280;x+=30){
   rect(x,14,26,46,'#162439');rect(x+7,27,19,29,'#734349');
   bevel(x,14,10,48,milk,'#ab8184');rect(x+9,16,4,41,'#201b2b');rect(x+16,27,2,27,'#ebb471')
  }
  for(let j=0;j<4;j++)rect(-5+j,56+j*3,294,3,j%2?'#916f7b':'#5e5263');
  bevel(-20,0,308,21,milk,'#c59488');plaque('GLASS ARCHIVE',146,8,milk);
 }
}


function canal(R){
 for(let [y,h] of [[-176,271],[147,135],[355,331]]){
  rect(292,y,128,h,'#135871');
  for(let x=0;x<128;x+=2)rect(x+292,y,2,h,R()>.4?'#0c815d63':'#0a426063');
  for(let j=0;j<h*1.35;j++)rect(295+R()*121,y+R()*h,1+R()*3,3+R()*9,'#52dccc56');
  for(let x of [289,413])for(let i=0;i<h;i+=11){
   bevel(x,y+i,10,11,'#899fa2','#3f596b');if(R()<.46)rect(x,y+i,5,4,'#30885e')
  }
 }
 for(let [y,h] of [[95,52],[282,73]]){
  const wood=y===95;
  bevel(281,y,150,h,'#987065',wood?'#854c40':'#494562');
  if(wood)for(let j=0;j<18;j++)bevel(285+j*8,y+5,9,h-10,'#b67a50','#814348');
  else{for(let j=0;j<9;j++)rect(289+j*16,y+36,10,2,milk);for(let z of [y+8,y+61])rect(283,z,145,2,'#c9b4a1')}
  for(let j of [y+1,y+h-5]){
   rect(280,j,153,4,night);rect(282,j,148,1,'#b4ded0');
   for(let x of [283,425]){rect(x,j-2,5,6,gold);glow(x,j,29,'#ffc429',.42)}
  }
 }
 plaque('GLASS CANAL',356,91,aqua);plaque('LUMEN BRIDGE',356,349,milk)
}
function surf(t){
 const R=prng(629);
 for(let [y,h] of [[-25,110],[147,130],[361,130]]){
  for(let j=0;j<73;j++){
   let x=300+R()*111,v=y+(R()*h+t*(28+R()*31))%h;
   rect(x,v,1,2+R()*7,'#66cfdc88')
  }
 }
 for(let x=300;x<413;x+=2){
  let y=193+5*sin(x*.14+t*2)+sin(x*.5-t*6)*2+8*cos((x-356)/24);
  rect(x,y-24,2,27,'#20aac6');rect(x,y-7,2,21,'#38d7d4');
  rect(x,y,2,8+R()*7,'#a1f7e6');rect(x,y+3,2,3+R()*5,white);
  for(let i=0;i<5;i++){
   let a=(t*(.9+R())+R())%1;rect(x,y+8+a*31,2,2+R()*3,i%2?'#cafdee':'#7cdfd3')
  }
 }
 glow(356,207,69,aqua,.17)
}
function district(l){
 if(districts.has(l.city))return districts.get(l.city);
 const save=c,{w,h}=l,R=prng(w*139),bg=surface(w+620,h+440),top=surface(w,h+10),lights=[];
 c=bg.getContext('2d');c.translate(310,220);
 stones(w,h,R,l.city);
 if(l.city==='river'){
  for(let x=-42;x<w+15;x+=39)for(let y of [-27,h-3])if(x<260||x>410)tree(x,y,43,43,R);
  for(let y=41;y<h-5;y+=44)for(let x of [-35,w-7])tree(x,y,42,42,R);
  canal(R)
 }
 if(l.city==='market'){
  rect(500,49,238,363,'#e9983635');for(let j=0;j<1600;j++)rect(501+236*R(),50+359*R(),2,1,'#eba35c4f');
  for(let i=0;i<380;i++)rect(12+R()*725,50+R()*367,3,2,R()>.4?'#c98645':'#5b9544')
 }
 if(l.city==='square'){
  for(let x of [399,407])rect(x,120,2,330,'#ccb8a658');
  for(let r=56;r<92;r+=9){c.beginPath();c.arc(405,304,r,0,TAU);c.strokeStyle='#e7c1925e';c.lineWidth=1;c.stroke()}
  for(let x=0;x<w;x+=62){
   glow(x,111,88,x%3?'#eb6a36':'#169ffd',.3);
   for(let j=0;j<26;j++)rect(x+R()*25,113+R()*69,R()*8,1,'#f9a9583b')
  }
 }
 if(l.city==='hall'){
  for(let x of [302,540])rect(x,61,13,h-62,'#ce841635');
  for(let [r,col] of [[0,'#e59e51'],[2,'#882032'],[6,'#ffd484'],[7,'#771934']])rect(291+r,80+r,157-2*r,112-2*r,col);
 }
 for(let [kind,x,y,a,b] of l.props){
  rect(x+4,y+6,a,b,'#0903216f');rect(x+1,y+3,a,b,'#01052077');
  if(['beacon','totem','arch','stage','fish','fountain','kiosk','obst','honig','kaese','blumen','brot','stairs'].includes(kind)){
   const col=['fish','fountain','stairs','kiosk'].includes(kind)?'#00dfff':'#ff922d';
   glow(x+a/2,y+b*.6,74,col,.28);lights.push([x+a/2,y+b/2,true,col])
  }
 }
 for(let x=39;x<w;x+=88){
  for(let y of [l.city==='square'?112:l.city==='river'?22:65,h-10]){
   if(l.city==='river'&&x>=270&&x<440)continue;
   const col=l.city==='hall'?'#ff8b38':x%3?'#ff194e':'#05d2fa';
   glow(x,y,78,col,.21);lights.push([x,y,true,col])
  }
 }
 c=top.getContext('2d');
 cityWall(l,R);
 for(let [k,x,y,a,b] of l.props)cityProp(k,x,y,a,b,R);
 for(let x of [0,w-8])for(let y=0;y<h;y+=18)bevel(x,y,8,18,'#9891a6','#302d46');
 for(let x=0;x<w;x+=23)if(l.city!=='river'||x<280||x>412)bevel(x,h-9,24,9,'#baa897','#383052');
 if(l.city==='market'){stringLights(517,82,199,21,true);stringLights(14,396,211,12)}
 for(let [x,y,,col] of lights)if(y===h-10){rect(x-9,y+1,19,3,col);rect(x-8,y+2,17,1,white);glow(x,y,23,col,.67)}
 c=save;
 const v={bg,top,lights};districts.set(l.city,v);return v
}
function animateCity(l){
 if(l.city==='river')surf(T);
 if(l.city==='square')glow(405,49,82,pink,.24+.12*sin(2*T));
 if(l.city==='hall'){
  const pulse=.15+.11*cos(deck.beat*TAU);
  glow(374,141,72,'#ffb93d',pulse)
 }
 if(l.city==='river'||l.city==='market')for(let j=0;j<42;j++){
  const x=(j*287+T*(12+j%4))%l.w,y=(j*199+T*13+sin(j+T)*7)%l.h;
  rect(x,y,3,1,j%2?'#ddd84f99':'#90ed9277')
 }
}
