// Pure motion recognition. Feed it device samples, it returns gestures. No DOM, so it can be tested with recorded or simulated traces.
import {classify} from './tennis.js'
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const good=a=>a&&a.every(Number.isFinite),clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
export class Gesture{
 // invert: iOS reports both acceleration vectors with the opposite sign to the specification.
 constructor({invert=false}={}){this.sign=invert?-1:1;this.mode='swing';this.threshold=14;this.left=false;this.flip=false;this.reset()}
 reset(){
  this.t=null;this.up=null;this.ready=false;this.warm=0;this.peak=null;this.rest=true;this.quiet=0;this.last=-1e9;
  this.vv=this.lv=this.level=this.sink=this.spin=0;this.duck=false;this.duckAt=this.jumpAt=this.sideAt=this.standAt=-1e9;this.sideReady=true;this.tilted=0;this.run=0;this.roll=0;this.axis=null;this.dir=null;this.pace=0;this.lean=this.lastValue=0;this.vel=[0,0,0];this.rod=.35;this.low0=null;this.rest0=true;this.bank=this.climb=0;this.fixed=false;this.theta=this.mean=this.v=this.pv=0;this.arm=.4;this.px=this.py=0;this.trail=[];this.base=0;this.turned=0;this.tilt=0;this.face=null;this.seen=true;this.held=null;this.heldFor=0;this.spun=false
 }
 // t in ms, a: linear acceleration, full: with gravity (m/s²), w: rotation about device x,y,z (deg/s), screen angle in degrees.
 feed(t,a,full,w,screen=0){
  const dt=this.t==null?.016:clamp((t-this.t)/1000,.001,.05);this.t=t
  w=good(w)?w:[0,0,0];const hasFull=good(full),hasA=good(a)&&(len(a)>.0005||!hasFull)
  if(hasFull)full=full.map(v=>v*this.sign)
  if(hasA)a=a.map(v=>v*this.sign)
  if(hasFull){
   const g=hasA?full.map((v,i)=>v-a[i]):full
   if(!this.up||hasA)this.up=g.slice()
   else{
    // Without a fused sensor, carry gravity with the gyro and correct slowly while the phone is calm.
    const r=w.map(v=>v*Math.PI/180*dt),c=cross(this.up,r),k=1-Math.exp(-dt*(len(w)<45&&Math.abs(len(full)-9.81)<1.2?5:.35))
    this.up=this.up.map((v,i)=>{const p=v+c[i];return p+(full[i]-p)*k})
   }
   if(!hasA)a=full.map((v,i)=>v-this.up[i])
  }
  if(!good(a))a=[0,0,0]
  // Budget phones without a gyroscope cannot separate gravity well, so they get simpler rules.
  this.basic=!hasA&&hasFull;this.raw=hasFull&&len(full)>2?full.map(v=>v/len(full)):null;this.mag=hasFull?len(full):9.81
  const n=len(this.up||[0,0,0]),up=n>2?this.up.map(v=>v/n):[0,1,0],q=(this.mode==='wheel'?screen:this.grip(dt,up,w,screen))*Math.PI/180
  // Player's right: the screen's right edge, or derived from the pointing direction when the phone is held edge-on.
  const x=[Math.cos(q),-Math.sin(q),0],y=[Math.sin(q),Math.cos(q),0];let right=x.map((v,i)=>v-dot(x,up)*up[i]),l=len(right)
  if(l<.5){right=cross(y,up);l=len(right)||1}
  right=right.map(v=>v/l)
  const f={t,dt,a,w,up,right,x,y,vert:dot(a,up),lat:dot(a,right),value:Math.max(len(a),len(w)/24)}
  if(!this.ready){this.warm+=dt;if(this.warm<.35)return [];this.ready=true
   // Whoever starts the sensor is looking at the screen, so gravity must point out of it. If not, this device flips the signs.
   if(this.up&&this.up[1]*.6+this.up[2]*.8<-2.5){this.sign*=-1;this.up=this.up.map(v=>-v)}
   return [{type:'ready'}]}
  return this.mode==='run'?this.running(f):this.mode==='wheel'?this.wheel(f):this.mode==='rod'?this.angler(f):this.mode==='aim'?this.pointer(f):this.mode==='blade'?[...this.blade(f),...this.swing(f)]:this.swing(f)
 }
 // The player looked at the screen a moment ago (tapped it), so the picture's right is their right.
 watch(){this.seen=true}
 // The picture always lies sideways, but a hand may still hold the phone like a racket or a rod. Remember where the
 // player's right was when they looked at the screen, carry it along with the gyro, and see which edge points there now.
 grip(dt,up,w,s){
  if(s%180===0){this.face=null;this.held=null;return s}
  if(this.held==null)this.held=s
  const Q=s*Math.PI/180,flat=v=>{const k=dot(v,up),p=v.map((n,i)=>n-k*up[i]),l=len(p);return l>.35?p.map(n=>n/l):null}
  if(len(w)>1)this.spun=true
  if(!this.spun){const to=this.mode==='rod'||this.mode==='aim'?Math.abs(up[0])>.5?s:this.mode==='rod'||up[1]>.3?0:this.held:Math.abs(up[1])>.72?(up[1]>0?0:180):Math.abs(up[0])>.6?s:this.held;this.heldFor=to===this.held?0:this.heldFor+dt;if(this.heldFor>.3)this.regrip(to);return this.held}
  if(this.face){const c=cross(this.face,w.map(v=>v*Math.PI/180*dt));this.face=flat(this.face.map((v,i)=>v+c[i]))||this.face}
  const want=flat([Math.cos(Q),-Math.sin(Q),0])
  if(want&&(this.seen||!this.face)){this.face=want;this.seen=false}
  // Slow drift is taken out whenever the phone is calm and nearly facing the player again.
  else if(want&&len(w)<40&&dot(want,this.face)>.7&&up[0]*Math.sin(Q)>.3){const k=1-Math.exp(-dt/2);this.face=flat(this.face.map((v,i)=>v+(want[i]-v)*k))||this.face}
  const r=this.face,n=Math.hypot(r[0],r[1]),ahead=cross(up,r);let best=this.held,top=0
  for(const o of [0,90,180,270]){const a=o*Math.PI/180,m=n>.5?(r[0]*Math.cos(a)-r[1]*Math.sin(a))/n:(ahead[0]*Math.sin(a)+ahead[1]*Math.cos(a));if(m>top){top=m;best=o}}
  this.heldFor=best!==this.held&&top>.84?this.heldFor+dt:0
  if(this.heldFor>.25)this.regrip(best)
  return this.held
 }
 // A new hold starts from a clean neutral: aim in the middle, no half-finished tilt.
 regrip(to){this.held=to;this.heldFor=0;this.centre();this.lean=this.tilted=this.lv=this.theta=this.mean=0;this.axis=null;this.sideAt=this.t}
 swing({t,dt,a,w,vert,lat,value}){
  const th=this.threshold,golf=this.mode==='golf',plane=Math.hypot(lat,vert);this.meter=Math.min(1,value/(th*4))
  if(value<th*.55){this.quiet+=dt;if(this.quiet>.07)this.rest=true}else this.quiet=0
  // Track hand velocity in 3D, carried along with the phone's rotation, to tell a reversal from the end of a swing.
  const turn=w.map(v=>v*Math.PI/180*dt),carry=v=>{const c=cross(v,turn);return v.map((n,i)=>n+c[i])},leak=Math.exp(-dt/(this.quiet>.1?.05:1.2))
  this.vel=carry(this.vel).map((v,i)=>(v+a[i]*dt)*leak);if(this.dir)this.dir=carry(this.dir)
  if(!this.peak){
   // A stronger move against the first trigger means that trigger was the wind-up, so it gets replaced.
   const since=t-this.last,o=this.dir,against=o&&dot(a,o)<-.45*len(a),reversed=o&&dot(this.vel,o)<-.5,fix=!golf&&!this.fixed&&since>70&&since<620&&against&&reversed&&value>th*1.2
   if(value>=th&&(this.rest&&since>270||fix)){this.peak={t,v:0,lat:0,vert:0,n:0,fix:!!fix};this.rest=false}
  }
  const k=this.peak;if(!k)return []
  const s=k.n?1.6:1;k.lat+=lat*s;k.vert+=vert*s;k.n+=(plane+Math.max(0,len(a)-plane)*.3)*s;k.v=Math.max(k.v,len(a),value*.8)
  if(golf){if(value>k.v*.72&&t-k.t<230||t-k.t<30)return []}
  else if(t-k.t<12)return []
  const h=clamp(k.lat/Math.max(1,k.n),-1,1)*(this.flip?-1:1),v=clamp(k.vert/Math.max(1,k.n),-1,1)
  const power=clamp(.22+.78*Math.pow(Math.max(0,k.v-th)/(th*8),.8),.2,1)
  const curve=Math.sign(h)*clamp((Math.abs(h)-.14)/.7,0,1)
  this.peak=null;this.last=t;this.dir=a.map(v=>v/(len(a)||1));this.fixed=!!k.fix;this.lastValue=k.v
  return [{type:'swing',power,curve,left:this.left,fix:k.fix,stroke:Math.abs(v)>.45&&Math.abs(v)>Math.abs(h)?(v>0?'lob':'smash'):classify(curve,0,power,this.left),cut:Math.abs(v)>Math.abs(h)?'v':'h'}]
 }
 // The phone is a steering wheel, held upright or sideways, with one hand or two. A short jerk upwards is a hop.
 wheel({t,dt,w,up,x,y,vert}){
  const a=dot(up,x),b=dot(up,y),spin=q=>q===0?[a,b]:q===1?[b,-a]:q===2?[-a,-b]:[-b,a]
  let [u,v]=spin(this.base)
  // Someone who turns the whole phone to landscape gets a new straight ahead.
  const flat=Math.hypot(u,v);if(flat>.3&&(Math.abs(u)>flat*.94||v<-flat*.8)&&len(w)<70){this.turned+=dt;if(this.turned>.45){this.base=[0,1,2,3].reduce((p,q)=>spin(q)[1]>spin(p)[1]?q:p);this.turned=0;[u,v]=spin(this.base)}}else this.turned=0
  const ang=-Math.atan2(u,Math.max(.5,v))*(this.flip?-1:1),lock=clamp((Math.abs(ang)-.05)/.55,0,1)*Math.sign(ang)
  this.lean+=(lock-this.lean)*(1-Math.exp(-dt/(this.basic?.09:.03)));this.tilt=clamp(this.lean,-1,1);this.meter=Math.abs(this.tilt)
  if(this.basic)return []
  this.vv=(this.vv+vert*dt)*Math.exp(-dt/.16);if(this.vv<.2)this.rest=true
  if(this.rest&&this.vv>.62&&vert>2&&len(w)<260&&t-this.jumpAt>420){this.rest=false;this.jumpAt=t;return [{type:'jump'}]}
  return []
 }
 // The long side of the phone is the blade, however the picture lies.
 blade({up}){
  const a=up[0],b=up[1],m=Math.hypot(a,b)
  if(m>.35){let r=Math.atan2(a,b);if(r>Math.PI/2)r-=Math.PI;if(r<-Math.PI/2)r+=Math.PI;this.roll=r*(this.flip?-1:1)}
  return []
 }
 // The phone is the rod: its long axis sets how high the rod is held, fast pitching casts or strikes.
 angler(f){
  const {t,dt,w,up,right,vert,x,y}=f,k=1-Math.exp(-dt/.03)
  // Without a gyroscope the plain accelerometer angle, smoothed a little, follows the hand better than the gravity estimate.
  const tip=this.basic&&this.raw!=null?dot(this.raw,y):dot(up,y),ease=this.basic?1-Math.exp(-dt/.07):k
  const lift=clamp((Math.asin(clamp(tip,-1,1))*180/Math.PI+5)/70,0,1);if(this.low0==null)this.rod=this.low0=lift;this.rod+=(lift-this.rod)*ease;this.bank+=(clamp(-dot(up,x)*(this.flip?-1:1),-1,1)-this.bank)*k
  if(this.basic){
   const rise=this.rod-this.low0;this.low0+=rise*(1-Math.exp(-dt/.45));if(rise<.05)this.rest0=true
   const out=this.swing(f).map(e=>({...e,stroke:'fore'}));if(!out.length&&this.rest0&&rise>.17){this.rest0=false;out.push({type:'swing',power:.5,curve:0,left:this.left,fix:false,stroke:'lob',cut:'v'})}return out
  }
  const s=this.threshold/14,om=dot(w,right),push=(to,v)=>{this.last=t;return [{type:'swing',power:v,curve:0,left:this.left,fix:false,stroke:to,cut:'v'}]}
  this.meter=Math.min(1,Math.abs(om)/600);this.vv=(this.vv+vert*dt)*Math.exp(-dt/.25)
  this.climb=om>40?this.climb+om*dt:0;if(om<40&&this.vv<.25)this.rest=true
  if(this.peak){
   const p=this.peak;p.v=Math.max(p.v,-om);p.a-=om*dt
   if(-om>p.v*.7&&t-p.t<200)return []
   this.peak=null;if(p.a>12)return push('smash',clamp((p.v-170*s)/720,.05,1))
  }
  if(om<-200*s&&t-this.last>220){this.peak={t,v:-om,a:0};return []}
  if(this.rest&&t-this.last>220&&(om>100*s&&this.climb>9||this.vv>.6*s&&om>-60)){this.rest=false;return push('lob',clamp(Math.max(om/600,this.vv/2),.2,1))}
  return []
 }
 // The phone is a pointer. Turning it moves the crosshair; pushing past an edge drags the centre along, so aim never drifts away for good.
 pointer({t,dt,w,up,right,x,y}){
  const s=this.flip?-1:1
  if(this.basic){const k=1-Math.exp(-dt/.08),tx=clamp(-dot(up,x)*s/.5,-1,1),el=dot(this.raw??up,y);this.low0??=el;const ty=clamp((el-this.low0)/.3,-1,1);if(ty>=1)this.low0=el-.3;if(ty<=-1)this.low0=el+.3;this.px+=(tx-this.px)*k;this.py+=(ty-this.py)*k}
  else{
   // Tiny shakes are damped, quick turns pass through unchanged.
   const yaw=dot(w,up),pitch=dot(w,right),ease=v=>v*Math.min(1,.35+Math.abs(v)/14)
   this.px=clamp(this.px-ease(yaw)*dt/23*s,-1,1);this.py=clamp(this.py+ease(pitch)*dt/14.5,-1,1)
  }
  this.trail.push([t,this.px,this.py]);if(this.trail.length>12)this.trail.shift();this.meter=Math.min(1,len(w)/200);return []
 }
 // Pressing a button nudges the phone, so a shot uses the aim from just before.
 steady(ago=55){const at=this.t-ago;let q=this.trail[0];for(const p of this.trail)if(p[0]<=at)q=p;return q?[+q[1].toFixed(3),+q[2].toFixed(3)]:[this.px,this.py]}
 centre(){this.px=this.py=0;this.trail=[];this.low0=null}
 running(f){
  if(this.basic)return this.simple(f)
  const {t,dt,a,w,up,right,x,vert,value}=f
  const out=[],spin=len(w)
  // Arm swing turns the phone about the player's sideways axis. Learn that axis so a crooked grip does not look like a sidestep.
  if(spin>70){const s=Math.sign(dot(w,this.axis||right))||1,k=1-Math.exp(-dt*Math.min(1,spin/250)/.35);this.axis=(this.axis||right).map((v,i)=>v+(w[i]*s/spin-v)*k)}
  let side=this.axis||right;side=side.map((v,i)=>v-dot(side,up)*up[i]);let l=len(side);if(l<.4){side=right;l=1}
  if(dot(side,right)<0)l=-l
  const lat=dot(a,side)/l
  this.vv=(this.vv+vert*dt)*Math.exp(-dt/.5);this.lv=(this.lv+lat*dt)*Math.exp(-dt/.28)
  // The hand rises and falls with every arm swing. Predict that from rotation, learn its size on the fly, and remove it.
  const om=dot(w,side)/l*Math.PI/180;this.theta=((this.theta||0)+om*dt)*Math.exp(-dt/1.2)
  const q=Math.sin(this.theta)*om,busy0=this.pace||0;this.mean=(this.mean||0)+(this.vv-(this.mean||0))*(1-Math.exp(-dt/1));this.arm??=.4
  if(busy0>.2&&Math.abs(this.vv)<2)this.arm=clamp(this.arm+dt*2.2*(this.vv-this.mean-this.arm*q)*q/(1+q*q),0,.8)
  const v=this.vv-this.arm*q*clamp(busy0*3,0,1);this.v=v
  const va=(v-(this.pv||0))/dt;this.pv=v
  this.sink+=(va-this.sink)*(1-Math.exp(-dt/.04))
  const e=Math.max(spin/270,Math.min(1.2,value/30)*.8)
  this.level+=(e-this.level)*(1-Math.exp(-dt/(e>this.level?.05:.5)));this.run=clamp((this.level-.2)/.62,0,1);this.meter=this.run
  this.pace=(this.pace||0)+((spin/270)-(this.pace||0))*(1-Math.exp(-dt/.4))
  const busy=clamp((this.pace-.15)/.45,0,1),air=t-this.jumpAt,dip=t-this.duckAt
  if((!this.duck||dip<430)&&air>620&&t-this.standAt>380&&(v>1.3+.3*busy||v>.6+.3*busy&&this.sink<-6.6)){
   this.jumpAt=t;if(this.duck){this.duck=false;out.push({type:'stand'})}out.push({type:'jump'})
  }else if(!this.duck&&air>900&&v<-1.15-.2*busy){this.duck=true;this.duckAt=t;out.push({type:'duck'})}
  if(this.duck&&(v>.55&&dip>430||dip>1500)){this.duck=false;this.standAt=t;out.push({type:'stand'})}
  // A sidestep shows up as sideways speed. Tilting the phone works as well.
  const s=this.flip?-1:1
  if(Math.abs(this.lv)<.32&&t-this.sideAt>260)this.sideReady=true
  if(this.sideReady&&Math.abs(this.lv)>.85&&t-this.sideAt>430&&air>250){this.sideReady=false;this.sideAt=t;out.push({type:this.lv*s>0?'right':'left'})}
  const tilt=-dot(up,x);this.lean=(this.lean||0)+(tilt-(this.lean||0))*(1-Math.exp(-dt/.05));this.tilt=clamp(this.lean*s/.6,-1,1)
  if(this.tilted&&Math.abs(this.lean)<.24)this.tilted=0
  else if(!this.tilted&&Math.abs(this.lean)>.46&&t-this.sideAt>430){this.tilted=Math.sign(this.lean);this.sideAt=t;out.push({type:this.lean*s>0?'right':'left'})}
  return out
 }
 simple({t,dt,up,x}){
  const out=[],e=clamp(Math.abs(this.mag-9.81)/9,0,1.3),s=this.flip?-1:1
  this.level+=(e-this.level)*(1-Math.exp(-dt/(e>this.level?.06:.55)));this.run=clamp((this.level-.16)/.5,0,1);this.meter=this.run
  this.low=this.mag<3.4?(this.low||0)+dt:0
  if(this.low>.045&&t-this.jumpAt>700){this.jumpAt=t;out.push({type:'jump'})}
  const tilt=-dot(up,x);this.lean+=(tilt-this.lean)*(1-Math.exp(-dt/.16));this.tilt=clamp(this.lean*s/.6,-1,1)
  if(this.tilted&&Math.abs(this.lean)<.26)this.tilted=0
  else if(!this.tilted&&Math.abs(this.lean)>.5&&t-this.sideAt>500){this.tilted=Math.sign(this.lean);this.sideAt=t;out.push({type:this.lean*s>0?'right':'left'})}
  return out
 }
}
