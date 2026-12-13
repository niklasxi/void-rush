// Fluchtweg / 126 BPM / F minor. Drums and bass rig from the Sperrkreis sessions.
const {abs,sin,cos,min,max,exp,PI,tanh,round,floor,sqrt}=Math;
const SR=44100,bpm=126,B=120,q=60/bpm,bar=4*q,step=q/4,tau=PI*2;
const windows=process.argv.slice(2).map(w=>w.split(':').map(Number)),proof=windows.length>0;
if(!proof)windows.push([0,B]);
const nBars=windows.reduce((p,a)=>p+a[1],0),time=nBars*bar,edge=round(SR*time),N=edge+6*SR;
const buf=()=>new Float32Array(N);
const kick=buf(),duck=buf(),bass=buf(),fuzz=buf(),kit=buf(),sidekit=buf(),synth=buf(),wide=buf(),send=buf(),tape=buf();
const sat=x=>x/(1+abs(x)*.63),clamp=x=>max(0,min(1,x)),hz=n=>440*2**((n-69-.065)/12);
const saw=p=>2*(p-floor(p+.5)),s=x=>sin(tau*x);
function fade(t,a,b){let x=clamp((t-a)/(b-a));return x*x*(3-2*x)}
const win=(t,a,b,c,d)=>fade(t,a,b)*(1-fade(t,c,d));
let seed=376029;
function noise(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed/2147483648}
const samp=t=>round(t*SR);
function fire(at,len,fn){
 const first=samp(at),last=min(N,first+samp(len));
 for(let i=max(0,first);i<last;i++)fn(i,(i-first)/SR)
}
// Kick: short upper skin, clipped oscillator, low tail cut under the following pulse.
function bd(at,vol=1,thin=0){
 let lf=0,lo=0;
 fire(at,.48,(i,t)=>{
  const p=43.59*t+1.65*(1-exp(-t*37))+.182*(1-exp(-t*377))+.06;
  const x=s(p)*(.87+1.08*exp(-19*t))*exp(-5.84*t);
  const a=s(p*2-.094)*.137*exp(-13*t)+s(p*2.85+.22)*.16*exp(-58*t);
  const tip=(.51*s(1640*t+1.36*(1-exp(-630*t)))+.74*noise())*exp(-t*556);
  lf+=.716*(tanh(1.77*x+a+tip)-lf);
  lo+=.016*(lf-lo);
  kick[i]+=vol*(lf*(1-.35*thin)-lo*.87*thin)*clamp(t/.00045)*(1-fade(t,.31,.466));
 })
 fire(at-.003,.341,(i,t)=>{
  duck[i]=max(duck[i],vol*clamp(t/.003)*(1-fade(t,.025,.296))**1.45)
 })
}
// Multi-strike handclap over a short body. Early reflections printed separately.
function smack(at,v){
 let a=0,b=0,c=0,d=0,h=0,k=0;
 fire(at,.47,(i,t)=>{
  const n=noise(),m=noise();
  a+=.48*(n-a);b+=.124*(a-b);c+=.148*(n-c);d+=.061*(c-d);
  h+=.36*(m-h);k+=.128*(h-k);
  const e=t<.028?exp(-(t%.0094)*290):1.24*exp(-(t-.028)*34);
  const p=178*t+.462*(1-exp(-t*101));
  const crust=(a-b)*1.46+(c-d)*3.27;
  const cr=tanh(1.75*crust)*(.719*e+.34*exp(-t*11.05));
  const th=(.318*s(p)+.184*s(1.64*p+.12))*exp(-t*24);
  const tail=.526*tanh(4*(h-k))*exp(-t*12);
  const z=v*(cr+th+.57*tail)*clamp(t/.00053);
  kit[i]+=z;sidekit[i]+=tail*v*.42;send[i]+=.449*z
 })
}
function shaker(at,v,amt,pan){
 let a=0,b=0,p=0;const len=.045+.296*amt;
 fire(at,len,(i,t)=>{
  const x=noise()*.88+.21*s(7822*t+1.3*s(6231*t))+.13*s(5341*t+.72*s(9411*t));
  a+=.53*(x-a);b+=.502*(a-b);p+=.774*(x-a+.58*(a-b)-p);
  const z=p*v*clamp(t/.0014)*exp(-t/(.009+.081*amt))*(1-fade(t,len*.54,len));
  kit[i]+=z;sidekit[i]+=pan*z;send[i]+=z*.155
 })
}
function rim(at,v,n=60,pan=-.21){
 const f=hz(n);
 fire(at,.113,(i,t)=>{
  const p=f*t+.36*(1-exp(-226*t));
  const e=exp(-t*51);
  const a=(s(p*2.13)+s(p*3.4)*.68+s(p*1.173)*.47+noise()*.78);
  const z=v*tanh(1.41*a)*e*clamp(t/.00041);
  kit[i]+=z;sidekit[i]+=pan*z;send[i]+=z*.33
 })
}
// Two free-running VCOs, sub, and a resonant three-pole filter. The envelope opens twice per phrase.
function volt(at,n,len,v,cut,glide=0,edge=0){
 const f=hz(n),start=(at+3)*.361;
 let u=.071,vv=.103+.089*s(start),g=.028,a=0,b=0,c=0,d=0,h=0,hi=0,side=0;
 const closed=.71+.29*cut;
 fire(at,len+.043,(i,t)=>{
  const rel=max(0,t-len),amp=(1-exp(-t*421))*exp(-rel*110)*(1-fade(rel,.026,.043));
  const f0=f*(1+.119*exp(-t*192)+glide*exp(-t*33));
  u+=f0/SR;vv+=f0*1.0112/SR;g+=f0*.5/SR;
  const x=saw(u),y=saw(vv+.016*s(t*2.1)),sub=s(g);
  const a0=(x*.96+.61*y+.312*(x>-.12?1:-1)+.26*s(u+.089)+.138*saw(u*2));
  const freq=204+184*cut+cut*cut*328+(197+cut*1062)*exp(-t*(16.9-edge*8));
  const rate=1-exp(-tau*freq/SR);
  a+=rate*(sat(a0*2.28-1.922*c)-a);b+=rate*(a-b);c+=rate*(b-c);
  const r=tanh(2.94*c+.27*a+.21*sub);
  d+=.41*(r-d);h+=.0097*(d-h);
  const body=.669*sub+.357*s(2*g+.013);
  const z=(.974*d-.445*h+body*.761)*amp;
  bass[i]+=v*z*closed;
  side+=.129*(y-x-side);hi+=.05*(side-hi);
  fuzz[i]+=v*amp*(side-hi)*.235*cut
 })
}
// Railings. FM membrane, two inharmonic modes and a palm damping the head.
function pot(at,n,v,pan,open=0,dist=0){
 const f=hz(n);
 let h=0,lc=0;
 fire(at,.48+.34*open,(i,t)=>{
  const p=f*.9476*t+.867*(1-exp(-t*110))+1.486*(1-exp(-t*37.3));
  const contact=exp(-106*t),e=exp(-t*(20.8-5.67*open));
  const metal=s(1.528*p+.26*s(3.38*p)+.24);
  const a=s(p+(.14+.72*exp(-67*t))*metal)+.21*s(p*2.021+.032)+.081*s(p*3.771);
  const x=a*e+(.577*metal+.287*s(p*4.5))*exp(-t*39)+noise()*contact*.65;
  const level=tanh(1.45*x);
  lc+=(.217-.118*dist)*(level-lc);h+=.027*(lc-h);
  const y=v*(lc-h*.863)*clamp(t/.001);
  synth[i]+=y;wide[i]+=y*pan;send[i]+=y*(.449+.561*dist);tape[i]+=y*(.17+.18*open)
 })
}
// Metallic station wind. High harmonics beat against each other as if slowing down.
function tunnel(at,len,v,reverse=0){
 let a=0,b=0,c=0,d=0,h=0,p=0,w=0;
 fire(at,len,(i,t)=>{
  const j=t/len,fr=reverse?j:1-j;
  const u=fr*fr;
  const n=noise()*.72,m=noise()*.69;
  const g=.019+.24*u;
  a+=g*(n-a);b+=.044*(a-b);c+=.413*(n-c);d+=.144*(c-d);
  h+=.346*(m-h);w+=.117*(h-w);
  p+=(482.1+.73*s(t*.64)+126.8*u)/SR;
  const x=(a-b)*1.62+(c-d)*(.322+.33*u)+.127*s(p)*s(p*.501+.071)+.082*s(3.913*p)+.062*s(3.961*p);
  const z=v*(.132+.889*u)*clamp(t/.082)*clamp((len-t)/.088);
  synth[i]+=z*x;wide[i]+=z*((h-w)*.656+.124*s(3.90*p));send[i]+=z*x*.646
 })
}
// Narrow-band radio haze. Tilted saw strings, no external recordings.
function halo(at,n,len,v,slide,air=0,slow=0,pan=0){
 const f=hz(n),a0=noise(),a1=noise();
 let p=a0,r=a1,k=0,m=.22,z=.34;
 let a=0,b=0,c=0,hw=0,ha=0,hb=0,hc=0,d=0,dd=0;
 const tail=.42+.42*slow,att=.014+.28*slow;
 fire(at,len+tail,(i,t)=>{
  const bite=exp(-t*6.6);
  const env=(1-exp(-t/att))*exp(-max(0,t-len)*4.5/tail)*(1-fade(t,len+tail*.6,len+tail));
  const osc=s(t*.248+.067*at),vib=.00289*s(5.013*t+.315*osc);
  const speed=f*(1+.0421*slide*exp(-t*(7.16-4.9*slow))+vib+.0012*osc)/SR;
  p+=speed;r+=speed*(1.0059+.00264*osc);k+=speed*(.9927-.0012*osc);
  m+=speed*1.0123;z+=speed*.4924;
  const center=.423*saw(p)+.182*saw(z)+.21*s(p+.051)+.212*(saw(p*2+.117)>.36?1:-1);
  const l=center+.438*saw(r)+.253*saw(m)+.283*saw(k*2);
  const h=center+.438*saw(k)+.28*saw(r*2)+.246*saw(p-.127);
  const g=.189+.226*air+.083*bite+.075*s(t*.93+at/6);
  a+=g*(l-a);b+=g*(a-b);c+=.156*(b-c);
  ha+=g*(h-ha);hb+=g*(ha-hb);hc+=.156*(hb-hc);
  d+=.047*(c-d);dd+=.047*(hc-dd);
  const shade=.267+.341*air;
  const A=tanh(2.31*(b-.91*c+shade*(c-.92*d))),H=tanh(2.31*(hb-.91*hc+shade*(hc-.92*dd)));
  const gate=1-.239*max(0,s(t/q*4+.1))*(1-slow);
  const amp=v*env*gate;
  const middle=(A+H)*.5*amp;
  synth[i]+=middle;wide[i]+=amp*(A-H)*.501+middle*pan;send[i]+=middle*.789;tape[i]+=middle*.226
 })
}
// Resonant rotor, band-limited relay rattle and short bursts of motor whine.
function rotor(at,v,b,pan,coarse){
 let a=0,c=0,h=0,d=0,l=0,m=0,k=0,p=0;
 const start=at/q;
 fire(at,bar,(i,t)=>{
  const pos=t/step,x=pos-floor(pos),j=floor(pos)%16,u=t/bar;
  const ticks=[1,.27,.54,.87,.23,.7,.25,.5,.75,.32,.69,.8,.21,1,.6,.21][j];
  const pulse=exp(-x*3)*ticks,sw=.5+.5*s((u+b)*.316);
  p+=(130.24+2.67*sw+.63*s(start*.06+2*t))/SR;
  const n=noise(),nv=noise();
  const note=.264*s(p*2+.17*s(p*6))+.137*s(p*9+.31*s(3*p))+.105*s(p*9.111+.332)+.096*s(p*12.69);
  const wave=n*.41+.21*s(p*12)*noise()+.273*note;
  a+=.327*(wave-a);c+=.18*(a-c);h+=.047*(wave-h);d+=.011*(h-d);
  m+=.21*(nv-m);l+=.08*(m-l);
  const amp=v*clamp(t/.006)*clamp((bar-t)/.012);
  const y=amp*((a-c)*(.63+pulse*2.6)+(h-d)*(.21+coarse*.89)+note*(.38+.55*pulse)*coarse);
  synth[i]+=y;wide[i]+=pan*y+amp*(m-l)*.57;send[i]+=y*.61
 })
}
// Double-tracked comb through a clipped pair of moving formants.
// The second phrase opens the filter before the low line catches up.
function clampOrgan(at,n,len,v,bend,pan){
 const f=hz(n);
 let x=.07,y=.331,z=0,lo=0,hi=0,slew=0,h=0,mid=0,ring=0;
 fire(at,len+.28,(i,t)=>{
  const rel=max(0,t-len),bite=exp(-t*14),env=v*clamp(t/.004)*exp(-23*rel)*(1-fade(rel,.18,.28));
  const rate=f*(1+bend*exp(-19*t)+.0023*s(t*5.7))/SR;
  x+=rate;y+=rate*.991;z+=rate*1.013;
  const raw=saw(x+.044*s(2*y))+.71*saw(y+.086*s(z*3))+.48*saw(z*2)+.697*s(x*2+.13*s(y*4));
  const w=.063+.274*bite+.038*s(t*3.1+at);
  lo+=w*hi;hi+=w*(raw-lo-.39*hi);
  const a=.227+.041*s(5*t);
  mid+=a*ring;ring+=a*(raw-mid-.43*ring);
  slew+=.38*(tanh(1.48*lo+ring*.64+mid*.17)-slew);
  h+=.051*(slew-h);
  const sample=(slew-h)*env*(.73+.27*bite);
  synth[i]+=sample;wide[i]+=sample*pan;
  tape[i]+=.229*sample;send[i]+=.37*sample
 })
}
const cells=[
 [[0,0,1.3],[2,0,1.9],[5,7,.82],[6,0,2.38],[9,0,1.4],[11,0,1.64],[13,3,.81],[14,2,1.32]],
 [[0,0,1.22],[2,0,1.74],[4,0,.8],[5,7,.84],[6,0,2.31],[9,0,1.43],[11,-2,2.31],[14,-2,1.21]],
 [[0,0,1.4],[2,0,1.85],[5,7,.72],[6,0,1.62],[8,0,1.4],[10,0,.91],[11,0,1.73],[14,3,1.41]],
 [[0,0,1.18],[2,0,1.75],[5,-2,2.3],[8,-2,1.62],[10,1,1.84],[12,0,.9],[13,0,1.17],[15,-5,.82]]
];
const call=[
 [[0,72,5,-1.34],[7,68,1.9,.27],[10,70,3.8,-1]],
 [[2,65,6,1.37],[11,63,4,.85]],
 [[1,60,2.9,-1],[6,63,1.51,-.65],[9,65,5,-.87]],
 [[0,68,9.34,-1.3],[11,67,2.1,1],[14,63,1.8,.56]],
 [[0,72,5.75,-.78],[6.5,75,1.5,-.44],[10,77,5,-.83]],
 [[1,73,3.8,.83],[6,72,7.44,.45]],
 [[0,68,4.4,.31],[6,70,1.44,.25],[9,67,3.3,1.17]],
 [[0,65,3.51,-1],[5,60,4.46,1.39],[11,63,2.72,-.34]]
];
function midnight(b,t){
 const p=b%8,slot=b%4,turn=[7,23,39,47,63,79,95,103,111].includes(b);
 const intro=b<8,air=b>=48&&b<60||b>=96&&b<100||b>=112;
 const start=b>=56&&b<64||b>=100&&b<104;
 const rush=b>=64&&b<96,alts=b>=24&&b<40||rush&&b>=80||b>=104;
 const open=clamp(.24+.44*win(b,3,15,19,24)+.73*win(b,23,32,41,48)+.77*win(b,56,65,87,96)+.68*win(b,98,104,108,113)+.069*s(b/2.98));
 const low=alts?[0,0,0,-2,-4,-4,-2,-2][p]:0;
 const drop=turn&&p===7;
 rotor(t,intro||air?.138:.051,b,.251*s(b/4),air||intro?1:.6);
 if(b===0||b===48||b===112){
  tunnel(t,bar*5.83,.148);
  for(const [at,n,d,g,pan] of [[.06,53,4,.18,-.21],[.41,60,5.3,.12,.28],[2.25,63,3.3,.152,.11],[5,56,2.2,.154,-.33]]){
   halo(t+bar*at,n,bar*d,g,-.86,.13,1,pan)
  }
 }
 if(!air&&b>=4||b>=56&&b<60){
  const level=intro?.38+.132*(b-4):start?.4+.6*(b%8)/7:1;
  for(let [k,d,g] of cells[slot]){
   if(drop&&k>9||b===15&&k>10||intro&&k%2)continue;
   if(alts&&d===1)d=3;
   if(b>=64&&b<80&&k===5&&p%2===0)d=12;
   if(b%16===14&&k===11)d=7;
   const accent=k===2||k===6||k===11;
   const at=t+k*step+.004*(k%2);
   volt(at,41+low+d,g*step,level*(accent?1:.84),open*(accent?1.18:.82),d===7?-.18:d===2?.07:0,k===6?1:0);
   if((k===6||k===11&&p%2===0)&&!start&&(alts||b>=16&&b<24||b>=64&&b<72)){
    clampOrgan(at+.006,53+low+d,step*g,.185*level,-.095,k===6?-.18:.2)
   }
  }
  if(b>=8){
   for(let beat=0;beat<4;beat++){
    if(drop&&beat===3||b===63&&beat>=2||b===15&&beat===3||b<60&&air&&beat%2)continue;
    const at=t+q*beat;
    bd(at,level*(beat%2?.946:1),start?.61:0);
    if(beat%2&&!air)smack(at+.0025,(rush?.704:.639)*level);
    const hat=clamp(.12+open*.93);
    if(!air)shaker(at+2*step,.368*hat,p===6?.87:.5,beat%2?.217:-.077);
    if(beat===2||p%2||rush)shaker(at+step*3+.006,.139*hat,.05,-.3)
   }
   if(p===3||p===6)rim(t+step*7,.117,53,.24);
   if(p===7&&!drop)bd(t+step*15,.51,.56);
   if(drop&&b!==63)for(const k of [10,12,13,14])rim(t+step*k,.149,63-(k-10)*1.5,.23*s(k/6));
  }
 }
 if(intro||air||p%2||b>=24){
  for(const k of [1,4,7,10,14]){
   if(k===4&&p%2===0||turn&&k>=10||b===119&&k>4)continue;
   const pitch=k===14?65:k===4?68:k===7?58:60;
   pot(t+step*k+.004*(k%2),pitch+low,(air?.251:.135)*(k===7?1.27:.86),k%2?-.31:.27,k===7?.74:.18,air?1:.28)
  }
 }
 if(b>=16&&b<24||b>=40&&b<48||b>=64&&b<72||b>=104&&b<112){
  for(const [k,n] of (p%2?[[2,65],[6,63],[11,60]]:[[2,53],[6,65],[9,68],[13,63]])){
   if(turn&&k>7)break;
   clampOrgan(t+k*step+.006,n+low,step*(k===6?2.36:1.04),.29,-.084,k===6?.153:-.21)
  }
 }
 if([10,13,20,22,32,36,52,98,114].includes(b)){
  halo(t+.77*q,p%2?65:72,q*1.39,.166,-1,.46,.39,-.06);
  halo(t+2.52*q,68,q*.83,.139,.76,.53,.27,.11)
 }
 if(b>=24&&b<40||b>=56&&b<64||b>=72&&b<96||b>=104&&b<112){
  const crest=b>=80&&b<96;
  for(const [k,n,g,slide] of call[p]){
   if(turn&&k>5||start&&k>9||b<32&&p%2)continue;
   const note=n+(start?-12:0),at=t+step*k;
   halo(at,note,g*step,start?.23:crest?.325:.243,slide,crest?.86:.52,start?.63:.167,-.09);
   if(crest&&g>3)halo(at+.017,note-12,g*step,.158,slide*.7,.34,.33,.31);
   if(b>=88&&g>4)halo(at+.013,note+12,g*step*.74,.08,slide*.23,.49,.51,-.29)
  }
 }
 if(turn||[15,31,55,71,87].includes(b)){
  const duration=turn?1.84:.93;
  tunnel(t+bar-duration,duration,turn?.18:.104,true);tunnel(t+bar,bar*1.23,.131)
 }
}
let p=0;
for(const [start,count] of windows)for(let b=start;b<start+count;b++)midnight(b,bar*p++);


