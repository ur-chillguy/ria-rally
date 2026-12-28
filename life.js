// What the islanders do all day. Everything is a function of time, so nobody ever gets stuck.
import * as T from 'three'
import {pose} from './pose.js'
import {thing} from './models.js'
import {Troupe,wardrobe,stand} from './troupe.js'
import {Gait} from './langkah.js'
const TAU=Math.PI*2,mix=(a,b,u)=>a+(b-a)*u,smooth=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)}
const hash=(n,s=0)=>{const v=Math.sin(n*127.1+s*311.7)*43758.5453;return v-Math.floor(v)}
export const heading=(dx,dz)=>Math.atan2(-dx,-dz)
const turn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k
const spot=new T.Vector3
export const frame=(x,y,z,ry=0)=>({ry,m:new T.Matrix4().makeRotationY(ry).setPosition(x,y,z)})
// Puts someone at a place in a local frame. Their legs follow from how fast they got there.
export function put(r,f,x,z,y,dt,face){
 spot.set(x,y,z).applyMatrix4(f.m)
 const vx=spot.x-r.x,vz=spot.z-r.z,v=r.placed&&dt>0?Math.hypot(vx,vz)/dt:0
 r.x=spot.x;r.y=spot.y;r.z=spot.z;r.placed=true;r.rx=0;r.run=v>.4&&v<14
 r.clock+=dt;r.v=v/r.s;r.dt=dt
 r.ry=face==null?r.run?turn(r.ry,heading(vx,vz),1-Math.exp(-10*dt)):r.ry:turn(r.ry,face+f.ry,r.fresh?1-Math.exp(-14*dt):1);r.fresh=true;if(r.run)r.way=heading(vx,vz)
}
export const person=(s=.82,o=0)=>({x:0,y:0,z:0,ry:0,rx:0,s,clock:o,pose:null,run:false})
// Passing something around. Contact n belongs to player n % crew, and happens at o.at(n).
export function relay(f,crew,o){
 const N=crew.length,D=o.D||.62,T0=o.T,seed=o.seed||0
 const dir=(k,i)=>{if(o.side)return [o.side(i),0];const a=o.at(k),b=o.at(k+1),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[0]-a[0])/l,(b[1]-a[1])/l]}
 const stance=(k,i)=>{const p=o.at(k),[dx,dz]=dir(k,i),s=crew[i].s,h=o.how(k),fwd=(h.fwd??.45)*s,right=(h.right??0)*s;return [p[0]-dx*fwd+dz*right,p[1]-dz*fwd-dx*right]}
 return (t,dt)=>{
  const q=t/T0+seed+N*3,n=Math.floor(q),u=q-n,a=o.at(n),b=o.at(n+1),ya=o.how(n).y,yb=o.how(n+1).y,h=o.how(n).arc
  crew.forEach((r,i)=>{
   const last=n-((n-i)%N+N)%N,next=last+N,since=(q-last)*T0,until=(next-q)*T0,A=stance(last,i),B=stance(next,i)
   const w=smooth((since-.3)/Math.max(.25,Math.min(N*T0-.62,Math.hypot(B[0]-A[0],B[1]-A[1])/(r.s*3)+.2)))
   const near=until<D*.33,tt=near?.33-until/D:since<D*.67?.33+since/D:0,k=near||since>=D*.67?next:last,[dx,dz]=dir(k,i),how=o.how(k)
   const x=mix(A[0],B[0],w),z=mix(A[1],B[1],w),bx=mix(a[0],b[0],u)-x,bz=mix(a[1],b[1],u)-z
   put(r,f,x,z,0,dt,o.side||tt||until<.5?heading(dx,dz):heading(bx,bz))
   const idle=o.emote&&!tt&&!r.run&&until>.8&&hash(last,i+5)>.35
   r.pose=idle?pose({beat:t+i},[20,21,22][Math.floor(hash(last,i)*3)]):pose({action:tt?1-tt:0,span:1,power:.8,stroke:how.stroke||'fore',beat:t},how.g??o.g)
   r.y+=r.pose.jump*r.s
  })
  let y;if(o.bounce){const e=.62;y=u<e?mix(ya,.2,u/e)+4*h*(u/e)*(1-u/e):mix(.2,yb,(u-e)/(1-e))+(u-e)/(1-e)*(1-(u-e)/(1-e))*1.2}else y=mix(ya,yb,u)+4*h*u*(1-u)
  return spot.set(mix(a[0],b[0],u),y,mix(a[1],b[1],u)).applyMatrix4(f.m)
 }
}
// Walks a closed list of points at a steady pace.
function track(points){
 const legs=points.map((p,i)=>{const q=points[(i+1)%points.length];return [p,q,Math.hypot(q[0]-p[0],q[1]-p[1])]}),total=legs.reduce((a,l)=>a+l[2],0)
 return s=>{s=(s%total+total)%total;for(let i=0;i<legs.length;i++){const [p,q,l]=legs[i];if(s<l)return [mix(p[0],q[0],s/l),mix(p[1],q[1],s/l),i];s-=l}return [...points[0],0]}
}
export function life(root){
 const cast=[],acts=[],r=()=>{const p=person(1+hash(cast.length)*.1,hash(cast.length,2)*9);p.row=cast.length;cast.push(p);return p},some=n=>Array.from({length:n},r)
 const hold=(p,name)=>{const arm=new T.Group,grip=new T.Group;arm.add(grip);grip.add(thing(name));root.add(arm);p.held={arm,grip}},prop=(name,s)=>{const o=thing(name);o.scale.setScalar(s);root.add(o);return o}
 const act=(p,g,t,extra)=>{p.pose=pose({beat:t+p.row,...extra},g);p.y+=p.pose.jump*p.s}
 const still=(f,x,z,y,face,g)=>{const p=r();acts.push((t,dt)=>{put(p,f,x,z,y,dt,face+Math.sin(t*.7+p.row)*.12);act(p,typeof g==='function'?g(t):g,t)});return p}
 const cheer=t=>[24,20,21,20][Math.floor(t/2.7)%4]
 // Racket and ball games on the mini courts.
 const game=(f,n,o,item,ball,size)=>{const crew=some(n);if(item)for(const p of crew)hold(p,item);const go=relay(f,crew,o),b=prop(ball,size);
  acts.push((t,dt)=>{const p=go(t,dt);{b.rotation.x=t*7;b.rotation.z=t*5}b.position.copy(p)});return crew}
 const face2=i=>i%2?-1:1,strokes=['fore','back','fore','lob','fore','smash','back']
 const racket=(X,Z,arc,high,s)=>({side:face2,at:n=>[-face2(n)*X*(.72+.25*hash(n,s)),(n%4<2?-1:1)*Z*(.25+.55*hash(n,s+1))*(s===2?hash(n,9)>.5?1:-1:1)],how:n=>{const k=strokes[Math.floor(hash(n,s+3)*strokes.length)];return {stroke:k,y:k==='smash'?high:k==='lob'?.75:.95,arc:k==='lob'?arc*1.8:k==='smash'?arc*.35:arc,right:k==='back'?-.7:k==='fore'?.7:.2}}})
 game(frame(-14.5,.23,-6,.12),4,{...racket(4.9,2.6,.75,2,1),T:1.12,g:8,bounce:true},'racket','tennis',.34)
 // Public pool: swimmers, rubber rings, a queue for the slide, a lifeguard and sunbathers.
 {const f=frame(-2.6,.08,13,-.04)
  for(let i=0;i<3;i++){const p=r(),b=prop('ban',1);acts.push((t,dt)=>{const a=t*(.16+.04*i)*(i%2?-1:1)+i*2.1,x=.9+Math.cos(a)*1.9,z=.25+Math.sin(a*1.3)*1.05;put(p,f,x,z,.2+Math.sin(t*1.8+i)*.04,dt,a*.7);p.run=false;act(p,23,t);b.position.set(p.x,p.y+.32+Math.sin(t*1.8+i)*.02,p.z);b.rotation.y=p.ry})}
  for(let i=0;i<2;i++){const p=r(),go=track([[-1.6,1.3],[3,1.3],[3,-.9+i*.5],[.2,-.6+i*.4]]);acts.push((t,dt)=>{const [x,z]=go(t*.95+i*5);put(p,f,x,z,-.42+Math.sin(t*5+i)*.05,dt)})}
  for(let i=0;i<2;i++){const p=r();acts.push((t,dt)=>{const T0=9,c=(t+i*4.5)%T0
   if(c<3){const u=c/3;put(p,f,u<.5?mix(-4.75,-4.75,1):-4.75,mix(1.9,-1.7,Math.min(1,u*1.15)),0,dt)}
   else if(c<4.4){put(p,f,mix(-4.55,-3.6,smooth((c-3.9)/.5)),-1.7,2.16*Math.min(1,(c-3)/.95),dt,-Math.PI/2)}
   else if(c<5.7){const u=(c-4.4)/1.3,q=u*u*(1.6-.6*u);put(p,f,-3.2+q*3.1,-1.7+Math.sin(q*Math.PI)*.55,2.3-1.75*q*(1.5-.5*q),dt,-Math.PI/2);p.run=false;act(p,23,t)}
   else if(c<7.6){const u=(c-5.7)/1.9;put(p,f,-.1-u*1.3,mix(-1.6,1.6,u),-.42,dt)}
   else{const u=(c-7.6)/1.4;put(p,f,mix(-1.4,-4.75,u),mix(2.3,1.9,u),.02,dt)}})}
  still(f,4.05,-1.9,1.4,Math.PI/2,23);still(f,2.6,-2.6,.05,Math.PI,cheer);still(f,.6,-2.65,.05,Math.PI,24)}
 {const f=frame(-2.6,.12,16.5);for(const [x,a] of [[-2.4,.3],[1,-.3],[4.1,.2]])still(f,x,-.1,.05,Math.PI+a,23)}
 game(frame(24,.23,2,-.2),4,{side:face2,T:1.25,at:n=>[-face2(n)*(1.3+2*hash(n,4)),(n%4<2?-1:1)*(.5+1.5*hash(n,5))],how:n=>hash(n,6)>.45?{g:7,y:2.35,arc:.5,fwd:.35}:{g:26,y:1.15,arc:2,fwd:.6}},null,'volley',.5)
 const goal=[[-3.2,-1.5],[-.4,1.7],[2.2,-1.1],[4.5,.1]]
 game(frame(-15,.23,9.5,.12),4,{T:1,g:6,at:n=>{const p=goal[((n%4)+4)%4];return [p[0]+(hash(n,7)-.5)*1.1,p[1]+(hash(n,8)-.5)*.9]},how:n=>({y:.26,arc:n%4===3?1.5:.12,fwd:.55})},null,'football',.44)
 // Fans around the tennis court and on the little grandstand.
 {const f=frame(-14.5,.1,-6,.12);for(const x of [-2.4,0,2.2])still(f,x,-4.15,0,Math.PI,cheer)}
 {const f=frame(-16,.74,3.9,.12);for(const x of [-3.2,-1.2,.6,2.9])still(f,x,.1,0,Math.PI,cheer)}
 // Shoot-around: dribble, jump shot, collect.
 {const f=frame(-25,.23,2.4,.25)
  for(const s of [-1,1]){const p=r(),b=prop('basket',.42),w=[s*2.85,2.32,0]
   acts.push((t,dt)=>{
    const c=(t+(s>0?1.4:0))%3.4,x=s*(.1+.35*Math.sin(t*.5)),z=s*(.6+.5*Math.sin(t*.37)),to=heading(w[0]-x,w[2]-z),tt=c>1.3&&c<2.1?(c-1.3)/.8:0
    put(p,f,x,z,0,dt,to);act(p,tt?9:c<1.3?27:c<2.6?24:20,t,{action:tt?1-tt:0,span:1,power:.8})
    const hx=x-Math.sin(to)*.5,hz=z-Math.cos(to)*.5,rel=1.3+.8*.33
    if(c<1.3)b.position.set(hx,.25+.75*Math.abs(Math.cos(c*7.25)),hz)
    else if(c<rel)b.position.set(hx,mix(1,2.2,(c-1.3)/(rel-1.3)),hz)
    else if(c<rel+.75){const u=(c-rel)/.75;b.position.set(mix(hx,w[0],u),mix(2.2,2.35,u)+4*.9*u*(1-u),mix(hz,0,u))}
    else{const u=Math.min(1,(c-rel-.75)/(3.4-rel-.75));b.position.set(mix(w[0],hx,smooth((u-.25)/.75)),u<.3?mix(2.35,.25,(u/.3)**2):.25+.75*Math.abs(Math.sin((u-.3)*Math.PI*2/.7*.75)),mix(0,hz,smooth((u-.25)/.75)))}
    b.position.applyMatrix4(f.m);b.rotation.x=t*6
   })}}
 // Obstacle course: hurdle, duck, hurdle, dodge the crates, jog back round the outside.
 {const f=frame(8.6,.21,15.9,-.06),go=track([[-6.3,-.95],[3.1,-.95],[4.5,.95],[6.4,.95],[6.9,2.15],[-6.9,2.15]]);for(let i=0;i<4;i++){const p=r();acts.push((t,dt)=>{
  const [x,z,leg]=go(t*3.1+i*7.4),hop=leg===0?[-3.6,2.6].reduce((a,h)=>Math.max(a,1-((x-h)/1.05)**2),0):0,slide=leg===0&&Math.abs(x+.4)<.95
  put(p,f,x,z,hop*.95+(slide?.12:0)-(leg>3?.11:0),dt);p.pose=null;if(slide){p.rx=1.1;p.run=false}else if(leg===3)act(p,20,t)})}}
 // Sprint laps on the coast track.
 {const f=frame(0,.25,-23.5),go=track([[-16,-1.1],[16,-1.1],[16.8,0],[16,1.1],[-16,1.1],[-16.8,0]]);for(let i=0;i<4;i++){const p=r();acts.push((t,dt)=>{const [x,z]=go(t*(4.6)+i*3.1+Math.sin(t*.4+i*2)*1.6);put(p,f,x,z+(i%2-.5)*.5,0,dt);p.pose=null})}}
 // Two pairs trading blows: bamboo on the raft, gloves in the crater.
 const duel=(f,gap,item,T0)=>{const pair=some(2);pair.forEach((p,i)=>{if(item)hold(p,'bambu'+i)});acts.push((t,dt)=>{
  const q=t/T0,n=Math.floor(q),u=q-n,who=hash(n,11)>.5?1:0,spin=item?Math.sin(t*.3)*.25:t*.35,big=hash(n,12)>.72
  pair.forEach((p,i)=>{const hits=i===who,s=i?1:-1,push=hits?-.35*Math.sin(Math.PI*Math.min(1,u*1.6)):(u>.3?.35*Math.sin(Math.PI*(u-.3)/.7):0),R=gap+push;put(p,f,Math.cos(spin)*s*R,Math.sin(spin)*s*R,0,dt,heading(-s*Math.cos(spin),-s*Math.sin(spin)));p.run=false
   const tt=hits&&u<.62?u/.62:0;p.pose=pose({action:tt?1-tt:0,span:1,power:.75,cut:hash(n,13)>.5?'v':'h',sweep:n%2?1:-1,guard:!hits,stun:0,beat:t},13)
   if(!hits&&u>.2){const k=Math.sin(Math.PI*(u-.2)/.8);p.rx=k*(big?.5:.18);p.y+=big?k*.35:0}})})}
 duel(frame(9,-.4,32,.12),.98,true,1.25);duel(frame(-26.5,2.02,-14.5),.85,false,1)
 {const f=frame(-26.5,2.02,-14.5);still(f,-2.6,.9,0,heading(1,-.2),cheer);still(f,1.6,-2.3,0,heading(-.6,1),cheer)}
 // Golf over the water.
 {const f=frame(-24.4,0,20),p=r(),b=prop('golf',.2),to=[-9.6,4.5],phi=heading(...to),body=phi-Math.PI/2;hold(p,'club');acts.push((t,dt)=>{
  const n=Math.floor(t/4.6),c=t-n*4.6,tt=c>1.2&&c<2.2?(c-1.2)/1:0,hit=1.55,u=(c-hit)/1.3,miss=hash(n,3)*2-1;put(p,f,Math.sin(body)*.62,Math.cos(body)*.62,0,dt,body)
  const joy=c>2.95;act(p,joy?Math.abs(miss)<.6?20:24:14,t,{action:tt?1-tt:0,span:1,power:.8});b.position.set(0,.1,0);if(u>0){const k=Math.min(1,u);b.position.set(to[0]*k+miss*k,.1+3.6*4*k*(1-k)-.6*k,to[1]*k+miss*k*.8)}b.position.applyMatrix4(f.m)})}
 // Fishing off the jetty: cast, wait, then play a fish and show it off.
 [[33.2,5.6,.1],[36.6,5.6,-.1],[37.6,7.3,-Math.PI/2],[34.4,8.6,Math.PI]].forEach(([x,z,face],j)=>{
  const f=frame(x,.1,z,face),p=r(),fl=prop('pelampung',.8),kind=2+j%4,cat=prop('ikan'+kind,.9),dist=4.6+j*.6;hold(p,'pancing');acts.push((t,dt)=>{
   const T0=11+j*1.3,c=(t+j*3.7)%T0,A=T0-5.2,B=T0-2.2,tt=c<.7?c/.7:0;put(p,f,0,0,0,dt,0)
   if(c>B){act(p,20,t);if(p.held)p.held.hide=true}else{if(p.held)p.held.hide=false;const fight=c>A,l=fight?.62+.38*Math.sin(t*3.4):.32+.04*Math.sin(t);act(p,15,t,{action:tt?1-tt:0,span:1,power:.8,lift:l,st:fight?'fight':'',T:.5})}
   const u=c<.3?0:Math.min(1,(c-.3)/.8),back=c>A?(c-A)/(B-A):0,D=(dist*u)*(1-Math.min(1,back)*.75),shake=c>A?Math.sin(t*13)*.14:0
   fl.position.set(shake,mix(2.2,-1.35,u)+4*u*(1-u)*1.6+(c>A?-.15:Math.sin(t*2+j)*.05),-.9-D).applyMatrix4(f.m);fl.visible=c<B&&c>.3
   cat.visible=c>B;const w=Math.min(1,(c-B)/.35);cat.position.set(0,mix(-1,2.55,smooth(w)),-.9*(1-w)).applyMatrix4(f.m);cat.rotation.set(0,face+Math.sin(t*2)*.4,Math.sin(t*14)*.14)})})
 // Night-market stage with a dancing front row.
 {const f=frame(14.5,.1,-3.4,-.6);for(const x of [-1.3,1.2])still(f,x,.35,.62,Math.PI,22);for(const x of [-2.4,-.8,.9,2.5])still(f,x,2.7+(x>0?.5:0),0,x*.1,t=>[22,20,22,22][Math.floor(t/3.1+x)&3])}
 // Food stall: a cook, a queue, and people at the tables.
 {const f=frame(3.8,.1,10.6,-.1);still(f,0,-.1,0,Math.PI,24);still(f,-.6,1.9,0,0,24);still(f,.7,2.3,0,.2,21)}
 for(const [x,z,seats] of [[8.2,12,[0,2.1,4.2]],[12.3,10.4,[2.1,4.2]]])for(const a of seats)still(frame(x,0,z),Math.cos(a)*1.15,Math.sin(a)*1.15,.04,heading(-Math.cos(a),-Math.sin(a)),23)
 // Strollers around the fountain and along the pier. They stop to wave or dance.
 for(let i=0;i<8;i++){const p=r(),dir=i%2?1:-1,R=5+i%4*.62,v=1.35+hash(i,1)*.7,f=frame(0,.12,2);acts.push((t,dt)=>{
  const T0=8+i*.7,q=t+i*3.3,n=Math.floor(q/T0),c=q-n*T0,go=T0-2.6,rest=c>go,a=i*TAU/8+dir*(n*go+Math.min(c,go))*v/R;put(p,f,Math.cos(a)*R,Math.sin(a)*R*.92,0,dt,rest?Math.PI:null);if(rest)act(p,[21,20,22,24][(n+i)%4],t);else p.pose=null})}
 for(let i=0;i<3;i++){const p=r();acts.push((t,dt)=>{const T0=17,c=(t+i*5.7)%T0,u=c<6.5?c/6.5:c<8.5?1:c<15?1-(c-8.5)/6.5:0,rest=c>6.5&&c<8.5||c>15,z=mix(11,30.2,u);put(p,frame(-9.6,0,0),(i-1)*1.35,z,.11-Math.max(0,z-19.5)*.0167,dt,rest?Math.PI:null);if(rest)act(p,i%2?20:21,t);else p.pose=null})}
 // People crossing between the plaza and the attractions.
 for(const [a,b,v] of [[[-6.5,2.2],[-20,1],2.1],[[6.5,2.6],[19.5,3.6],1.9],[[3,-5],[2,-12],1.7],[[-19.5,1.7],[-7,3],1.8],[[18.5,2.8],[7,1.8],2.2],[[-1,-10.5],[4,-4],1.6],[[-6,18.6],[-2.6,16.2],1.4]]){const p=r(),len=Math.hypot(b[0]-a[0],b[1]-a[1]),f=frame(0,.12,0);acts.push((t,dt)=>{
  const T0=2*(len/v+1.8),c=(t+p.row*2.3)%T0,half=T0/2,back=c>half,q=Math.min(1,(back?c-half:c)*v/len),k=back?1-q:q,rest=q===1;put(p,f,mix(a[0],b[0],k),mix(a[1],b[1],k),0,dt,rest?Math.PI:null);if(rest)act(p,p.row%2?21:24,t);else p.pose=null})}
 // Treasure hunters on the beach.
 {const f=frame(14.6,-.56,20.6);still(f,0,0,0,heading(1,.4),25);still(f,1.7,.7,0,heading(-1,-.4),cheer)}
 const troupe=new Troupe(root,cast.length),groups=wardrobe.map(()=>[]);cast.forEach((p,i)=>groups[i%groups.length].push(p))
 groups.forEach((g,i)=>g.length&&troupe.wear(wardrobe[i],g,k=>{for(const p of g){p.rig=k;p.born=0}}))
 for(const p of cast)if(p.held)p.held.arm.visible=false
 const up=new T.Vector3(0,1,0)
 return (t,dt)=>{
  for(const f of acts)f(t,dt)
  for(const p of cast){
   if(!p.rig)continue
   p.born=Math.min(1,p.born+dt*2.5);const busy=p.pose&&(p.pose.t>0||p.pose.jump>.02);(p.gait??=new Gait).go(dt,p.run?p.v:0,p.run&&!(busy&&p.pose.kick),p.rig.clips,p.rig.nb,p.run&&p.pose?p.way-p.ry:0,busy&&!p.run);troupe.row(p.row,p.rig,p.clock,p.gait,p.pose)
   if(p.held){const {arm,grip}=p.held;arm.visible=p.pose!=null&&!p.held.hide;if(p.pose){arm.position.set(p.x,p.y,p.z);arm.rotation.set(p.rx,p.ry,0,'YXZ');arm.scale.setScalar(p.s*smooth(p.born)||.001);grip.position.copy(p.pose.palm);grip.quaternion.setFromUnitVectors(up,p.pose.shaft)}}
  }
  troupe.flush(p=>stand(p.x,p.y,p.z,p.ry,p.s*smooth(p.born||0),p.rx))
 }
}
// What someone does while waiting in the lobby of game g.
const gear={8:'racket',12:'senapan',13:'bambu',14:'club',15:'pancing',9:'basket',10:'bowl'}
export function warmup(g,i,t){
 const q=t/(g===14?2.6:1.9)+i*.37,n=Math.floor(q),u=q-n
 if(g===16)return {pose:pose({beat:t*1.15+i*.4},n%3===2?20:22)}
 if(g===12){const up=u<.55,p=pose({guard:false,action:0,power:.5,stun:0},13);if(n%4===3)return {pose:pose({beat:t+i},21)};p.jump=up?0:.12*Math.abs(Math.sin(t*9));return {pose:p,item:'senapan'}}
 if(g>5&&g!==11){
  if(n%5===4)return {pose:pose({beat:t+i},[20,21,22][(n+i)%3])}
  const span=g>13?.5:.4,tt=u<span?u/span:0,stroke=['fore','back','smash','lob'][(n+i)%4],p=pose({action:tt?1-tt:0,span:1,power:.8,stroke,cut:n%2?'v':'h',sweep:n%2?1:-1},g)
  return {pose:p,run:!tt&&g<13&&g!==10,item:gear[g]&&gear[g]+(g===13?i%2:g===10?i%4:''),ball:g===9||g===10,gone:(g===9||g===10)&&(tt>.34||u>=span&&u<.85)}
 }
 const k=(n+i)%5
 if(k===0||k===2)return {run:true}
 if(k===1)return g===2||g===4||g===5?{pose:pose({beat:t+i},22)}:{run:true,y:Math.max(0,Math.sin(u*TAU))*.45}
 if(k===3&&g===0){const tt=u*2%1;return {pose:pose({action:1-tt,span:1,power:.8,stroke:u>.5?'back':'fore'},8)}}
 return {pose:pose({beat:t+i},k===3?20:21)}
}
