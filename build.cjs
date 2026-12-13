const fs=require('node:fs');
process.chdir(__dirname);
const read=file=>fs.readFileSync(file,'utf8').replace(/^\ufeff/,'');
const embed=file=>fs.readFileSync(file).toString('base64');
const parts=['core','acoustics','catalog','club','mix','maps','city','art','fixtures','cityart','stationart','layout','transit','game','completion','life','residents','traffic','wardens','interiors','addresses','plans','errands','shift','resistance','streets','scene','ui','carriage','title','panels','arrival','course','window','flight','terminal','field','region','asphalt','departures','airside','airart','atlas','terminalart','ramp','skyview','voices','nocturne','shifts','handset','episodes','storycast','trackside','loft','roomart','dispatch','harbour','airclub','daybreak','input'];
const source=parts.map(name=>read('src/'+name+'.js')).join('\n');
const art={skyline:'last-train',balcony:'rusher-balcony',lift:'rusher-lift',home:'rusher-home',lean:'rusher-lean',leanHome:'rusher-lean-home'};
const template=read('src/shell.html').replace('/*ART*/',()=>Object.entries(art)
 .map(([id,name])=>'<img id="'+id+'" hidden alt="" src="data:image/png;base64,'+embed('src/art/'+name+'.png')+'">').join('\n'));
const {tracks}=require('./src/catalog.js');
const files=tracks.map(t=>t.file);
if(new Set(files).size!==files.length||new Set(tracks.map(t=>t.name)).size!==files.length)throw Error('Duplicate recording');
const lines=JSON.parse(read('src/dialogue.json'));
new Function(source.replace('/*SPACES*/','{}').replace('/*RECORDINGS*/','[]').replace('/*VOICEBANK*/','{}'));
fs.mkdirSync('dist',{recursive:true});
for(const offline of [false,true]){
 const recordings=files.map(f=>offline?embed('docs/'+f):f);
 const bank={};
 for(const {id,who,text} of lines){
  const uri='voice/'+id+'.mp3';
  if(bank[id]||!fs.existsSync('docs/'+uri))throw Error('Check voice clip: '+id);
  bank[id]=[who,text,offline?embed('docs/'+uri):uri]
 }
 const sounds={};
 for(const file of fs.readdirSync('docs/space').filter(f=>f.endsWith('.mp3'))){
  const uri='space/'+file;sounds[file.slice(0,-4)]=offline?embed('docs/'+uri):uri
 }
 const script=source.replace('/*SPACES*/',()=>JSON.stringify(sounds)).replace('/*RECORDINGS*/',()=>JSON.stringify(recordings)).replace('/*VOICEBANK*/',()=>JSON.stringify(bank));
 const target=offline?'dist/Void-Rush-VEX.html':'docs/index.html';
 fs.writeFileSync(target,template.replace('/*CODE*/',()=>script.replace(/<\/script/gi,'<\\/script')));
 console.log(target,fs.statSync(target).size,'bytes')
}
