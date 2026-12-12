// VOID RUSH • Blackout / arcade. Original composition & stereo rendering.
const fs=require('fs'),cp=require('child_process');
process.chdir(require('node:path').resolve(__dirname,'..'));
const ffmpeg=process.env.FFMPEG || 'ffmpeg';
const {min,max,sin,cos,abs,round,floor,sqrt,exp,PI}=Math,S=44100,TAU=2*PI;
const hz=m=>440*2**((m-69)/12),saw=p=>p-floor(p)-.5,sat=x=>x*(1+.14*abs(x))/(1+abs(x)*.84);
const songs=[
 null,
 // Melody events are grid position, semitones above the middle register, gate length.
 {name:'RÜCKLICHT',bpm:110,key:37,feel:'haze',dr:'x...x...x..x.x..',bs:'0..0..7.8..0..7.',alt:'0..0.80.0..7.8..',
  roots:[0,-4,3,-2,0,-4,3,-2],wave:'electric',pulse:[0,2,4,6,9,10,14],
  a:[[[0,15,4],[6,14,2],[9,12,4],[14,7,2]],[[0,7,6],[8,3,3],[12,7,2],[14,10,2]],[[0,12,5],[6,10,2],[9,7,3],[14,3,2]],[[0,5,7],[9,2,3],[13,5,2]]],
  b:[[[2,7,3],[6,12,6],[14,14,2]],[[0,15,7],[9,12,5]],[[0,19,6],[8,17,3],[12,15,3]],[[0,14,9],[12,10,4]]]},
 {name:'LETZTE BAHN',bpm:121,key:40,feel:'drive',dr:'x...x...x...x...',bs:'0.080.0.008.7.8.',alt:'080.0.8.007.8.30',
  roots:[0,0,-4,-2,0,0,3,-2],wave:'saw',pulse:[0,3,6,8,11,14],
  a:[[[0,7,5],[6,10,2],[8,12,3],[12,15,3]],[[0,14,4],[5,10,2],[8,7,7]],[[0,8,5],[6,7,3],[10,3,3],[14,7,2]],[[0,5,7],[8,2,4],[13,3,2]]],
  b:[[[0,12,3],[4,7,3],[8,3,3],[12,7,3]],[[0,12,6],[8,15,3],[12,14,3]],[[0,19,6],[8,15,6]],[[0,17,3],[4,15,3],[8,14,6]]]},
 {name:'BETONHERZ',bpm:129,key:35,feel:'electro',dr:'x...x...x...x...',bs:'0.80..0.8.07..a.',alt:'.08.0.7.880..03.',
  roots:[0,0,3,-2,0,0,5,1],wave:'cut',pulse:[2,5,8,10,13,15],
  a:[[[0,12,2],[3,12,2],[6,15,3],[10,7,2],[13,10,2]],[[0,12,2],[3,12,2],[6,19,3],[11,15,2],[14,12,1]],[[0,10,2],[3,10,2],[6,15,4],[12,7,3]],[[0,5,3],[4,10,3],[10,7,2],[13,5,2]]],
  b:[[[0,15,5],[6,14,4],[12,12,3]],[[0,10,7],[10,7,5]],[[0,17,4],[6,15,3],[10,10,5]],[[0,13,7],[10,12,4]]]},
 {name:'SENDESCHLUSS',bpm:138,key:38,feel:'storm',dr:'x...x...x...x..x',bs:'080.070.080.0.35',alt:'000.808.70a.008.',
  roots:[0,0,1,1,-4,-2,0,0],wave:'saw',pulse:[0,2,4,6,8,10,12,14],
  a:[[[0,12,5],[6,7,2],[8,12,3],[12,15,3]],[[0,14,3],[4,10,3],[8,7,6]],[[0,13,6],[7,12,3],[11,8,3]],[[0,5,8],[10,8,2],[13,13,2]]],
  b:[[[0,19,7],[8,15,3],[12,12,3]],[[0,17,4],[6,14,4],[12,10,3]],[[0,12,5],[6,15,4],[12,19,4]],[[0,24,8],[9,22,3],[13,19,2]]]},
 {name:'VIOLETT',bpm:102,key:38,feel:'haze',dr:'x.....x.x..x....',bs:'0....7..8..7..0.',alt:'0..5..7.8.7..0..',
  roots:[-4,-4,0,-2,-4,-4,3,-2],wave:'glass',pulse:[0,3,6,10,12,14],
  a:[[[0,7,7],[9,3,4],[14,7,2]],[[0,8,6],[7,7,3],[12,3,3]],[[0,2,4],[5,3,3],[9,7,6]],[[0,5,10],[13,2,2]]],
  b:[[[0,15,8],[10,12,5]],[[0,7,6],[8,8,5]],[[0,10,4],[6,12,6],[13,15,2]],[[0,14,6],[8,10,4],[12,5,3]]]},
 {name:'GEGENSTROM',bpm:117,key:36,feel:'drive',dr:'x...x...x...x.x.',bs:'0.8.0.8.0.8.078.',alt:'0..8.70.0.8.7.0.',
  roots:[0,3,-2,5,0,3,-4,-2],wave:'electric',pulse:[0,2,4,6,8,10,12,14],
  a:[[[0,12,3],[4,7,3],[8,10,3],[12,12,3]],[[0,15,7],[9,14,2],[12,10,4]],[[0,5,4],[6,10,4],[12,14,3]],[[0,12,6],[8,8,6]]],
  b:[[[0,15,4],[6,19,4],[12,22,3]],[[0,19,6],[7,15,4],[12,10,3]],[[0,12,5],[6,8,4],[12,7,2]],[[0,5,3],[4,10,4],[10,14,5]]]},
 {name:'KALTBLUT',bpm:125,key:34,feel:'electro',dr:'x...x..xx...x...',bs:'0..80.7.0.0..08.',alt:'0..08..7.80.0.87',
  roots:[0,0,5,3,0,0,1,-2],wave:'reed',pulse:[0,3,6,9,12,14],
  a:[[[0,7,4],[6,3,2],[8,0,5]],[[0,10,4],[6,7,2],[8,3,5]],[[0,12,3],[4,8,3],[8,5,4],[13,8,2]],[[0,7,7],[10,3,4]]],
  b:[[[0,12,5],[6,10,3],[12,7,3]],[[0,15,6],[9,12,5]],[[0,13,7],[8,8,6]],[[0,10,4],[6,5,4],[12,2,3]]]},
 {name:'MORGENGRAU',bpm:132,key:37,feel:'storm',dr:'x...x...x...x...',bs:'0.080.8.0.080.87',alt:'0.080.7.8.0.07a.',
  roots:[0,-4,3,-2,0,-4,5,-2],wave:'anthem',pulse:[0,2,4,6,8,10,12,14],
  a:[[[0,12,7],[8,7,3],[12,10,3]],[[0,15,6],[7,12,4],[12,8,3]],[[0,7,7],[8,10,4],[13,15,2]],[[0,14,7],[9,10,4]]],
  b:[[[0,19,5],[6,15,3],[10,19,3],[14,22,2]],[[0,24,7],[8,19,3],[12,15,4]],[[0,17,5],[6,15,4],[12,12,3]],[[0,14,8],[10,10,5]]]}
];
let seed;
function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/4294967296}
const white=()=>2*rnd()-1,smpl=(len,fn)=>Float32Array.from({length:round(len*S)},(_,i)=>fn(i/S,i));
function write(name,pcm){
 let h=Buffer.alloc(44);
 h.write('RIFF',0);h.writeUInt32LE(pcm.length+36,4);h.write('WAVEfmt ',8);
 h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(2,22);
 h.writeUInt32LE(S,24);h.writeUInt32LE(S*4,28);h.writeUInt16LE(4,32);h.writeUInt16LE(16,34);
 h.write('data',36);h.writeUInt32LE(pcm.length,40);fs.writeFileSync(name,Buffer.concat([h,pcm]))
}
function track(id){
 const k=songs[id],q=15/k.bpm,dream=k.feel==='haze',club=k.feel==='electro',dark=k.feel==='storm',hard=club||dark;
 seed=213+id*332;const bars=56,N=round(S*q*16*bars);
 const buf=()=>new Float32Array(N);
 const drums=buf(),fx=buf(),low=buf(),duck=buf(),synth=buf(),stereo=buf(),keys=buf(),air=buf(),send=buf();
 let last=0,z=0;
 const kick=smpl(.6,t=>{
  let p=TAU*([0,51,46,49,53,43,56,44,47][id]*t+1.6*(1-exp(-t*47))+.39*(1-exp(-t*478)));
  let a=sin(p)+.36*sin(2*p+.31)*exp(-t*27)+.14*sin(3*p)*exp(-t*73);
  return min(1,t*1400)*(sat(a*(hard?1.95:1.58))*exp(-t*8.6)+white()*.14*exp(-t*640))
 });
 const sn=smpl(.53,t=>{
  let a=white();last+=.68*(a-last);z+=.144*(last-z);
  let p=TAU*((id===5?174:196)*t+.83*(1-exp(-t*81)));
  let crack=(last-z)*(.76*exp(-t*13)+.67*exp(-(t%.007)*420)*(t<.023?1:0));
  return sat(1.32*sin(p)*exp(-t*23)+.49*sin(1.72*p)*exp(-t*32)+1.85*crack)
 });
 const gate=smpl(.49,t=>{
  let a=white();last+=.33*(a-last);z+=.09*(last-z);
  return (last-z)*min(1,t*57)*exp(-t*5.5)/(1+exp(93*(t-.292)))
 });
 const hat=smpl(.67,t=>{
  let a=white(),hp=a-last;last=a;
  return (.41*hp+.28*sin(39421*t)*sin(18212*t)+.21*sin(53709*t)*sin(21908*t))*exp(-t*10.4)
 });
 const wash=smpl(2.5,t=>{
  let a=white();last+=.75*(a-last);return (a*.59-last*.49+.2*sin(t*23459)*sin(t*16205))*exp(-t*2.7)
 });
 const tom=smpl(.55,t=>sat(1.7*sin(TAU*(131*t+1.9*(1-exp(-t*27))))*exp(-t*10))+white()*.2*exp(-t*65));
 function mix(bus,w,t,amp,rate=1,decay=0){
  let j=round(t*S),v=amp,m=exp(-decay/S);
  for(let i=0;i<w.length&&v>.00004;i+=rate,v*=m,j++)if(j>=0)bus[j%N]+=w[floor(i)]*v
 }
 function punch(t,amp){
  mix(drums,kick,t,amp*1.14,.915+id*.003);mix(fx,rumble,t+.04,amp*.29);
  const a=round(t*S);
  for(let i=0;i<q*S*3.4;i++){
   let f=(a+i)%N;duck[f]=max(duck[f],min(1,1.8*amp)*min(1,1.42*exp(-i/(S*q*1.03))))
  }
 }
 function hit(t,amp){
  mix(drums,sn,t,amp*(id===5?.42:id===3?.56:id===8?.57:.68),[0,1.01,.92,1.21,.88,.79,1.06,.83,.94][id]);
  mix(drums,gate,t+.009,amp*[0,.84,.69,.97,.72,.44,.60,.44,.83][id],id===5?.73:1);
  if(id===3||id===6)mix(drums,sn,t+.016,.24,1.3,17);
  if(id===4||id===7)mix(drums,tom,t+.006,.28,1.47,11);
  mix(send,sn,t,.18*amp,.85);mix(stereo,gate,t+.019,.19*amp,1.03)
 }
 function airRise(start,len){
  let f=0,h=0;
  for(let j=0;j<len*S;j++){
   let t=j/S,u=t/len;f+=(white()-f)*(.09+u*.44);h+=.1*(f-h);
   let i=round(start*S)+j;
   air[i]+=(f-h)*u*u*.46+sin(t*320*(1+.8*u))*u*u*.03
  }
 }


 // Stereo saw/string pad and short staccato polysynth share a filter sweep.
 function pad(t,notes,len,v,stab=false){
  const idx=round(t*S),count=round(S*len);
  for(let n of notes){
   const f=hz(n)/S,delta=.0035+.0027*rnd(),p0=rnd(),p1=rnd(),p2=rnd(),p3=rnd();
   let l=0,r=0,a=0,b=0;
   const fast=stab?1/(S*.009):1/(S*.126),release=1/(S*(stab?.087:.31));
   for(let j=0;j<count;j++){
    const i=idx+j>=N?idx+j-N:idx+j,x=f*j;
    let u=saw(x*(1-delta)+p0)+saw(x*1.001+p1)+.63*saw(x*2.013+p3);
    let w=saw(x*(1+delta)+p2)+saw(x*.999+p1)+.63*saw(x*1.989+p0);
    let lp=stab?.032+.17/(1+j*.00048):.066-.032*j/count;
    a+=lp*(u-a);b+=lp*(w-b);l+=lp*(a-l);r+=lp*(b-r);
    const vol=v*min(1,j*fast,(count-j)*release)/(1+j*(stab?.00019:.000006));
    synth[i]+=(l+r)*vol*.68;stereo[i]+=(l-r)*vol*.53
   }
  }
 }
 function tone(t,n,gate,style,v,from,pan=0){
  const key=style==='electric'||style==='glass',pluck=style==='arp',buzz=style==='cut'||style==='reed';
  const base=hz(n)/S,idx=round(S*t),count=round((gate+(key?.51:pluck?.105:.136))*S);
  const attack=1/(S*(key?.007:pluck?.002:buzz?.008:.022)),fall=1/(count-S*gate);
  let p=rnd(),l=0,vel=0,hi=0,a=0,b=0;
  let glide=from?(hz(from)/hz(n)-1):-.035;
  for(let j=0;j<count;j++){
   let x=j/S,i=idx+j>=N?idx+j-N:idx+j;
   const vibrato=.0045*min(1,x*4)*sin(x*TAU*(id===8?5.7:4.84));
   p+=base*(1+vibrato+glide);glide*=.9978;
   let y=0,d=0;
   if(key){
    let mod=style==='glass'?3.011:1.999;
    y=sin(p*TAU+(.35+2.35*exp(-x*16))*sin(p*TAU*mod))*.7+sin(p*TAU*.998)*.34+.23*sin(p*TAU*2.005);
    d=.34*sin(p*TAU*1.007)-.25*sin(p*TAU*.996);
    y*=exp(-x*(style==='glass'?2.2:3));
    if(id===6)y=.76*y+.46*sat(2.4*sin(TAU*p)+.53*sin(TAU*2.99*p))*exp(-x*2.78)
   }else{
    let raw=saw(p)+saw(p*.993)+saw(p*1.008)+.55*saw(p*.501);
    if(buzz)raw+=.72*sin(p*TAU+.7*sin(p*TAU*2))+.28*Math.sign(saw(p*1.003));
    const bright=pluck?.035+.235*exp(-x*18):buzz?.061+.21*exp(-x*12):.132+.15*exp(-x*7);
    hi=sat(raw*(buzz?1.88:1.16))-l-vel*(pluck?.66:.95);
    vel+=bright*hi;l+=bright*vel;
    y=(buzz?sat(l*1.83):l)+.22*sin(p*TAU);
    d=.31*(saw(p*.986)-saw(p*1.012));
    if(style==='anthem')y+=.48*saw(p*2.004);
    if(pluck)y*=exp(-x*9)
   }
   let envelope=v*min(1,j*attack,(count-j)*fall);
   a+=.43*((y+d)-a);b+=.43*((y-d)-b);
   keys[i]+=(a+b)*.5*envelope;stereo[i]+=((a-b)*.47+y*pan)*envelope
  }
 }
 // Distorted twin bass oscillators. A parallel clean low voice holds the groove
 // when a moving pair of filters opens up on the upper harmonics.
 function bassline(){
  let prev=-1,ph=0,phase2=0,sm=0,l=0,b=0,f=0,goal=0,level=0,amp=0,env=0,open=.3,sub=0;
  const drift=[0,.007,.012,.004,.009,.006,.011,.003,.008][id];
  for(let i=0;i<N;i++){
   const j=floor(i/(q*S));
   if(j!==prev){
    prev=j;let bar=floor(j/16),s=j%16,part=floor(bar/8);
    let digit=(part===4||part===5||bar%8===7?k.alt:k.bs)[s];
    let silent=bar>=24&&bar<28||bar===31&&s>=10||bar===55&&s>=12||bar===7&&s>=14;
    if(digit==='.'||silent)level=!silent&&s%4!==3?level*.68:0;
    else{
     let n=digit==='8'?12:digit==='a'?10:+digit;
     let root=k.key+k.roots[bar%8];
     if(root<29)root+=12;
     goal=hz(root+n)/S;if(!f)f=goal;
     level=n===12?.76:1;env=1;
    }
    open=(part===0?.76:part===2?.61:part===3?.52:1.1)+.21*sin(j*.185)
   }
   f+=(goal-f)*(dream?.0018:.0043);ph+=f;phase2+=f*(1+drift);
   sub+=f*(f*44100>76?.5:1);
   env*=.99978;amp+=(level-amp)*(level>amp?.009:.0019);
   let sweep=sin(i/S*(1.2+id*.24)),raw=saw(ph*2)+.79*saw(phase2*2)+.61*saw(ph*1.002)+.35*saw(phase2*3.997);
   raw+=.99*sin(ph*TAU*2+sin(phase2*TAU*3.002)*(.77+sweep*.6));
   let a=.012+open*(.014+(hard?.115:dream?.073:.097)*env);
   l+=a*b;b+=a*(sat(2.25*raw)-l-(club?.64:.81)*b);
   sm+=.13*(sat(1.85*l+.58*b)-sm);
   low[i]=(.52*sin(sub*TAU)+.19*sin(ph*TAU)+sm*.42)*amp;
  }
 }
 // Side-chained industrial tails and pitched steel percussion.
 const iron=smpl(1.8,t=>{
  let j=TAU*t*(id===6?168:115+id*5);
  return min(1,t*1400)*sat(.78*sin(j*1.001)*exp(-6.4*t)+.43*sin(j*3.072)*exp(-3*t)+.27*sin(j*7.13)*exp(-4*t)+.15*sin(j*9.109)*exp(-2.66*t)+.21*white()*exp(-t*67))
 });
 const rumble=smpl(.87,t=>{
  const a=t*TAU*[0,45,40,47,39,44,41,46,43][id];
  return sat((sin(a+.41*sin(a*2.1))+.71*sin(a*1.03)+.44*sin(a*3.02))*1.19)*min(1,9*t)*exp(-4.79*t)
 });
 function texture(bar,r){
  const start=bar*q*16;
  if(bar%2===0){
   let l=0,h=0,phase=rnd();
   const root=hz(r+12),step=round(start*S),duration=round(35*q*S);
   for(let n=0;n<duration;n++){
    const u=n/duration,i=(step+n)%N;
    phase+=root*(1-.0022*sin(u*TAU*3))/S;
    const w=.54*sin(TAU*phase+.66*sin(TAU*phase*1.5))+saw(phase*.996)+.34*saw(phase*1.503);
    l+=(w-l)*(.026+.037*u);h+=(l-h)*.045;
    const fog=sin(PI*u)*(.092+.063*sin(PI*u*4.1));
    synth[i]+=h*fog;stereo[i]+=.34*fog*(sin(phase*TAU*1.496)-sin(phase*TAU*1.509));
   }
  }
  const patterns=[[3,11],[2,13],[6,15],[3,7,14],[1,10],[6,9,15],[2,5,13],[3,11,14]];
  for(let j of patterns[id-1]){
   const t=start+j*q;
   if(bar%4===3||j===patterns[id-1][0]){
    mix(drums,iron,t,bar%4===3?.115:.077,.81+id*.022,8);
    mix(send,iron,t,.14,.81+id*.022,1);
    mix(stereo,iron,t+q*3,.04,1.22,3)
   }
  }
 }
 bassline();

 for(let bar=0;bar<bars;bar++){
  const g=floor(bar/8),b=bar%8,start=bar*16*q,fall=bar>=24&&bar<28,build=bar>=28&&bar<32,peak=g===1||g===4||g===5,end=b===7;
  const root=k.roots[b],r=k.key+root,maj=[-4,-2,1,3].includes(root);
  texture(bar,r); let chord=[r+12,r+19,r+(maj?28:27),r+26];
  if(dream&&maj)chord[3]=r+23;
  if(id===8||dream)chord.push(r+22);
  if(!club||fall||g===0||g===2||g===6)pad(start,chord,19*q,dream?.151:fall?.17:peak?.108:.134);
  if(!b)mix(air,wash,start,.55);
  if(end)airRise((bar-1)*16*q,q*31.7);
  const line=((b<4)!==(g===2||g===5)&&id!==4?k.a:id===4&&b<4?k.a:k.b)[b%4];
  for(let j=0;j<16;j++){
   const lastBar=bar===55||bar===31||bar===7;
   if(lastBar&&j>=13)break;
   let t=start+j*q+(j%2?(club?.012:dream?.017:.003):0);
   if(!fall){
    let pattern=bar%4===3&&id===5?'x..x..x.x..x..x.':id===7&&b%2?'x..x..x.x.x...x.':k.dr;
    if(pattern[j]==='x'&&(!build||bar<31&&j%8===0))punch(t,j%4?.68:1);
    if((id===2||id===6)&&b<4?j===8:j===4||j===12)hit(t+(id===5?.022:id===4?.002:.006),.96);
    else if(build&&j%(bar===31?1:bar===30?2:4)===0)hit(t,.27+(bar-28)*.14);
    else if((j===15||j===10)&&b%4===3)mix(drums,sn,t,.24,1.14,9);
    if(j%2===0||peak||club){
     const off=j%4===2,light=j%2;
     mix(air,hat,t,off?.245:light?.079:.144,.89+rnd()*.16,off?4:light?61:27)
    }
    if(end&&j>=9&&(j%2||j>=14))mix(drums,tom,t,.4,1.33-(j-9)*.117)
   }
   if(k.pulse.includes(j)&&!fall){
    if(club||hard&&g===2){
     const oct=bar%4===3&&j>=8?12:0;
     pad(t,[r+12+oct,r+19+oct,r+(maj?28:27)+oct],q*(j%4===2?2.7:1.65),club?.22:.16,true)
    }else{
     let ix=k.pulse.indexOf(j);
     const m=[0,7,12,maj?16:15,19,12,7,maj?16:15][(ix+(id===6?bar%3:0))%8];
     tone(t,r+12+m,1.58*q,'arp',id===6?.19:dark?.17:.119,0,(ix%2?.28:-.28))
    }
   }
   if(id===8&&(j===0||j===10)&&(!peak||g===4))tone(t,r+36+(j===0?0:7),q*6,'glass',.124,0,.12)
  }
  let prior=0;
  for(let [s,n,len] of line){
   if(g===6&&b>=4||build&&bar===31||bar===7&&s>=12||g===0&&bar<2&&s>9)continue;
   let pitch=k.key+12+n;
   if(fall||g===2&&dream){
    tone(start+s*q,pitch,q*len,'electric',.284,0,-.08);
   }else{
    let v=k.wave==='cut'?.25:k.wave==='glass'?.37:k.wave==='anthem'?.398:.316;
    tone(start+s*q,pitch,q*len*.97,k.wave,v,prior);
    if(peak&&!club)tone(start+s*q+.009,pitch+12,q*len*.94,'saw',.086,0,.09);
    if(g===4&&s===0)tone(start+s*q,pitch+7,q*len*.94,'glass',.11,0,-.18)
   }
   prior=pitch;
  }
 }


 // Offset feedback delays and a four-line stereo plate.
 let d1=buf(),d2=buf(),a=round(S*q*3),b=round(S*q*4.5),l=0,r=0,hpl=0,hpr=0;
 let plate=[1753,2153,2633,3467].map(n=>new Float32Array(n)),[p0,p1,p2,p3]=plate;
 const pcm=new Int16Array(N*2);let rms=0;
 for(let i=0;i<N;i++){
  const pv=duck[i],cut=1-pv*(club?.74:dream?.56:.69);
  const mid=synth[i]*(1-.43*pv)+keys[i]*(1-.22*pv),dry=drums[i]*.86+(low[i]*.94+fx[i])*cut+air[i]*.49+mid*.99;
  const wide=stereo[i]*(1-pv*.43);
  const z=keys[i]*.74+synth[i]*.43;
  l+=.28*((i>=a?d2[i-a]:0)-l);r+=.24*((i>=b?d1[i-b]:0)-r);
  d1[i]=z+wide*.35+l*.43;d2[i]=z-wide*.35+r*.46;
  const A=p0[i%1753],B=p1[i%2153],C=p2[i%2633],D=p3[i%3467];
  const feed=(id===5?.46:id===6?.38:.29)*mid+send[i]+.11*(l+r)+air[i]*.17;
  p0[i%1753]=feed+.362*(A+B+C+D);
  p1[i%2153]=feed-.367*(A-B+C-D);
  p2[i%2633]=feed+.358*(A+B-C-D);
  p3[i%3467]=feed-.36*(A-B-C+D);
  let ll=dry+wide+(l*.46+(A-C)*.32)*(1-.37*pv),rr=dry-wide+(r*.46+(B-D)*.32)*(1-.37*pv);
  hpl+=.0023*(ll-hpl);hpr+=.0023*(rr-hpr);
  const gain=27700*min(1,i/96,(N-i)/2468);
  ll=Math.tanh((ll-hpl)*1.28);rr=Math.tanh((rr-hpr)*1.28);
  rms+=ll*ll;pcm[2*i]=ll*gain;pcm[2*i+1]=rr*gain
 }
 let dest='blackout/0'+(id+1)+' - '+k.name+'.wav';
 console.log(dest,round(N/S),sqrt(rms/N).toFixed(3));write(dest,Buffer.from(pcm.buffer));
 let convert=(...args)=>cp.execFileSync(ffmpeg,['-hide_banner','-loglevel','error','-y','-i',dest,...args]);
 convert('-c:a','libmp3lame','-b:a','160k','-metadata','title='+k.name,'-metadata','album=Void Rush / Blackout','docs/music/blackout/'+id+'.mp3');
 convert('-ss',(8*16*q).toFixed(3),'-t','6','-ac','1','-ar','16000','blackout/sample'+id+'.wav')
}
fs.mkdirSync('blackout',{recursive:true});
const selected=process.argv.slice(2);
for (const id of selected.length?selected:[1,2,3,4,5,6,7,8])track(+id);
