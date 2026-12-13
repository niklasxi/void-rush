// Print a concert master with a natural tail and a whole-bar edit for the city.
// Fold the six seconds of delay and reverb over the start of the loop.
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
module.exports=function print(pcm,samples,name,bpm,proof,target){
 const ff=process.env.FFMPEG||'ffmpeg',sr=44100;
 const base=path.join(__dirname,'..','dist',name),game=path.join(__dirname,'..','docs','music','signal');
 fs.mkdirSync(path.dirname(base),{recursive:true});fs.mkdirSync(game,{recursive:true});
 function render(args,input){
  const res=spawnSync(ff,['-hide_banner','-y','-nostats',...args],{input,windowsHide:true});
  if(res.status!==0)throw res.error||Error(res.stderr.toString().slice(-800));
  return res.stderr.toString()
 }
 const raw=base+(proof?'-check':'')+'.wav';
 render(['-f','f32le','-ar',String(sr),'-ac','2','-i','pipe:0','-c:a','pcm_s24le',raw],Buffer.from(pcm.buffer));
 const stats=render(['-i',raw,'-af','ebur128=peak=true:framelog=verbose','-f','null','-']);
 const lufs=+stats.match(/I:\s+(-?[0-9.]+) LUFS/)[1],peak=+stats.match(/Peak:\s+(-?[0-9.]+) dBFS/)[1];
 const gain=Math.min(target-lufs,-1.7-peak).toFixed(2);
 console.log(name,{lufs,peak,gain,seconds:samples/sr});
 if(proof)return;
 const info=['-metadata','album=VOID RUSH / Signal','-metadata','artist=VOID RUSH FM','-metadata','title='+name,'-metadata','BPM='+bpm];
 render(['-i',raw,'-af','volume='+gain+'dB','-c:a','libmp3lame','-b:a','320k',...info,base+'.mp3']);
 const loop='[0:a]atrim=end_sample='+samples+'[a];[0:a]atrim=start_sample='+samples+',asetpts=PTS-STARTPTS[b];[a][b]amix=inputs=2:normalize=0:duration=first,volume='+gain+'dB[loop]';
 render(['-i',raw,'-filter_complex',loop,'-map','[loop]','-c:a','flac','-sample_fmt','s32',...info,'-metadata','LOOPEND='+samples,base+'-Loop.flac']);
 render(['-i',base+'-Loop.flac','-c:a','libmp3lame','-b:a','192k',...info,path.join(game,name.toLowerCase()+'.mp3')]);
};
