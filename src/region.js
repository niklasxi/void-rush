// The road graph, terrain, minimap and aerial view all use world coordinates.
const terminalBox={x:AX-390,y:AY-157,w:780,h:314};
const taxiBay=apron(-484,80);
const suburbs=[
 [-1940,-1120,'GLASSWORKS',5,4],[5320,154,'EAST BANK',5,4],[8370,-947,'HIGHPOINT',5,3],
 [6070,2860,'LANTERN',5,3],[2480,5460,'ECHO KEY',3,2],[-850,6390,'SOLACE',3,2],
 [2490,-2100,'NORTH RIDGE',5,3],[-1950,900,'THE FOUNDRY',5,3]
];
const regions=[
 ['VEX','VEX AIRPORT',AX,AY,aqua,skyTracks,'NIGHT AIR  /  U1'],
 ['LUM','LUMEN',7200,5150,'#ffb245',fernlicht,'GOLD COAST'],
 ['FRS','FROST',1020,-2300,'#9dddff',trackIndex('VIOLETT'),'POLAR RELAY'],
 ['WHF','WEST HARBOUR',-1210,1980,'#ff7651',trackIndex('RÜCKLICHT'),'FREEPORT'],
 ['A9','RING ROAD',5250,1980,'#67f6df',nachtfunk,'VEYRA OUTER BELT']
].map(([code,name,x,y,color,song,subtitle],i)=>({code,name,x,y,color,song,subtitle,i:i+9,site:{x,y,w:0,h:0},guards:[],structures:[],gate:{x,y},m:{title:name}}));
const mapZone=i=>i<9?zones[i]:regions[i-9];
function regionAt(p){
 if(p.x>=0&&p.x<WX&&p.y>=0&&p.y<WY)return null;
 if(p.y>4010)return regions[1];
 if(p.y< -180)return regions[2];
 if(p.x< -150)return regions[3];
 if(p.x>=AX-2010&&p.y>850&&p.y<2750)return regions[0];
 return regions[4]
}
const atVex=()=>!!hero&&!av&&!rail&&!floorNow&&regionAt(hero)===regions[0];
const roads=[],bridges=[],hubs=[];
const hubTitles=[[],['SAFFRON','PIER HOTEL','TEA HOUSE','NIGHT MARKET'],['ICE LAB','REPEATER','NORTH GLASS','SNOW LINE'],['FERRY CO','DRY DOCK','CUSTOMS','SHIPYARD']];
const cityJobs=[
 null,
 {name:'IN GOOD LIGHT',who:'INA',intro:'They shut off our pier lights before the last ferry. Bring up the three lanterns along the promenade. The boat will follow them home.',finish:'There. That light offshore is my brother flashing back. You got them through.',steps:[[-608,-453,'LIGHT WEST PIER'],[0,-449,'LIGHT THE MARKET'],[608,-453,'LIGHT EAST PIER']]},
 {name:'WHITE NOISE',who:'JON',intro:'The weather channel is still ours for one minute each hour. Record the two roof relays, then put the uncensored forecast on air.',finish:'Listen. That is a real storm warning. No curfew speech over it. We can get the night shift home.',steps:[[-606,-426,'RECORD WEST DISH'],[599,-426,'RECORD EAST DISH'],[0,218,'SEND FORECAST']]},
 {name:'LAST SHIFT',who:'MARA',intro:'Our pay is missing. The terminal says this shift never happened. Find both time cards and stamp them at the union hall.',finish:'Thirty two workers. All thirty two back on the roll. Tomorrow the cranes move on our time.',steps:[[600,419,'GET PUNCH CARD'],[-584,417,'GET SHIFT LOG'],[0,215,'STAMP PAYROLL']]}
];
const progress=i=>run.cityJobs?.[i]||0;
function jobPin(i){
 const h=hubs[i],j=cityJobs[i],k=progress(i);
 if(k>j.steps.length+1)return {point:h.contact,text:j.who+'  /  DONE',hint:j.name+'  /  Complete. Visit '+j.who+' in the central square.'};
 if(!k||k>j.steps.length)return {point:h.contact,text:j.who+'  /  '+j.name,hint:j.name+'  /  Speak with '+j.who+' in the central square.'};
 const [x,y,text]=j.steps[k-1];return {job:i,point:{x:h.x+x,y:h.y+y},text,hint:j.name+'  /  '+k+' OF '+j.steps.length}
}
function regionalTalk(n){
 const i=n.regional,j=cityJobs[i],k=progress(i),done=k===j.steps.length+1;
 const msg=!k?j.intro:done?j.finish:k>j.steps.length?'The square has been busy ever since. Stay a while.':jobPin(i).text+'   /   Meet me back here when the job is done.';
 const opts=done?[['COLLECT   +90 CR',()=>{run.cityJobs[i]++;run.credits+=90;clearDestination(n);finishJob(j.name,90)}]]:
 k>j.steps.length?[]:[[k?'TRACK JOB':'ACCEPT  /  '+j.name,()=>{(run.cityJobs??={})[i]=k||1;track(jobPin(i))}]];
 avTalk(n,msg,opts)
}
function regionalAction(){
 const v=nearbyAuto();
 for(let i=1;i<=3;i++){
  const h=hubs[i];if(!h)continue;
  if(near(hero,h.contact,40))return residentAction(h.contact);
  const k=progress(i);
  if(k&&k<=cityJobs[i].steps.length){
   const goal=jobPin(i);
   if(near(hero,goal.point,38))return {text:goal.text,act:()=>{
    run.cityJobs[i]++;save();
    const j=cityJobs[i];stepDone(j.name,k===j.steps.length?'RETURN TO '+j.who:k+' OF '+j.steps.length);
    if(pin?.text===goal.text||!pin&&lastPin?.text===goal.text)track(jobPin(i));
    else notify('RECORDED   /   '+jobPin(i).text)
   }}
  }
 }
 if(atVex())return avAct()||(v?autoAction(v):null);
 for(let i=1;i<=3;i++){
  const q=ports[i],desk={x:q.x,y:q.y+239};
  if(near(hero,desk,42))return {text:q.code+'  /  AIR TERMINAL',act:()=>fieldDesk(i)};
  if(near(hero,{x:q.x-151,y:q.y+223},39))return {text:'RETURN GATE',act:()=>returnGate(i)}
 }
 if(v&&near(hero,v,38))return autoAction(v);
 const p=avNearest();
 if(p)return boardingAction(p);
 return null
}
function regionOptions(z){
 if(z.i===9)return vexStops();
 if(z.i===13)return [{point:{x:5040,y:1980},text:'A9  /  EAST',hint:'Take the lit highway east from Zenith to the airport.'},...avTowns.map(a=>({point:{x:a.x-58,y:a.y-60},text:a.name,hint:'Outer settlements and islands are connected by road.'}))];
 const i=z.i-9,h=hubs[i],p=ports[i];
 return [jobPin(i),{point:{x:h.x,y:h.y},text:'CENTRAL SQUARE',hint:'Follow the coloured ring road to the central square.'},
  {point:{x:p.x,y:p.y+239},text:p.code+'  /  TERMINAL',hint:'Regional terminal, return flights and the Night Service archive.'}]
}
function road(x,y,u,v,bridge=false){
 const r={x,y,u,v,bridge,size:51};roads.push(r);
 if(bridge)bridges.push(r)
}
function ring(x,y,w,h){
 road(x,y,x+w,y);road(x+w,y,x+w,y+h);road(x+w,y+h,x,y+h);road(x,y+h,x,y)
}
function regionCar(x,y,color,dir=0,len=0){
 const v={x,y,color,a:dir?dir>0?0:Math.PI:0,hull:6,dir};
 if(dir)Object.assign(v,{vx:dir*99,vy:0,lineStart:len[0],lineEnd:len[1]});
 registerCar(v);return v
}
function registerCar(v){
 const cruise=abs(v.vx||0);
 Object.assign(v,{id:fleet.length,parked:!cruise,cruise,speed:cruise,dx:0,dy:0,spin:0,braking:false,impact:0});
 fleet.push(v);(cruise?traffic:vehicles).push(v)
}
function buildHub(i){
 const h=hubs[i]=regions[i],{x,y,color}=h,j=cityJobs[i];
 ring(x-900,y-300,1800,600);
 for(const a of [-300,300])road(x+a,y-300,x+a,y+300);
 road(x-900,y,x+900,y);
 for(let a=-3;a<=2;a++)for(let b=-1;b<1;b++){
  if((a===-1||!a)&&!b)continue;
  const u=x+a*300+78,v=y+b*300+86;
  const block={x:u,y:v,w:144,h:132,col:color,top:i===2?78:39,type:'regional',hub:i,index:2*(a+3)+b+1};
  const kind=[null,['shop','lofts','club','market'],['factory','shaft','lofts','shop'],['shop','factory','depot','lofts']][i][block.index%4];
  Object.assign(block,{kind,seed:77000+i*100+block.index,title:hubTitles[i][block.index%4],high:kind==='shaft'?4:kind==='lofts'?3:2,secure:kind==='factory'||kind==='depot',levels:[],door:{x:u+72,y:v+146}});
  roofs.push(block);airStructures.push(block);h.structures.push(block)
 }
 h.contact=resident({x:x-66,y:y+108,a:1,walk:0,name:j.who,look:i+1,regional:i,home:{x:x-66,y:y+108},dest:{x:x-66,y:y+108},line:i});
 for(let a=0;a<24;a++){
  const u=x-810+a*70,v=y+(a%2?65:-242);
  const story=[
   'At dusk the brass lanterns come on, one for each boat still at sea.',
   'Every night the dishes turn to catch the weather from the ice fields.',
   'I can tell which crane is running from the sound of the chain.'
  ][i-1];
  resident({x:u,y:v,a:1,look:(a+i)%8,name:handles[(a+2*i)%16],line:a%8,walk:a,story,home:{x:u,y:v},dest:{x:u+82,y:v},wait:a%4})
 }
 for(const s of [-1,1]){
  for(let n=0;n<3;n++)regionCar(x-689+n*482+s*73,y+s*34,coats[(i+n)%8],s,[x-870,x+870]);
  regionCar(x+s*199,y+169,color);regionCar(x+s*481,y+251,coats[i])
 }
}
function connectRegion(){
 regions[0].stop=Object.assign(uRail,{i:8,line:'U1',name:'VEX',color:aqua,dest:stations[4].name});
 stations.push(uRail);stations[3].dest='VEX';
 // The outer avenues form a continuous belt. Spokes carry traffic beyond it.
 ring(0,0,WX,WY);
 solid(blockSite.x,blockSite.y,blockSite.w,blockSite.h);
 for(const x of [480,1680,2160,3360,3840])road(x,0,x,-530);
 for(const y of [700,1280,1980,2560,3260])road(0,y,y===3260?-138:-310,y);
 road(-310,-530,-310,2670);road(-310,2670,-138,2670);road(-138,2670,-138,3840);road(-310,-530,5040,-530);road(5040,-530,5040,0);
 road(-138,3840,0,3840);road(-2100,700,-310,700);road(-2100,700,-2100,1680);
 road(5900,1280,5900,2560);road(7290,1980,7290,2700);
 road(6800,1280,6800,1980);road(5040,1980,AX-480,1980);Object.assign(roads.at(-1),{size:82,express:true});
 
 road(AX-979,AY+80,AX-979,AY+302);road(AX-979,AY+302,AX-480,AY+302);road(AX-480,AY+302,AX-480,AY+80);
 for(const r of roads.slice(-3))r.size=39;
 road(480,-530,480,-960);road(-250,-960,2050,-960);
 road(-250,-960,-250,-2300);road(-250,-2300,120,-2300);
 road(2050,-960,2050,-2300);road(2050,-2300,1920,-2300);
 road(-138,3260,-2220,3260);road(-2220,3260,-2220,2280);road(-2220,2280,-2110,2280);
 road(5040,0,6800,0);road(6800,0,6800,1280);road(6800,1280,5040,1280);
 road(5040,700,5269,700);
 road(5040,2560,6800,2560);road(6800,2560,6800,2700);
 road(5040,3260,5900,3260);road(5900,2560,5900,3840);
 road(5040,3840,5900,3840);road(5900,2700,8180,2700);
 road(8180,2700,11320,2700);road(11320,2700,11320,990);road(11320,990,7290,990);road(7290,990,7290,1980);road(7290,990,7290,0);
 road(6800,0,6800,-1150);road(6800,-1150,9950,-1150);road(9950,-1150,9950,0);road(9950,0,6800,0);
 road(-2100,-1310,-2100,700);road(-2100,-1310,-540,-1310);road(-540,-1310,-540,0);road(-540,0,-2100,0);
 road(2050,-2300,4010,-2300);road(4010,-2300,4010,-530);
 // Coastal causeways provide the same access to the islands as the aircraft.
 road(2160,3840,2160,5980,true);road(2160,5980,3170,5980,true);
 road(3170,5980,3170,6420,true);road(3170,6420,6110,6420,true);
 road(6110,6420,6110,5150,true);road(6110,5150,6300,5150,true);
 road(480,3840,480,6110,true);road(480,6110,-1030,6110,true);
 road(-1030,6110,-1030,6850,true);road(-1030,6850,480,6850,true);road(480,6850,480,6110,true);
 road(480,6110,2160,6110,true);road(2160,6110,2160,5980,true);
 road(5900,3840,5900,5150,true);road(5900,5150,6110,5150,true);
 road(8100,5150,9550,5150,true);road(9550,5150,9550,4960,true);
 road(9550,4960,8710,4960,true);road(8710,4960,8710,5150,true);
 road(8540,5150,8540,6420,true);road(8540,6420,6110,6420,true);
 for(let i=1;i<=3;i++)buildHub(i);
 for(const d of [-1,1]){
  const y=1980+87*d;
  for(const [a,b] of (d===1?[[5120,5825],[5975,7220]]:[[5120,5825],[5975,6725],[6875,7220]]))solid(a,y-3,b-a,6)
 }
 for(const b of airStructures){
  if(['city','terminal'].includes(b.type))continue;
  if(b.type==='hangar'){
   solid(b.x,b.y,b.w,16);for(const d of [0,b.w-14])solid(b.x+d,b.y,14,b.h);
   for(const d of [0,b.w-41])solid(b.x+d,b.y+b.h-19,41,19)
  }else solid(b.x,b.y,b.w,b.h)
 }
 for(const v of airCars){
  if(v.shuttle)Object.assign(v,{vx:127*v.dir,vy:0,lineStart:5140,lineEnd:AX-1070});
  registerCar(v)
 }
 for(const town of avTowns){
  const x=town.x-51,y=town.y-51,from=roads.length;
  ring(x,y,town.w*260-4,town.h*230-2);
  for(let j=1;j<town.w;j++)road(x+j*260,y,x+j*260,y+town.h*230-2);
  for(let j=1;j<town.h;j++)road(x,y+j*230,x+town.w*260-4,y+j*230);
  for(const r of roads.slice(from))r.size=36;
  regionCar(x+104,y+12,gold)
 }
 for(const [x,y,u,v] of [[-1991,-711,-2100,-711],[5269,1021,5269,1280],[8319,-998,8319,-1150],[6019,2809,5900,2809],[2429,5409,2160,5409],[-901,6339,-1030,6339],[2439,-2151,2439,-2300],[-2001,849,-2100,849]]){road(x,y,u,v,y>3990);roads.at(-1).size=36}
 // Convert water spans to collision strips once. Bridges cut through those spans.
 for(let y=3820;y<south;y+=40){
  let start=null;
  for(let x=west;x<=east;x+=40){
   const wet=x<east&&sea(x+20,y+20)&&!onBridge(x+20,y+20);
   if(wet&&start===null)start=x;
   if(!wet&&start!==null){solid(start,y,x-start,40);start=null}
  }
 }
 encloseFields();setupAirport();layRoads();paintRoadGrid();assignAddresses();castStreets();setOrders()
}
function onBridge(x,y){
 return bridges.some(r=>x>=min(r.x,r.u)-80&&x<=max(r.x,r.u)+80&&y>=min(r.y,r.v)-80&&y<=max(r.y,r.v)+80)
}
function groundClear(x,y,r){
 for(const g of barriers)if(gateTouches(g,x,y,r)&&gateClosed(g))return false;
 if(!clearance&&abs(x-AX)<36+r&&abs(y-AY+45)<4+r)return false;
 for(const p of airframes){
  if(p.z>4||!avVisible(p)||abs(p.x-x)>211||abs(p.y-y)>211)continue;
  const a=cos(p.a),b=sin(p.a),u=x-p.x,v=y-p.y;
  const across=abs(v*a-u*b),along=u*a+v*b;
  if(abs(along)<p.m.len*.48+r&&across<p.m.len*.063+r)return false;
  if(across<p.m.span*.48+r&&abs(along+across*.32)<p.m.len*.085+r)return false
 }
 return true
}
// Road centre lines guide longer vehicle journeys. Pedestrian navigation
// may still cut across courtyards or enter a terminal through a narrow door.
const pavementGrid=new Uint8Array(terrain.length);
function paintRoadGrid(){
 const mark=(x,y,u,v)=>obstruct(pavementGrid,min(x,u),min(y,v),abs(u-x),abs(v-y),24);
 for(const r of roads)mark(r.x,r.y,r.u,r.v);
 for(const z of zones){
  for(const a of [0,480])mark(z.x+a,z.y,z.x+a,z.y+DY);
  for(const b of [0,700])mark(z.x,z.y+b,z.x+DX,z.y+b)
 }
}
// Best-first search with a road preference. Keeping the last path avoids
// replanning a long journey every time the HUD refreshes.
let routeCache=null;
function navigate(a,b,driving){
 const old=routeCache,r=driving?22:7;
 if(old&&old.drive===driving&&old.x===b.x&&old.y===b.y){
  const list=old.list;
  while(list.length>1&&(!driving||dist(a,list[0])<42)&&clearLine(a,list[1],r))list.shift();
  if(list.length&&clearLine(a,list[0],r)&&dist(a,list[0])<old.remaining+130){
   old.remaining=dist(a,list[0]);return list.slice()
  }
 }
 const list=route(a,b,terrain.length,driving);
 routeCache={drive:driving,x:b.x,y:b.y,list,remaining:list.length?dist(a,list[0]):0};
 return list.slice()
}
const pathCost=new Float32Array(terrain.length);
function longRoute(a,b,field,r,start,end){
 const heap=[],cost=[],stamp=++search,tx=end%cols,ty=floor(end/cols);
 function push(n,g){
  pathCost[n]=g;seen[n]=stamp;
  const f=g+1.12*(abs(tx-n%cols)+abs(ty-floor(n/cols)));
  let i=heap.length;
  while(i>0){
   const j=(i-1)>>1;if(cost[j]<=f)break;
   heap[i]=heap[j];cost[i]=cost[j];i=j
  }
  heap[i]=n;cost[i]=f
 }
 push(start,0);
 while(heap.length){
  const k=heap[0],last=heap.pop(),f=cost.pop();
  if(heap.length){
   let i=0;
   while(i*2+1<heap.length){
    let j=i*2+1;if(j+1<heap.length&&cost[j+1]<cost[j])j++;
    if(f<=cost[j])break;
    heap[i]=heap[j];cost[i]=cost[j];i=j
   }
   heap[i]=last;cost[i]=f
  }
  if(k===end){
   const result=[b];let n=k,old=0;
   while(n!==start){
    const step=n-prev[n];
    if(step!==old)result.push(cellPoint(n));
    old=step;n=prev[n]
   }
   result.push(cellPoint(start));
   while(result.length>1&&clearLine(a,result.at(-2),r)&&(field!==motorGrid||dist(a,result.at(-2))<55))result.pop();
   return result.reverse()
  }
  for(const n of [k+1,k-1,k+cols,k-cols]){
   if(field[n]||seen[n]===-stamp)continue;
   const g=pathCost[k]+(field===motorGrid&&!pavementGrid[n]?2:1);
   if(seen[n]!==stamp||g<pathCost[n]){prev[n]=k;push(n,g)}
  }
  seen[k]=-stamp
 }
 return []
}
