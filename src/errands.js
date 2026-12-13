// Optional street stories. People live at persistent addresses, and targets
// refer to floor/room IDs, never the objects in the current physics scene.
const streetCases=[
 ['MIRA','A SAFE NIGHT','I do sex work on this block. A client kept my wages and the key to my flat. The night clerk put my bag aside. Can you collect it?',[
  ['motel',0,'CLAIM BAG','A burgundy bag marked MIRA. The envelope inside has been torn open. A note says the night manager recovered her cash.'],
  ['=',1,'CHECK ENVELOPE','The envelope is in a clean pillowcase. All sixty credits, and a new key. Leave the address off the receipt.']
 ],'I have enough for a week somewhere quiet. Thanks for keeping my address off the books.'],
 ['ORI','A MISSING FACE','My brother Lio missed our dawn train. We fought the last time I saw him. Please find out if he is alive.',[
  ['hotel',0,'READ GUEST LOG','Lio checked in after midnight. Under emergency contact he wrote a little drawing of a train.'],
  ['=',1,'FIND LIO','I am safe. I needed a room where I could hear myself think. Please tell Ori I will call in the morning.','LIO']
 ],'You brought his message back. I can wait until he is ready to see me.'],
 ['TEO','THE THIRD CUP','Grandma asked for the tea we used to drink before the city closed our garden. I only have the name of the blender.',[
  ['tea',0,'ASK FOR LOTUS','The owner puts a tin on the table. The label is a map of the garden, each leaf a tiny green house.'],
  ['garden',0,'FIND FRESH MINT','The last basil has gone to seed but the mint still smells like rain. You fold three sprigs into the paper.']
 ],'She closed her eyes and knew it before the water boiled.'],
 ['AYE','REVERSE ECHO','Every night the same sound comes from a studio upstairs. It is the only recording I have of my mother laughing.',[
  ['studio music',0,'FIND SPOOL','A half-inch reel marked CROWD. One voice cuts through it. You recognise the laugh.'],
  ['arcade',0,'COPY TAPE','The old score recorder works. A strip of magnetic tape slips out of the cabinet.']
 ],'I had forgotten there was a snort at the end.'],
 ['LUZ','AFTER THE SHOW','The club lost my stage jacket. My residency card is sewn into the collar.',[
  ['club',1,'CHECK CLOAKROOM','A torn ticket stub. The coat is at the night laundry under someone else’s name.'],
  ['textile',0,'MATCH THE STUB','The seamstress matches the two halves. Your sleeve brushes the hard plastic stitched into the collar.']
 ],'Another month on the stage. You saved my job.'],
 ['IDEN','PALE BLUE','The waterfront bar still owes our band one night of pay. Could you pick up our share?',[
  ['club port',0,'CHECK TILL','The pay is gone. In the drawer is an IOU to the all-night cafe.'],
  ['food',0,'TRADE IOU','The cook slides you a roll of credit chips wrapped in a paper menu.']
 ],'Rent first. Then new strings for everyone.'],
 ['JIN','NIGHT NURSE','We have a bed for the last patient. We are still missing his hearing aid and he is terrified.',[
  ['clinic',0,'CHECK BEDSIDE','You find the case under a stack of blankets. The batteries are missing.'],
  ['shop arcade',0,'GET BATTERIES','The shopkeeper remembers him. She writes DO NOT CHARGE on the packet.']
 ],'He asked for a radio the minute I switched it on.'],
 ['EVA','FOLDING LIGHT','My dad used to paint shop signs. Can you find one before they replace everything with screens?',[
  ['art lounge',0,'VIEW OLD SIGNS','A curl of gold leaf at the edge of a canvas. On the reverse is the old painter’s mark.'],
  ['=',1,'MAKE A RUBBING','You run charcoal across a receipt until his signature appears through the paper.']
 ],'I will put it in the window where he would have wanted it.'],
 ['RUI','PAPER CITY','The Directorate records my building as vacant. I need two witnesses before they evict us tonight.',[
  ['civil',0,'PULL TENANCY','A thumbprint is still wet on the lease. Someone crossed out the residents in red pencil.'],
  ['house lounge',0,'FIND WITNESS','I grew up in that stairwell. Here is my statement and my sister’s. Tell Rui we kept the originals.','NESS']
 ],'I can get the lock changed back. All the families can sleep here tonight.'],
 ['NALI','SALT ON SILK','A storm tore our lantern sail. The hotel threw out enough silk to mend it.',[
  ['hotel',1,'COLLECT SILK','A roll of gold curtains. It smells of incense and the sea.'],
  ['tea',0,'DYE THE SAIL','You dip the silk in the tea house vats until it turns sunset red.']
 ],'Look for the red light on the last ferry. That is us.'],
 ['SAE','WHITEOUT','My weather log has a blank hour in the middle of last night. The emergency channel went silent.',[
  ['lab',0,'RECOVER MEMORY','A block of ice clings to the case. The backup recorded singing during the missing hour.'],
  ['studio',0,'TUNE RECEIVER','You catch the end of a lullaby. The relay operator kept a stranded family awake through the storm.']
 ],'I will mark it as a rescue. We can keep the signal open.'],
 ['FEN','ON THE TIDE','The dock superintendent kept everyone’s meal tickets after the walkout. The kitchen is closing.',[
  ['port dock',0,'READ ROSTER','Someone punched the meal cards under the name of a ship that sank last winter.'],
  ['civil dock',1,'CLAIM MEAL CARDS','A stack of blue slips. Enough for everyone who stood in the rain tonight.']
 ],'Come sit with us when this is over. We saved you a bowl.'],
 ['UMA','SECOND SKIN','My hands shake too much to mend a coat anymore. Will you take it to the night tailor?',[
  ['textile',1,'LEAVE THE COAT','The tailor adds two hidden buttons and slips the coat into a clean bag.'],
  ['house',0,'DELIVER COAT','My mother stitched this on a train thirty years ago. Wait, take her gloves back to her.','ANNE']
 ],'She remembered my gloves. Of course she did.'],
 ['CASS','DRIED FLOWERS','I promised my old neighbour a cutting of the last real rose. I no longer have a key to the roof.',[
  ['garden',0,'ASK FOR A CUTTING','You are given a sealed jar. The roots float in amber water.'],
  ['house lounge',1,'GIVE THE ROSE','I have just the windowsill for it. Take this picture to Cass.','POE']
 ],'She turned the whole landing into a greenhouse!'],
 ['RON','SOUND CHECK','A street pianist left her last arrangement in two different places. The show starts at daybreak.',[
  ['music',0,'GET SIDE A','A score folded into a record sleeve. The bass line traces a train route.'],
  ['studio',0,'GET SIDE B','Under the mixer is the rest of the tune, written in chalk on a black envelope.']
 ],'The first note is the sound of the doors closing.'],
 ['ZED','NIGHT BREAD','The bakery closed and the ovens are still full. Take what you can to the people on night shift.',[
  ['food',1,'BAG THE LOAVES','Six warm buns. The baker left a jar of preserved plums for the nurses.'],
  ['clinic',0,'DROP OFF FOOD','Someone has written THANK YOU on the last empty tray.']
 ],'We can feed the whole street if we keep doing this.'],
 ['NIMA','A DAY OFF','My wife left for work six weeks ago. Yesterday her camera came home without her.',[
  ['art lounge',0,'DEVELOP FILM','In the last frame you see a face reflected in the glass of a noodle shop.'],
  ['food',0,'ASK FOR SOL','I have been working two shifts to pay our debt. I was scared to tell her. I will go home after this.','SOL']
 ],'We will share the debt. At least now I can sleep.'],
 ['VIO','LOW BATTERY','The island reading room lost power. I need a battery from the arcade and a lamp to test it on.',[
  ['arcade',0,'GET POWER PACK','The prize cabinet takes two people to move. A green indicator glows inside.'],
  ['paper tea',0,'LIGHT THE LAMP','Light fills the glass. Someone in the next room starts to read aloud.']
 ],'I saved you a seat by the window.'],
 ['PAZ','MOTH HOURS','A collector trapped the last silver moth from this ridge in a display. Will you bring it into the open?',[
  ['art lounge',0,'CHECK DISPLAY','The glass lifts away. The moth settles on your sleeve.'],
  ['garden',0,'FREE THE MOTH','It falls like a coin before its wings catch. Then it disappears into the canopy.']
 ],'A little more silver in the sky tonight.'],
 ['NEIL','BLUE PORCELAIN','Our mother left a broken bowl. My brother took one half to work with him.',[
  ['motel hotel',0,'GET FIRST HALF','The clerk has been keeping it with the lost keys. A blue fish is painted on the rim.'],
  ['tea',0,'REPAIR THE BOWL','Your fingers hold the pieces together while the owner seals the crack with gold.']
 ],'I can see the fish again. Thank you.'],
 ['ADA','UNCLAIMED','They sent my suitcase to town without me. My daughter’s birthday present is inside.',[
  ['motel hotel',0,'CHECK BAG TAG','The tag reads VEX. The suitcase was sent upstairs to the wrong guest.'],
  ['=',1,'COLLECT PRESENT','A small wooden plane in silver paper. Someone has already wound up its little propeller.']
 ],'We have three minutes before check-in. Just enough for a first flight.']
];
const caseBook=[];
function caseStage(j){return run.street?.[j.id]||0}
function streetAnchor(origin,id){
 for(let ring=0;ring<9;ring++)for(let d=0;d<12;d++){
  const a=(id*7+d)*Math.PI/6,k=ring*16;
  const x=round(origin.x+k*cos(a)),y=round(origin.y+k*sin(a));
  if(fits(x,y,15)&&!touchingAuto(x,y,18)&&!roofs.some(b=>b.door&&near(b.door,{x,y},29))&&!people.some(n=>near(n,{x,y},n.i!=null||n.regional?75:28)))return {x,y}
 }
 return origin
}
function castStreets(){
 run.streetSeed??=floor(Math.random()*2147483645)+1;
 const rng=prng(run.streetSeed);
 const sites=[...zones.map(z=>{
  if(z.stop)return {x:z.stop.x+127,y:z.stop.y+5};
  return {x:z.x+416,y:z.y+726}
 }),...hubs.slice(1).map(z=>({x:z.x+92,y:z.y+96})),...avTowns.map(z=>({x:z.x+163,y:z.y+133})),apron(-429,14)];
 for(const [id,origin] of sites.entries()){
  const [name,title,story,steps,finish]=streetCases[id],p=streetAnchor(origin,id);
  const contact=resident({...p,home:p,dest:p,name,a:1,walk:0,look:(id*3+5)%8,line:id%7,errand:id});
  const region=regionAt(p)||tileAt(p),stops=[];
  for(const [types,index,action,message,who] of steps){
   const order=types.split(' ');
   const choices=roofs.filter(b=>b.door&&order.includes(b.use)&&b.high>index)
    .map(b=>({b,cost:dist(p,b.door)+rng()*1650+(b===stops[0]?.b?800:0)+(b.secure?1250:0)})).sort((a,b)=>a.cost-b.cost);
   const b=types==='='?stops[0].b:choices[0].b,f=sketchFloor(b,index);
   const unit=f.units[floor(rng()*min(2,f.units.length))];
   stops.push({b,index,unit,action,message,who,where:b.title+' / '+(index+1)+'F / '+unit.no})
  }
  caseBook.push({id,title,story,stops,finish,region,contact,reward:40+id%5*5})
 }
}
function liveStep(j){return j.stops[caseStage(j)-1]}
function casePin(j){
 const k=caseStage(j),s=liveStep(j),n=j.contact;
 return {job:true,caseId:j.id,point:s?s.b.door:n,text:s?s.b.title+' '+(s.index+1)+'F':n.name+' / '+j.title,hint:s?s.action+' at '+s.where+'.':k?'Bring the news back to '+n.name+'.':'Talk to '+n.name+' for an optional job. '+j.title+'.'}
}
function caseOptions(z){
 return caseBook.filter(j=>j.region===z&&caseStage(j)<=j.stops.length+1).map(casePin)
}
function followCase(j){track(casePin(j));if(liveStep(j))notify(liveStep(j).where,4)}
function streetTalk(j){
 const s=liveStep(j),k=caseStage(j),n=j.contact;
 if(k===0){
  const accept=follow=>{(run.street??={})[j.id]=1;
   if(pin?.caseId===j.id)clearDestination(n);
   if(follow)followCase(j);else notify('SAVED IN NOTES   /   N',2.4)
  };
  return avTalk(n,j.title+'   /   '+j.story,[['ACCEPT AND TRACK',()=>accept(true)],['ACCEPT QUIETLY',()=>accept(false)]])
 }
 if(s)return avTalk(n,s.action+'   /   '+s.where+'. I will wait here.',[['TRACK LEAD',()=>followCase(j)]]);
 if(k===j.stops.length+1){
  const settle=take=>{
   if(caseStage(j)!==k)return;
   run.street[j.id]++;clearDestination(n);run.credits+=take?j.reward:0;
   if(!take){hero.hp=hero.maxHp;run.kindness=(run.kindness||0)+1}
   finishJob(j.title,take?j.reward:'HEALTH RESTORED')
  };
  return avTalk(n,j.finish,[['COLLECT '+j.reward+' CR',()=>settle(true)],['LET THEM KEEP IT',()=>settle(false)]])
 }
 return avTalk(n,j.finish)
}
function insideLead(j){
 const s=liveStep(j);
 return s&&floorNow?.b===s.b&&floorNow.index===s.index&&!floorNow.hideout?s:null
}
function storyAction(){
 if(!floorNow){
  const j=caseBook.find(j=>near(j.contact,hero,34)&&clearLine(j.contact,hero,4));
  return j?residentAction(j.contact):null
 }
 for(const j of caseBook){
  const s=insideLead(j);if(!s)continue;
  const p=s.person||s.unit.spot;
  if(near(hero,p,38)&&clearLine(hero,p,3))return p.down?residentAction(p):{text:s.action,act:()=>{
   const step=caseStage(j);
   avTalk({name:s.who||j.title,look:j.id%8},s.message,[[step===j.stops.length?'TAKE NEWS BACK':'FOLLOW LEAD',()=>{
    if(step!==caseStage(j))return;
    run.street[j.id]++;
    stepDone(j.title,step===j.stops.length?'RETURN TO '+j.contact.name:step+' OF '+j.stops.length);
    addWitnesses(floorNow);
    if(pin?.caseId===j.id)followCase(j);
    else{if(lastPin?.caseId===j.id)lastPin=casePin(j);notify('NOTES UPDATED   /   N',2.1)}
   }]])
  }}
 }
}
function trackedRoom(){
 if(pin?.episode&&floorNow){
  if(pin.point===floorNow.b.door)return floorNow.index?'GO TO 1F  /  LOBBY':'LOBBY / '+pin.text;
  return 'EXIT / '+pin.text
 }
 if(pin?.order&&run.delivery&&!run.delivery.ready&&floorNow){
  const {o,b,info,room}=deliveryPlace();
  if(floorNow.b===b)return floorNow.index===o.index?'ROOM '+room+'   /   '+info[3]:'GO TO '+(o.index+1)+'F   /   ROOM '+room
 }
 const j=caseBook[pin?.caseId];if(!j||!floorNow)return;
 const s=liveStep(j);if(s?.b!==floorNow.b)return;
 return s.index===floorNow.index?'ROOM '+s.unit.no+'   /   '+s.action:'GO TO '+(s.index+1)+'F   /   ROOM '+s.unit.no
}
function addWitnesses(f){
 for(const j of caseBook){
  const s=insideLead(j);if(!s?.who||f.people.some(n=>n.witness===j.id))continue;
  const r=s.unit;
  const p={x:round((r.entry.x+r.center.x)/2),y:round((r.entry.y+r.center.y)/2)};
  if(!fits(p.x,p.y,8)||people.some(n=>near(n,p,18)))Object.assign(p,r.spot);
  const n=resident({...p,home:p,dest:p,name:s.who,look:j.id%8,line:j.id%8,walk:0,a:1,witness:j.id,story:s.message});
  s.person=n
 }
}
function storyPeople(){
 if(!floorNow)return;
 if(run.delivery&&!run.delivery.ready){
  const {u}=deliveryPlace();
  if(u){
   const {x,y}=u.spot;
   rect(x-8,y-6,16,13,ink);rect(x-7,y-5,14,10,'#da9366');rect(x-2,y-5,4,10,'#ffe8ae');
   if(pin?.order&&near(hero,u.spot,103))floatingMark(u.spot,'PICK UP',aqua)
  }
 }
 for(const j of caseBook){
  const s=insideLead(j);if(!s)continue;
  const p=s.person||s.unit.spot;
  if(!inView(p))continue;
  if(!s.who){rect(p.x-6,p.y-4,12,8,ink);rect(p.x-5,p.y-3,10,6,'#ffe7ca');rect(p.x-2,p.y-1,4,3,pink)}
  if(pin?.caseId===j.id&&near(hero,p,117))floatingMark(p,s.who||'LEAD',aqua)
 }
}
function streetNotes(which=0,skipOrder=false){
 if(run.delivery&&!skipOrder)return deliveryNote();
 const cases=caseBook.filter(j=>caseStage(j)>0&&caseStage(j)<=j.stops.length+1);
 const choices=cases.length?cases:caseBook.filter(j=>!caseStage(j)).sort((a,b)=>dist(hero,a.contact)-dist(hero,b.contact));
 const n=wrap(which,max(1,choices.length)),j=choices[n],s=j&&liveStep(j),found=j&&caseStage(j);
 const place=s&&(s.b.town||mapZone((regionAt(s.b.door)||zones.find(z=>z.structures.includes(s.b))).i).name);
 const id={name:'NIGHT NOTES',look:6};
 if(!j)return avTalk(id,'All twenty-one stories closed. Somewhere tonight, someone is telling a story about you.');
 avTalk(id,(n+1)+' / '+choices.length+'   '+j.title+'   /   '+j.contact.name+'. '+(found?s?s.action+'   '+s.where+' in '+place+'.':casePin(j).hint:'Street lead in '+(j.id>=12&&j.id<20?avTowns[j.id-12].name:j.region.name)+'. Meet them to hear the story.'),[
  [found?'TRACK NEXT STEP':'FIND CONTACT',()=>followCase(j)],
  ...(choices.length>1?[['NEXT NOTE',()=>streetNotes(n+1,true)],['PREVIOUS NOTE',()=>streetNotes(n-1,true)]]:[])
 ])
}
