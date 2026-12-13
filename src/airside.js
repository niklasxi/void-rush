// The steel mesh, boom arms, boarding lanes and vehicle crossings all use world coordinates.
const perimeter=[],barriers=[];
function encloseFields(){
 function rail(x,y,u,v){
  perimeter.push({x,y,u,v});
  solid(min(x,u)-4,min(y,v)-4,abs(u-x)+8,abs(v-y)+8)
 }
 function gate(x,y,half,vertical=false){
  barriers.push({x,y,half,vertical,until:0,broken:false,raised:0})
 }
 const fence=(x,y,u,v)=>rail(AX+x,AY+y,AX+u,AY+v);
 fence(-1840,-814,1920,-814);fence(1920,-814,1920,638);fence(1920,638,-1840,638);
 fence(-1840,638,-1840,358);fence(-1840,358,386,358);fence(386,358,386,145);
 fence(-1840,-814,-1840,-91);fence(-1840,-91,-767,-91);fence(-663,-91,-386,-91);
 gate(AX-715,AY-91,52);gate(AX+383,AY,40,true);
 for(const p of ports.slice(1,4)){
  const {x,y}=p,w=p.code==='WHF'?831:906;
  rail(x-w,y-310,x+w,y-310);rail(x-w,y-310,x-w,y+198);
  rail(x+w,y-310,x+w,y+198);rail(x-w,y+198,x-129,y+198);
  rail(x-87,y+198,x+176,y+198);solid(x-131,y+194,46,8);
  rail(x+276,y+198,x+w,y+198);gate(x+226,y+198,50)
 }
}
function clearGateLine(a,b){
 for(const g of barriers){
  if(!gateClosed(g))continue;
  const side=g.vertical?'x':'y',along=g.vertical?'y':'x';
  if((a[side]-g[side])*(b[side]-g[side])>0)continue;
  const q=(g[side]-a[side])/(b[side]-a[side]||1);
  if(abs(avLerp(a[along],b[along],q)-g[along])<g.half+4)return false
 }
 return true
}
function gateClosed(g){return g.until<=airClock||g.raised<.82}
function gateTouches(g,x,y,r){
 const along=abs(g.vertical?y-g.y:x-g.x),across=abs(g.vertical?x-g.x:y-g.y);
 return along<g.half+r&&across<r+4
}
function airAccess(){
 for(const g of barriers){
  if(!gateTouches(g,hero.x,hero.y,car?43:32)||!gateClosed(g))continue;
  const leave=g.vertical?hero.x>g.x:hero.y<g.y;
  if(!leave&&!run.licensed){
   if(car)return null;
   return {text:'LOCKED  /  PERMIT',act:()=>avTalk(ticketDesk,'Crew access only. The pilot desk at VEX issues permanent permits. Public departures use the terminal gates.',[['MARK PERMIT DESK',()=>track(vexStops()[1])]])}
  }
  return {text:leave?'OPEN EXIT':'SCAN PILOT PASS',act:()=>{
   g.until=airClock+5;g.broken=false;deck.fx('ok');notify(leave?'EXIT OPEN':'PERMIT VALID   /   PROCEED',1.8)
  }}
 }
}
function operateGates(dt){
 for(const g of barriers){
  if(g.until<=airClock&&g.raised>.8&&(gateTouches(g,hero.x,hero.y,car?34:14)||fleet.some(v=>gateTouches(g,v.x,v.y,27))))g.until=airClock+1;
  g.raised=clamp(g.raised+(g.until>airClock?1:-1)*dt*3.5,0,1);
  if(!g.raised)g.broken=false
 }
}
function strikeBoom(v){
 if(v!==car||abs(v.dy)<60)return;
 for(const g of barriers){
  if(g.vertical||!gateClosed(g)||abs(g.x-v.x)>g.half-9||v.dy*(g.y-v.y)<=0||abs(v.y-g.y)>15+11*abs(sin(v.a)))continue;
  g.broken=true;g.raised=1;g.until=airClock+28;
  v.dy*=.71;v.dx*=.78;airportAlarm();deck.fx('crash');
  notify('BARRIER DOWN   /   AIRPORT ALERT   +3 HEAT',3)
 }
}
function paintFence(inside=false){
 if(!inside){
 const detail=avBox.k>.38;
 for(const f of perimeter){
  const {x,y,u,v}=f,w=abs(u-x),h=abs(v-y);
  if(!airSeen(min(x,u)-24,min(y,v)-24,w+48,h+48))continue;
  const n=Math.ceil((w+h)/23);
  line(x,y+5,u,v+5,'#0c1026',11);
  line(x,y,u,v,'#526686',8);line(x,y,u,v,'#192841',5);
  for(let i=0;i<=n;i++){
   const a=x+(u-x)*i/n,b=y+(v-y)*i/n;
   if(!airSeen(a-30,b-30,60,60))continue;
   if(detail&&i<n)for(let k=0;k<4;k++){
    const dx=(u-x)/n/4,dy=(v-y)/n/4;
    line(a+dx*k-(h?3:0),b+dy*k-(w?3:0),a+dx*(k+1)+(h?3:0),b+dy*(k+1)+(w?3:0),'#637597',1)
   }
   rect(a-2,b-6,5,12,'#8e98b8');rect(a-2,b-2,5,5,ink);
   if(i%6===0){lamp(a,b,pink,3,.74);if(detail&&w&&i%24===12&&i<n-3)avSign('AIRSIDE   /   RESTRICTED',a+64,b-9,'#ffc056',.93)}
  }
 }
 }
 for(const g of barriers){
  if(inside!==g.vertical||!airSeen(g.x-105,g.y-70,210,157))continue;
  const lit=gateClosed(g)?pink:aqua,t=g.half;
  avLocal(g.x,g.y,()=>{
   if(!g.vertical){
    if(g.x===AX-715){
     rect(-50,-75,100,147,'#1f2945');
     for(const d of [-1,1]){rect(d*47,-72,2,145,'#b3bdd3');lamp(d*46,64,aqua,4)}
     for(let j=0;j<4;j++)rect(-1,40+j*8,2,4,'#ffc252')
    }
    rect(-t+3,-34,2*t-6,74,'#242942');
    for(let j=-t+7;j<t-4;j+=10)line(j-5,25,j+1,19,'#ffb94e',3);
    rect(-t+4,33,2*t-8,3,white);
    avSign(g.broken?'ALERT':gateClosed(g)?'STOP   /   CREW':'OPEN',0,-32,lit,1.14);
    rect(-t-37,-34,31,34,'#0c1021');rect(-t-35,-32,27,24,'#536782');rect(-t-33,-25,23,11,'#1da2bd');
    for(let j=0;j<4;j++)rect(-t-32+6*j,-24,3,9,'#194166');
    rect(-t-33,-9,24,3,gold);lamp(-t-20,-30,lit,5)
   }
   c.save();if(g.vertical)c.rotate(Math.PI/2);
   for(const d of [-1,1]){rect(t*d-6,-10,12,20,ink);rect(t*d-4,-9,8,14,'#848cb0');lamp(t*d,1,lit,5)}
   const arm=(x,y,w)=>{
    rect(x,y-3,w,8,ink);rect(x,y-3,w,5,white);
    for(let j=1;j<w-3;j+=12)rect(x+j,y-3,min(6,w-j),5,'#fc2345')
   };
   if(g.broken)for(let i=0;i<6;i++)avLocal(-46+i*16,-9-i*3%13,()=>{c.rotate(i*7);arm(0,0,12)});
   else arm(-t,0,2*t*(1-g.raised));
   c.restore()
  })
 }
}
// Shared endpoints for plane doors, the telescoping bridges and the walk animation.
function jetPath(p,dock){
 if(dock)return [[-108,42],[-108,198],[-108,224],[-119,280],[-119,361]];
 const x=p.id===5?0:-316,d=p.park.x-AX+92;
 return [[d,p.park.y-AY+15],[d,-203],[x,-203],[x,-145],[x,-66],[14,-66],[14,121]]
}
function walkBridge(n,p,f,arriving){
 const path=jetPath(p,p.dock);
 if(!arriving)path.reverse();
 const origin=p.dock?ports[p.dock]:{x:AX,y:AY};
 let total=0;
 for(let j=1;j<path.length;j++)total+=hypot(path[j][0]-path[j-1][0],path[j][1]-path[j-1][1]);
 let left=total*f;
 for(let j=1;j<path.length;j++){
  const [x,y]=path[j-1],[u,v]=path[j],len=hypot(u-x,v-y);
  if(left>len&&j<path.length-1){left-=len;continue}
  n.x=origin.x+avLerp(x,u,left/len);n.y=origin.y+avLerp(y,v,left/len);
  n.a=atan2(v-y,u-x);n.walk=airClock*10+n.i;n.hide=false;n.dock=p.dock;break
 }
}
function airCrowd(){
 for(const n of avFolks){
  const i=n.i;
  if(i<10||i>=32){
   const cargo=i>=32&&i<36,p=airframes[cargo?6:5],j=cargo?i-32:i>=36?i-32:i;
   const incoming=cargo?j<2:i<4||i>=36;
   const t=incoming?(p.time-bridgeRelease(j))/4.77:cargo?(p.time-10-(j-2)*1.6)/7:(p.time-boardingStart(j))/4.33;
   n.look=cargo?j:incoming?5-j:j-4;
   n.hide=true;
   if(avVisible(p)&&p.phase==='BOARDING'&&t>0&&t<1)walkBridge(n,p,t,incoming);
   continue
  }
  const walks=[[-356,-118,20,0],[-102,-18,42,0],[89,-79,36,0],[258,-68,72,0],[-339,28,64,0],[-223,66,50,0],[152,68,31,0],[331,54,0,71],[-207,90,0,37],[-310,125,62,0],[50,15,0,62],[218,18,44,0],[-173,-23,25,0],[143,-118,52,0]];
  if(i<24){
   const [x,y,w,h]=walks[i-10],t=airClock*.58+i;
   n.x=AX+x+w*(1+sin(t))*.5;n.y=AY+y+h*(1+sin(t))*.5;
   n.a=(w?0:Math.PI*.5)+(cos(t)<0?Math.PI:0);n.walk=airClock*6+i
  }else{
   n.x=AX+(i>27?135+(i-28)*20:-232+(i-24)*20);n.y=AY+(i>27?42:45);n.a=-Math.PI/2;n.walk=0
  }
 }
}
function drawTravellers(){
 for(const f of avFolks)if(!f.hide&&(f.i<10||f.i>=32)&&airSeen(f.x-32,f.y-32,64,64)){
  const x=f.x-15*cos(f.a),y=f.y-15*sin(f.a);
  line(f.x,f.y,x,y,lilac,1.4);rect(x-6,y-6,12,12,ink);rect(x-4,y-5,8,9,coats[(f.look+2)%8]);rect(x-2,y-5,2,9,'#bbc7df');
  pedSprite(f)
 }
}

