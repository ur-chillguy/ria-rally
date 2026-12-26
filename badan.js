// Turns body points from a camera into lane, jump, duck and running pace. Pure maths, so it can be tested without a camera.
// Lengths are measured in shoulder widths of the person playing, so distance and height do not matter.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mean=a=>a.reduce((s,v)=>s+v,0)/a.length
const NOSE=0,LS=11,RS=12,LW=15,RW=16
export class Body{
 constructor(){this.reset()}
 // Forget where the player stands. They only need to stand still for a moment.
 reset(){this.base=null;this.still=[];this.trail=[];this.lane=0;this.duck=false;this.run=.6;this.level=0;this.off=0;this.rise=0;this.ready=false;this.seen=-1e9;this.jumpAt=-1e9;this.duckAt=0;this.lowAt=0;this.handsAt=0;this.wrist=null;this.last=0}
 // t in ms, points with x and y from 0 to 1 and a visibility, aspect is width over height of the picture.
 feed(t,pts,aspect=4/3){
  const out=[],dt=clamp((t-this.last)/1000,.001,.2);this.last=t
  const need=pts&&[NOSE,LS,RS].map(i=>pts[i]),ok=need&&need.every(p=>p&&(p.visibility??1)>.5&&p.x>-.02&&p.x<1.02&&p.y>-.03&&p.y<1.05)
  if(!ok){
   this.still=[];this.trail=[];this.wrist=null
   if(t-this.seen>700){this.duck=false;this.run=.6;this.level=0}
   if(this.ready&&t-this.seen>2500){this.reset();out.push('lost')}
   return out
  }
  this.seen=t
  const [n,l,r]=need,w=Math.hypot((l.x-r.x)*aspect,l.y-r.y),x=(l.x+r.x)/2*aspect,y=(l.y+r.y+n.y)/3
  // Both hands above the head, held for a moment, means "start".
  const up=[LW,RW].every(i=>pts[i]&&(pts[i].visibility??1)>.4&&pts[i].y<n.y-.25*w)
  if(!up)this.handsAt=0;else if(!this.handsAt)this.handsAt=t;else if(this.handsAt>0&&t-this.handsAt>650){this.handsAt=-1;out.push('hands')}
  if(!this.base){
   this.still.push([t,x,y,w]);while(this.still.length&&t-this.still[0][0]>900)this.still.shift()
   const span=k=>Math.max(...this.still.map(s=>s[k]))-Math.min(...this.still.map(s=>s[k])),big=mean(this.still.map(s=>s[3]))
   if(this.still.length>7&&t-this.still[0][0]>650&&big>.04&&span(1)<.3*big&&span(2)<.2*big&&!up){
    this.base={x:mean(this.still.map(s=>s[1])),y:mean(this.still.map(s=>s[2])),w:big};this.ready=true;this.still=[];this.trail=[];this.lane=0;out.push('ready')
   }
   return out
  }
  const b=this.base,off=(b.x-x)/b.w,rise=(b.y-y)/b.w
  // The picture is not mirrored: a step to the player's right moves them left in it.
  this.off=off;this.rise=rise;this.trail.push([t,rise,off]);while(this.trail.length>2&&t-this.trail[0][0]>110)this.trail.shift()
  const a=this.trail[0],speed=t>a[0]?(rise-a[1])/(t-a[0])*1000:0
  // Lanes follow the place on the floor, with a dead band so nobody flickers between two.
  const go=.62,back=.4
  if(this.lane===0){if(off>go)this.lane=1;else if(off<-go)this.lane=-1}
  else if(off*this.lane<back)this.lane=off*this.lane<-go?-this.lane:0
  // A jump is a fast rise above standing height. Coming up from a squat ends at standing height, so it does not count.
  const wait=t-this.jumpAt
  if(wait>520&&(rise>.15&&speed>1.85||rise>.42&&speed>.8)){this.jumpAt=t;this.duck=false;this.lowAt=0;out.push('jump')}
  // A duck goes well below standing height. The dip of a landing is over before it counts.
  const low=rise<-.55
  if(!low)this.lowAt=0;else if(!this.lowAt)this.lowAt=t
  if(!this.duck&&low&&(wait>850||t-this.lowAt>260)){this.duck=true;this.duckAt=t;out.push('duck')}
  else if(this.duck&&rise>-.34)this.duck=false
  // Pace: swinging arms or bouncing on the spot.
  const wr=[LW,RW].map(i=>pts[i]&&(pts[i].visibility??1)>.45?(pts[i].y-y)/b.w:null)
  if(!this.wrist)this.wrist={v:wr.slice(),s:0,b:0}
  const q=this.wrist;let move=0
  wr.forEach((v,i)=>{if(v==null||q.v[i]==null){q.v[i]=v;return}const next=q.v[i]+(v-q.v[i])*(1-Math.exp(-dt/.05));move=Math.max(move,Math.abs(next-q.v[i])/dt);q.v[i]=next})
  q.s+=(move-q.s)*(1-Math.exp(-dt/.35));q.b+=(Math.abs(speed)-q.b)*(1-Math.exp(-dt/.45))
  const want=wait<600||this.duck?this.level:clamp(Math.max((q.s-.6)/1.35,(q.b-.45)/1.1),0,1)
  this.level+=(want-this.level)*(1-Math.exp(-dt/(want>this.level?.18:.7)));this.run=.6+.4*this.level
  // Follow slow drift: a player creeping forward, or a laptop lid that sags.
  if(!this.duck&&wait>700&&Math.abs(rise)<.35){b.y+=(y-b.y)*(1-Math.exp(-dt/2.2));if(!this.lane&&Math.abs(off)<.4)b.x+=(x-b.x)*(1-Math.exp(-dt/9));if(w>b.w*.8)b.w+=(w-b.w)*(1-Math.exp(-dt/6))}
  // Nobody squats for five seconds: they moved, so measure again.
  if(this.duck&&t-this.duckAt>5000){this.reset();out.push('lost')}
  return out
 }
}
