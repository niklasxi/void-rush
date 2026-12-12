const fs=require('node:fs');
process.chdir(__dirname);
const read=file=>fs.readFileSync(file,'utf8').replace(/^\ufeff/,'');
const embed=file=>fs.readFileSync(file).toString('base64');
const parts=['core','club','maps','city','art','cityart','stationart','layout','transit','game','life','residents','traffic','wardens','interiors','resistance','streets','scene','ui','panels','arrival','input'];
const source=parts.map(name=>read('src/'+name+'.js')).join('\n');
const template=read('src/shell.html').replace('/*COVER*/',()=>embed('src/art/cover.png'));
const files=['fm/10',...Array.from({length:9},(_,i)=>'fm/'+(i+1)),...Array.from({length:9},(_,i)=>'night/'+i),...Array.from({length:9},(_,i)=>'blackout/'+(i+1))].map(s=>'music/'+s+'.mp3');
new Function(source.replace('/*RECORDINGS*/','[]'));
fs.mkdirSync('dist',{recursive:true});
for(const offline of [false,true]){
 const recordings=files.map(f=>offline?embed('docs/'+f):f);
 const script=source.replace('/*RECORDINGS*/',()=>JSON.stringify(recordings));
 const target=offline?'dist/Void-Rush.html':'docs/index.html';
 fs.writeFileSync(target,template.replace('/*CODE*/',()=>script.replace(/<\/script/gi,'<\\/script')));
 console.log(target,fs.statSync(target).size,'bytes')
}
