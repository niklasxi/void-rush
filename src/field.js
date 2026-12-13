// Runway approach indicators rely on the same position as the flight model.
function flightInstruments(p){
 if(av.zone!=='pilot'||!p.hp)return;
 const target=ports[p.auto?.index??(p.scheduled?p.dest:airFocus)];
 const at=ports.slice(0,4).find(q=>abs(q.y-p.y)<320&&abs(q.x-p.x)<1750);
 if(p.z>0){
  const reach=clamp(p.s*.84,75,410);
  const ahead=flightHeight(p.x+cos(p.a)*reach,p.y+sin(p.a)*reach);
  const fault=p.z<68&&!p.gear&&p.vz< -4?'GEAR   /   PRESS G':ahead>=p.z&&ahead?'TERRAIN   ↑':p.phase==='LOW SPEED'?'LOW SPEED   /   W':p.z<55&&sea(p.x,p.y)?'OVER WATER':'';
  if(fault&&!p.auto&&!p.scheduled){
   const x=W/2-120;rect(x,526,240,41,ink);rect(x,526,4,41,pink);label(fault,W/2,540,1.66,white,'center')
  }
 }
 if(at&&p.z>6&&p.z<164){
  const x=W*.5,y=H-140;
  rect(x-129,y-12,258,23,'#07061dc9');
  for(let j=-4;j<=4;j++)rect(x+j*28,y-3,1,7,lilac);
  rect(x-2,y-9,4,18,white);rect(x+clamp((at.y-p.y)*.45,-118,118)-3,y-7,6,14,gold)
 }
 if(W<872)return;
 const u=W-110,v=217,r=69,k=.029;
 c.save();circ(u,v,r+4,'#0e0b29e6');circ(u,v,r,'#0f1935ed');c.beginPath();c.arc(u,v,r,0,TAU);c.clip();
 const map=q=>[u+(q.x-p.x)*k,v+(q.y-p.y)*k];
 for(const z of zones){
  const [x,y]=map(z);rect(x,y,DX*k-1,DY*k-1,'#282444');rect(x+14,y,1,DY*k,'#64567a');rect(x,y+21,DX*k,1,'#64567a')
 }
 for(const field of ports.slice(0,4)){
  const [x,y]=map(field);rect(x-34,y-1,68,3,aqua);rect(x-30,y+4,18,5,'#65558b')
 }
 const [tx,ty]=map(target);line(u,v,tx,ty,gold);
 for(const q of airframes)if(q!==p&&avVisible(q)){
  const [x,y]=map(q);rect(x-1,y-1,3,3,q.scheduled?pink:lilac)
 }
 circ(u,v,34,'#6761981f');
 avLocal(u,v,()=>{c.rotate(p.a);poly([10,0,-6,6,-3,0,-6,-6],white)});c.restore();
 label('N',u,v-r-11,1.27,aqua,'center');
 if(airWeather(p)>.76&&p.z>27)label('RAIN',u,v+r+30,1.23,aqua,'center');
 label(target.code+'  /  '+round(dist(p,target))+' M',u,v+r+9,1.26,white,'center')
}
function airBeacon(i,p){
 if(!airSeen(p.x-1120,p.y-536,2270,1210))return;
 avLocal(p.x,p.y,()=>{
  for(let j=-7;j<=7;j++){
   const h=21+sin(j*177)*12;
   rect(j*84,351-h,66,h,'#101632');rect(j*84,351-h,62,3,p.col);
   if(j%2)lamp(j*84+5,349-h,p.col,3)
  }
  if(i===1){
   avLocal(-174,274,()=>{
    for(let d=0;d<4;d++)circ(0,0,45-d*8,d%2?'#e6535b':white);
    c.rotate(T*.47);
    const beam=c.createLinearGradient(0,0,622,0);beam.addColorStop(0,'#fff4c087');beam.addColorStop(1,'#ffe97b00');
    poly([0,0,631,-99,631,99],beam);lamp(0,0,gold,14,.91)
   })
  }else if(i===2){
   for(const x of [-490,-338,370]){
    line(x-39,-332,x+33,-176,'#322b50',6);line(x+37,-332,x-35,-176,'#414767',6);
    circ(x,-309,55,'#484781');circ(x,-309,42,'#171c40');
    avLocal(x,-309,()=>{c.rotate(T*.6);rect(-42,-3,84,6,'#a9bade');lamp(41,0,pink,6)})
   }
  }else{
   for(let j=0;j<4;j++){
    const x=-811+j*392;
    rect(x,-464,24,176,'#ce5350');rect(x-149,-462,312,21,'#c95743');rect(x-67,-440,84,26,'#62334a');lamp(x+148,-456,gold,7)
   }
  }
 
 })
}
function fieldPeople(i){
 const p=ports[i],a=sin(airClock*.4+i);
 return [[-134,233],[-206+45*a,160],[583,145],[-489,130],[301,318]].map(([x,y],j)=>({x:p.x+x,y:p.y+y,a:j+1,walk:j===1?airClock*6:0,look:(2*i+j)%8,name:handles[(i*4+j)%16]}))
}
function airResidents(){
 for(let i=1;i<=3;i++)if(near(hero,ports[i],800))return fieldPeople(i);
 return []
}
const fieldLines=[
 [],['We turn the light around once for each name on the first boat. It takes all night now.','The other islands are quiet. Even the birds have stopped going to Echo Key.'],
 ['The tower still keeps every arrival. They forgot to cut the power.','Sometimes the sea looks like another sky from here.'],
 ['Everything comes through here. Most nights we never see who gets off.','The ferry used to bring me home. Now people only go out.']
];
function airShop(){
 const stock=airframes.slice(0,5).filter(q=>q!==av?.p);
 avTalk(avContacts[2],'The hangars keep a record of every aircraft you park. I can bring the private fleet back to the stands or arrange a repair.',[
  ['RETURN PRIVATE AIRCRAFT',()=>{for(const p of stock)resetAirframe(p);notify('FIVE AIRCRAFT   /   BACK AT VEX');deck.fx('swap')}],
  ['REPAIR ALL AIRCRAFT   10 CR',()=>{if(run.credits<10){notify('NOT ENOUGH CREDITS');return}run.credits-=10;for(const p of airframes){p.hp=100;if(run.hangar?.[p.id])run.hangar[p.id].hp=100}notify('AIRFRAMES REPAIRED')}]
 ])
}
function nightRoof(x,y,w,h,top,col){
 if(w<80||h<73)return;
 const rng=prng(1+floor(x*3+y*83));
 const u=x+w*.53,v=y+h*.43;
 for(let j=0;j<min(18,floor(w/43));j++){
  const a=x+15+rng()*(w-65),b=y+13+rng()*(h-62);
  rect(a+5,b+6,25,26,'#0b102b');rect(a,b,24,24,'#484669');
  rect(a+2,b+2,20,20,'#151c38');rect(a+2,b+4,20,3,'#686892')
 }
 if(w>360){
  const z=zones.find(z=>z.site.x===x);
  rect(u-111,v-42,223,85,'#0e1028');rect(u-109,v-41,219,3,col);
  label(z?.i===8?'AXIOM':z?.name||'NIGHT',u,v-14,3.98,col,'center',.77);
  glow(u,v,187,col,.32);
  if(top>130){line(u+135,v+49,u+135,v-156,'#9b95c1',8);lamp(u+135,v-156,pink,12,.87)}
 }else if(w>181){
  const n=2+floor(rng()*3);
  for(let i=0;i<n;i++)rect(x+15+i*29,y+h-36,24,11,col+'87');
  lamp(x+w-16,y+h-16,col,6,.47)
 }
}
