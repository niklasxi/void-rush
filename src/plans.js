// Rooms are measured from their outside wall. The same blueprint can face
// a north/south gallery, a cross hall, a shopfront or a split-level lobby.
const sideRooms={
 reception:'reception reception bar lounge',tea:'tea tea tea garden',suite:'suite suite suite suite',home:'home home home home',
 garden:'garden garden tea lab',games:'games games games records',bar:'bar bar dance diner',dance:'dance dance sound bar',
 sound:'sound sound records office',records:'records records games sound',gallery:'gallery gallery sewing books',
 diner:'diner diner diner kitchen',kitchen:'kitchen kitchen diner cargo',clinic:'clinic clinic clinic lab',lab:'lab lab server clinic',
 server:'server server office machines',cargo:'cargo cargo machines office',machines:'machines machines cargo maps',
 maps:'maps maps archive office',office:'office office archive server',archive:'archive archive office maps',books:'books books books tea',
 laundry:'laundry laundry sewing market',sewing:'sewing sewing gallery laundry',market:'market market diner kitchen',spa:'spa spa spa garden'
};
const tags={
 reception:'CONCIERGE|NIGHT DESK|PORTER|CHECK IN',suite:'TRANQUIL|HONEYMOON|ECONOMY|DELUXE|TWIN|NO SMOKING',
 home:'MURALIST|COOK|SLEEPER|DJ|MECHANIC|WRITER|DANCER|GARDENER|NURSE|DIVER',
 tea:'JASMINE|OOLONG|GENMAI|LOTUS|SENCHA|PLUM|OSMANTHUS|CHAI',garden:'ORCHIDS|BONSAI|CITRUS|LILIES|FERNS',
 games:'PINBALL|COIN OP|VERSUS|PRIZES|BILLIARDS',bar:'CELLAR|APERITIF|HIGHBALL|LAST CALL',
 dance:'SUB BASS|STROBE|FLOOR|AFTER DARK',sound:'LIVE ROOM|MIX ROOM|MASTERING|VOCAL BOOTH',
 records:'RARITIES|DISCO|IMPORTS|AMBIENT|TAPES',gallery:'BRONZE|WATERCOLOUR|OILS|LIGHT',
 diner:'BROTH|DUMPLINGS|SOBA|UDON',kitchen:'PREP|WOK|STOCK|SPICE',clinic:'TRIAGE|RECOVERY|NIGHT WARD|DIALYSIS',
 lab:'OPTICS|HYDRO|XENON|R AND D',server:'NODES|CACHE|BACKUP|UPLINK',cargo:'INBOUND|PICKUP|EXPORT|STORES',
 machines:'PUMPS|MOTORS|ASSEMBLY|GEARS',maps:'COAST|TRANSIT|SURVEY|TIDAL',office:'ACCOUNTS|STAFF|BOARD|PLANNING',
 archive:'BIRTHS|PERMITS|OLD PRESS|TITLES',books:'FICTION|MANGA|POETRY|ZINES',laundry:'SPIN|PRESS|CLEAN|WASH',
 sewing:'PATTERNS|REPAIRS|ALTERATIONS|SILK',market:'FRUIT|PRODUCE|PANTRY|SPICES',spa:'STEAM|SALT|HERBS|PLUNGE'
};
const keepsakes=['a dried white rose','a child’s drawing','a brass key','a snapped cassette','a dog-eared letter','a pressed leaf','a cracked lens','an unsigned card','a folded paper boat','a cinema stub','a tiny clay bird','a glass bead','a sea shell','a strip of film','a knit glove','a matchbook','a box of pins','a book of chords','a silver tooth','a brass whistle','an empty locket','a carved horse','a deck of cards','a faded polaroid','a red scarf','an old badge','a thumb piano','a tiny compass'];
const roomNotes=['Keep this until the fog lifts.','The ferries still run on Sundays.','Tell them I went out dancing.','I owe you a sunrise.','Save the last seat.','We got the lights back on!','Meet me by the last palm.','Take the long way home.','If you come back, leave a light.','They changed the clocks again.','The lift will be fixed tomorrow.','Nobody saw the second moon.','Tell our neighbours I made it.','Love you. Even on the bad nights.','The rent is paid through April.','Rain means the radio works.','I never meant to stay this long.','Could you water the plants?','Don’t forget my real name.','Follow the sound of the gulls.','We still sing on the roof.','Took a shift at the depot.','Knock twice for the night clerk.','The sky was green last summer.','I finally saw the ocean.','I took a job on the loop.','My sister is coming home.','Leave the key under the pot.','We almost had a garden.','Bring back some tea.','Happy birthday, stranger.'];
function sketchFloor(b,index){
 const id=b.key*10+index,z=regionAt(b.door)||zones.find(z=>z.structures.includes(b));
 const seed=(b.seed+61)*893+index*51299+id*1979,R=prng(seed),roll=n=>floor(R()*n);
 const choose=s=>{const a=s.split(' ');return a[roll(a.length)]};
 const top=index===b.high-1,theme=trades[b.use][1].split(' ')[index],style=venues[theme][0];
 const hotel=theme==='suite',privateWing=hotel||theme==='home'||theme==='clinic';
 const plan=hotel?0:theme==='reception'?2:theme==='home'?roll(2):roll(4);
 const across=plan===1,arc=plan===2,loose=plan===3;
 const h=(hotel?608:across?528:448)+roll(33)*2,w=(across?840:arc?688:602)+roll(54)*2;
 const m=w/2,k=h/2,gap=hotel?51:arc?86:48+roll(20),center=k+roll(49)-24;
 const f={z,b,id,index,seed,style,theme,plan,x:0,y:0,w,h,units:[],portals:[],lights:[],
  hostile:b.secure&&!free(z)&&!(run.secured||[]).includes(id),
  rooms:[[0,0,w,h,hotel?'violet':arc?'check':b.secure?'train':'teal']],props:[],rugs:[],
  signs:[[m,8,b.title,b.tone]],walls:[[0,0,w,10],[0,0,10,h],[w-10,0,10,h],[0,h-10,w,10]],
  down:{x:m,y:h-24},up:top?null:{x:m,y:42},cache:top?{x:m,y:49}:null,
  passage:b===redline()&&!index?{x:m,y:21}:null,log:b===archive()&&index===1?{x:m,y:48}:null,
  people:[],enemies:[],bodies:[],drops:[],pools:[]};
 if(f.passage||f.log)f.up.x=m-74;
 const offsetTop=!!(f.passage||f.log);
 const trim=hotel?1:roll(2),n0=roll(13),accent=b.tone;
 let unit=0;
 function addUnit(x,y,a,d,side,topSide,open){
  const n=unit++,choice=sideRooms[theme].replace('lounge','bar').split(' ');
  const kind=choice[n%4],spec=venues[kind],color=roomTones[(n0+n*4+index)%roomTones.length];
  const no=100*(index+1)+n+1,names=tags[kind].split('|'),tag=names[(seed+n)%names.length];
  const priv=kind==='suite'||kind==='home';
  const name=priv?no+' '+tag:tag;
  const code=id*10+n,stamp=floor(R()*100000);
  const r={x,y,w:a,h:d,key:code,seed:stamp,theme:kind,tag,name,no,n,color,across,side,topSide,open};
  const u=keepsakes[(seed+n*5)%keepsakes.length],q=roomNotes[(b.key*7+n+index*13)%roomNotes.length];
  r.story='Beside '+u+', a note reads \"'+q+'\"';r.sound=spec[4];
  f.units.push(r);
  const palette=priv?['oak','violet','teal','oak'][roll(4)]:spec[1];
  f.rooms.push([x,y,a,d,palette]);
  const depth=across?d:a,length=across?a:d;
  const coord=(u,v)=>across?[x+v,y+(topSide?u:d-u)]:[x+(side<0?u:a-u),y+v];
  function box(u,v,w,h){
   const [x0,y0]=coord(u,v),[x1,y1]=coord(u+w,v+h);
   return [min(x0,x1),min(y0,y1),abs(x0-x1),abs(y0-y1)]
  }
  // Reject decorative alcoves and secondary furnishings that would clip
  // a fixed installation. Touching a wall along an edge is intentional.
  function vacant([x,y,w,h]){
   const overlap=(u,v,a,b)=>x+w>u&&u+a>x&&y+h>v&&v+b>y;
   return !f.props.some(([,u,v,a,b])=>overlap(u,v,a,b))&&!f.walls.some(p=>overlap(...p))
  }
  function fixture(kind,...p){
   const area=box(...p);
   if(vacant(area))f.props.push([kind,...area])
  }
  function wall(...p){
   const area=box(...p);
   if(vacant(area))f.walls.push(area)
  }
  const door=round(length*(.415+R()*.17)),wide=priv?44:open?min(length-34,120):68+roll(20);
  if(!open||!loose){
   const lip=depth-9;
   for(const [a,b] of [[0,door-wide/2],[door+wide/2,length]])if(b-a>=7)wall(lip,a,9,b-a);
   const [ex,ey]=coord(lip+4,door);
   f.portals.push({x:ex,y:ey,across,wide,r,sliding:priv||kind==='clinic'||kind==='lab'})
  }
  // An uninterrupted path from each door to the central usable fixture.
  const reverse=roll(2),lo=reverse?length-36:10,hi=reverse?10:length-36;
  const main=r.main=(kind==='suite'?'duvet':kind==='home'?['duvet','stove','desk','sofa','synth','duvet'][(code+n0)%6]:
    kind==='tea'?'teaTray':kind==='reception'&&n===0?'keys':kind==='games'&&n===0?'arcade':choose(spec[2]));
  const bed=main==='duvet'||main==='cot',pow=bed?72:main==='pond'?82:main==='arcade'?37:49+roll(16);
  const width=bed?58+roll(16):main==='arcade'?57:53+roll(23);
  const pos=clamp(door-round(width/2),42,length-42-width),inset=12+roll(16);
  fixture(main,inset,pos,pow,width);
  const [px,py]=coord(inset+pow/2,pos+width/2);r.focus={x:px,y:py};
  // A second activity area runs along the long wall in deep rooms.
  // Leave the central approach clear from the threshold to the main item.
  const signature=stamp%7;
  if(depth>194&&length>164){
   const v=reverse?length-39:11,z=82+stamp%11;
   const sidepiece={
    suite:['desk','synth','sofa','vinyl','sewing','teaTray','luggage'],home:['shelf','stove','decks','sofa','easel','leaves','piano'],
    reception:['luggage','clock','keys'],lab:['scope','med','server'],office:['desk','shelf','charts'],games:['claw','arcade','speaker'],
    tea:['bamboo','leaves','teaTray'],dance:['speaker','decks','drinks'],clinic:['med','desk'],spa:['tub','pond','cushion'],
    sound:['decks','gramophone','synth'],records:['vinyl','shelf','gramophone'],gallery:['easel','sculpture']
   }[kind]||spec[3].split(' ');
   const slot=sidepiece[signature%sidepiece.length];
   fixture(slot==='sewing'?'loom':slot,z,v,min(57,depth-57-z),24);
   if(depth>251&&signature%2===0)wall(0,reverse?length-52:45,50+stamp%38,7)
  }
  if(length>227){
   for(const v of [45,length-81]){
    if(pos-6<v+36&&pos+width+6>v)continue;
    fixture(choose(spec[3]),15,v,30+roll(18),36);
    if(depth>158&&v+34<door-wide/2-3)fixture(choose(spec[3]),depth-49,v,28,30)
   }
  }
  if(length>=184&&depth>208&&!open&&kind!=='suite'){
   const v=length-75;
   if(v>door+wide/2+6&&hi>40)wall(depth-55,v,55,7)
  }
  const [fx,fy]=coord(inset+pow+17,pos+width/2);
  r.spot={x:fx,y:fy};
  const [cx,cy]=coord(inset+pow+59,door);r.center={x:cx,y:cy};
  const [dx,dy]=coord(depth-20,door);r.entry={x:dx,y:dy};
  const ornate=priv||['tea','books','sound','garden','spa'].includes(kind);
  if(ornate||R()<.33)f.rugs.push([...box(inset+pow-6,round(length/2)-48,min(85,depth-inset-pow-21),96),trim^n%2]);
  const second=choose(spec[3]),third=choose(spec[3]);
  const tall=priv||kind==='office'||kind==='market';
  fixture(second,14,lo,tall?62:42+roll(28),24);
  if(!open||roll(2))fixture(third,depth-74,hi,48,24);
  if(depth>192)fixture(priv?'lamp':choose(spec[3]),depth-53,lo,26,24);
  if(depth>213&&kind==='suite'){
   fixture('bath',13,hi,65,24);
   const lineY=hi>40?hi-9:hi+26;
   wall(0,lineY,80,7);wall(79,lineY-(hi>40?0:21),7,27);
   fixture('luggage',90,hi,31,20)
  }else if(!open&&depth>186)fixture(priv?'luggage':choose(spec[3]),15,hi,37,23);
  // One occupied adjoining suite, audible through the wall. The visible
  // room remains unoccupied and walkable, including the bathroom alcove.
  if(hotel&&n===(index===1?0:(seed%6))){r.sound='behindWall';r.adjoining=true}
  else if(priv)r.sound=['piano','radio','drip','tape','wash','kettle'][(n+stamp)%6];
 }
 if(across){
  for(const northSide of [true,false]){
   const y=northSide?10:center+47,d=northSide?center-57:h-center-57;
   for(const side of [-1,1]){
    const g=northSide&&offsetTop&&side<0?118:gap;
    const x=side<0?10:m+g;
    const a=m-g-10;
    if(a>=355&&roll(3)){
     const half=round(a/2);
     addUnit(x,y,half-5,d,side,northSide,false);f.walls.push([x+half-5,y,9,d]);
     addUnit(x+half+4,y,a-half-4,d,side,northSide,false)
    }else addUnit(x,y,a,d,side,northSide,!privateWing&&roll(2))
   }
  }
 }else for(const side of [-1,1]){
  const g=offsetTop&&side<0?121:gap+roll(15),a=m-g-10,x=side<0?10:m+g;
  const count=hotel?3:2,span=h-20;
  let y=10;
  for(let i=0;i<count;i++){
   const to=i===count-1?h-10:round(10+span*(i+1)/count)+roll(31)-15;
   const d=to-y-(i===count-1?0:8),open=!privateWing&&(arc||loose&&i===1);
   addUnit(x,y,a,d,side,true,open);
   if(i<count-1){
    const l=loose||arc?round(a*.54):a;
    f.walls.push([side<0?x:x+a-l,to-8,l,8])
   }
   y=to
  }
  if(arc&&!offsetTop)for(const y of [k-75,k+68])f.props.push([b.secure?'server':theme==='reception'?'bell':'plant',m+side*64-11,y,22,22])
 }
 return f
}
function floorResidents(f){
 const {w,h,b,index}=f,total=f.hostile?min(5,3+index):min(f.units.length,1+f.id%3+(f.passage?1:0));
 for(let j=0;j<total;j++){
  const r=f.units[(j+f.id)%f.units.length],{x,y}=r.center;
  const dest=[r.spot,r.entry].find(q=>fits(q.x,q.y,9)&&clearLine({x,y},q,9))||{x,y};
  if(f.hostile){
   const e=agent(x,y,j%3===0?0:1,dest.x,dest.y,1+index);
   if(j===1||j===4)specialize(e,j===4||index%2?'bastion':'viper');
   e.tenant=true
  }else{
   const hint=f.passage&&j===0?'Hear that? 89.9. Right behind that wall. Go on, you can walk straight through.':
    (f.theme==='suite'?'You can hear everything through the walls in '+b.title+'. ':index?'I came up here to get away from the street. ':'I work the late shift at '+b.title+'. ')+roomNotes[(r.seed+f.id)%roomNotes.length];
   resident({x,y,home:{x,y},dest,walk:j,a:j*2,look:(f.id+j)%8,name:handles[(f.id+3*j)%handles.length],cast:(f.id+j)%7,story:hint,line:j,wait:j*.5})
  }
 }
 f.populated=true
}

