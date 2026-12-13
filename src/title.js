// The ceiling lights, the ride and the failing tube share a 19.2-second loop.
const titleStill=matchMedia('(prefers-reduced-motion: reduce)');
const titleSeconds=()=>titleStill.matches?0:T%19.2;
const titlePhase=()=>titleSeconds()/19.2;

const neonSign=(()=>{
 // Custom tube paths in the proportions of the selected two-line wordmark.
 const fixed=new Path2D(`
  M75 47L114 153L154 47
  M345 47V159
  M397 51H414C442 51 466 74 466 103C466 132 442 156 414 156H397Z
  M84 296V183H114C132 183 146 197 146 215C146 234 132 248 114 248H84
  M118 247L148 296
  M200 180V260C200 279 215 294 234.5 294C254 294 269 279 269 260V180
  M372 197C367 187 359 181 348 181C335 181 326 191 326 203
  C326 219 339 224 353 231C369 238 381 246 381 265
  C381 282 367 294 350 294C333 294 323 285 319 271
  M430.5 180V296M490 180V296M431 237H490`);
 const ring=new Path2D();
 ring.ellipse(242.5,103,53.5,54,0,0,TAU);

 // Render the soft light and white glass cores once, at high resolution.
 // The unpowered glass of the O remains visible during an outage.
 const res=2;
 function tubes(path,x,y,w,h,drips){
  const tile=surface(w*res,h*res),g=tile.getContext('2d');
  g.scale(res,res);g.translate(-x,-y);
  const rng=prng(899);
  for(const [u,v,length] of drips){
   for(let j=0;j<length;j++){
    const fade=(1-j/length)**1.85;
    for(let k=-3;k<=3;k++){
     g.globalAlpha=fade*(.04+rng()**2*.56);
     g.fillStyle=k===0?'#84eaff':'#009ed6';
     g.fillRect(u+k,v+j,1,1)
    }
   }
  }
  g.globalAlpha=1;
  for(const [width,blur,color] of [[8,29,'#0086c7'],[7,13,'#00c8ff'],[7,4,'#63dcff']]){
   g.shadowColor=color;g.shadowBlur=blur*res;
   g.lineWidth=width;g.strokeStyle='#89e7ff';g.stroke(path)
  }
  g.shadowBlur=0;g.lineWidth=6.4;g.strokeStyle='#f8feff';g.stroke(path);
  return tile
 }
 const letters=tubes(fixed,30,4,510,354,[
  [114,160,20],[345,159,21],[397,159,36],[84,296,49],
  [148,296,14],[430,296,31],[490,296,49],[477,241,26]
 ]);
 const dark=letters.getContext('2d');
 dark.strokeStyle='#061320';dark.lineWidth=10;dark.stroke(ring);
 dark.strokeStyle='#214459';dark.lineWidth=6;dark.stroke(ring);
 dark.strokeStyle='#38586a';dark.lineWidth=1.6;dark.stroke(ring);
 const lit=tubes(ring,147,8,190,190,[[267,152,28]]);

 // Short false starts and one longer dropout as the train enters the tunnel.
 // A time envelope avoids frame-rate-dependent flashes and per-frame randomness.
 const dips=[
  [1.32,1.43,.13],[1.57,1.87,.02],
  [4.71,4.87,.31],
  [6.36,6.52,.11],[6.71,7.37,0],[7.51,7.68,.37],
  [12.13,12.28,.07],[12.52,12.77,.19],
  [16.88,17.27,.025],[17.43,17.54,.35]
 ];
 function power(t){
  for(const [start,end,low] of dips){
   if(t<start)break;
   if(t<end+.065)return 1-(1-low)*clamp(min((t-start)/.032,(end+.065-t)/.065),0,1)
  }
  return 1
 }
 return function draw(x,top,scale){
  c.save();c.imageSmoothingEnabled=true;
  c.translate(x,top);c.scale(scale,scale);c.translate(-72,-45);
  c.drawImage(letters,30,4,510,354);
  c.globalAlpha=power(titleSeconds());
  c.drawImage(lit,147,8,190,190);
  c.restore()
 }
})();

function titleMark(){
 const x=clamp(W*.052,40,120),scale=clamp(W/1490,.69,.92);
 // Leave a clear gap between the last tubes and the interactive menu.
 neonSign(x,282-252*scale,scale);
 return x
}
