// Address book. District landmarks and story-critical buildings retain their
// original IDs so that discoveries, cleared floors and the resistance survive.
const trades={
 hotel:['HOTEL','reception suite suite spa'],
 motel:['MOTEL','reception suite suite laundry'],
 tea:['TEA','tea garden tea home'],
 club:['CLUB','bar dance sound home'],
 food:['RAMEN','diner kitchen home garden'],
 lab:['LAB','lab clinic server garden'],
 dock:['CARGO','cargo machines office server'],
 air:['AERO','office machines server sound'],
 port:['MARINE','machines cargo maps office'],
 clinic:['CARE','clinic lab spa home'],
 studio:['FM','sound maps office home'],
 spa:['BATHS','spa garden tea home'],
 garden:['FLORA','garden tea lab home'],
 arcade:['ARCADE','games bar sound home'],
 music:['VINYL','records sound home dance'],
 house:['FLATS','home home home garden'],
 lounge:['LOFTS','gallery home records home'],
 office:['GROUP','office maps server office'],
 textile:['WASH','laundry sewing home home'],
 shop:['MART','market cargo kitchen home'],
 paper:['PRESS','books maps sound office'],
 civil:['CIVIC','office archive maps server'],
 works:['WORKS','machines sewing cargo office'],
 data:['NET','server lab archive server'],
 art:['ART','gallery sewing books home']
};
const districtUses=['arcade','works','motel','lab','club','port','dock','club'];
const regionalUses=[[],['food','hotel','tea','shop'],['lab','studio','office','music'],['port','port','civil','dock']];
const localUses={shop:'tea food clinic shop textile music spa arcade paper motel garden',club:'club studio music arcade food',
 lofts:'house hotel lounge motel house art',factory:'works lab dock data port',shaft:'office data air civil lab',depot:'dock works data port'};
