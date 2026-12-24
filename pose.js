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
 let t=p.action>0?1-p.action/p.span:0
 const side=(p.lefty?1:-1)*(g===8?-1:1),k=.62+.45*p.power,S=(...v)=>sequence(t,...v)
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
   jump=Math.sin(Math.PI*Math.min(1,t/.78))*(smash?.95:.38)*k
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
 }else if(g===9){
  a=S(.46,.85,2.35,2.45);e=S(1.12,1.49,.33,.05);spread=S(.03,.06,.05,.09)
  jump=Math.sin(Math.min(1,t/.83)*Math.PI)*.49*k
  lean=S(0,.26,-.08,-.04);knee=S(0,-.6,.06,-.19);thigh=-knee*.54
 }else if(g===10){
  a=S(-.09,-1.47,.87,2.35);e=S(.14,.04,.05,.4);spread=S(.08,.37,.11,.22)
  lean=S(.03,.34,.58,.18);off=S(.23,.9,.53,-.12)
  thigh=S(0,-.16,-.52,-.62);knee=S(0,-.39,-.75,-.42);torso=side*S(0,-.44,.05,.52)
 }
 const bones=[],body=pivot(0,.66,0,lean,torso)
 for(let i of [4,7,8,9,12,13,14,15,16,20,22,23,24])bones[i]=body
 let hand
 for(let sign of [-1,1]){
  let dominant=sign===side,both=g===9,upper=sign===1?19:21,fore=sign===1?27:28
  let shoulder=body.clone().multiply(pivot(sign*.147,.899,.02,dominant||both?a:off,dominant?yaw:0,sign*(dominant||both?spread:spread*.62)))
  let forearm=shoulder.clone().multiply(pivot(sign*.206,.723,.074,dominant||both?e:.22))
  bones[upper]=shoulder
  for(let i of [fore,fore+2,fore+4])bones[i]=forearm
  if(dominant)hand=forearm
  if(dominant||both){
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
