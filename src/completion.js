// Rewards have their own clock. Notices, doors and travel announcements
// can change without cancelling the player's confirmation.
const completions=[];
function queueCompletion(full,tag,title,detail){
 const item={full,tag,title,detail:typeof detail==='number'?'+'+detail+' CR':detail,
  age:0,duration:full?3.15:1.9};
 completions.push(item);
 // Keep the result of a hand-in close to the action that earned it.
 if(full&&!completions[0].full)completions[0].duration=min(completions[0].duration,completions[0].age+.26)
}
function finishJob(title,reward,tag='QUEST COMPLETE'){queueCompletion(true,tag,title,reward)}
function stepDone(title,detail,tag='OBJECTIVE COMPLETE'){queueCompletion(false,tag,title,detail)}
function tickCompletion(dt){
 const item=completions[0];
 if(!item||doorMove||transition>.1)return;
 if(!item.age)deck.fx(item.full?'quest':'step');
 item.age+=dt;
 if(item.age>=item.duration)completions.shift()
}
function completionY(){
 if(av?.zone==='pilot'&&W<930)return 238;
 return (W<992?151:89)+(rail?(pin?46:0)+(W<992?36:0):0)
}
function afterCompletion(y){
 return completions.length?max(y,completionY()+(completions[0].full?91:72)):y
}
function drawCompletion(){
 const item=completions[0];
 if(!item||!item.age||doorMove||transition>.1)return;
 const {full,tag,title,detail,age:t,duration}=item;
 const enter=eased(t/.18),leave=eased((t-duration+.29)/.29);
 const h=full?80:60,w=min(W-92,full?534:472);
 const y=completionY(),col=full?gold:aqua;
 c.save();
 c.translate(round((W-w)*.5-46*(1-enter)+18*leave),round(y-5*leave));
 c.globalAlpha=enter*(1-leave);
 slashbar(0,5,w,h,'#03021fb5');
 slashbar(0,0,w,h,'#060623f7');
 slashbar(w-18,0,23,h,col);
 slashbar(w-7,0,18,h,'#080725');
 slashbar(w+1,0,13,h,col);
 slashbar(0,0,h+8,h,col);
 const cx=h*.55,cy=h*.5;
 // Draw the two strokes of the check in sequence.
 const u=eased((t-.05)/.1),v=eased((t-.15)/.16);
 const size=h*.21;
 line(cx-size,cy,cx-size+size*.7*u,cy+size*.63*u,ink,h*.1);
 if(v)line(cx-size*.3,cy+size*.63,cx+size*(-.3+1.36*v),cy+size*(.63-1.42*v),ink,h*.1);
 const left=h+21,span=w-left-42;
 const ds=min(full?1.95:1.57,span*.48/(detail.length*6.6));
 const ts=min(full?1.5:1.32,(span-detail.length*ds*6.6-18)/(tag.length*6.6));
 label(tag,left+4,full?15:10,ts,aqua,'left',.42);
 label(detail,w-36-8*(1-enter),full?13:9,ds,col,'right',.44);
 const scale=min(full?3.26:2.33,span/(title.length*7));
 loud(title,left+18*(1-enter),(full?50:38)-scale*3.5,scale,white);
 rect(h-11,h-3,w-h-8,3,'#3b3b64');
 rect(h-11,h-3,(w-h-8)*(1-t/duration),3,col);
 if(full&&t<.84){
  const k=t/.84;
  glow(cx,cy,81,col,.21*(1-k));
  for(let i=0;i<20;i++){
   const a=i*2.4,r=(46+i%5*10)*(1-(1-k)**3);
   const x=cx+cos(a)*r,dy=cy+sin(a)*r;
   if(x>0&&x<w&&dy>0&&dy<h)continue;
   c.globalAlpha=enter*(1-k);
   rect(x,dy,4+i%4*3,3,i%2?gold:aqua)
  }
 }
 c.restore()
}
