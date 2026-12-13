// The venue drawings use their original local coordinates. Streets, characters,
// projectiles, terrain and all nine locations share one world coordinate space.
const DX=1680,DY=1280,WX=3*DX,WY=3*DY;
const positions=[[0,0],[1,0],[2,0],[2,1],[2,2],[1,2],[0,2],[0,1],[1,1]];
const hues=['#ff3475','#ff8a30','#b262ff','#15e8e4','#ff64ad','#40b7ff','#f4bd44','#00eda8','#ef264f'];
const shops=['REDLINE','COIL WORKS','HALO MOTEL','VECTOR LAB','SOFT PINK','LOW TIDE','CINDER CO','AFTERLIFE','MINISTRY'];
const stations=[],zones=[],roofs=[],vehicles=[],traffic=[],caches=[];
let people=[],blocks=[],spatial=new Map();
const grid=10,west=-2300,north=-2900,east=12500,south=7500,cols=(east-west)/grid,rows=(south-north)/grid,motorGrid=new Uint8Array(cols*rows);
let terrain=new Uint8Array(cols*rows);
const near=(a,b,d)=>abs(a.x-b.x)<d&&abs(a.y-b.y)<d&&dist(a,b)<d;
const inside=(p,b,m=0)=>p.x>b.x-m&&p.y>b.y-m&&p.x<b.x+b.w+m&&p.y<b.y+b.h+m;
const tileAt=p=>floorNow?.z||regionAt(p)||zones[[0,1,2,7,8,3,6,5,4][clamp(floor(p.y/DY),0,2)*3+clamp(floor(p.x/DX),0,2)]];
const free=z=>z.i>=8?run.won:!!(run.open&1<<z.i);
const count=n=>n.toString(2).split('1').length-1;
const ready=z=>!z.guards.some(e=>e.hp>0);
const place=p=>{if(floorNow)return null;const z=tileAt(p);return z.i<9&&inside(p,z.site)?z:null};
let activeSite=null,car=null,rail=null,heat=0,cooling=0,patrolTime=0,pin=null,focus=null,gps=[],guidance=0;
function obstruct(gridMap,x,y,w,h,r){
 x-=west;y-=north;
 const l=max(0,Math.ceil((x-5-r)/grid)),end=min(cols-1,floor((x+w+r-5)/grid));
 for(let j=max(0,Math.ceil((y-5-r)/grid));j<=min(rows-1,floor((y+h+r-5)/grid));j++)gridMap.fill(1,j*cols+l,j*cols+end+1)
}
function solid(x,y,w,h){
 const b={x,y,w,h};blocks.push(b);
 // Overlap adjacent bins by the largest collision radius.
 for(let i=floor((x-26)/96);i<=floor((x+w+26)/96);i++)
  for(let j=floor((y-26)/96);j<=floor((y+h+26)/96);j++){
   const k=i+j*180;if(!spatial.has(k))spatial.set(k,[]);spatial.get(k).push(b)
  }
 obstruct(terrain,x,y,w,h,7);if(!floorNow)obstruct(motorGrid,x,y,w,h,22)
}
function fits(x,y,r=7){
 if(x<west+r||x>east-r||y<north+r||y>south-r)return false;
 if(!floorNow&&airReady&&r>=6&&!groundClear(x,y,r))return false;
 const a=spatial.get(floor(x/96)+floor(y/96)*180);
 if(a)for(const b of a)if(x>b.x-r&&x<b.x+b.w+r&&y>b.y-r&&y<b.y+b.h+r)return false;
 return true
}
// Match the width of the coats, leaving enough reach for conversation and melee.
const bodyGap=19;
function occupiedByActor(x,y,except=null){
 for(const group of [people,enemies])for(const q of group){
  if(q!==except&&q.hp>0&&abs(q.x-x)<bodyGap&&abs(q.y-y)<bodyGap&&
     (q.x-x)**2+(q.y-y)**2<bodyGap**2)return true
 }
 return false
}
function slidePast(p,q){
 const x=p.x-q.x,y=p.y-q.y;
 if(abs(x)>=bodyGap||abs(y)>=bodyGap||x*x+y*y>=bodyGap**2)return;
 // Keep the tangential part of an oblique step instead of sticking to shoulders.
 const d=hypot(x,y);
 if(d>.0001){
  p.x=q.x+x*(bodyGap+.001)/d;p.y=q.y+y*(bodyGap+.001)/d
 }else p.x=q.x+bodyGap
}
function move(p,dx,dy,r=7){
 const x=p.x,y=p.y;
 if(dx&&fits(p.x+dx,p.y,r)&&!touchingAuto(p.x+dx,p.y,r))p.x+=dx;
 if(dy&&fits(p.x,p.y+dy,r)&&!touchingAuto(p.x,p.y+dy,r))p.y+=dy;
 if(!p.hp||rail||car||(p.x===x&&p.y===y))return;
 const u=p.x,v=p.y;
 if(p===hero){
  if(!floorNow&&ports.some(p=>!p.flyby&&near(hero,p,1100)))for(const n of [...avFolks,...avContacts])if(!n.hide)slidePast(p,n);
  for(const group of [people,enemies])for(const q of group)if(q.hp>0)slidePast(p,q)
 }else slidePast(p,hero);
 if(p.x===u&&p.y===v)return;
 if(!fits(p.x,p.y,r)||touchingAuto(p.x,p.y,r)||p===hero&&occupiedByActor(p.x,p.y)){
  p.x=x;p.y=y
 }
}
function walkHero(dx,dy){move(hero,dx,dy)}
function clearLine(a,b,r=0){
 const dx=b.x-a.x||.00001,dy=b.y-a.y||.00001;
 const steps=Math.ceil(max(abs(dx),abs(dy))/28);
 for(let j=0;j<=steps;j++){
  const bin=spatial.get(floor((a.x+dx*j/steps)/96)+floor((a.y+dy*j/steps)/96)*180);
  if(!bin)continue;
  for(const o of bin){
   const x=(o.x-r-a.x)/dx,u=(o.x+o.w+r-a.x)/dx,y=(o.y-r-a.y)/dy,v=(o.y+o.h+r-a.y)/dy;
   if(max(min(x,u),min(y,v),0)<min(max(x,u),max(y,v),1))return false
  }
 }
 return true
}
// Shared navigation field. Reuse queues to avoid allocations on crowded streets.
const prev=new Int32Array(terrain.length),queue=new Int32Array(terrain.length),seen=new Int32Array(terrain.length);
let search=0;
function cellPoint(n){return {x:west+n%cols*grid+5,y:north+floor(n/cols)*grid+5}}
function nodeAt(p,field,r){
 const m=floor((p.x-west)/grid)+cols*floor((p.y-north)/grid);
 for(let d=0;d<6;d++)for(let y=-d;y<=d;y++)for(let x=-d;x<=d;x++){
  const k=m+x+y*cols;
  if(!field[k]&&clearLine(p,cellPoint(k),r))return k
 }
 return -1
}
function route(a,b,limit=terrain.length,driving=false){
 const r=driving?21.97:6.97,field=driving?motorGrid:terrain;
 if(clearLine(a,b,r))return [b];
 let start=nodeAt(a,field,r),end=nodeAt(b,field,r);
 if(start<0||end<0)return [];
 if(limit>10000)return longRoute(a,b,field,r,start,end);
 let tail=1;queue[0]=start;seen[start]=++search;
 for(let h=0;h<tail&&h<limit;h++){
  let k=queue[h];
  if(k===end){
   const line=[b];let old=0;
   while(k!==start){
    const d=k-prev[k];
    if(d!==old)line.push(cellPoint(k));
    old=d;k=prev[k]
   }
   line.push(cellPoint(start));
   while(line.length>1&&clearLine(a,line[line.length-2],r))line.pop();
   return line.reverse()
  }
  for(const n of [k+1,k-1,k+cols,k-cols])if(!field[n]&&seen[n]!==search){
   seen[n]=search;prev[n]=k;queue[tail++]=n
  }
 }
 return []
}
function shortPath(a,b){return route(a,b,5600)[0]||b}
function agent(x,y,kind,tx,ty,pace,patrol=false){
 const e={x,y,kind,home:{x,y},dest:tx?{x:tx,y:ty}:null,a:tx?atan2(ty-y,tx-x):rand(0,TAU),hp:kind===2?2:1,walk:0,alert:0,fire:0,attack:0,cd:.14,wind:0,stun:0,notify:0,swing:0,inv:0,pace,patrol};
 enemies.push(e);return e
}
function ministry(){
 const props=[],foes=[],walls=[[218,0,11,166],[218,252,11,206],[571,0,11,180],[571,266,11,192],[228,133,126,10],[447,133,126,10],[228,333,126,10],[447,333,126,10]];
 for(let x of [44,138,635,726])for(let y of [63,313])props.push(['server',x,y,29,79]);
 for(let x of [290,469])for(let y of [179,267])props.push(['pillar',x,y,38,38]);
 for(let x of [86,173,273,392,515,626,690,746])for(let y of [39,221,410])foes.push([x,y,x===392?2:(x+y)%3]);
 return {name:'AXIOM',title:'THE MINISTRY',w:800,h:458,rooms:[[0,0,800,458,'tile'],[224,0,356,458,'teal'],[227,140,347,191,'violet']],signs:[[399,4,'MINISTRY OF VOICE',pink],[401,452,'SILENCE IS PEACE',gold]],props,walls,rugs:[[326,157,150,160,0]],foes,exit:[727,220],loot:[[52,190,3],[246,266,2],[402,100,3],[611,277,3]],pace:3}
}
function buildCity(){
 if(zones.length)return;
 maps.push(ministry());
 solid(west,north,east-west,14);solid(west,south-14,east-west,14);
 solid(west,north,14,south-north);solid(east-14,north,14,south-north);
 for(let i=0;i<9;i++){
  const [col,row]=positions[i],x=col*DX,y=row*DY,m=maps[i],pos=[268,64,391,478,209,255,164,245,219][i];
  const sx=x+664,sy=y+(i===1?204:clamp(400-pos,108,596-m.h));
  const gate={x:sx+(i===3?380:0),y:sy+pos},gY=i===3?475:gate.y-y;
  const z={i,x,y,name:m.name,color:hues[i],site:{x:sx,y:sy,w:m.w,h:m.h},m,gate,guards:[],goal:{x:sx+m.exit[0],y:sy+m.exit[1]},structures:[],props:[],pavement:null};
  zones.push(z);
  if(i<8){
   z.stop={x:x+240,y:y+gY+38,i,line:'U1',name:z.name,dest:maps[(i+1)%8].name,color:z.color};
   stations.push(z.stop);
   z.contact=resident({x:x+313,y:y+gY-7,i,name:contacts[i][0],a:2.4,walk:0,look:i});
   z.shop={x:x+133,y:y+gY-40,i};
   z.tape={x:x+[1355,836,804,1183,361,1400,260,815][i],y:y+[998,916,1170,963,994,1036,972,1088][i],i};
   caches.push(z.tape);
   solid(x+183,y+gY+56,114,80)
  }
  const building=(bx,by,w,h,kind)=>{
   if(h<38||w<34)return;
   const obj={x:x+bx,y:y+by,w,h,kind,seed:i*837+bx+by};
   z.structures.push(obj);roofs.push(obj);solid(obj.x,obj.y,w,h)
  };
  if(i<8){
   building(95,87,288,gY-143,'market');
   building(100,gY+171,277,441-gY,'shop')
  }else{building(102,96,272,216,'ministry');building(100,467,270,129,'ministry')}
  building(665,sy-y+m.h+47,m.w,565-(sy-y+m.h),'shop');
  building(664+m.w+66,112,DX-818-m.w,451,'shaft');
  // The lower blocks have accessible back alleys, courtyards and service lanes.
  const lots=[[91,800,299,134],[85,1033,294,146],[585,795,190,152],[853,802,141,109],[588,1028,175,145],[844,1034,146,153],[1184,800,396,128],[1168,1032,180,144],[1432,1028,139,145]];
  for(let j=0;j<lots.length;j++){
   let [u,v,w,h]=lots[j];
   // Inset the alley walls differently in every district, keeping the road lanes.
   const trim=(13*i+9*j)%32,cut=(17*i+7*j)%21;
   u+=trim;w-=trim+((7*i+j*11)%23);v+=cut;h-=cut;
   let kind=['lofts','depot','club','garden','factory','yard','plaza','shaft','shop'][(i*5+j)%9];
   if(kind==='garden'||kind==='plaza'||kind==='yard'){
    z.props.push([kind,x+u,y+v,w,h]);
    for(let d of [0,w-45])for(let e of [0,h-45])solid(x+u+d,y+v+e,45,45)
   }else building(u,v,w,h,kind)
  }
  for(let n=0;n<4;n++){
   const u=x+[417,552,1117,1410][n],v=y+[gY+87,899,1004,638][n];
   vehicles.push({x:u,y:v,a:n===3?Math.PI:-Math.PI/2,color:[gold,aqua,pink,'#ccbbff'][(i+n)%4],speed:0,parked:true})
  }
  const {w,h}=m;
  const bounds=[[0,0,w,9],[w-9,0,9,h],...(i===3?[[0,0,9,h],[0,h-9,350,9],[410,h-9,w-410,9]]:[[0,h-9,w,9],[0,0,9,pos-30],[0,pos+30,9,h-pos-30]])];
  z.walls=[...m.walls,...bounds];
  obstruct(motorGrid,sx,sy,w,h,1);
  z.blocks=[...z.walls,...m.props.map(p=>p.slice(1))].map(([x,y,w,h])=>({x,y,w,h}));
  for(let b of z.blocks)solid(sx+b.x,sy+b.y,b.w,b.h);
  // Keep the original save IDs. The deeper rooms get the specialists.
  let ranks=0;
  m.foes.forEach(([a,b,k,u,v],j)=>{
   const e=agent(sx+a,sy+b,k,u&&sx+u,v&&sy+v,m.pace??i);
   e.id=i*100+j;e.zone=z;
   if(i===8&&j===19){e.director=true;e.kind=2;e.hp=9;e.pace=4;z.director=e}
   if(e.kind===1&&dist(e,gate)>270&&ranks<(i===8?4:i<2?1:2)){
    specialize(e,(ranks++ + (i===1?1:0))%2?'bastion':'viper')
   }
   if(free(z)||run.defeated.includes(e.id))e.hp=0;z.guards.push(e)
  });
  for(const [a,b,w] of m.loot)drops.push({x:sx+a,y:sy+b,w,n:gear[w].max});
  populate(z,gY);if(free(z))reclaim(z)
 }
 initFleet();openBlocks()
}
function bakeSite(z){
 if(z.pic)return;
 chapter=z.i;level={...z.m,walls:z.walls,blocks:z.blocks};
 bake();z.pic=level;
 const p=level.top.getContext('2d');
 if(z.i===3)p.clearRect(350,level.h-12,60,22);
 else p.clearRect(0,z.gate.y-z.site.y-30,13,60)
}
function nearestStop(p){return stations.reduce((s,n)=>dist(p,n)<dist(p,s)?n:s)}
