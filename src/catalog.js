// The menu, City Mix and both builds use this same running order. District
// tapes 1–8 and the theme at 0 keep their original slots for saved games.
const radioAlbums=[
 ['NACHTSCHICHT',[
  ['LEERFAHRT',100,'fm/10'],['RÜCKSPIEGEL',108,'fm/1'],['STÖRFREQUENZ',122,'fm/2'],
  ['REGENFILM',88,'fm/3'],['DAUERSTROM',134,'fm/4'],['BLAUES LICHT',142,'fm/5'],
  ['NEONHOTEL',116,'fm/6'],['TUNNELBLICK',127,'fm/7'],['VOR DEM MORGEN',158,'fm/8'],
  ['RESTLICHT',112,'fm/9']
 ]],
 ['SIGNAL',[
  ['NACHTFUNK',106,'night/0'],['FERNLICHT',102,'signal/fernlicht'],['FLUCHTWEG',126,'signal/fluchtweg']
 ]],
 ['BLACKOUT',[
  ['RÜCKLICHT',110,'blackout/1'],['BETONHERZ',129,'blackout/3'],
  ['SENDESCHLUSS',138,'blackout/4'],['VIOLETT',102,'blackout/5'],
  ['KALTBLUT',125,'blackout/7'],['MORGENGRAU',132,'blackout/8'],['SPERRKREIS',124,'blackout/9']
 ]],
 ['NIGHT AIR',[
  ['LETZTER AUFRUF',78,'sky/0'],['ÜBER VEYRA',103,'sky/1'],['FLUGMODUS',129,'sky/2']
 ]]
];
const tracks=[],radioGroups=[];
for(const [album,entries] of radioAlbums){
 const start=tracks.length;
 for(const [name,bpm,path] of entries)tracks.push({name,bpm,file:'music/'+path+'.mp3'});
 radioGroups.push([album,start,tracks.length])
}
const trackIndex=name=>{
 const id=tracks.findIndex(t=>t.name===name);
 if(id<0)throw Error('Missing recording '+name);
 return id
};
const fernlicht=trackIndex('FERNLICHT'),fluchtweg=trackIndex('FLUCHTWEG');
const sperrkreis=trackIndex('SPERRKREIS'),nachtfunk=trackIndex('NACHTFUNK');
const skyTracks=trackIndex('LETZTER AUFRUF');
if(typeof module!=='undefined'&&module.exports)module.exports={tracks,radioGroups};