const out=new Float32Array(2*N);
function consoleMix(){
 const rv=[1427,1783,2161,2671,3253,3701,4311,4951].map(n=>new Float32Array(n));
 const l=rv.map(a=>a.length),f=new Float64Array(8);
 const xL=new Float32Array(samp(q*.747)),xR=new Float32Array(samp(q*1.013));
 let dl=0,dr=0,hl=0,hr=0,lpf=0,hpf=0,ml=0,mr=0,filterL=0,filterR=0,env=0;
 for(let i=0;i<N;i++){
  const t=i/SR,key=duck[i],d=1-.612*key;
  const left=i%xL.length,right=i%xR.length;
  dl+=.31*(xL[left]-dl);dr+=.305*(xR[right]-dr);
  hl+=.0253*(dl-hl);hr+=.023*(dr-hr);
  const a=dl-hl,c=dr-hr;
  xL[left]=tape[i]+.558*c;xR[right]=.278*tape[i]+.665*a;
  const v=send[i]+.293*(a+c);
  lpf+=.435*(v-lpf);hpf+=.025*(lpf-hpf);
  const sig=lpf-hpf;
  let sum=0;
  for(let n=0;n<8;n++){
   f[n]+=.423*(rv[n][i%l[n]]-f[n]);sum+=f[n]
  }
  for(let n=0;n<8;n++)rv[n][i%l[n]]=sig*(n%2?1:-1)+.837*(sum*.25-f[(n+1)&7]);
  const wetL=(f[0]+f[2]-f[3]+f[5]-f[6])*.172+a;
  const wetR=(f[1]+f[3]-f[4]+f[6]-f[7])*.172+c;
  const low=.803*kick[i]+bass[i]*.817*(1-.75*key);
  const mid=low+kit[i]*.792+synth[i]*d;
  const stereo=fuzz[i]*d*1.336+sidekit[i]*.927+wide[i]*d*1.217;
  const ch=.163*(wetL-wetR);let L=mid+stereo+(wetL+ch)*(1-.365*key),R=mid-stereo+(wetR-ch)*(1-.365*key);
  ml+=.00216*(L-ml);mr+=.00216*(R-mr);L-=ml;R-=mr;
  filterL+=.908*(L-filterL);filterR+=.908*(R-filterR);
  const pk=max(abs(filterL),abs(filterR));env+=(pk-env)*(pk>env?.00234:.000121);
  const gain=1.092/(1+.424*max(0,env-.62)),mv=.943*clamp(i/573)*(1-fade(t,time-.547,time+5.995));
  out[2*i]=mv*tanh(filterL*gain);out[2*i+1]=mv*tanh(filterR*gain)
 }
}
consoleMix();
require('./master.cjs')(out,edge,'Fluchtweg',126,proof,-11.9);
