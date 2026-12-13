// Fernlicht / 102 BPM / C sharp minor. Synth voices from the Nachbild sessions.
const {abs,PI,exp,min,max,floor,round,sin,cos,sqrt,tanh}=Math;
const SR=44100,q=60/102,bar=4*q,step=q/4,tau=PI*2;
const proof=process.argv.includes('proof');
const ranges=proof?[[0,3],[8,4],[16,5],[48,3],[68,4]]:[[0,96]];
const duration=ranges.reduce((a,b)=>a+b[1],0)*bar,edge=round(SR*duration),N=edge+6*SR;
const buf=()=>new Float32Array(N);
const lead=buf(),wide=buf(),mist=buf(),side=buf(),bottom=buf(),kit=buf(),kitSide=buf(),verb=buf(),echo=buf(),key=buf();
const s=x=>sin(tau*x),ramp=x=>max(0,min(1,x)),hz=n=>440*2**((n-69-.124)/12);
const saw=p=>2*(p-floor(p))-1,soft=x=>x*(1+.053*abs(x))/(1+.69*abs(x));
function fade(t,a,b){let v=ramp((t-a)/(b-a));return v*v*(3-2*v)}
function wave(t,a,b,c,d){return fade(t,a,b)*(1-fade(t,c,d))}
let seed=412955;
const R=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296},no=()=>2*R()-1;
function event(at,seconds,fn){
 const a=round(at*SR),n=min(N-a,round(seconds*SR));
 for(let k=0;k<n;k++)if(k+a>=0)fn(k+a,k/SR,k)
}
function sample(seconds,fn){return Float32Array.from({length:round(SR*seconds)},(_,i)=>fn(i/SR,i))}
function hit(at,buf,amp,rate=1,extra=0,pan=0,space=0,duck=0){
 const a=round(at*SR),decay=exp(-extra/SR);
 for(let k=a,i=0;k<N&&i<buf.length-1;k++,i+=rate,amp*=decay){
  if(k<0)continue;
  const n=floor(i),v=amp*(buf[n]+(i-n)*(buf[n+1]-buf[n]));
  kit[k]+=v;kitSide[k]+=v*pan;verb[k]+=v*space
 }
 if(duck>0)event(at-.005,q,(i,t)=>{key[i]=max(key[i],duck*min(1,t*185)*1/(1+(t/.138)**2.4))})
}
// An acoustically short click into a round, slightly flat F thud.
let l=0,h=0,j=0;
const thump=sample(.7,t=>{
 const p=t*46+1.23*(1-exp(-t*39))+.158*(1-exp(-t*440))-.36*fade(t,0,.37);
 const a=no();h+=.46*(a-h);
 const z=s(p)+.185*s(2*p-.15)*exp(-t*24)+.041*s(3*p)*exp(-t*10);
 return min(1,t*2100)*(.74*tanh(z*1.63)*exp(-t*9.7)+.30*z*exp(-t*9)+(.18*h+.04*s(t*1700))*exp(-t*206))
});
const back=sample(.73,t=>{
 const x=no();h+=.87*(x-h);l+=.41*(h-l);j+=.138*(l-j);
 const puff=1.36*(h-l)+.51*(l-j)+.39*(x-h);
 const p=181*t+.376*(1-exp(-t*97));
 const tone=(s(p)+.44*s(p*1.68+.21)+.16*s(p*2.68))*exp(-t*28);
 return min(1,2700*t)*(.32*tone+.91*tanh(1.9*puff)*exp(-t*17.4))
});
function clap(){
 let a=0,b=0,d=0;
 return sample(.69,t=>{
  let x=no();a+=.56*(x-a);b+=.32*(a-b);d+=.135*(b-d);
  let v=t<.028?exp(-293*(t%.0092)):exp(-20*(t-.028));
  return min(1,1800*t)*((a-b)*1.7+(b-d)*1.1)*v
 })
}
const c1=clap(),c2=clap();
const iron=sample(.82,t=>{
 let x=no();h+=.75*(x-h);l+=.44*(h-l);
 let z=s(4202*t)*s(7831*t)+.64*s(6354*t)*s(9176*t);
 return (.24*(h-l)+1.2*(x-h)+z*.059)*exp(-9.7*t)*min(1,t*2900)
});
const grain=sample(.51,t=>{
 let x=no();h+=.84*(x-h);l+=.37*(h-l);
 return (h-l+.56*(x-h))*exp(-t*24)*min(1,t*144)
});
const knock=sample(.48,t=>{
 let z=no();h+=.42*(z-h);l+=.16*(h-l);
 return ((s(439*t)+.45*s(652*t)+.35*s(1032*t))*.42*exp(-58*t)+(h-l)*exp(-36*t))*min(1,t*3200)
});
function bassNote(at,n,len,vol,open,from){
 let f=hz(n)/SR,a=0,d=.172,e=.403,lp=0,bp=0,out=0;
 let bend=2**((from-n)/12)-1;
 event(at,len+.105,(i,t)=>{
  const w=f*(1+.024*exp(-75*t)+.0023*s(at*.6+t*.43)+bend);
  bend*=.99863;a+=w;d+=w*1.993;e+=w*2.013;
  const tr=exp(-t*14.4),cu=.021+.023*open+(.04+.12*open)*tr;
  const z=saw(2*a+.13)+.6*saw(d)+.48*saw(e)+.32*saw(a*4+.4)+.48*s(a+.1);
  lp+=cu*bp;bp+=cu*(z-lp-.91*bp);
  out+=.179*(soft(1.7*lp+.67*bp)-out);
  const env=vol*min(1,t/.008)*(1-fade(t,len,len+.104))*(.8+.2*tr);
  bottom[i]+=(.463*s(a)+.11*s(a*2+.032)+.052*s(a*3+.18)+.306*out)*env;
 })
}
function glass(at,n,gate,vel,op,pan,send){
 const f=hz(n)/SR,drip=no()*.0015;
 let a=.032,b=.094,d=.173,e=.4,l=0,m=0,v=0,u=0,k=0,p=0,dc=0;
 const tail=.42+.17*(1-op);
 event(at,gate+tail,(i,t)=>{
  const bend=1+.0035*s((at+t)*.46)+.00065*s(5.1*t)+drip+.011*exp(-94*t);
  a+=f*bend;b+=f*(.9934*bend);d+=f*(1.0062*bend);e+=f*2.012*bend;
  const tr=exp(-t*15),ex=exp(-t*6.9);
  const wire=x=>.68*s(x+.047*ex*s(3.007*x))+.31*s(2*x+.093)+.26*s(3.002*x+.013)+.15*s(4.005*x+.14)+(.094+.203*ex)*s(6.014*x);
  const one=wire(a),two=wire(b),three=wire(d);
  const bark=(.41+.36*op)*(saw(a+.23)+.6*saw(b+.19)+.52*saw(d+.11)+.57*saw(e+.13));
  const chime=.14*s(5.013*b)+.17*s(7.041*d)+.09*s(9.12*a)+.11*s(11.04*b);
  const dry=.57*one+.31*two+.28*three;
  const raw=soft(dry*1.36+bark+chime*(.72+op+tr*1.99)+no()*.113*exp(-81*t));
  const cf=.082+.076*op+(.126+.217*op)*ex;
  l+=cf*v;v+=cf*(raw-l-v*(1.03-.32*op));
  const pk=.185+.149*op+.066*tr;
  m+=pk*u;u+=pk*(raw-m-.49*u);
  const ff=.12+.31*op+.136*ex;
  const tone=.48*l+.35*dry+(.085+.247*op)*u+.17*raw+.11*chime*op+.12*s(e);
  k+=ff*(tone-k);p+=ff*(k-p);dc+=.025*(p-dc);
  const env=vel*min(1,t/.008)*exp(-t*2.26)*(.709+.291*ex)*(1-fade(t,gate,gate+tail));
  const out=(p-.52*dc)*env;
  lead[i]+=out;wide[i]+=out*pan+.166*(two-three)*env;
  verb[i]+=out*(.285+.212*send);
  echo[i]+=out*(.135+.235*send)
 })
}
function choir(at,n,len,gain,pan,bright,focus=false,slide=0,attack=.68){
 const f=hz(n)/SR,tail=focus?.71:2.08;
 let l=0,h=0,r=0,k=0,v=0,m=0,dc=0,a=R(),b=R(),d=R(),e=R(),j=R(),dr=R(),ch=R(),bend=2**(slide/12)-1;
 event(at,len+tail,(i,t)=>{
  const u=t+at;
  const wow=.0026*s(.41*u+dr)+.00085*s(.8*t)+.0007*s(3.47*u);
  const vib=(focus?.0042:.0018)*s(4.79*t+ch)*ramp(t*1.6);
  const speed=f*(1+wow+vib+bend);
  bend*=.99939;
  a+=speed;b+=speed*(focus?.9932:.9891);d+=speed*(focus?1.0057:1.0091);
  e+=speed*1.997;j+=speed*2.013;
  const body=.65*saw(a)+.328*s(a+.426)+.21*saw(e)+.086*no();
  const g=focus?.37:.64;
  const rawL=body+g*saw(b)+.236*saw(j)+.137*s(b+.413);
  const rawR=body+g*saw(d)+.217*saw(j+.18)+.142*s(d+.427);
  const cf=.05+bright*(focus?.242:.166)+.023*s(u*.47+dr);
  l+=cf*(rawL-l);h+=cf*(l-h);r+=cf*(rawR-r);k+=cf*(r-k);
  const voice=(h+k)*.5;
  const fc=.117+.152*bright;
  m+=fc*v;v+=fc*(voice-m-v*.73);
  dc+=.0215*(voice-dc);
  const env=gain*fade(t,0,attack)*(1-fade(t,len,len+tail))*(.944+.056*s(.86*u+ch));
  const out=env*(voice-.48*dc+(focus?.398:.13)*v);
  mist[i]+=out;side[i]+=env*(h-k)*.49+pan*out;
  verb[i]+=out*(focus?.46:.284);echo[i]+=out*(focus?.238:.033)
 })
}
function sweep(at,len,vel,backwards){
 let a=0,b=0,d=0,f=0;
 event(at,len,(i,t)=>{
  const u=backwards?t/len:1-t/len;
  const z=no(),q=no(),cf=.019+.331*u*u;
  a+=cf*(z-a);b+=.023*(a-b);d+=cf*(q-d);f+=.023*(d-f);
  const env=vel*u**2.5*min(1,t*16,(len-t)*22);
  mist[i]+=env*(a-b+d-f);side[i]+=env*.72*(a-b-d+f);verb[i]+=env*(a-b)
 })
}
// Notes suspended behind the drums. Two slowly diverging tines and an
// inharmonic strike, occasionally reading the envelope in reverse.
function tine(at,n,level,pan,reverse=false){
 const f=hz(n)/SR;
 let a=.153,b=.113,d=.247,p=.62,g=0;
 const tail=reverse?1.56:3.26;
 event(at,tail,(i,t)=>{
  const u=reverse?tail-t:t;
  const rate=f*(1+.003*s(.36*at+t*.69)+.0018*s(4.62*t)+.002*exp(-u*20));
  a+=rate;b+=rate*.9956;d+=rate*1.0049;p+=rate*1.9941;
  const bite=exp(-4*u);
  const x=.54*s(a+(.014+.134*bite)*s(p))+.354*s(b)+.306*s(d)
   +.313*s(p+.021*s(3*a))+.213*s(3.008*b)*exp(-1.5*u)
   +(.071*s(5.11*d)+.064*s(7.02*a)+.11*s(4.09*b))*bite;
  g+=.36*(x-g);
  const e=level*fade(u,0,reverse?.137:.016)*(1-fade(u,tail-.9,tail))*exp(-1.37*u);
  mist[i]+=g*e;side[i]+=(g*pan+(s(b)-s(d))*.18)*e;
  verb[i]+=g*e*.72;echo[i]+=g*e*.41
 })
}
// FERNLICHT. Sixteen bars of sodium light, every second pass takes the
// long road back to C sharp. Pitches are MIDI, the grid is in sixteenths.
const sky=[
 [37,49,56,59,63,64], [33,52,56,59,61,64],
 [40,47,54,56,59,63], [35,47,54,59,61,63],
 [37,49,52,56,59,63], [33,45,52,56,61,64],
 [30,49,54,57,61,68], [32,47,51,56,59,63]
];
const piano=[
 [[0,68,4],[5,64,3],[8,63,4],[14,59,2]],
 [[2,61,4],[7,56,3],[11,59,3],[14,63,1]],
 [[0,64,6],[7,61,2],[10,59,4]],
 [[3,56,4],[7,59,2],[10,61,5]],
 [[0,68,5],[6,64,4],[11,63,2],[14,59,2]],
 [[2,66,6],[10,64,2],[13,63,3]],
 [[0,61,5],[7,59,3],[11,54,3]],
 [[2,56,4],[8,59,3],[12,63,3],[15,66,1]]
];
const refrain=[
 [[1.52,76,3.8,-1],[6,75,1.3,1]],
 [[.19,73,3.1,2],[4,71,2.4,1]],
 [[.73,68,4.7,-2],[6.46,71,1.39,-1]],
 [[0,71,2.12,1],[2.5,66,2.21,1],[5,68,1.8,-2]],
 [[0,73,2.61,-2],[3,75,.8,-2],[4.5,76,3.1,-1]],
 [[0,80,2.7,-1],[3,76,1.3,1],[5.53,73,1.91,2]],
 [[.5,69,2.92,-2],[4,68,2.17,1],[6.51,66,1.52,0]],
 [[.18,63,2.7,1],[3,66,1.38,-1],[5,68,2.44,-1]]
];
// Detuned damped piano. A second key rattles sympathetically in the side channel.
function felt(at,n,level,pan){
 const f=hz(n);
 let lp=0,body=0;
 event(at,4.7,(i,t)=>{
  const x=f*t+.009*s(.63*(t+at)),g=exp(-2.2*t);
  const a=s(x+.08*s(x*2.013)*g)+.53*s(2.003*x+.1)*g+.22*s(3.008*x)*g;
  const b=s(x*1.0037+.065)+.29*s(4.022*x)*g;
  lp+=.132*((a+b)*.49-lp+.16*exp(-19*t)*no());
  body+=.035*(lp-body);
  const env=level*(1-exp(-t*136))*(exp(-.85*t)*.56+.44*g)*(1-fade(t,3.1,4.69));
  const v=env*(lp-.24*body);
  mist[i]+=v;side[i]+=pan*v+.21*env*(a-b);verb[i]+=.65*v;echo[i]+=.17*v
 })
}
function tyres(b,t,drive,soft){
 const turn=[15,31,43,59,75,87].includes(b);
 if(b<4||b>=88||soft&&b<56)return;
 const punch=(.68+.29*drive)*(b>=56&&b<60?.59:1);
 for(let k=0;k<16;k++){
  if(turn&&k>=11)continue;
  const at=t+k*step+(k%2?.009:0)+no()*.0015;
  if(k%4===0&&(!(b<8||soft)||k%8===0))hit(at,thump,punch*(k%8===0?1:.91),.937,0,0,.022,punch);
  if(k%8===4&&b>=8&&!soft){
   hit(at+.006,back,.414,.91,1.5,0,.143);
   hit(at-.009,c1,.231,1.08,0,-.27,.23);
   hit(at+.011,c2,.259,.94,0,.27,.25)
  }
  if(k%4===2||k===9||k===15&&b%2){
   hit(at,grain,(k%2?.17:.32)*drive,.88+.14*R(),k%2?7:1,k%2?-.24:.12,.19);
   if(k%4===2&&b>=16)hit(at+.006,iron,.26*drive,.87,k===14?0:5,-.177,.09)
  }
  if(b%4===3&&[3,6,13].includes(k)||k===11&&b%4===1)hit(at,knock,.149*(.63+drive),.64+.042*no(),0,.38*no(),.39)
 }
}
function scoreBar(b,t){
 const hollow=b>=44&&b<60,ending=b>=88,bridge=b>=44&&b<56;
 const drive=wave(b,3,18,37,44)+wave(b,54,65,80,90);
 const chord=sky[floor(b%16/2)],root=chord[0],p=b%8;
 const breath=.17+.46*drive+.12*s(b/14);
 tyres(b,t,drive,hollow);
 if(!(b%2)){
  chord.slice(1).forEach((n,j)=>{
   choir(t+.062*j,n,bar*2-.38,(hollow?.149:.097)*(j>2?.88:1),j%2?.25:-.3,breath,false,0,.92+R()*.55)
  });
  if(b<8||hollow||ending)felt(t+.012,chord[3],.19,-.24);
  if(b%8===0||hollow||ending)felt(t+q*1.5,chord[5]+12,.166,.29);
 }
 if(b>=4&&b<88&&!bridge){
  const steps=b%2?[[0,3.88,0],[5,1.77,0],[8,1.4,12],[10,3.67,0],[14,1.34,7]]:
   [[0,2.64,0],[3,2.25,0],[7,2.69,0],[11,1.44,12],[13,2.5,0]];
  if(hollow||b<8)bassNote(t,root,bar-.06,.66,.041,root);
  else for(const [k,length,x] of steps){
   if(b%4===3&&k>12||b===43&&k>6)continue;
   const r=root+x;
   bassNote(t+k*step+.004*(k%2),r,length*step,(x?.43:.94)*(.71+.34*drive),breath,k===3?r+1:r)
  }
 }
 if(!bridge||b>=52)for(const [k,n,len] of piano[p]){
  if((b<3||ending||hollow)&&k>=10||b===95&&k>2)continue;
  const alt=b%16>=12,m=alt?(p===6&&n===59?57:p===7&&n===66?63:n):n;
  const v=(.33+.047*drive)*(k===0?1.12:k>=10?.78:.99);
  const at=t+step*k+.006*(k%2)+.002*no();
  glass(at,m,len*step,v,breath,k===0?.12:-.105,k>10?1.17:.66);
  if((b>=24&&b<32||b>=60&&b<76)&&k<6)glass(at+.035,m+12,1.48*step,.098,.26,-.34,.9)
 }
 if(!(b%2)&&(b>=16&&b<44||b>=60&&b<88)){
  const reply=b>=60,part=floor(b%16/2);
  for(let [k,n,len,slide] of refrain[part]){
   if(b>=40&&b<44&&k>3||b>=84&&k>4)continue;
   if(reply&&b>=76)n-=12;
   choir(t+k*q,n,len*q,.243,.092,.34+drive*.21,true,slide,.126);
   if(reply&&b<76&&len>2)choir(t+k*q+.086,n-12,len*q,.109,-.241,.22,true,slide*.5,.34)
  }
 }
 if(b<8||hollow||b%8===7||ending){
  const n=chord[4]+12;
  if(b%2===0)tine(t+.12,n,.156,.29);
  if(b%4===3&&b!==95)tine(t+bar-1.54,n,.137,-.28,true);
  if(hollow){felt(t+.018,root+12,.28,-.07);felt(t+step*7,chord[5]+12,.158,.31)}
 }
 if([4,8,16,32,44,56,60,76,88].includes(b)){
  sweep(t-bar*.87,bar*.87,.061,true);sweep(t,bar*1.37,.056,false)
 }
}
let frame=0;
for(const [start,count] of ranges)for(let k=0;k<count;k++)scoreBar(start+k,(frame++)*bar);


