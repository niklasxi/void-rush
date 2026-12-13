// VOID RUSH  /  canvas, typography and state
const screenEl=document.querySelector('canvas'), ctx=screenEl.getContext('2d',{alpha:false}),cover=document.querySelector('#skyline');
const surface=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
let c=ctx,W=1280,H=720,px=1,vw=512,vh=288,rotate=false;
const scene=surface(512,288),ink='#08071d',white='#fffcf0',aqua='#38f8f2',pink='#ff1d61',gold='#ffd132',lilac='#c2b9e8';
const TAU=Math.PI*2,{sin,cos,hypot,atan2,round,floor,max,min,abs,random,sqrt}=Math;
const clamp=(v,l,h)=>max(l,min(h,v)),pick=a=>a[floor(random()*a.length)],rand=(a,b)=>a+random()*(b-a);
const prng=seed=>()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296};
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y),angle=(a,b)=>atan2(b.y-a.y,b.x-a.x);
const pad=(n,k=2)=>('00000000'+n).slice(-k);
function clock(t){return pad(floor(t/60))+':'+pad(floor(t)%60)+'.'+pad(floor(t*100)%100)}
let T=0,mode='menu',choice=0,chapter=0,hero,level,enemies=[],drops=[],fx=[],pools=[],shots=[],bodies=[],trails=[],floaters=[];
let cam={x:0,y:0},elapsed=0,combo=0,bestCombo=0,meter=0,score=0,delay=0,shock=0,freeze=0,flash=0,sting=0;
let fromPause=false,started=false,touchMode=matchMedia('(pointer:coarse)').matches;
const ptr={x:790,y:340,l:false,r:false,inside:false},keys={},sticks={move:null,aim:null},buttons=[];
const fresh=()=>({open:0,met:0,picked:0,sent:0,tapes:0,station:0,credits:30,bonus:0,defeated:[],won:false,played:false});
let data={volume:7,sfx:7,voices:8,captions:true,privateRooms:1,mute:false,blood:2,shake:1,armor:0,rain:1,run:fresh()};
const storageKey='voidrush.veyra.voice-preview.1';
try{Object.assign(data,JSON.parse(localStorage.getItem(storageKey)||localStorage.getItem('voidrush.veyra.1')||'{}'))}catch{}
let run=data.run;
function save(){try{localStorage.setItem(storageKey,JSON.stringify(data))}catch{}}
function resize(){
 let a=innerWidth,b=innerHeight;rotate=b>a;
 H=720;W=round(H*(rotate?b/a:a/b));
 const ratio=min(2,devicePixelRatio||1,2400/max(a,b));
 screenEl.width=round(a*ratio);screenEl.height=round(b*ratio);
 px=(rotate?screenEl.width:screenEl.height)/H;
 vw=scene.width=round(W/2.5);vh=scene.height=288;
 ctx.imageSmoothingEnabled=false;
}
resize();window.addEventListener('resize',resize);
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))}
function line(x,y,x2,y2,col,l=1){c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=col;c.lineWidth=l;c.stroke()}
function circ(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function poly(pts,col){c.fillStyle=col;c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fill()}
function glow(x,y,r,col,alpha=1){
 c.save();c.globalAlpha*=alpha;c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');rect(x-r,y-r,r*2,r*2,g);c.restore();
}
const chars={
 A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
 0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[30,1,1,14,16,16,31],3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,1,14],
 '!':[4,4,4,4,4,0,4],'.':[0,0,0,0,0,0,4],',':[0,0,0,0,0,4,8],':':[0,4,4,0,4,4,0],'/':[1,1,2,4,8,16,16],'-':[0,0,0,31,0,0,0],'+':[0,4,4,31,4,4,0],'>':[16,8,4,2,4,8,16],'<':[1,2,4,8,4,2,1],"'":[4,4,8],'%':[25,25,2,4,8,19,19],'?':[14,17,1,6,4,0,4],'#':[10,10,31,10,31,10,10], '↑':[4,14,31,4,4,4,4],'↓':[4,4,4,4,31,14,4],'∞':[0,0,10,21,10]
};
const fontCache=new Map();
function label(txt,x,y,s,col=white,align='left',bold=.25,gap=1.6){
 txt=String(txt).toUpperCase();
 const adv=(5+gap)*s,wide=txt.length*adv-(gap-bold)*s;
 x=round(x-(align==='center'?wide/2:align==='right'?wide:0));y=round(y);
 c.fillStyle=col;
 for(const l of txt){
  const special=l==='Ü'||l==='Ö'||l==='Ä',arr=chars[special?({Ü:'U',Ö:'O',Ä:'A'})[l]:l];
  if(arr){
   const key=l+'|'+s+'|'+bold;
   let p=fontCache.get(key);
   if(!p){
    p=new Path2D();
    for(let i=0;i<arr.length;i++){
     let start=-1;
     for(let j=0;j<=5;j++){
      if(j<5&&(arr[i]&(16>>j))){if(start<0)start=j}
      else if(start>=0){p.rect(start*s,i*s,(j-start+bold)*s,s+.08);start=-1}
     }
    }
    if(special){p.rect(.55*s,-1.7*s,1.3*s,s);p.rect(3.4*s,-1.7*s,1.3*s,s)}
    fontCache.set(key,p);
   }
   c.save();c.translate(round(x),y);c.fill(p);c.restore();
  }
  x+=adv;
 }
}
function loud(str,x,y,s,color=white,align='left',slant=.18){
 c.save();c.translate(x,y);c.transform(1,0,-slant,1,0,0);label(str,1,3,s,ink,align,.85,2);label(str,0,0,s,color,align,.85,2);c.restore();
}
function slashbar(x,y,w,h,col){
 poly([x+h*.24,y,x+w,y,x+w-h*.24,y+h,x,y+h],col)
}
function btn(x,y,w,h,act,index=-1){buttons.push({x,y,w,h,act,index})}
function hit(x,y){return buttons.findLast(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)}
