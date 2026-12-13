// Paths are measured in world units. The flight clock advances distance, and
// the same tangent drives both the position and the nose of the aircraft.
const yawDelta=a=>atan2(sin(a),cos(a));
const eased=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
class AirCourse{
 constructor(point,a=point.a){
  this.start={x:point.x,y:point.y,a};this.end=this.start;this.length=0;this.pieces=[]
 }
 extend(length,curve=0){
  if(length<.000001)return this;
  const piece={...this.end,base:this.length,length,curve};
  this.length+=length;this.pieces.push(piece);
  this.end=this.sample(this.length);
  return this
 }
 bend(angle,r){return this.extend(abs(angle)*r,Math.sign(angle)/r)}
 sample(s){
  if(!this.pieces.length)return this.start;
  let j=this.pieces.length-1;
  while(j>0&&this.pieces[j].base>s)j--;
  const {x,y,a,base,length,curve}=this.pieces[j],d=clamp(s-base,0,length);
  if(!curve)return {x:x+d*cos(a),y:y+d*sin(a),a};
  const h=a+d*curve;
  return {x:x+(sin(h)-sin(a))/curve,y:y+(cos(a)-cos(h))/curve,a:h}
 }
 // Join two directed points with tangent arcs and their common straight.
 // The shortest feasible turn pair also handles a destination behind us.
 join(x,y,a,r){
  const from=this.end;
  let best;
  for(const d of [-1,1])for(const e of [-1,1]){
   const u=x-from.x+r*(d*sin(from.a)-e*sin(a)),v=y-from.y+r*(e*cos(a)-d*cos(from.a));
   const span=hypot(u,v),gap=(e-d)*r;
   if(span<abs(gap)||span<.00001)continue;
   const h=atan2(v,u)-Math.asin(gap/span);
   const turn=(angle,dir)=>abs(yawDelta(angle))<1e-7?0:dir*wrap(angle*dir,TAU);
   const first=turn(h-from.a,d),last=turn(a-h,e),line=sqrt(max(0,span*span-gap*gap));
   const length=line+r*(abs(first)+abs(last));
   if(!best||length<best.length)best={first,last,line,length}
  }
  if(best)this.bend(best.first,r).extend(best.line).bend(best.last,r);
  return this
 }
}
const halfTurn=Math.PI*.5;
// An S-shaped taxiway keeps the jet moving forward as it leaves the
// stand and brings it to rest aligned with the jet bridge on arrival.
function standCurve(g,port,out){
 const y=runwayY(port),h=g.y-y,r=min(h/2,port?72:142),run=2*r+20;
 const path=new AirCourse(out?g:{x:g.x-run,y},0);
 const turn=out?-halfTurn:halfTurn;
 return path.extend(10).bend(turn,r).extend(h-2*r).bend(-turn,r).extend(10)
}
function serviceGate(p,i){
 return i?{x:ports[i].x-200,y:ports[i].y+27,a:0}:p.park
}
// Speed is eased into and out of each leg. Integrate the same profile to
// get distance, so indicated speed matches travel even on a bend.
function leg(path,duration,startSpeed,endSpeed,phase,blend=.4){
 const mid=(path.length/duration-blend*(startSpeed+endSpeed)*.5)/(1-blend);
 return {path,duration,startSpeed,endSpeed,phase,blend,mid}
}
function advanceLeg(seg,time,p){
 const {path,duration,startSpeed,endSpeed,phase,blend,mid}=seg;
 const q=clamp(time/duration,0,1),start=clamp(q/blend,0,1),end=clamp((q-1+blend)/blend,0,1);
 const area=u=>u*u*u*(1-u*.5);
 const d=duration*(q*startSpeed+(mid-startSpeed)*(blend*area(start)+max(q-blend,0))+(endSpeed-mid)*blend*area(end));
 const pos=path.sample(d);
 p.x=pos.x;p.y=pos.y;p.a+=yawDelta(pos.a-p.a);
 p.s=max(0,startSpeed+(mid-startSpeed)*eased(start)+(endSpeed-mid)*eased(end));
 p.phase=phase;p.remaining=duration-time;p.b=0;p.z=0;p.vz=0;
 if(seg.sky){
  const {peak,initial,climb,descent}=seg.sky;
  const t=clamp(time/climb,0,1),u=descent?clamp((duration-time)/descent,0,1):1;
  p.z=(initial+(peak-initial)*eased(t))*eased(u);
  p.vz=(peak-initial)*6*t*(1-t)/climb-(descent?peak*6*u*(1-u)/descent:0);
  const reach=clamp(p.s*.49,42,235);
  const ahead=path.sample(d+reach),behind=path.sample(d-reach);
  const rate=yawDelta(ahead.a-behind.a)*p.s/(2*reach);
  const bank=clamp(rate*.72,-.61,.61)*eased(p.z/54);
  p.b=avLerp(seg.sky.bank||0,bank,eased(time/.72));
  if(time<climb&&initial<peak-30)p.phase='CLIMB';
  else if(descent&&duration-time<descent)p.phase=duration-time<2.1?'LANDING':seg.sky.scheduled?'DESCENT':'APPROACH';
  else if(seg.sky.tour)p.phase=d<seg.sky.tour.start?'CRUISE':d<seg.sky.tour.end?'OVERFLIGHT':'RETURN'
 }
 p.gear=p.z<45;p.power=clamp(p.s/p.m.top,0,1)
}
function flightPlan(legs){
 let duration=0;
 for(const leg of legs){leg.at=duration;duration+=leg.duration}
 return {legs,duration}
}
function sampleFlight(plan,time,p){
 const leg=plan.legs.find(q=>q.at+q.duration>time)||plan.legs.at(-1);
 advanceLeg(leg,clamp(time-leg.at,0,leg.duration),p)
}
function runwayRoll(point,duration,from,to){
 return leg(new AirCourse(point).extend((from+to)*duration*.5),duration,from,to,'DEPARTING',.5)
}
function scheduledPlan(p){
 const gate=serviceGate(p,p.dock),destination=serviceGate(p,p.dest);
 const out=standCurve(gate,p.dock,true),inbound=standCurve(destination,p.dest,false);
 const roll=runwayRoll(out.end,p.dock?2.1:4.2,52,136);
 const start=roll.path.end,stop=inbound.start;
 const brakeSecs=3.5,brakeLength=brakeSecs*(136+52)*.5;
 // Frost's outbound service turns earlier so the longer leg fits the
 // same timetable without pushing the freighter past its rated speed.
 const northbound=p.dest===2,taxiSecs=northbound?6.4:7;
 const lead=northbound?190:465,final=northbound?190:553;
 const path=new AirCourse(start).extend(lead).join(stop.x-brakeLength-final,stop.y,0,northbound?430:463).extend(final);
 const cruise=leg(path,63-2*taxiSecs-brakeSecs-roll.duration,136,136,'CRUISE',northbound?.14:.19);
 cruise.sky={peak:261,initial:0,climb:6.25,descent:8.1,scheduled:true};
 const brakes=leg(new AirCourse(path.end).extend(brakeLength),brakeSecs,136,52,'BRAKING',.5);
 return flightPlan([leg(out,taxiSecs,0,52,'TAXI OUT'),roll,cruise,brakes,leg(inbound,taxiSecs,52,0,'TAXI IN')])
}
function autoArrival(p,idx,bay){
 const port=ports[idx],east=bay.x>port.x,sign=east?-1:1;
 const y=idx?runwayY(idx):east?AY-56:runwayY(0);
 const angle=east?Math.PI:0,turn=Math.sign(bay.y-y)*sign*halfTurn;
 const radius=min(99,abs(bay.y-y)*.48);
 const length=idx?171:east?min(396,max(160,AX+1810-bay.x-radius)):215;
 const touch={x:bay.x-sign*(radius+length),y,a:angle};
 const landing=min(150,max(100,p.m.lift)),taxi=43;
 const brake=leg(new AirCourse(touch).extend(length),2*length/(landing+taxi),landing,taxi,'BRAKING',.5);
 const turnIn=new AirCourse(brake.path.end).bend(turn,radius).extend(abs(bay.y-y)-radius);
 return {touch,brake,park:leg(turnIn,turnIn.length/39,taxi,0,'TAXI IN',.32)}
}
function privatePlan(p,idx,bay,scenic){
 const {touch,brake,park}=autoArrival(p,idx,bay);
 const airborne=p.z>0,legs=[];
 let start={x:p.x,y:p.y,a:p.a},lift=p.s;
 if(!airborne){
  // Depart a side stand nose first, rolling onto the outbound heading.
  let takeoff=new AirCourse(p);
  const field=ports.slice(1,4).find(q=>near(q,p,878));
  if(p.s<28&&cos(p.a)>.99&&near(p,apron(1100,274),42)){
   // Clear the hangars before accelerating from the south heavy stand.
   const path=new AirCourse(p).bend(-halfTurn,104).bend(halfTurn,104);
   legs.push(leg(path,path.length/50,p.s,54,'TAXI OUT'));
   takeoff=new AirCourse(path.end);lift=54
  }else if(p.s<28&&abs(sin(p.a))>.97&&(field||near(p,ports[0],1850))){
   const turn=yawDelta(-p.a);
   const path=new AirCourse(p).bend(turn,78);
   legs.push(leg(path,path.length/35,p.s,41,'TAXI OUT'));
   takeoff=new AirCourse(path.end);lift=41
  }
  if(!p.m.lift&&lift<1){
   // The VT ascends from its pad before it travels over the tower.
   const rise=leg(takeoff,4.2,0,0,'CLIMB');
   rise.sky={initial:0,peak:168,climb:4.2,descent:0};
   legs.push(rise);lift=0
  }else{
   const speed=max(lift,p.m.lift+14,105);
   const duration=clamp((speed-lift)/max(38,p.m.acc*.61),.65,3.8);
   const roll=runwayRoll(takeoff.start,duration,lift,speed);
   legs.push(roll);start=roll.path.end;lift=speed
  }
 }
 const route=new AirCourse(start).extend(airborne?min(220,lift*.48):348);
 let tour;
 if(scenic){
  route.join(4540,740,Math.PI,466);tour={start:route.length};
  route.join(1680,890,2.88,790).join(660,2000,1.55,685)
    .join(1840,3150,.12,820).join(3810,2720,-.52,850)
    .join(4640,2140,-.25,594);
  tour.end=route.length
 }
 const runIn=idx===3&&touch.a===0?104:460;
 route.join(touch.x-cos(touch.a)*runIn,touch.y-sin(touch.a)*runIn,touch.a,clamp(p.m.top*1.12,350,565)).extend(runIn);
 const initial=legs.at(-1)?.sky?.peak??p.z;
 const blend=.19,into=brake.startSpeed;
 // Leave time to lose altitude if auto flight is engaged on short final.
 if(initial>64&&route.length<initial*7)route.bend(TAU,365);
 const cruise=min(p.m.top*.94,max(lift,into,route.length/10));
 const duration=route.length/(cruise*(1-blend)+(lift+into)*blend*.5);
 const flight=leg(route,duration,lift,into,'CRUISE',blend);
 flight.sky={initial,bank:p.b,peak:max(initial,min(268,47+duration*10)),
  climb:min(5.3,duration*.41),descent:min(idx>1?4.65:7.5,duration*.42),tour};
 return flightPlan([...legs,flight,brake,park])
}
