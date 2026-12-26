import * as T from 'three'
const axis=(x,y,z)=>new T.Vector3(x,y,z)
function pivot(x,y,z,rx,ry=0,rz=0){
 let M=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
 return new T.Matrix4().makeTranslation(x,y,z).multiply(M).multiply(new T.Matrix4().makeTranslation(-x,-y,-z))
}
function smooth(u){u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)}
function sequence(t,a,b,c,d){
 if(t<.12)return T.MathUtils.lerp(a,b,smooth(t/.12))
 if(t<.33)return T.MathUtils.lerp(b,c,smooth((t-.12)/.21))
 if(t<.61)return T.MathUtils.lerp(c,d,smooth((t-.33)/.28))
 return T.MathUtils.lerp(d,a,smooth((t-.61)/.39))
}
export function pose(p,g){
 const duel=g===13;if(duel&&p.action>0){p={...p,stroke:p.cut==='v'?'smash':p.sweep>0?'back':'fore',power:.7};g=8}
 let t=p.action>0?1-p.action/p.span:0
 const side=(p.lefty?1:-1)*(g===8||g>11?-1:1),k=.62+.45*p.power,S=(...v)=>sequence(t,...v)
 let a=0,e=0,yaw=0,spread=0,torso=0,lean=0,knee=0,thigh=0,off=0,jump=0,grip=0
 if(g===6){
  thigh=S(0,-.76,1.19,1.75)*k;knee=S(0,-.95,-.06,-.26)
  off=S(0,.38,.92,.58);spread=S(0,.51,.8,.46)
  torso=side*S(0,.52,-.42,-.64);lean=S(0,.17,-.18,.18)
 }else if(g===7){
  a=S(.23,2.64,2.77,1.04);e=S(.24,1.73,.05,.14)
  spread=S(.07,.36,.07,.4);off=S(.1,1.8,.28,-.42)
  torso=side*S(0,.51,-.32,-.65);lean=S(0,-.3,.12,.46)
  jump=k*Math.sin(Math.PI*Math.min(1,t/.81))*.81;knee=-jump*.85
 }else if(g===8){
  const serve=p.stroke==='serve',smash=p.stroke==='smash'
  if(serve||smash){
   a=S(.57,2.52,2.79,1.03);e=S(.46,1.67,.04,.4)
   spread=S(.15,.71,.1,.34);yaw=side*S(0,-.57,.13,.83)
   torso=side*S(0,-.64,.16,.88);lean=S(0,-.33,.14,.58)
   off=S(.34,serve?2.87:1.74,.37,-.21);grip=side*S(-.63,-.74,.17,.44)
   jump=Math.sin(Math.PI*Math.min(1,t/.78))*(duel?0:smash?.95:.38)*k
   thigh=jump*.45;knee=-jump*1.2
  }else if(p.stroke==='lob'){
   a=S(.57,.1,.99,2.36);e=S(.46,.33,.39,.31)
   spread=S(.15,.5,.16,.25);yaw=side*S(0,-.67,.17,.43)
   torso=side*S(0,-.54,.06,.61);lean=S(0,.38,.13,-.28)
   off=S(.34,.89,.37,.14);grip=side*S(-.63,-.6,.42,.71)
   thigh=S(0,.51,.21,.1);knee=-thigh*1.55
  }else{
   const back=p.stroke==='back',sweep=back?-side:side
   a=S(.57,back?1.22:.55,1.38,1.94);e=S(.46,back?1.08:.91,.15,.78)
   yaw=sweep*S(0,-1.18,back?-.5:.15,1.4);spread=S(.15,back?-.65:.65,back?-.46:.24,.15)
   torso=sweep*S(0,-.87,back?-.27:.14,.98)*k;lean=S(0,.18,.19,.13)
   off=S(.34,back?.75:1.24,.09,-.18);grip=side*(-.63)+sweep*S(0,-.23,.75,1.43)
  }
 }else if(g===13){
  // Two handed ready stance. The stage turns the bamboo with the phone.
  a=p.guard?1.32:.95;e=p.guard?.5:.95;spread=.02;lean=p.stun>0?-.28:.1;thigh=.16;knee=-.3
 }else if(g===14){
  a=S(.62,1.15,.6,1.85);e=S(.1,.6,.02,.7);yaw=-side*S(0,-1.35,.1,1.5);torso=-side*S(0,-.85,.08,1.05);lean=S(.26,.22,.28,.02);knee=S(-.24,-.3,-.18,-.05);thigh=-knee*.6
 }else if(g===9){
  a=S(.46,.85,2.35,2.45);e=S(1.12,1.49,.33,.05);spread=S(.03,.06,.05,.09)
  jump=Math.sin(Math.min(1,t/.83)*Math.PI)*.49*k
  lean=S(0,.26,-.08,-.04);knee=S(0,-.6,.06,-.19);thigh=-knee*.54
 }else if(g===10){
  a=S(-.09,-1.47,.87,2.35);e=S(.14,.04,.05,.4);spread=S(.08,.37,.11,.22)
  lean=S(.03,.34,.58,.18);off=S(.23,.9,.53,-.12)
  thigh=S(0,-.16,-.52,-.62);knee=S(0,-.39,-.75,-.42);torso=side*S(0,-.44,.05,.52)
 }
 else if(g===15){
  // Rod in both hands. The arms follow how high the phone is held, and the body leans back against the fish.
  const l=p.lift??.35,pull=p.st==='fight'?p.T||0:0
  a=S(.5+l*.95,2.55,1.5,.9);e=S(.95,1.45,.15,.4);spread=.04;torso=side*S(0,-.4,.1,.3)+(p.lean||0)*.3;lean=S(.1-l*.1-pull*.3,-.26,.24,.1);knee=-.22-pull*.4;thigh=-knee*.75
 }
 // Everyday life on the island. beat is seconds.
 const w=p.beat||0,wave=(f,o=0)=>Math.sin(w*f+o)
 if(g===20){a=off=2.55+.3*wave(9);spread=.35;e=.25;jump=Math.abs(wave(4.5))*.3;thigh=jump*.8;knee=-jump*1.8}
 else if(g===21){a=2.5;e=.3;spread=.35+.35*wave(8);off=.1;torso=.1*wave(2)}
 else if(g===22){a=1.5+1.1*wave(5);off=1.5-1.1*wave(5);e=.8;torso=.38*wave(5);spread=.2;thigh=.2+.2*wave(10);knee=-thigh*1.8;jump=.09*Math.abs(wave(5))}
 else if(g===23){thigh=1.5;knee=-1.5;a=.75+.5*Math.max(0,wave(1.7));e=1.45;off=.75;lean=.06}
 else if(g===24){a=.75+.4*wave(3);e=1;off=.35+.15*wave(2);torso=.14*wave(1.3);spread=.12}
 else if(g===25){a=off=.95+.55*wave(4);e=.25;lean=.42+.22*wave(4);thigh=.35;knee=-.55}
 else if(g===26){a=off=S(.55,.45,1.3,1.05);e=.06;lean=.16;knee=S(-.35,-.85,-.15,-.3);thigh=-knee*.6}
 else if(g===27){a=.75+.25*wave(14.5);e=.55;off=.35;lean=.2;knee=-.4;thigh=.25}
 // Waiters and guests: a tray in both hands, a raised hand and drumming fingers from a stool.
 else if(g===28){a=off=1.12+.03*wave(9);e=.62;spread=.03}
 else if(g===29){thigh=1.5;knee=-1.5;a=2.7;e=.2;spread=.2+.28*wave(9);off=.6}
 else if(g===30){thigh=1.5;knee=-1.5;a=off=.85+.06*wave(13);e=1.1;torso=.12*wave(1.6);lean=.08}
 const life=g>19,bones=[],body=pivot(0,.66,0,lean,torso)
 for(let i of [4,7,8,9,12,13,14,15,16,20,22,23,24])bones[i]=body
 let hand
 for(let sign of [-1,1]){
  let dominant=sign===side,both=g===9||g>12&&g<16,upper=sign===1?19:21,fore=sign===1?27:28
  let shoulder=body.clone().multiply(pivot(sign*.147,.899,.02,dominant||both?a:off,dominant?yaw:0,sign*(dominant||both?spread:spread*.62)))
  let forearm=shoulder.clone().multiply(pivot(sign*.206,.723,.074,dominant||both||life?e:.22))
  bones[upper]=shoulder
  for(let i of [fore,fore+2,fore+4])bones[i]=forearm
  if(dominant)hand=forearm
  if(dominant||both||life){
   const j=sign===1?5:6
   bones[j]=pivot(sign*.08,.59,.01,thigh)
   let lower=bones[j].clone().multiply(pivot(sign*.079,.356,-.025,knee))
   for(let i of [j+5,j+12,j+20])bones[i]=lower
  }
 }
 const palm=axis(side*.211,.518,.01).applyMatrix4(hand).multiplyScalar(1.36)
 const shaft=axis(0,-1,0).transformDirection(hand.clone().multiply(new T.Matrix4().makeRotationY(grip)).multiply(new T.Matrix4().makeRotationX(.27)))
 const foot=axis(side*.08,.12,-.08).applyMatrix4(bones[side===1?17:18]).multiplyScalar(1.36)
 return {bones,foot,palm,shaft,jump,t,side}
}
export function blendBones(clip,nb,time,pose,buffer,walk){
 const stride=16*nb,idx=time*30%(clip.length/stride),a=Math.floor(idx)*stride,b=(a+stride)%clip.length,f=idx%1
 for(let i=0;i<stride;i++)buffer[i]=clip[a+i]+(clip[b+i]-clip[a+i])*f
 if(!pose)return buffer
 if(walk){
  const t=time*30%(walk.length/stride),start=Math.floor(t)*stride,end=(start+stride)%walk.length
  for(const leg of [5,6,10,11,17,18,25,26]){
   if(leg>=nb)continue
   for(let j=leg*16;j<leg*16+16;j++)buffer[j]=walk[start+j]+(walk[end+j]-walk[start+j])*(t%1)
  }
 }
 const tmp=new T.Matrix4()
 for(let i=0;i<pose.bones.length;i++){
  if(!pose.bones[i]||i>=nb)continue
  tmp.fromArray(buffer,i*16).transpose().premultiply(pose.bones[i]).transpose().toArray(buffer,i*16)
 }
 return buffer
}