const delay=new Float32Array(SR),delayR=new Float32Array(SR);
const [a1,a2,a3,a4]=[2027,2441,2837,3907].map(n=>new Float32Array(n));
const output=new Float32Array(N*2);
const taps=[[.017,.19],[.036,-.168],[.063,-.149],[.083,.136],[.146,-.113],[.17,.142],[.188,.144],[.208,-.111]].map(([t,v])=>[round(SR*t),v]);
function read(buf,p){
 if(p<=0)return 0;
 const j=floor(p);return buf[j]+(p-j)*(buf[j+1]-buf[j])
}
{
let a=0,b=0,d=0,e=0,l=0,r=0,h=0,k=0,z=0,w=0,hpf=0,hpr=0,env=0,noise1=0,noise2=0,low=0;
for(let i=0;i<N;i++){
 const t=i/SR;
 const left=read(lead,i-646-101*s(t*.517))*.355+read(lead,i-1120+75*s(t*.757+.19))*.24;
 const right=read(lead,i-704+88*s(t*.517))*.349+read(lead,i-1240-69*s(t*.822+.51))*.237;
 const ln=(SR+i-round(.75*q*SR+30*s(t*.47)))%SR;
 const rn=(SR+i-round(q*SR+33*s(.37*t)))%SR;
 h+=.236*(delayR[ln]-h);k+=.222*(delay[rn]-k);
 z+=.032*(h-z);w+=.031*(k-w);
 const tapL=h-.83*z,tapR=k-.84*w;
 delay[i%SR]=echo[i]+tapL*.486;delayR[i%SR]=echo[i]+tapR*.446;
 a+=.327*(a1[i%2027]-a);b+=.32*(a2[i%2441]-b);
 d+=.318*(a3[i%2837]-d);e+=.335*(a4[i%3907]-e);
 const send=verb[i]+.27*(tapL+tapR)+.068*(left+right);
 low+=.013*(send-low);
 const rev=send-.762*low;
 a1[i%2027]=rev+.439*(a+b+d+e);a2[i%2441]=rev-.443*(a-b+d-e);
 a3[i%2837]=rev+.447*(a+b-d-e);a4[i%3907]=rev-.44*(a-b-d+e);
 let fL=tapL*.96+(a-d)*.61,fR=tapR*.97+(b-e)*.61;
 for(const [n,g] of taps){
  if(i>=n){if(g>=0)fL+=verb[i-n]*g;else fR-=verb[i-n]*g}
 }
 noise1+=.107*(no()-noise1);noise2+=.12*(no()-noise2);
 const air=.0041+.0046*(1-abs(s(t*.074)));
 const duck=key[i],pulse=1-.349*duck,room=1-.263*duck;
 const mid=kit[i]*.842+bottom[i]*.786*(1-.662*duck)+lead[i]*pulse+mist[i]*.972*room;
 const diff=kitSide[i]*.85+side[i]*room+wide[i]*pulse;
 let L=mid+diff+left*pulse+fL*room+air*noise1;
 let R=mid-diff+right*pulse+fR*room+air*noise2;
 hpf+=.00265*(L-hpf);hpr+=.00265*(R-hpr);
 L-=hpf;R-=hpr;
 const pk=max(abs(L),abs(R));
 env+=(pk-env)*(pk>env?.00234:.000106);
 const gain=1.163/(1+.59*max(0,env-.38));
 l+=.85*(L-l);r+=.85*(R-r);
 const v=.923*min(1,i/297)*(1-fade(t,duration-.87,duration+5.999));
 output[i*2]=v*tanh(l*gain);
 output[i*2+1]=v*tanh(r*gain)
}
}
require('./master.cjs')(output,edge,'Fernlicht',102,proof,-13.1);
