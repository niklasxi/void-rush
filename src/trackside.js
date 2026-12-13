// The studio, motel and suite overlook Cinder, Prism and Zenith respectively.
// Cache only the static silhouettes and lit windows at the street's pixel scale.
const balconyDistricts=[
 {sign:'REDLINE',neon:'#ff497d',mast:.604,tops:[76,117,95,79,114,90]},
 {sign:'CLUB ION',neon:'#db71ff',mast:.535,tops:[98,77,111,135,81,120]},
 {sign:'SPIRE FM',neon:'#55e9fa',mast:.648,tops:[107,94,66,103,127,71]}
];
let tracksideBlocks;
function skylineBlocks(w,h,id,mast){
 const dest=c,layer=surface(w,h),rng=prng(899+id*17);
 const {sign:name,neon,tops}=balconyDistricts[id];
 c=layer.getContext('2d');
 // The far shore disappears into the glow over the tracks.
 for(let i=0;i<2;i++){
  for(let x=-8;x<w;){
   const b=round(8+rng()*16),y=round(92+i*33+rng()*36),wall=i?'#241f48':'#42345c';
   rect(x,y,b,h-y,wall);rect(x+3,y-3,b/2,4,wall);
   rect(x+b-4,y,4,h-y,'#100d342e');
   if(rng()<.4){
    const m=y-5-round(rng()*12);
    rect(x+4,m,1,y-m,wall);rect(x+4,m,1,1,'#fb7696')
   }
   for(let v=y+4;v<186;v+=5)for(let u=x+2;u<x+b-3;u+=4){
    if(rng()<.29)rect(u,v,2,1,rng()<.35?'#f39c8bad':'#8a9dcc96')
   }
   x+=b+round(rng()*3)
  }
  glow(w*.55,155,146,i?'#397db7':'#ce4880',.26)
 }
 // Setbacks, recessed window bands and a single neon seam on taller buildings.
 function tower(at,y,b,color,stepped=false){
  const x=round(w*at-b/2),edge=x+b-6;
  rect(x+4,y-6,b-10,6,'#272344');rect(x+7,y-9,b-21,4,'#272344');
  rect(x,y,b,h-y,'#1d1c3e');rect(edge,y,6,h-y,'#121430');
  rect(x,y,b,1,'#595478');rect(x+4,y-6,b-10,1,'#585472');
  for(let v=y+5;v<201;v+=7){
   rect(x+2,v-1,b-10,4,'#121332');
   for(let u=x+3;u<edge-3;u+=5)if(rng()<.44)rect(u,v,3,2,rng()<.26?'#e89e78':'#6289be');
   if(rng()<.39)rect(edge+2,v,2,2,'#575981')
  }
  if(stepped){
   rect(x+11,y-15,b-16,15,'#201e40');rect(edge-3,y-15,4,15,'#10112d');
   rect(x+15,y-20,12,5,'#201e40');rect(x+16,y-30,1,14,'#201e40');
   rect(x+16,y-30,1,2,pink);glow(x+16,y-30,7,pink,.47);
   for(const v of [-12,-8,-4])rect(x+13,y+v,b-24,1,color);
   rect(x+1,y+1,b-7,1,color);glow(x+22,y-6,21,color,.28)
  }else if(color){
   rect(edge,y+2,1,39,color);rect(x+4,y+2,b-9,1,color);
   glow(edge,y+6,25,color,.36);glow(edge,y+32,15,color,.19)
  }
 }
 tower(.09,tops[0],32,'#55dcef');tower(.18,tops[1],36);
 tower(.402,tops[2],40);tower(.474,tops[3],27,neon);
 tower(.69,tops[4],25);tower(.935,tops[5],40,'#53bbdf',true);
 // A radio mast visible between the apartment blocks.
 rect(mast,27,1,48,'#261930');rect(mast-1,46,3,31,'#282043');
 for(let y=53;y<72;y+=7)rect(mast-1,y,3,2,'#ff577d');
 for(let i=0;i<11;i++){
  const y=70+i*11,r=2+i;
  line(mast-r,y,mast+r+1,y+11,'#3b2950',1.5);
  line(mast+r,y,mast-r-1,y+11,'#3b2950',1.5);
  rect(mast-r,y,r*2,1,'#272042')
 }
 for(const s of [-1,1])line(mast+2*s,70,mast+13*s,191,'#221934',2);
 for(const [y,r] of [[68,7],[79,11],[103,8]]){
  rect(mast-r+2,y-2,r*2-3,8,'#241938');rect(mast-r,y,r*2+1,4,'#1c1732');
  rect(mast-r,y+1,r*2+1,1,'#ff437e');glow(mast,y+1,r*2,pink,.34)
 }
 rect(mast-16,178,32,h-178,'#151931');rect(mast-19,177,38,3,'#222741');
 rect(mast-15,181,30,1,'#29728d');
 glow(w*.57,176,77,'#2d96dd',.24);
 // Closer flats have larger windows, lit blinds and utility roofs.
 function flats(x,y,b,tint){
  rect(x+7,y-7,17,7,'#11122b');rect(x+7,y-7,17,1,'#515578');
  for(let i=10;i<22;i+=3)rect(x+i,y-5,1,4,'#323456');
  rect(x+b-10,y-13,4,13,'#141331');rect(x+b-11,y-13,6,2,'#393253');
  rect(x,y,b,h-y,'#10112b');rect(x+b-9,y,9,h-y,'#090b21');
  rect(x-1,y,b+2,3,'#22203e');rect(x-1,y,b+2,1,'#544e73');
  rect(x+2,y+5,1,h-y,'#363051');
  for(let v=y+8;v<204;v+=13){
   rect(x+5,v-1,b-14,10,'#090b22');
   for(let u=x+6;u<x+b-15;u+=10){
    const lit=rng()<.37,color=lit?rng()<.28?'#ffb17a':tint:'#292844';
    rect(u,v,7,7,color);rect(u,v+2,7,1,'#12143066');
    rect(u+4,v,1,7,'#0b0c2491');rect(u,v+5,7,2,'#0a0d295e');
    if(lit)glow(u+3,v+4,10,color,.16)
   }
  }
 }
 for(let x=-7;x<w;x+=62)flats(x,168+round(rng()*22),55,'#39789e');
 flats(-9,106,round(w*.15)+21,'#518cbc');
 flats(round(w*.37),151,round(w*.105)+13,'#397f9f');
 flats(round(w*.91),131,round(w*.13)+16,'#546f9b');
 const sign=round(w*.786);
 flats(sign-36,119,74,'#b03969');
 for(const x of [sign-19,sign+19])rect(x,113,2,7,ink);
 rect(sign-26,100,52,15,'#08071d');
 rect(sign-25,101,50,1,neon+'87');rect(sign-25,113,50,1,neon+'64');
 label(name,sign,104,1,neon,'center',0,1);
 for(let j=-1;j<=1;j++)glow(sign+j*16,107,21,neon,.26);
 rect(7,100,15,20,'#131933');rect(8,101,13,16,'#0c1530');
 rect(9,107,11,3,aqua);rect(13,103,3,11,aqua);glow(14,108,22,aqua,.45);
 c=dest;return {id,layer}
}
function tracksideView(id,w=vw){
 const h=224,mast=round(w*balconyDistricts[id].mast);
 const l=daylight(),d=dawnGlow(),k=weather(),fog=k==='FOG',t=lineTime;
 if(tracksideBlocks?.id!==id||tracksideBlocks.layer.width!==w){
  tracksideBlocks=skylineBlocks(w,h,id,mast)
 }
 const sky=c.createLinearGradient(0,0,0,166);
 sky.addColorStop(0,'#060c29');sky.addColorStop(.52,'#302953');sky.addColorStop(1,'#d65580');
 rect(0,0,w,h,sky);
 c.save();
 c.globalAlpha=l*.68;rect(0,0,w,h,'#80c9f8');
 c.globalAlpha=1;
 if(d)glow(w*.64,130,210,'#ff994a',d*.77);
 const x=round(w*.787),y=51;
 c.globalAlpha=(1-l)*(fog?.35:k==='STORM'?.47:.86);
 glow(x,y,58,'#be73ba',.4);
 // Fill the crescent once to keep a solid edge even at fractional zoom.
 c.beginPath();
 for(let j=-15;j<=15;j++){
  const r=round(sqrt(240-j*j)),cut=8-round(sqrt(max(0,272-(j+6)**2)));
  c.rect(x-r,y+j,j>10?2*r:clamp(r+cut,0,2*r),1)
 }
 c.fillStyle='#ffd9df';c.fill();c.restore();
 const rng=prng(506);
 for(let i=0;i<16;i++){
  const u=wrap(rng()*(w+125)-t*(i%3+1),w+125)-90,v=24+rng()*72;
  rect(u,v,31+rng()*49,2,'#b1a0d010');rect(u+13,v-2,24,2,'#b1a0d00c')
 }
 c.drawImage(tracksideBlocks.layer,0,0);
 const pulse=.5+.5*cos(t*3);
 rect(mast-1,26,3,2,pink);glow(mast,27,6+8*pulse,pink,.26+.6*pulse);
 if(l||fog||k==='HAZE'){
  c.save();c.globalAlpha=.25*l+(fog?.35:k==='HAZE'?.15:0);
  rect(0,0,w,h,k==='HAZE'?'#d1899a':'#a6c1f1');c.restore()
 }
 // The same rolling stock that brings the Rusher into Veyra in the opening.
 rect(0,h-4,w,4,ink);rect(0,h-3,w,1,'#97607a');
 express(wrap(t*96,w+906)-102,h-34,false);
 precipitation(0,0,w,h);
 if(thunder>0&&data.shake){
  c.save();c.globalAlpha=thunder*.49;rect(0,0,w,h,'#bddbff');c.restore()
 }
}
