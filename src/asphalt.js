// Compile a centreline network once. Every crossing owns its own footprint,
// including both arms of bends and the wider end of a motorway ramp.
const lanes=[],junctions=[];
function layRoads(){
 const bands=new Map(),vertices=new Map();
 function add(x,y,u,v,size,bridge=false,city=false){
  const vertical=x===u,lo=min(vertical?y:x,vertical?v:u),hi=max(vertical?y:x,vertical?v:u);
  if(lo===hi)return;
  const axis=vertical?x:y,key=vertical+' '+axis;
  if(!bands.has(key))bands.set(key,{vertical,axis,spans:[]});
  bands.get(key).spans.push({lo,hi,size,bridge,city})
 }
 add(AX-715,AY+80,AX-715,AY-4,44);
 for(const r of roads)add(r.x,r.y,r.u,r.v,r.size,r.bridge);
 for(const z of zones){
  for(const x of [0,480])add(z.x+x,z.y,z.x+x,z.y+DY,51,false,true);
  for(const y of [0,700])add(z.x,z.y+y,z.x+DX,z.y+y,51,false,true);
  add(z.x+1080,z.y+700,z.x+1080,z.y+DY,42,false,true)
 }
 const lines=[];
 for(const {vertical,axis,spans} of bands.values()){
  const ticks=Array.from(new Set(spans.flatMap(a=>[a.lo,a.hi]))).sort((a,b)=>a-b);
  for(let n=1;n<ticks.length;n++){
   const lo=ticks[n-1],hi=ticks[n];
   const span=spans.filter(s=>lo>=s.lo&&hi<=s.hi).sort((a,b)=>b.size-a.size)[0];
   if(!span)continue;
   const last=lines.at(-1);
   if(last&&last.vertical===vertical&&last.axis===axis&&last.hi===lo&&last.size===span.size&&last.bridge===span.bridge&&last.city===span.city)last.hi=hi;
   else lines.push({...span,vertical,axis,lo,hi})
  }
 }
 function node(x,y){
  const key=x+','+y;
  if(!vertices.has(key))vertices.set(key,{x,y,arms:[0,0,0,0],city:true});
  return vertices.get(key)
 }
 for(const l of lines){
  const {vertical,lo,hi,axis,size}=l;
  const cuts=[lo,hi];
  for(const q of lines)if(q.vertical!==vertical&&q.axis>lo&&q.axis<hi&&axis>=q.lo&&axis<=q.hi)cuts.push(q.axis);
  cuts.sort((a,b)=>a-b);
  const at=v=>vertical?node(axis,v):node(v,axis);
  for(let i=1;i<cuts.length;i++){
   if(cuts[i]===cuts[i-1])continue;
   const a=at(cuts[i-1]),b=at(cuts[i]);
   a.arms[vertical?1:0]=b.arms[vertical?3:2]=size;
   if(!l.city)a.city=b.city=false;
   lanes.push({a,b,size,vertical,city:l.city,bridge:l.bridge})
  }
 }
 for(const n of vertices.values()){
  const [e,s,w,a]=n.arms;
  n.rx=max(s,a,0);n.ry=max(e,w,0);
  if(!n.rx||!n.ry){
   if(e===w&&a===s)continue;
   n.rx=n.ry=max(e,s,w,a)
  }
  junctions.push(n)
 }
}
function drawStreets(){
 const {l,t,r,b,k}=avBox,detail=k>.21;
 for(const lane of lanes){
  if(lane.city&&!av)continue;
  const {a,b:end,size:w,vertical:v,bridge}=lane;
  const x=a.x,y=a.y,express=w>70;
  if(x>r+w||y>b+w||end.x<l-w||end.y<t-w)continue;
  const first=v?a.ry:a.rx,last=(v?end.y-y-end.ry:end.x-x-end.rx);
  const begin=max(first, v?t-y-72:l-x-72),finish=min(last,v?b-y+72:r-x+72);
  if(last<=first)continue;
  c.save();c.translate(x,y);if(v)c.rotate(Math.PI/2);
  const length=last-first;
  rect(first,-w,length,2*w,'#484867');
  rect(first,6-w,length,w*2-12,express?'#181e3b':'#12162e');
  for(const d of [-1,1]){
   rect(first,(w-10)*d,length,1.3,'#8281a2');
   if(bridge||express)rect(first,(w-2)*d,length,2,d===1?'#4066c1':'#278b9e')
  }
  if(detail){
   for(let j=first+12+max(0,floor((begin-first)/52))*52;j+24<finish;j+=52){
    if(express)for(const d of [-1,1])rect(j,25*d,22,1.8,'#afabd1');
    rect(j,-1,24,2,express?'#8783ac':'#c59167');
    const light=bridge||express;
    if(light||j%3===0)for(const d of [-1,1]){
     rect(j,d*(w-4)-2,10,4,light?'#364467':'#282b48');
     if(light)lamp(j+4,d*(w-4),d<0?aqua:'#619dff',3,.63)
    }
   }
   if(length>152)for(const d of [-1,1]){
    const a=d>0?last-55:first+55,h=d*(w-8)*.49;
    poly([a+d*10,h,a,h-5,a+2*d,h-1,a-9*d,h-1,a-9*d,h+1,a+2*d,h+1,a,h+5],'#8184a4')
   }
  }else if(length>52)rect(first,0,length,1.5,'#786173');
  c.restore()
 }
 for(const j of junctions){
  const {x,y,rx,ry,arms}=j;
  if(j.city&&!av||!airSeen(x-rx-14,y-ry-14,rx*2+28,ry*2+28))continue;
  rect(x-rx-1,y-ry-1,2*rx+2,2*ry+2,'#141931');
  for(let dir=0;dir<4;dir++){
   const w=arms[dir],d=dir%2?ry:rx,a=dir%2?rx:ry;
   c.save();c.translate(x,y);c.rotate(dir*Math.PI/2);
   if(!w){
    rect(d-6,-a,6,2*a,'#484867');rect(d-10,-a,1,2*a,'#79789b')
   }else{
    if(a>w)for(const s of [-1,1])rect(d-5,s>0?w:-a,5,a-w,'#47486a');
    if(detail&&arms.filter(Boolean).length>2&&w<=55){
     for(let q=12-w;q<w-12;q+=8)rect(d-12,q,9,3,'#878aa6');
     rect(d-16,-w+12,1,w-13,'#c4c4d2')
    }
    if(detail)for(const s of [-1,1])lamp(d-3,s*(w-3),w>60?aqua:'#98aecc',2.4,.28)
   }
   c.restore()
  }
 }
}
function motorwaySigns(){
 if(!airSeen(WX-40,AY-170,AX-WX,525)||avBox.k<.29)return;
 for(const [x,d,msg] of [[5900,1,'LUMEN  ↓'],[5900,-1,'EAST BANK  ↑'],[6800,-1,'HIGHPOINT  ↑'],[7290,-1,'NORTH  ↑'],[7290,1,'LANTERN  ↓'],[AX-979,1,'PARK  ↓'],[AX-480,1,'TAXI  ↓']]){
  if(airSeen(x-223,1840,260,280))avSign(msg,x-136,1980+d*98,gold,1.05)
 }
 for(const x of [5360,6370,7040,7760]){
  if(!airSeen(x-150,1840,300,280))continue;
  for(const d of [-1,1]){
   const y=1980+d*92;
   rect(x-57,y-9,114,21,ink);rect(x-56,y-7,112,16,d>0?'#1f3a79':'#006073');
   rect(x-56,y-8,112,1,white);rect(x-53,y-5,18,12,ink);
   label('A9',x-51,y-3,1.07,gold);
   label(d>0?'<  ZENITH':'VEX  '+Math.ceil((AX-480-x)*.12)+' M  >',x+9,y-3,1.03,white,'center');
   for(const a of [-1,1])lamp(x+a*56,y-8,aqua,4);
   glow(x,y,79,d>0?'#3968ff':aqua,.21)
  }
 }
 avSign('T1  /  DROP OFF  ↑',AX-526,AY-35,gold,1.14);
 avSign('<  A9   VEYRA',AX-590,AY+327,aqua,1.13)
}
