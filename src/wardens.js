// The same two specialist types can be posted at relays or sent out on patrol.
const units={
 viper:{name:'VIPER',hp:2,pace:3,charge:.29,reload:.84,speed:124,reach:191,accent:'#ff6849'},
 bastion:{name:'BASTION',hp:3,pace:2,charge:.49,reload:1.13,speed:83,reach:181,accent:'#75baff'}
};
function chaseSpeed(e){
 if(e.role)return units[e.role].speed;
 if(e.director)return 141;
 if(e.kind===0)return 108+min(8,e.pace||0)*4;
 if(e.kind===2)return 93;
 return e.patrol?107:84
}
function specialize(e,role){
 const u=units[role];
 Object.assign(e,{kind:1,role,hp:u.hp,pace:u.pace,burst:0});
 return e
}
// Sidewalk junctions and service alleys. A Warden can turn down either
// street or double back at the edge of its own district.
const corners=[
 [397,74,[1]],[397,626,[0,2,7]],[574,626,[1,3,4]],[574,74,[2]],
 [574,770,[2,5,7,10]],[574,1207,[4,6]],[397,1207,[5,7]],[397,770,[1,4,6,8]],
 [71,770,[7,9]],[71,971,[8,11]],[1570,770,[4]],[397,971,[7,6]]
];
function corner(z,i){
 const [x,y]=corners[i];return {x:z.x+x,y:z.y+y}
}
function beat(e,i){
 const neighbors=corners[i][2],ways=neighbors.filter(n=>n!==e.street);
 e.street=i;e.turn=pick(ways.length?ways:neighbors);
 e.dest=corner(e.area,e.turn);e.route=e.blocked=0
}
function staffDistrict(z){
 for(const [index,role] of [[2,'viper'],[7,null],[4,'bastion'],[1,null]]){
  const at=corner(z,index),e=agent(at.x,at.y,1,null,null,1,true);
  e.area=z;
  if(role)specialize(e,role);
  beat(e,index);
  // One patrol always passes the station in the opening minute.
  if(index===1){e.turn=0;e.dest=corner(z,0)}
  e.a=angle(e,e.dest)
 }
}
function returnToBeat(e){
 const z=tileAt(e);
 if(free(z)){e.hp=0;return}
 e.area=z;
 let d=Infinity;
 for(let j=0;j<corners.length;j++){
  const p=corner(z,j),r=dist(p,e);
  if(r<d){d=r;e.dest=p;e.turn=j}
 }
 e.street=-1;e.route=0;e.blocked=0;e.returning=true
}
function walkBeat(e,dt){
 if(e.hold>0){e.hold-=dt;return}
 if(!e.dest||e.chasing){returnToBeat(e);e.chasing=false}
 if(near(e,e.dest,3)){
  beat(e,e.turn);e.returning=false;e.hold=rand(.18,1.4);return
 }
 let aim=e.dest;
 if(e.returning){
  e.route-=dt;
  if(e.route<=0||!e.next||near(e,e.next,3)){e.next=shortPath(e,e.dest);e.route=.4}
  aim=e.next
 }
 e.a=angle(e,aim);
 const pace=(e.role==='viper'?54:e.role==='bastion'?38:46)*dt,x=e.x,y=e.y;
 move(e,cos(e.a)*pace,sin(e.a)*pace);
 if(abs(x-e.x)+abs(y-e.y)<pace*.2){
  e.blocked=(e.blocked||0)+dt;
  // Wait for passing cars, then turn around for a blocked street.
  if(e.blocked>1.3){
   if(e.street>=0){
    [e.street,e.turn]=[e.turn,e.street];e.dest=corner(e.area,e.turn)
   }else returnToBeat(e);
   e.blocked=0
  }
 }else{e.walk+=pace*.16;e.blocked=0}
}
function offDuty(e,dt){
 e.idle=(e.idle||0)+dt;
 if(e.idle<.12)return;
 e.alert=e.wind=e.burst=e.stun=e.notify=e.fire=0;
 walkBeat(e,e.idle);e.idle=0
}
function patrol(dt){
 cooling-=dt;patrolTime-=dt;
 if(cooling<0&&heat){cooling=3;heat--}
 if(patrolTime>0)return;
 enemies=enemies.filter(e=>!e.reinforcement||e.hp>0&&near(hero,e,660)&&(heat||near(hero,e,360)));
 patrolTime=.5;
 if(!heat||activeSite||run.won||free(tileAt(hero)))return;
 patrolTime=5.6-.61*heat;
 // Units arrive from outside the camera, with a walkable route to the street.
 const count=enemies.filter(e=>e.patrol&&e.hp&&near(e,hero,370)).length;
 if(count>=heat+2)return;
 for(let j=0;j<18;j++){
  const a=rand(0,TAU),p={x:hero.x+cos(a)*286,y:hero.y+sin(a)*208};
  if(abs(p.x-(cam.x+vw/2))<vw/2+20&&abs(p.y-(cam.y+vh/2))<vh/2+20)continue;
  if(!fits(p.x,p.y,11)||place(p)||free(tileAt(p))||touchingAuto(p.x,p.y,9))continue;
  if(!route(p,hero,6800).length)continue;
  const e=agent(p.x,p.y,1,null,null,1,true);
  if(heat>=3)specialize(e,heat>=4&&count%2===0?'bastion':'viper');
  e.area=tileAt(p);e.alert=6;e.chasing=true;e.target={x:hero.x,y:hero.y};e.reinforcement=true;
  break
 }
}
function discharge(e){
 scatter(e,e.lock,true);
 if(e.role==='viper'){e.burst=2;e.follow=.095}
 e.attack=units[e.role]?.reload??max(.47,.81-(e.pace||0)*.05)
}
