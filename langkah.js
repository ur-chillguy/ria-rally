// How everybody walks, runs, turns, brakes and lands. Reads where a character is drawn and never changes the match.
/*! Walk joint curves from gait-motion, https://github.com/na-bey/gait-motion, MIT License, Copyright (c) 2026 Gait Motion contributors. Full text: GAIT-LICENSE.txt */
import {Matrix4} from 'three'
const TAU=Math.PI*2,D=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,u)=>a+(b-a)*u,smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)}
const near=a=>Math.atan2(Math.sin(a),Math.cos(a)),ease=(dt,k)=>1-Math.exp(-dt*k)
// Phase of one leg from its own heel strike: thigh forward, knee bend, toes down, in degrees. The last row closes the loop.
const WALK=[[0,22,5,-17],[.1,21,16,0],[.18,13,14,0],[.33,-5,5,0],[.47,-14,9,7],[.5,-14,14,12],[.59375,-2,44,54],[.69,13,62,49],[.78,24,55,24],[.88,25,19,-10],[.96,23,5,-19],[1,22,5,-17]]
// Cubic between the rows, flat where a curve turns around, so no joint overshoots.
function curve(t,k){
 t=(t%1+1)%1;const n=WALK.length-1;let i=0;while(WALK[i+1][0]<t)i++
 const a=WALK[i],b=WALK[i+1],h=b[0]-a[0],s=(t-a[0])/h
 const slope=j=>{j%=n;const p=j?WALK[j-1]:WALK[n-1],q=WALK[j],r=WALK[j+1],u=(q[k]-p[k])/(q[0]-p[0]+(j?0:1)),v=(r[k]-q[k])/(r[0]-q[0]);return u*v>0?2*u*v/(u+v):0}
 return mix(a[k],b[k],s*s*(3-2*s))+h*s*(1-s)*((1-s)*slope(i)-s*slope(i+1))
}
/* ---------- Bones. Row major, like the clips, in the costume's own space: facing -z, 1.4 tall. ---------- */
const parts={hips:[0,1,2,3,33,34,35,36,37,38,39,40,41,42],chest:[4,7,8,9,13,14,15,16,20,22,23,24],head:[12,43,44,45,46,47]}
const limbs=[{s:1,thigh:5,shin:10,foot:17,toe:25,arm:19,fore:[27,29,31]},{s:-1,thigh:6,shin:11,foot:18,toe:26,arm:21,fore:[28,30,32]}]
const legs=limbs.flatMap(l=>[l.thigh,l.shin,l.foot,l.toe]),below=new Set([...parts.hips,...legs]),isLeg=new Set(legs),heads=new Set(parts.head)
const M=()=>new Float32Array(12),t1=M(),t2=M(),t3=M()
function mul(o,a,b){
 for(let r=0;r<12;r+=4){const x=a[r],y=a[r+1],z=a[r+2],p=x*b[0]+y*b[4]+z*b[8],q=x*b[1]+y*b[5]+z*b[9],s=x*b[2]+y*b[6]+z*b[10],w=x*b[3]+y*b[7]+z*b[11]+a[r+3];t3[r]=p;t3[r+1]=q;t3[r+2]=s;t3[r+3]=w}
 o.set(t3);return o
}
// Turn about a point: first z, then x, then y.
function turn(o,x,y,z,rx,ry=0,rz=0){
 const a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry),e=Math.cos(rz),f=Math.sin(rz)
 o[0]=c*e+d*b*f;o[1]=d*b*e-c*f;o[2]=d*a;o[4]=a*f;o[5]=a*e;o[6]=-b;o[8]=c*b*f-d*e;o[9]=c*b*e+d*f;o[10]=c*a
 o[3]=x-o[0]*x-o[1]*y-o[2]*z;o[7]=y-o[4]*x-o[5]*y-o[6]*z;o[11]=z-o[8]*x-o[9]*y-o[10]*z;return o
}
const high=(m,x,y,z)=>m[4]*x+m[5]*y+m[6]*z+m[7],deep=(m,x,y,z)=>m[8]*x+m[9]*y+m[10]*z+m[11]
function clip(out,c,stride,frame){
 const n=c.length/stride,f=(frame%n+n)%n,a=Math.floor(f)*stride,b=(a+stride)%c.length,u=f-Math.floor(f);for(let i=0;i<stride;i++)out[i]=c[a+i]+(c[b+i]-c[a+i])*u
}
const all=new Float32Array(48*16),still=new Float32Array(48*16)
const bone=(b,from,to)=>{for(let i=0;i<12;i++)to[i]=from[b*16+i];return to}
const store=(b,m,to)=>{const o=b*16;for(let i=0;i<12;i++)to[o+i]=m[i];to[o+12]=to[o+13]=to[o+14]=0;to[o+15]=1}
const hipM=M(),chestM=M(),headM=M(),armM=M(),foreM=M(),pelvis=M(),L=limbs.map(()=>({thigh:M(),shin:M(),foot:M(),toe:M()}))
// Walking is built from joint angles on top of the resting clip. The lower foot decides how high the body rides.
function walk(out,base,phase,amp){
 const a=phase*TAU,k=amp
 turn(hipM,0,.6,0,0,5.5*D*k*Math.cos(a),-2.6*D*k*Math.sin(a+.45));hipM[3]-=.016*k*Math.sin(a+.35)
 turn(chestM,0,.68,0,-3.5*D*k,-5.5*D*k*Math.cos(a-.25),.8*D*k*Math.sin(a+.45));chestM[3]-=.008*k*Math.sin(a+.35)
 turn(headM,0,.95,0,2.6*D*k,4*D*k*Math.cos(a-.25));mul(headM,chestM,headM)
 bone(0,base,pelvis);let low=[0,0]
 limbs.forEach((l,i)=>{
  const s=l.s,p=phase+(s>0?0:.5),g=L[i],thigh=curve(p,1)*k,knee=curve(p,2)*mix(.7,1,k),foot=curve(p,3)*k,toe=foot-.85*Math.max(0,foot-4)
  // World angles become turns at the hip, the knee, the ankle and the ball of the foot.
  mul(g.thigh,mul(t1,hipM,pelvis),turn(t2,s*.08,.59,.01,thigh*D,-s*.04))
  mul(g.shin,g.thigh,turn(t2,s*.079,.356,-.025,-knee*D))
  mul(g.foot,g.shin,turn(t2,s*.085,.1,-.02,(-foot-thigh+knee)*D))
  mul(g.toe,g.foot,turn(t2,s*.085,.02,-.1,(foot-toe)*D))
  low[i]=Math.min(high(g.foot,s*.08,0,.05),high(g.foot,s*.085,0,-.1),high(g.toe,s*.085,0,-.17))
 })
 const h=Math.max(1e-3,.012-Math.abs(low[0]-low[1])),lift=-(Math.min(low[0],low[1])-h*h/.048)
 const put=(list,m)=>{for(const b of list){bone(b,base,t2);mul(t2,m,t2);t2[7]+=lift;store(b,t2,out)}}
 put(parts.hips,hipM);put(parts.chest,chestM);put(parts.head,headM)
 limbs.forEach((l,i)=>{
  for(const n of ['thigh','shin','foot','toe']){L[i][n][7]+=lift;store(l[n],L[i][n],out)}
  // Each arm swings against the leg on its own side, and the elbow follows a little late.
  const q=TAU*(phase+(l.s>0?0:.5)),swing=-(3+21*Math.cos(q-.19))*k*D,bend=(13-9*Math.cos(q-.52))*k*D
  mul(armM,chestM,turn(t1,l.s*.147,.899,.02,swing));mul(foreM,armM,turn(t1,l.s*.206,.723,.074,bend));put([l.arm],armM);put(l.fore,foreM)
 })
}
/* ---------- How far one cycle carries the body, measured on the costume's own bones ---------- */
const SCALE=1.36,AMPS=[.6,.8,1,1.2],BAKED=40,reach=new WeakMap
function strides(clips,nb){
 let r=reach.get(clips);if(r)return r
 const stride=nb*16,out=new Float32Array(stride),m=M(),N=60
 // While a foot is on the ground it moves backwards exactly as fast as the body moves forwards. The table says
 // which moment of the cycle belongs to which part of the way, so the foot on the ground stays where it is.
 const measure=fill=>{
  const d=[];let sum=0,n=0,last=null
  for(let i=0;i<=N;i++){fill(i/N);const at=limbs.map(l=>{bone(l.foot,out,m);const s=l.s;return [Math.min(high(m,s*.08,0,.05),high(m,s*.085,0,-.1)),deep(m,s*.085,.02,-.06)]}),k=at[0][0]<at[1][0]?0:1;if(last){const on=at[k][0]<.03&&last[k][0]<.05,v=at[k][1]-last[k][1];d.push(on&&v>0?v:null);if(on){sum+=v;n++}}last=at}
  const mean=sum/Math.max(1,n),way=[0];for(const v of d)way.push(way.at(-1)+mix(mean,clamp(v??mean,mean*.35,mean*2.2),.9))
  return {stride:mean*N*SCALE,when:u=>{u*=way[N];let i=0;while(i<N-1&&way[i+1]<u)i++;return (i+(u-way[i])/(way[i+1]-way[i]))/N}}
 }
 clip(still,clips[0],stride,0);const base=still.slice(0,stride),run=measure(p=>clip(out,clips[1],stride,p*clips[1].length/stride)),steps=AMPS.map(k=>measure(p=>{out.set(base);walk(out,base,p,k)}))
 // The walk is worked out once per skeleton, already spread by distance, and only read back afterwards.
 const baked=AMPS.map((k,j)=>{const all=new Float32Array(stride*BAKED);for(let i=0;i<BAKED;i++){out.set(base);walk(out,base,steps[j].when(i/BAKED),k);all.set(out,i*stride)}return all})
 reach.set(clips,r={run:run.stride,atRun:run.when,
  step(out,phase,k){let j=0;while(j<AMPS.length-2&&AMPS[j+1]<k)j++;const u=clamp((k-AMPS[j])/(AMPS[j+1]-AMPS[j]),0,1),f=phase*BAKED,a=Math.floor(f)%BAKED*stride,b=(a+stride)%(BAKED*stride),v=f%1,A=baked[j],B=baked[j+1],p=(1-u)*(1-v),q=(1-u)*v,s=u*(1-v),t=u*v;for(let i=0;i<stride;i++)out[i]=A[a+i]*p+A[b+i]*q+B[a+i]*s+B[b+i]*t},
  walk:k=>{let i=0;while(i<AMPS.length-2&&AMPS[i+1]<k)i++;const u=(k-AMPS[i])/(AMPS[i+1]-AMPS[i]);return mix(steps[i].stride,steps[i+1].stride,u)}});return r
}
/* ---------- One character's way of moving ---------- */
// Up to BRISK people walk. Above it the steps grow longer, not much quicker, until it is a full run.
export const BRISK=1.75,CADENCE=1.5
export class Gait{
 constructor(seed=Math.random()){this.phase=seed;this.low=this.up=this.r=0;this.amp=1;this.v=0;this.dir=0;this.back=false;this.lean=this.bank=this.lag=0;this.crouch=0;this.hit=9;this.sink=0;this.jog=0;this.air=0}
 // v: ground speed for a character of normal size. dir: where it is heading compared with where it looks.
 go(dt,v,moving,clips,nb,dir=0,quick=false){
  if(!(dt>0))return
  this.v+=(v-this.v)*ease(dt,v>this.v?22:16);const s=this.v,want=moving?1:0
  this.low+=(want-this.low)*ease(dt,quick?38:want?17:11);this.up+=(want-this.up)*ease(dt,want?26:13)
  const q=strides(clips,nb);this.steps=q;this.amp=clamp(.62+.38*s/BRISK,.62,1.1);const w=q.walk(this.amp),r=clamp((s/CADENCE-w)/(q.run-w),0,1);this.r+=(r-this.r)*(this.low<.15?1:ease(dt,12))
  const d=near(dir);if(this.back?Math.abs(d)<1.35:Math.abs(d)>1.85)this.back=!this.back
  const legs=this.back?near(d+Math.PI):d;this.dir=this.low<.15?legs:this.dir+near(legs-this.dir)*ease(dt,14)
  if(this.low>.01){this.jog=clamp(s/mix(w,q.run,this.r),0,2.7);this.phase=((this.phase+(this.back?-1:1)*this.jog*(1-.75*this.air)*dt)%1+1)%1}
 }
 // Fills out with bones: rest, walk and run by weight. A pose keeps its own upper body.
 bones(clips,nb,time,pose,out){
  const stride=nb*16;clip(out,clips[0],stride,time*30);const low=this.low,up=pose?0:this.up
  if(low>.004||up>.004){
   const r=this.r,q=this.steps,strideAt=q.atRun(this.phase)*clips[1].length/stride
   if(r<.996){q.step(all,this.phase,this.amp);if(r>.004)this.#blend(all,clips,stride,nb,r,strideAt)}else clip(all,clips[1],stride,strideAt)
   const turned=Math.abs(this.dir)>.01
   for(let b=0;b<nb;b++){
    const w=isLeg.has(b)?low:below.has(b)?low*(pose?.6:1):up;if(w<.004)continue
    bone(b,all,t2);if(turned&&below.has(b))mul(t2,turn(t1,0,0,0,0,this.dir*(isLeg.has(b)?1:.6)),t2)
    const o=b*16;for(let i=0;i<12;i++)out[o+i]+=(t2[i]-out[o+i])*w
   }
  }
  return out
 }
 #blend(a,clips,stride,nb,r,frame){clip(run,clips[1],stride,frame);for(let i=0;i<nb*16;i++)a[i]+=(run[i]-a[i])*r}
 // Braking, leaning into turns, looking ahead and soft knees on landing. Not used while hands hold something.
 body(out,nb){
  const c=this.crouch
  if(c>.01){
   const a=44*c*D,drop=.5*(1-Math.cos(a));for(const l of limbs){turn(armM,l.s*.08,.59,.01,a);mul(foreM,armM,turn(t1,l.s*.079,.356,-.025,-2*a));mul(headM,foreM,turn(t1,l.s*.085,.1,-.02,a));for(const [b,m] of [[l.thigh,armM],[l.shin,foreM],[l.foot,headM],[l.toe,headM]]){bone(b,out,t2);store(b,mul(t2,m,t2),out)}}
   for(let b=0;b<nb;b++)out[b*16+7]-=drop
   turn(armM,0,.6,0,-.32*c);for(let b=0;b<nb;b++)if(!below.has(b)){bone(b,out,t2);store(b,mul(t2,armM,t2),out)}
  }
  if(Math.abs(this.lean)+Math.abs(this.bank)+Math.abs(this.lag)>.004){
   turn(armM,0,0,0,-this.lean,this.lag,this.bank);turn(foreM,0,.95,0,this.lean*.7,clamp(-this.lag*.5,-.7,.7),-this.bank*.7);mul(foreM,armM,foreM)
   for(let b=0;b<nb;b++){bone(b,out,t2);store(b,mul(t2,heads.has(b)?foreM:armM,t2),out)}
  }
 }
}
const run=new Float32Array(48*16)
/* ---------- Following a character on screen ---------- */
// Watches the group it is drawn in: speed, heading, turns, falls. Works in every game without the rules knowing.
export class Watcher extends Gait{
 constructor(){super();this.at=null}
 see(o,time,moving,pose,clips,nb,pace,now=performance.now()){
  o.updateWorldMatrix(true,false);const m=o.matrixWorld.elements,x=m[12],y=m[13],z=m[14],size=Math.hypot(m[0],m[1],m[2])||1,face=Math.atan2(m[8],m[10]),a=this.at
  this.at={x,y,z,face,time,now}
  if(!a){this.vx=this.vz=this.vy=this.rate=this.fast=this.idle=0;return}
  const dt=Math.min(.05,(now-a.now)/1000);if(dt<.001){this.at=a;return}
  const gone=Math.hypot(x-a.x,z-a.z),spin=near(face-a.face)
  // A pause freezes the step in mid air; a jump across the map starts again from rest.
  if(time===a.time&&gone<1e-5)return
  if(gone/dt>30||Math.abs(y-a.y)/dt>45){this.vx=this.vz=this.vy=0;this.lag=0;this.crouch=0;this.hit=9;return}
  const k=ease(dt,26);this.vx+=((x-a.x)/dt-this.vx)*k;this.vz+=((z-a.z)/dt-this.vz)*k
  let v=Math.hypot(this.vx,this.vz)/size;const on=moving&&(!pose||!(pose.t>0&&(pose.jump>.03||pose.kick)))
  // On a moving track the character stands still and the clock tells how fast the ground goes by.
  this.idle=pace!=null?9:moving&&v<.35?this.idle+dt:0;if(this.idle>.22)v=pace??clamp((time-a.time)/dt,0,2)*6.4
  const vy=(y-a.y)/dt;this.air+=((Math.abs(vy)>1.4*size?1:0)-this.air)*ease(dt,18)
  const ahead=pose?near(Math.atan2(-this.vx,-this.vz)-face):0
  this.go(dt,v,on,clips,nb,v>.35&&!(this.idle>.22)?ahead:0,!!pose&&!on)
  // Leaning follows the change of speed, not the speed.
  const push=(this.v-this.fast)/dt;this.fast=this.v;const up=!pose&&moving||this.v>1?1:0
  this.lean+=(clamp(push*.011,-.2,.17)*up-this.lean)*ease(dt,11)
  this.lag=pose?0:near(this.lag-spin)*(1-ease(dt,20));this.rate+=(spin/dt-this.rate)*ease(dt,10)
  this.bank+=(clamp(this.rate*this.v*.0075,-.2,.2)-this.bank)*ease(dt,11)
  if(this.vy<-2.6&&vy>-.4&&!pose){this.hit=0;this.sink=clamp(-this.vy/9,.3,1)}this.vy=vy;this.hit+=dt;const u=this.hit/.075;this.crouch=u<7?this.sink*u*Math.exp(1-u):0
 }
}
// The pose is laid over the bones after the feet have been placed.
const hold=new Matrix4
export function dressBones(clips,nb,time,gait,pose,out){
 gait.bones(clips,nb,time,pose,out)
 if(!pose){gait.body(out,nb);return out}
 for(let i=0;i<pose.bones.length;i++)if(pose.bones[i]&&i<nb)hold.fromArray(out,i*16).transpose().premultiply(pose.bones[i]).transpose().toArray(out,i*16)
 return out
}
export const _test={curve,walk,clip,strides,limbs,bone,high,deep,M}