// Aircraft have separate service stands. Old save files can contain two planes
// at the same stand, so also arbitrate ownership when rebuilding the world.
const runwayY=i=>ports[i].y-(i?212:0);
function occupiedStand(a,b){
 if(a===b||!avVisible(b)||a.z>=14||b.z>=14)return false;
 const turned=abs(sin(a.a))>.12||abs(sin(b.a))>.12;
 if(turned)return near(a,b,.49*(max(a.m.len,a.m.span)+max(b.m.len,b.m.span)));
 return abs(a.x-b.x)<(a.m.len+b.m.len)*.51&&abs(a.y-b.y)<(a.m.span+b.m.span)*.505
}
function spareBay(p,i){
 const large=p.type===2||p.type===3;
 const slots=i?[[646,32],[302,40],...(!large?[[-630,103]]:[])]:[[1240,-302],[1660,-302],[-1480,-283]];
 const origin=i?ports[i]:{x:AX,y:AY};
 for(const [x,y] of slots){
  const q={x:origin.x+x,y:origin.y+y,a:0,z:0,m:p.m};
  if(airframes.some(o=>o!==p&&(!o.scheduled&&occupiedStand(q,o)||o.auto&&near(q,o.auto.bay,370))))continue;
  if(i&&x===302&&airframes.some(o=>o!==p&&avVisible(o)&&o.z<14&&o.x>q.x&&o.x<origin.x+880&&abs(o.y-origin.y)<199))continue;
  if(i&&abs(x+200)<(p.m.len+365)*.5)continue;
  return q
 }
}
function allocateStand(p){
 let choice={...p.park,m:p.m,z:0};
 if(p.id>=10||airframes.some(q=>q!==p&&occupiedStand(choice,q)))choice=spareBay(p,0)||spareBay(p,1)||spareBay(p,2)||spareBay(p,3);
 if(choice){Object.assign(p,choice);p.awayUntil=0}
 else p.awayUntil=Infinity
}
function repairHangar(){
 for(const p of airframes){
  if(p.scheduled||!avVisible(p))continue;
  if(airframes.some(o=>occupiedStand(p,o)&&(o.scheduled||o.id<p.id))||
     run.hangar?.[p.id]&&(near(p,apron(0,-336),370)||near(p,apron(-562,-330),322)||
     ports.slice(1,4).some(o=>near(p,o,285)))){
   allocateStand(p);
   if(run.hangar?.[p.id])Object.assign(run.hangar[p.id],{x:p.x,y:p.y,a:p.a})
  }
 }
}
function dispatchFlight(p,dt){
 const old={x:p.x,y:p.y,a:p.a,z:p.z,time:p.time,back:p.back,dock:p.dock,dest:p.dest,path:p.path};
 airSchedule(p);
 if(p.z>=14||!avVisible(p))return;
 for(const other of airframes){
  if(!occupiedStand(p,other))continue;
  if(!other.auto&&!other.scheduled&&other!==av?.p){
   allocateStand(other);
   if(run.hangar?.[other.id])Object.assign(run.hangar[other.id],{x:other.x,y:other.y,a:other.a});
   continue
  }
  if(!dt||old.z>=14){p.awayUntil=airClock+1;return}
  Object.assign(p,old,{s:0,phase:'HOLDING'});p.offset-=dt;return
 }
}
