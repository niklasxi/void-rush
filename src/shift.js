// Between the authored cases, neighbours can offer a changing pair of
// collection and delivery locations. Only accepted work persists in a save.
const orders=[
 ['NIGHT MEAL','food','A bowl of broth for the last shift. Can you pick it up while it is still hot?','COLLECT BROTH','The cook seals the lid and draws a smile on the paper bag.','Lunch at three in the morning. The best part of the shift.'],
 ['NEW NEEDLE','music studio','We broke our last stylus. A friend left a spare with the record seller.','TAKE STYLUS','A tiny sapphire in a velvet pouch. You tuck it into your sleeve.','We are back on the air. Thank you.'],
 ['SOFT LANDING','hotel motel','A guest left a toy bear in a room last night. The night manager found it. Can you bring it back?','PICK UP BEAR','One brown ear and one blue. The lost property tag reads CAPTAIN.','There you are, Captain. They kept your seat.'],
 ['A CLEAN SHIRT','textile','Our new driver starts at dawn. The night laundry promised a shirt. Could you pick it up?','CLAIM SHIRT','The shirt is pressed flat and tied with red string.','He will look the part on his first day.'],
 ['FRESH AIR','garden','They have a tray of seedlings for the window boxes. Could you bring one over?','TAKE SEEDLINGS','You lift a little tray of lemon balm.','Let’s see if the whole block can smell these.'],
 ['FIRST PRESS','paper art','The printers stayed up all night for this. Deliver the new edition before the morning trains.','TAKE PAPERS','Fresh ink. Tomorrow’s headlines have already left a mark on your jacket.','A copy on every seat before sunrise.'],
 ['BORROWED TIME','tea','The night shift asked us for tea. They just finished a fresh pot.','FILL FLASK','The lid of the flask clicks shut. The label reads NO SLEEP.','You can tell a lot about a place by the tea it serves.']
];
function setOrders(){
 // Stagger the first round, including residents on the outer islands.
 const group=people.filter(n=>!n.local&&n.i==null&&n.errand==null&&!n.regional&&n.station==null&&n.x<AX-2000);
 for(const [j,n] of group.entries())if((j+run.streetSeed)%8===0)n.runner=j;
 for(const [i,town] of avTowns.entries()){
  const b=town.houses.at(-1),p=streetAnchor({x:b.door.x+44,y:b.door.y+3},i+51);
  resident({...p,home:p,dest:{x:p.x-74,y:p.y},a:0,walk:0,line:i,look:(i+2)%8,name:handles[(i*3+1)%16],runner:i+group.length})
 }
}
function offersWork(n){
 return n.runner!=null&&!run.delivery&&((n.runner+floor(airClock/75))%3!==1)&&n.untilShift!==floor(airClock/75)
}
function orderOffer(n){
 const roll=prng(run.streetSeed+round(airClock/75)*1777+n.runner*313+(run.delivered||0)*1171);
 const id=floor(roll()*orders.length),[title,venues,story]=orders[id];
 const nearFirst=(a,b)=>dist(n,a.door)-dist(n,b.door);
 const shops=roofs.filter(b=>venues.split(' ').includes(b.use)&&b.door).sort(nearFirst);
 const b=shops[floor(roll()*min(3,shops.length))],index=id===2?1:0;
 const contacts=caseBook.filter(j=>dist(j.contact,b.door)>157).sort((a,c)=>dist(a.contact,b.door)-dist(c.contact,b.door));
 const target=contacts[floor(roll()*3)],to=target.contact.name;
 const unit=sketchFloor(b,index).units[floor(roll()*2)],fare=18+min(43,floor((dist(n,b.door)+dist(b.door,target.contact))*.007));
 const accept=guide=>{
  n.untilShift=floor(airClock/75);
  run.delivery={id,key:b.key,index,unit:unit.n,who:target.id,fare,at:airClock,ready:false};
  if(guide)track(deliveryPin());else notify('SAVED TO NOTES   /   N')
 };
 avTalk(n,title+'   /   '+story+' From '+b.title+' to '+to+'. Pay is '+fare+' CR plus 10 if you finish in three minutes.',[
  ['TAKE AND TRACK',()=>accept(true)],['TAKE QUIETLY',()=>accept(false)]
 ])
}
function deliveryPlace(){
 const o=run.delivery;
 if(!o)return;
 const b=roofs[o.key],n=caseBook[o.who].contact,u=floorNow?.b===b&&floorNow.index===o.index&&!floorNow.hideout?floorNow.units[o.unit]:null;
 return {o,b,n,u,info:orders[o.id],room:100*(o.index+1)+o.unit+1}
}
function deliveryPin(){
 const {o,b,n,info,room}=deliveryPlace();
 return {text:o.ready?'DELIVER TO '+n.name:b.title+' '+(o.index+1)+'F',point:o.ready?n:b.door,job:true,order:true,
  hint:o.ready?'Find '+n.name+' and hand it over.':info[3]+' at '+b.title+', '+(o.index+1)+'F, room '+room+'.'}
}
function deliveryAction(){
 if(!run.delivery)return;
 const {o,n,u,info}=deliveryPlace();
 if(!o.ready&&u&&near(hero,u.spot,34)&&clearLine(hero,u.spot,3))return {text:info[3],act:()=>{
  avTalk({name:info[0],look:o.id},info[4],[['TAKE TO '+n.name,()=>{
   o.ready=true;
   if(pin?.order)track(deliveryPin());else if(lastPin?.order)lastPin=deliveryPin();
   stepDone(info[0],'DELIVER TO '+n.name,'PICKUP COMPLETE')
  }]])
 }};
 if(o.ready&&!floorNow&&!n.down&&near(hero,n,37)&&clearLine(hero,n,3))return {text:'HAND OVER  /  '+n.name,act:()=>{
  const pay=o.fare+(airClock-o.at<=180?10:0);
  avTalk(n,info[5],[['FINISH   +'+pay+' CR',()=>{
   if(o!==run.delivery)return;
   if(pin?.order||lastPin?.order)clearDestination(n);
   run.credits+=pay;run.delivered=(run.delivered||0)+1;delete run.delivery;
   finishJob(info[0],pay,'DELIVERY COMPLETE')
  }]])
 }}
}
function deliveryNote(){
 const {o,info}=deliveryPlace();
 avTalk({name:'NIGHT NOTES',look:6},info[0]+'  /  '+deliveryPin().hint+'  '+o.fare+' CR. '+(airClock-o.at<180?'Bonus window '+Math.ceil(180-airClock+o.at)+' s.':'Regular pay.'),[
  ['TRACK ORDER',()=>track(deliveryPin())],['STREET STORIES',()=>streetNotes(0,true)],['GIVE UP ORDER',()=>{
   if(pin?.order||lastPin?.order)clearDestination(deliveryPin().point);delete run.delivery
  }]
 ])
}
