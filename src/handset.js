// The handset also hosts decisions. It freezes the world while a message is read.
let device=null,screenPhoto=null,previewPhoto=null;
function devicePage(title,body,items,backTo=phone,art=null){
 if(mode!=='device'){
  if(screenEl.toDataURL&&typeof ctx.drawImage==='function'){
   screenPhoto=surface(480,270);
   const p=screenPhoto.getContext('2d');p.fillStyle=ink;p.fillRect(0,0,480,270);
   const k=min(480/vw,270/vh);p.drawImage(scene,(480-vw*k)*.5,(270-vh*k)*.5,vw*k,vh*k)
  }
  clearInput();deck.dim(true)
 }
 device={title,body,items,backTo,art};mode='device';choice=0
}
function deviceClose(){
 const old=device;device=null;radioAt=elapsed+.24;previewPhoto=null;resume();save();return old
}
function devicePick(i){
 const item=device?.items[i];if(!item)return;
 const shot=screenPhoto;
 deviceClose();deck.fx('tap');item[1]();
 if(mode==='device')screenPhoto=shot;
 save()
}
function deviceBack(){
 if(device?.required)return;
 const backTo=device?.backTo;
 if(backTo)backTo();else deviceClose()
}
function deviceKey(k){
 const n=device.items.length;
 if(k==='KeyH'&&!device.required){deviceClose();return}
 if(k==='Escape'||k==='Backspace')deviceBack();
 if(['KeyW','ArrowUp','KeyA','ArrowLeft','KeyS','ArrowDown','KeyD','ArrowRight'].includes(k)){
  choice=wrap(choice+(['KeyW','ArrowUp','KeyA','ArrowLeft'].includes(k)?-1:1),n);deck.fx('tap')
 }
 if(['KeyE','Enter','Space'].includes(k))devicePick(choice);
 if(/^Digit[1-9]$/.test(k))devicePick(+k.slice(-1)-1)
}
function phone(){
 const s=afterHoursSave(),act=actNow();
 devicePage('V / LINK',act+'\n'+goalLine()+'\n'+(s.log[0]||'U1 running all night. Keys waiting at the Cinder lift.'),[
  ['CAMPAIGN',campaignPage,'0'+actNumber()],['STORIES',storyList,Object.keys(s.finished).length+'/'+stories.length],
  ['INBOX'+(s.unread?'  +':''),inbox,pad(s.mail.length)],['CONTACTS',phonebook],['CITY / TRANSIT',cityGuide],
  ['KEYS / GARAGE',realEstate],['JOBS / RACING',jobBoard],['CAMERA / ALBUM',photoPage],['BANK',bankPage,s.bank+' CR'],['FREQUENCIES',stationsPage],['NEWS / ALERTS',newsPage],['CLOSE',()=>{}]
 ],null,'home')
}
function goTo(point,text){
 if(room||av||rail||floorNow||rideCraft)message('V LINK','Route saved. Return to the street for turn guidance.');
 track({point,text});guidance=0
}
function cityGuide(){
 const places=[blockGate,...cityLinks,...pierLinks],e=gridEvent;
 if(e)places.unshift({...e.wreck||e,title:{cut:'POWER FAILURE',march:'PROTEST',crash:'CRASH SITE'}[e.type],where:zones[e.i].name});
 devicePage('WAYFINDER','Take the U1 or follow a street route. At a blue sign, press E. Look for an H on a roof for helicopter service.',places.map(o=>[o.title,()=>goTo(o,o.title),o.where]))
}
function inbox(){
 afterHoursSave().unread=false;
 devicePage('INBOX','Local encrypted messages.',afterHoursSave().mail.map(([from,msg,t])=>[from,()=>devicePage(from,msg,[['INBOX',inbox]],inbox),t||'NEW']))
}
function phonebook(){
 const s=afterHoursSave();
 devicePage('CONTACTS','Call in a favor or check on the people behind the microphones.',zones.slice(0,8).map((z,i)=>[contacts[i][0],()=>{
  const bonded=!!(s.bonds&1<<i);
  devicePage(contacts[i][0],free(z)?contacts[i][3]:contacts[i][1],[
   ['MEET IN '+z.name,()=>goTo(z.contact,contacts[i][0])],
   ...((free(z)||run.met&1<<i)&&!bonded?[['SEND A CARE PACK  /  12 CR',()=>pay(12,()=>{
     s.bonds=(s.bonds||0)|1<<i;s.trust++;message(contacts[i][0],'Got it. I put half aside for the next shift. Call any time.')
   })]]:[]),
   ['BACK',phonebook]
  ],phonebook)
 },(s.bonds&1<<i)?'ALLY':z.name]))
}
function pay(amount,action){
 if(run.credits<amount){notify('NOT ENOUGH CASH');return false}
 run.credits-=amount;action();deck.fx('ok');save();return true
}
function bankPage(){
 const s=afterHoursSave();
 devicePage('BANK / UNION','Cash '+run.credits+' CR. Savings '+s.bank+' CR. Money in savings is protected from booking fines.\n'+(s.receipt||'No recent transfers.'),
 [10,50,100,-10,-50,-100].map(n=>[(n>0?'DEPOSIT ':'WITHDRAW ')+abs(n)+' CR',()=>{
  if(run.credits<n||s.bank< -n){notify('INSUFFICIENT FUNDS');return}
  run.credits-=n;s.bank+=n;s.receipt=watch()+' / '+(n>0?'Saved ':'Withdrew ')+abs(n)+' CR';bankPage()
 }]))
}
function photoPage(){
 const s=afterHoursSave();
 devicePage('CAMERA','Frame captured when you opened the phone. Six prints fit in the album.',[
  ['SAVE CURRENT FRAME',()=>{
   if(!screenPhoto)return;
   s.photos.unshift([currentDistrict().name+' / '+watch(),screenPhoto.toDataURL('image/jpeg',.78)]);s.photos.length=min(6,s.photos.length);photoPage()
  }],...s.photos.map(([name,uri],i)=>[name,()=>{
   previewPhoto=new Image();previewPhoto.src=uri;
   devicePage(name,'Print '+(i+1),[['BACK TO ROLL',photoPage],['DELETE PRINT',()=>{s.photos.splice(i,1);photoPage()}]],photoPage,'print')
  }])
 ],phone,'camera')
}
function newsPage(){
 const s=afterHoursSave();
 devicePage('WIRE / LIVE','Reputation '+reputation()+'  /  Civilian casualties '+s.harm+'  /  Allies '+s.trust+'  /  Arrests '+s.arrests,
 s.log.length?s.log.map(txt=>[txt.split(' / ')[0]+' '+txt.split(' / ').slice(1).join(' ').slice(0,19),()=>devicePage('CITY WIRE',txt,[['MORE',newsPage]],newsPage)]):[['NO ALERTS',phone]])
}
function stationsPage(){
 devicePage('BROADCAST','Now playing '+tracks[deck.id].name+'. '+channels[afterHoursSave().station][1],channels.map(([name],i)=>[name,()=>tuneStation(i),afterHoursSave().station===i?'ON AIR':'']))
}
function paintDevice(){
 const s=afterHoursSave(),d=device;
 c=ctx;c.save();rect(0,0,W,H,'#050417');if(screenPhoto){c.globalAlpha=.24;c.drawImage(screenPhoto,0,0,W,H);c.globalAlpha=1}
 const k=min(1,(W-32)/964);c.translate(W/2-482*k,360-316*k);c.scale(k,k);
 function button(x,y,w,h,fn,i=-1){btn(W/2+(x-482)*k,360+(y-316)*k,w*k,h*k,fn,i)}
 const tint=d.required?gold:aqua;
 rect(0,0,964,632,'#060617');rect(1,1,962,630,'#32344d');rect(3,3,958,626,'#0c0c20');
 rect(4,4,451,624,'#11142e');rect(5,5,950,3,tint);rect(29,35,8,8,tint);
 label('VEYRA  /  '+watch()+'   '+weather(),52,33,1.66,tint);
 label('DAY '+pad(day())+'     '+run.credits+' CR',826,33,1.66,gold,'right');
 if(!d.required){label(d.backTo?'< BACK':'X',931,32,1.84,white,'right');button(863,15,96,55,deviceBack)}
 const large=min(4.24,387/(d.title.length*7.1));
 loud(d.title,33,89,large,white);
 let y=148;
 if(d.art==='inmate'){
  portrait(d.person,36,y);label('BLOCK 09   /   '+room.period[1],139,y+15,1.52,tint);
  label('CELL '+pad(3-d.person.i%3),139,y+45,1.79,white);
  y+=106
 }
 if(d.art==='workshop'){
  c.save();c.translate(225,206);c.scale(4,4);
  autoSprite({...d.vehicle,x:0,y:0,a:0});c.restore();y+=137
 }
 if(d.art==='file'){
  c.save();c.translate(36,143);
  if(d.person){
   portrait(d.person,0,0);label(d.person.name,40,94,1.58,tint,'center');
   c.translate(95,0);c.scale(.75,.95)
  }
  paintEvidence(currentFile());c.restore();y+=137
 }
 if(d.art==='outfit'){
  c.save();c.translate(226,224);c.scale(6,6);sprite({...hero,x:0,y:0,a:-1.57,attack:0,swing:0,fire:0,gait:0});c.restore();y+=188
 }
 if(d.art==='home'||d.art==='camera'||d.art==='print'){
  const img=d.art==='print'?previewPhoto:screenPhoto;
  if(img&&img.complete!==false)c.drawImage(img,34,y,386,195);
  if(d.art==='home'){rect(34,y+161,386,34,'#0c0b21ef');label('U1    /    '+currentDistrict().name,50,y+173,1.6,tint)}
  y+=218
 }
 const body=d.art==='files'&&choice<stories.length?storyPreview(choice):d.body;
 for(const p of body.split('\n'))y=textLines(p,35,y,36,1.59,white,22)+10;
 for(let j=0;j<42;j++){
  const h=4+abs(sin(T*2+j*.63)+cos(j*.34))*12;
  rect(35+9*j,578-h,5,h,j<13?tint:'#45476a')
 }
 label(channels[s.station][0].split(' ')[0]+'   /   '+tracks[deck.id].name,35,593,1.46,lilac);
 const n=d.items.length,first=clamp(choice-4,0,max(0,n-10));
 for(let i=first;i<min(n,first+10);i++){
  const [txt,,tail]=d.items[i],v=79+50*(i-first),sel=i===choice;
  rect(482,v,445,45,sel?tint:'#191a32');rect(482,v,4,45,sel?white:'#353856');
  label(pad(i+1),498,v+17,1.45,sel?ink:lilac);
  label(txt,537,v+16,min(1.76,(tail?256:371)/(6.6*txt.length)),sel?ink:white);
  if(tail)label(tail,909,v+17,min(1.45,104/(6.6*tail.length)),sel?ink:tint,'right');
  button(482,v,445,45,()=>devicePick(i),i)
 }
 label(d.art==='files'&&choice<stories.length&&!s.finished[choice]?'↑ ↓   SELECT     E   NAVIGATE':'↑ ↓   SELECT     E   OPEN',487,594,1.45,lilac);
 label(pad(choice+1)+' / '+pad(n),919,594,1.4,tint,'right');
 if(n>10){
  label('↑   ↓',811,591,1.91,aqua,'right');
  button(735,572,39,59,()=>choice=wrap(choice-1,n));button(774,572,39,59,()=>choice=wrap(choice+1,n));
  rect(937,79,6,493,'#222440');rect(937,79+first*493/n,6,4930/n,tint);
  button(805,578,70,48,()=>choice=wrap(choice-1,n));button(875,578,70,48,()=>choice=wrap(choice+1,n))
 }
 c.restore()
}
function phoneHud(){
 const s=afterHoursSave(),x=14,y=rail?(W<992?187:123):83;
 if(!rail&&meter>0&&combo>1)return;
 if(car&&touchMode){
  slashbar(13,126,150,33,ink);label('DASH CAM',36,137,1.58,aqua);btn(13,126,150,33,()=>dashView=!dashView)
 }
 slashbar(x,y,207,31,'#04051bed');label('H',x+16,y+10,1.6,s.unread?gold:aqua);
 label(watch()+'  '+weather(),x+45,y+11,1.41,white);
 if(s.unread)circ(x+32,y+9,3,gold);
 btn(x,y,207,32,phone);
 if(bulletinTime>elapsed&&!noticeTime&&!bannerTime){
  const w=min(W-56,bulletin.length*10.4+41);
  slashbar(W/2-w/2,H-176,w,31,'#100d26ef');label(bulletin,W/2,H-166,min(1.49,(w-27)/6.6/bulletin.length),aqua,'center')
 }
}