const firstNames='SILK HUSH BLUE JET WREN TWIN UMBRA KEY ASH LOST KITE OMEN PULSE ION IRIS EAST GLASS LAST AURA NEO SUN LATE DAWN WEST ORO KAI NEVE AIR ONYX HUE OAK FOG LILY RIOT STAR BEE 404 PINE VELVET RAIN OTTO DROP ROSE DEW RUNE TORI BAY UMI CYAN 03 PAX ICE'.split(' ');
const roomTones=['#ffc16b','#f485bc','#40edcb','#90aaff','#ff7675','#b4fa7b','#bb8aff','#51d8ff','#fceb9f'];
function assignAddresses(){
 const names=new Set(),counts={},townUses='tea motel house clinic lounge music shop garden food studio office textile spa hotel arcade paper art house'.split(' ');
 for(const town of avTowns){
  town.houses=[];
  for(const b of airStructures){
   if(b.type!=='block'||b.x<town.x||b.x>=town.x+260*town.w||b.y<town.y||b.y>=town.y+town.h*230)continue;
   const door={x:round(b.x+b.w/2),y:b.y+b.h+14};
   if(!fits(door.x,door.y,9))continue;
   const seed=40016+roofs.length*71,kind=b.top>85?'lofts':'shop';
   Object.assign(b,{door,kind,seed,town:town.name,levels:[],high:b.top>83?3:2,secure:false});
   roofs.push(b);town.houses.push(b);regionAt(door).structures.push(b)
  }
 }
 for(const [index,b] of roofs.entries()){
  if(!b.door)continue;
  const {kind,seed}=b,z=regionAt(b.door)||tileAt(b.door);
  let title='',use;
  if(kind==='market'&&!b.hub){title=shops[z.i];use=districtUses[z.i]}
  else if(kind==='ministry'){title=names.has('VOSS')?'CENSUS':'VOSS';use='civil'}
  else if(b===archive()){title='CITY ARCHIVE';use='civil'}
  else if(b.hub){
   const j=b.index%4,word=hubTitles[b.hub][j];
   use=regionalUses[b.hub][j];
   if(!names.has(word))title=word;
   else if(use==='hotel'||use==='tea')title=firstNames[index%firstNames.length]+' '+trades[use][0]
  }else if(b.town)use=townUses[(index+3*avTowns.findIndex(t=>t.name===b.town))%townUses.length];
  else{
   const set=localUses[kind].split(' '),n=counts[kind]||0;
   counts[kind]=n+1;use=set[n%set.length];
   if(b.title==='MOTEL'&&!b.secure)use='motel'
  }
  if(b.secure&&['hotel','motel','tea','studio','food','music'].includes(use))b.secure=false;
  if(['motel','hotel'].includes(use))b.high=max(b.high,3);
  if(!trades[use])throw Error([index,use,kind,b.hub,b.index,seed,b.town,z.i].join('/'));
  if(!title||names.has(title)){
   let k=0;
   do{title=firstNames[(index*11+seed+17*k++)%firstNames.length]+' '+trades[use][0]}while(names.has(title))
  }
  names.add(title);b.title=title;b.use=use;b.tone=roomTones[(index+seed)%roomTones.length];b.key=index
 }
}
const venues={
 // Floor name, flooring, primary fixtures, secondary furnishings, sound bed.
 reception:['FRONT DESK','check','keys sofa keys booth','plant luggage clock table','piano'],
 suite:['GUEST ROOMS','oak','duvet','luggage gramophone bath lamp','drip'],
 tea:['TEA SALON','oak','teaTray leaves teaTray','cushion bamboo teaTray plant','kettle'],
 garden:['GLASSHOUSE','teal','leaves bamboo','plant pond leaves bench','drip'],
 home:['RESIDENCES','oak','duvet stove sofa desk','shelf bath synth easel lamp','piano'],
 games:['GAME FLOOR','violet','arcade pool claw','speaker arcade claw','games'],
 bar:['COCKTAILS','oak','bar drinks booth','table gramophone drinks','party'],
 dance:['DANCE HALL','dance','decks speaker','speaker booth drinks','party'],
 sound:['STUDIOS','violet','synth decks','speaker desk rack piano','tape'],
 records:['RECORDS','check','vinyl gramophone','decks shelf speaker','tape'],
 gallery:['EXHIBITION','tile','easel sculpture','bench easel shelf','piano'],
 diner:['NOODLES','check','ramen booth','bar table drinks','kettle'],
 kitchen:['KITCHEN','tile','stove ramen','teaTray market crate','kettle'],
 clinic:['WARD','teal','cot med','lamp med server','pulse'],
 lab:['RESEARCH','tile','tanks scope','server med tanks','pulse'],
 server:['MACHINE ROOM','train','server','rack server desk','motor'],
 cargo:['FREIGHT','platform','cargo crate','rack crate barrel','motor'],
 machines:['REPAIRS','train','engine tools','barrel crate server','motor'],
 maps:['SURVEY','platform','charts scope','desk shelf clock','radio'],
 office:['OFFICES','teal','desk charts','shelf server sofa','radio'],
 archive:['REGISTRY','train','shelf desk','rack charts shelf','radio'],
 books:['READING ROOM','oak','shelf books','lamp sofa gramophone','piano'],
 laundry:['LAUNDRY','check','wash tub','rack wash bench','wash'],
 sewing:['TAILOR','violet','loom fabric','rack lamp fabric','wash'],
 market:['NIGHT MARKET','check','market drinks','shelf rack crate','kettle'],
 spa:['BATHHOUSE','teal','bath pond','bamboo tub cushion','drip']
};
const artifacts={
 keys:['READ REGISTER','Someone signed for two rooms in different cities with the same handwriting.'],
 duvet:['REST','Towels folded into swans. The laundry stamp on the sheets predates the curfew.'],
 teaTray:['POUR TEA','Two cups. The first is for whoever told you the truth. The second is yours.'],
 leaves:['SMELL LEAVES','Real soil, warmed by the lights. The growing licence expired years ago.'],
 bamboo:['READ TAG','The stems are tied with old U1 tickets. A little forest, carried here by hand.'],
 arcade:['PLAY A ROUND','The last high score is a nine-digit phone number.'],
 claw:['PLAY THE CLAW','Every prize has a tiny fabric blindfold.'],
 pool:['BREAK','One chalked cue. The table still leans towards the sea.'],
 decks:['CUE MIX','A handwritten set list ends with one word. LEERFAHRT.'],
 gramophone:['SPIN RECORD','A dedication scratched into the lead-out. For the ones still on the night train.'],
 synth:['PLAY KEYS','A pair of headphones hangs from the sustain pedal. Somebody has taped three keys down.'],
 stove:['TRY THE SOUP','A pot of barley, miso and yesterday’s bread. Enough to feed the whole landing.'],
 ramen:['EAT NOODLES','Hot broth, a soft egg and a scrap of paper for writing your name.'],
 drinks:['GET A DRINK','The glass has a halo of salt. No two coasters carry the same address.'],
 bar:['ORDER SODA','One bitter orange soda. For once the ice is real.'],
 cot:['REST','Under the pillow there is a ticket punched at every station except one.'],
 med:['FIRST AID','Free dressing packs, paid for by a collection at the night market.'],
 tanks:['CHECK CULTURE','The tanks hold glowing pond water from the old shoreline.'],
 scope:['VIEW SLIDE','Salt crystals have formed a perfect copy of the old island chain.'],
 engine:['READ SERIAL','A motor plate with three names. Each owner stamped out the last one.'],
 cargo:['LIFT LID','The crates marked as broken are full of perfectly good books.'],
 tools:['CHECK TOOLS','Each tool has a coloured thread tied around it. A shift for every colour.'],
 charts:['STUDY MAP','A river runs under the station. On an older map the river has a name.'],
 desk:['READ INBOX','Unsent letters. Someone is still writing to an address that became a highway.'],
 wash:['CHECK POCKETS','A fare token rattles in the drum. For good luck the staff leave it there.'],
 loom:['READ PATTERN','The sewing pattern hides an extra pocket inside every jacket.'],
 fabric:['FEEL SILK','This cloth changes colour under a patrol light.'],
 market:['TRY FRUIT','One slice of pear. You remember what summer was like.'],
 pond:['SIT BY WATER','A coin sits on its edge on the bottom. Nobody has touched this water for hours.'],
 bath:['RUN A BATH','Clouds of eucalyptus fill the room. Beyond the pipes, a train starts to move.'],
 server:['READ LOG','A hundred families in this district all logged the same dream at 04.16.'],
 easel:['VIEW CANVAS','A skyline painted from memory. All the empty windows are full of tiny faces.'],
 sculpture:['READ PLAQUE','Brass cast from the letters of demolished street signs.'],
 vinyl:['BROWSE BINS','A first pressing of a broadcast the Directorate says never aired.'],
 shelf:['READ SPINE','Someone has rebound a stack of outlawed comics as tax records.'],
 books:['OPEN BOOK','A photograph of the old ferry is tucked into the chapter on leaving.']
};
const comforts=new Set(['REST','POUR TEA','TRY THE SOUP','EAT NOODLES','GET A DRINK','ORDER SODA','FIRST AID','TRY FRUIT','RUN A BATH','SIT BY WATER']);
function localFixture(){
 if(!floorNow.index&&closed(floorNow.b))return {text:'AFTER HOURS',act:()=>openShop(floorNow.b)};
 for(const r of floorNow?.units||[]){
  if(!near(hero,r.spot,36)||!clearLine(hero,r.spot))continue;
  const [text,desc]=artifacts[r.main]||['LOOK CLOSER',r.story];
  return {text,act:()=>{
   const heal=comforts.has(text),play=r.theme==='games',music=['sound','records','dance'].includes(r.theme);
   const options=heal?[['TAKE A MOMENT   +1 HP',()=>{hero.hp=min(hero.maxHp,hero.hp+1);deck.fx('ok');notify('A MINUTE OF PEACE')}]]:
    play?[[run.arcade?.includes(r.key)?'PLAY AGAIN':'TRY FOR A TOKEN',()=>{const win=!run.arcade?.includes(r.key);if(win){(run.arcade??=[]).push(r.key);run.credits+=2;stepDone(r.name,2,'NEW HIGH SCORE')}else{deck.fx('ok');notify('SCORE SAVED')}}]]:
    music?[['PLAY LOCAL MIX',()=>{radioLock=false;deck.play(1+r.seed%(skyTracks-1));notify('ON AIR   /   '+r.name)}]]:[];
   avTalk({name:r.name,look:r.seed%8},desc+(r.story===desc?'':' '+r.story),options)
  }}
 }
}

