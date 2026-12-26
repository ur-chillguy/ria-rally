// Bomb Party: pass the bomb on a floating hex floor full of hazards. Three rounds, the blast knocks people out.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2,rng=n=>(Math.random()*2-1)*n
export const ROUNDS=3,CAP=240
// Hexagon tiles: x, z and how far out they are (0 centre to 1 rim).
export const tiles=[];for(let j=-4;j<=4;j++)for(let i=-6;i<=6;i++){const x=i*1.65+(j&1?.825:0),z=j*1.43,k=Math.hypot(x/8.6,z/5.95);if(k<=1)tiles.push([x,z,k])}
export const arenas=[
 {name:'Kincir Maut',tip:'Loncati palang yang muter',pads:[[-5.4,2.6],[5.4,-2.6]]},
 {name:'Ubin Rapuh',tip:'Ubin yang diinjak bakal jatuh, jangan diam',pads:[[0,0]]},
 {name:'Laser Disko',tip:'Loncati sinar yang menyapu',pads:[[-4.6,-2.2],[4.6,2.2]]},
 {name:'Bola Gelinding',tip:'Lihat garis merah, minggir sebelum bolanya datang',pads:[[0,-2.9],[0,2.9]]},
]
export const RUN=5.8,JUMP=7.6,G=20
const say=(s,k,i,o)=>{s.ev.push({n:++s.evn,k,i,...o});if(s.ev.length>14)s.ev.shift()}
const tileAt=(x,z)=>{let b=-1,d=1.02;for(let i=0;i<tiles.length;i++){const q=Math.hypot(tiles[i][0]-x,tiles[i][1]-z);if(q<d){d=q;b=i}}return b}
const solid=(s,x,z)=>{const i=tileAt(x,z);return i>=0&&s.tiles[i]!=='2'}
const setTile=(s,i,c)=>{s.tiles=s.tiles.slice(0,i)+c+s.tiles.slice(i+1)}
export const alive=s=>s.p.filter(p=>!p.out)
const holds=(s,p)=>s.bombs.some(b=>b.i===p.i)
function setup(s){
 const n=s.p.length;s.phase='ready';s.wait=2.8;s.clock=0;s.am=s.order[s.no];s.bombs=[];s.spare=.6;s.crumb=0;s.rollIn=1.5;s.o=[];s.arm=0;s.spin=0;s.boom=0
 s.tiles='0'.repeat(tiles.length);s.buf=tiles.map(()=>0)
 s.p.forEach((p,i)=>{const a=i/n*TAU+.4;Object.assign(p,{x:Math.cos(a)*4.3,z:Math.sin(a)*2.9,y:0,vx:0,vz:0,vy:0,mx:0,mz:0,angle:Math.atan2(Math.cos(a),Math.sin(a)),gr:true,st:'',tm:0,safe:0,out:false,cd:0,stun:0,late:0})})
}
export function resetBomb(s){
 s.ev=[];s.evn=0;s.no=0;s.b=undefined;const o=arenas.map((_,i)=>i).sort(()=>Math.random()-.5);s.order=o.slice(0,ROUNDS)
 for(const p of s.p){p.ai={};p.wins=0;p.pass=0}
 setup(s)
}
const fuse=s=>Math.max(5.5,9.5-(s.boom+(s.no?.6:0))*.9)
function give(s,b,q,from){
 b.i=q.i;b.t=Math.max(b.t,1.5);b.lock=.55;q.safe=.5
 if(from){from.safe=1.1;from.score++;from.pass++;say(s,'pass',from.i,{j:q.i,x:q.x,z:q.z})}
}
function knock(s,p,dx,dz,f,up,stun){const l=Math.hypot(dx,dz)||1;p.mx=p.mz=0;p.vx=dx/l*f;p.vz=dz/l*f;p.vy=up;p.gr=false;p.y=Math.max(p.y,.05);p.st='hurt';p.tm=stun;p.hit=.38}
function dive(s,p){
 if(p.st||p.cd>0)return
 const a=p.angle,f=holds(s,p)?10.2:9.2;p.st='dive';p.tm=.42;p.cd=1.05;p.vx=-Math.sin(a)*f;p.vz=-Math.cos(a)*f;p.mx=p.mz=0;p.vy=p.gr?2.7:Math.max(p.vy,1.6);p.gr=false;p.y=Math.max(p.y,.04);p.got=0;say(s,'dive',p.i,{x:p.x,z:p.z})
}
function out(s,p){
 const left=alive(s).length;p.out=true;p.score+=2*(s.p.length-left);p.st='out';p.vx=rng(6);p.vz=rng(4)+3;p.vy=13;p.gr=false
}
// Where a hazard will be soon, for the computer players: true when standing at x,z needs a jump now.
function danger(s,x,z,t){
 if(s.am===0){const a=Math.atan2(z,x),r=Math.hypot(x,z);if(r<.8)return false;for(const k of [0,1]){const d=Math.atan2(Math.sin(a-(s.arm+k*Math.PI)),Math.cos(a-(s.arm+k*Math.PI))),eta=d*Math.sign(s.spin)/Math.abs(s.spin||1);if(eta>0&&eta<t)return true}}
 if(s.am===2)for(const o of s.o){const d=(o.ax?z:x)-o.p,eta=d/(o.v||1);if(eta>0&&eta<t)return true}
 return false
}
function bot(s,p,dt){
 const A=p.ai,u={x:0,z:0},me=holds(s,p),foes=alive(s).filter(q=>q!==p)
 A.t=(A.t??0)-dt
 if(danger(s,p.x,p.z,.24)&&p.gr&&!p.st){if(A.miss==null)A.miss=Math.random()<.2;if(!A.miss)u.tap=true}else A.miss=null
 if(A.t<=0){
  A.t=.12+Math.random()*.1;let best=-1e9
  const hunters=foes.filter(q=>holds(s,q)),prey=foes.filter(q=>!(q.safe>.3)&&!holds(s,q)).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0]
  for(let i=0;i<=12;i++){
   const a=i/12*TAU,r=i===12?0:1.5,x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r;let v=Math.random()*.6
   if(!solid(s,x,z))v-=30;if(!solid(s,p.x+Math.cos(a)*r*1.7,p.z+Math.sin(a)*r*1.7))v-=2.5
   const k=tileAt(x,z);if(k>=0&&s.tiles[k]==='1')v-=4
   if(me&&prey)v-=Math.hypot(prey.x+prey.mx*.25-x,prey.z+prey.mz*.25-z)*1.6
   else{for(const q of hunters){const d=Math.hypot(q.x-x,q.z-z);v+=Math.min(d,5)*1.3}v-=Math.hypot(x/2.2,z/1.5)*.35;if(!hunters.length&&i===12&&s.am!==1)v+=1}
   if(s.am===1&&i===12)v-=6
   for(const o of s.o)if(o.type==='bola'&&Math.abs(o.z-z)<1.5&&(o.vx>0?o.x<x+1:o.x>x-1))v-=8
   if(v>best){best=v;A.x=i===12?0:Math.cos(a);A.z=i===12?0:Math.sin(a)}
  }
  if(me&&prey){const d=Math.hypot(prey.x-p.x,prey.z-p.z);if(d<2.3&&Math.random()<.45&&solid(s,p.x+(prey.x-p.x)*1.3,p.z+(prey.z-p.z)*1.3)){A.x=(prey.x-p.x)/d;A.z=(prey.z-p.z)/d;p.angle=Math.atan2(-A.x,-A.z);u.s1=true}}
  else if(prey&&Math.random()<.012&&Math.hypot(prey.x-p.x,prey.z-p.z)<1.8)u.s1=true
 }
 u.x=A.x||0;u.z=A.z||0
 if(p.gr&&!p.st&&!solid(s,p.x+u.x*.7,p.z+u.z*.7)&&solid(s,p.x+u.x*2.6,p.z+u.z*2.6))u.tap=true
 return u
}
export function stepBomb(s,dt,inputs){
 s.left=s.practice?CAP:Math.max(1,CAP-s.t);const n=s.p.length,live=s.phase==='play'
 s.wait-=dt
 if(s.phase==='ready'&&s.wait<=0){s.phase='play';say(s,'start',-1)}
 if(s.phase==='over'&&s.wait<=0){if(++s.no>=ROUNDS&&!s.practice){s.no=ROUNDS-1;s.left=0;return}s.no%=ROUNDS;setup(s)}
 if(live)s.clock+=dt
 const speed=1+Math.min(1,s.clock/45)*.8
 // Floor.
 for(let i=0;i<tiles.length;i++){const v=s.buf[i];if(!(v>0))continue;s.buf[i]=v-dt;if(s.buf[i]>0)continue
  if(s.tiles[i]==='1'){setTile(s,i,'2');s.buf[i]=s.clock>38&&tiles[i][2]>.42?0:3.4;say(s,'drop',-1,{x:tiles[i][0],z:tiles[i][1]})}else if(s.tiles[i]==='2')setTile(s,i,'0')}
 const shake=(i,t)=>{if(i>=0&&s.tiles[i]==='0'){setTile(s,i,'1');s.buf[i]=t}}
 // Late in a round the rim crumbles, so nobody can hide for ever.
 if(live&&s.clock>30&&(s.crumb=(s.crumb||0)-dt)<=0){s.crumb=.55;let far=-1;for(let i=0;i<tiles.length;i++)if(s.tiles[i]==='0'&&tiles[i][2]>.42&&(far<0||tiles[i][2]+Math.random()*.15>tiles[far][2]))far=i;if(far>=0){shake(far,.9);s.clock=Math.max(s.clock,38.1)}}
 // Hazards.
 if(live){
  if(s.am===0){s.spin=(s.no%2?-1:1)*.95*speed;s.arm=(s.arm+s.spin*dt)%TAU}
  if(s.am===2){const want=s.clock>9?2:s.clock>2?1:0;if(s.o.length<want)s.o.push({type:'laser',ax:s.o.length,p:s.o.length?-7:-10,v:1});for(const o of s.o){const L=o.ax?6.4:9.2;o.v=Math.sign(o.v)*(o.ax?2.3:3.3)*speed;o.p+=o.v*dt;if(Math.abs(o.p)>L)o.v=-Math.sign(o.p)*Math.abs(o.v)}}
  if(s.am===3&&(s.rollIn=(s.rollIn??1.5)-dt)<=0){s.rollIn=(1.9+Math.random())/speed;const d=Math.random()<.5?1:-1,lanes=[-3.9,-1.95,0,1.95,3.9].sort(()=>Math.random()-.5);for(let i=0;i<(s.clock>12?2:1);i++)s.o.push({type:'bola',x:-d*13.5,z:lanes[i],vx:d*8.2*speed,w:1.1});say(s,'roll',-1)}
  for(const o of s.o)if(o.type==='bola'){if(o.w>0)o.w-=dt;else o.x+=o.vx*dt;if(Math.abs(o.x)>14)o.dead=true}
  s.o=s.o.filter(o=>!o.dead)
 }
 // Bombs.
 if(live){
  const on=alive(s),want=on.length>=6?2:1
  for(const b of s.bombs){b.lock-=dt;b.t-=dt;if(b.t<=0){
   const p=s.p[b.i];b.dead=true;s.boom++;say(s,'boom',p.i,{x:p.x,y:p.y,z:p.z});for(const q of on)if(q!==p&&!q.out&&Math.hypot(q.x-p.x,q.z-p.z)<2.6)knock(s,q,q.x-p.x,q.z-p.z,8,4.5,.5)
   if(s.practice){knock(s,p,rng(1),1,7,8,.8)}else out(s,p);s.spare=1.3}}
  s.bombs=s.bombs.filter(b=>!b.dead)
  const left=alive(s)
  if(left.length<2){s.phase='over';s.wait=3.4;s.bombs=[];const w=left[0];if(w){w.score+=2*(n-1)+2;w.wins++;w.joy=3.4}say(s,'win',w?w.i:-1,{x:w?.x||0,z:w?.z||0});return}
  if((s.spare-=dt)<=0&&s.bombs.length<Math.min(want,left.length-1)){const free=left.filter(q=>!holds(s,q)&&q.y>-1),least=free.sort((a,b)=>(a.late||0)-(b.late||0)+rng(1.2))[0];if(least){least.late++;s.bombs.push({i:least.i,t:fuse(s),T:fuse(s),lock:.4});least.safe=.4;s.spare=2;say(s,'arm',least.i,{x:least.x,z:least.z})}}
 }
 s.bomb=s.bombs[0]?.i??-1;s.fuse=s.bombs[0]?.t??9
 for(const p of s.p){
  p.cd-=dt;p.safe=Math.max(0,p.safe-dt);p.hit-=dt;p.joy=Math.max(0,(p.joy||0)-dt);p.flash-=dt
  if(p.out){if(p.y>-14){p.vy-=G*dt;p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt}continue}
  const u=live?p.bot?bot(s,p,dt):inputs[p.id]||{}:{}
  const swing=u.swing;if(swing)u.swing=null
  let x=u.x||0,z=u.z||0;const l=Math.max(1,Math.hypot(x,z));x/=l;z/=l
  if(p.tm>0&&(p.tm-=dt)<=0){if(p.st==='dive'){p.st='flat';p.tm=.3}else p.st=''}
  const free=!p.st
  if(!free)x=z=0
  const top=RUN*(holds(s,p)?1.12:1),k=1-Math.exp(-(p.gr?13:4.5)*dt);p.mx+=(x*top-p.mx)*k;p.mz+=(z*top-p.mz)*k
  const drag=Math.exp(-(p.gr?(p.st==='flat'?7:5):.7)*dt);p.vx*=drag;p.vz*=drag
  p.run=free&&Math.abs(x)+Math.abs(z)>.1;if(p.run)p.angle=Math.atan2(-x,-z)
  if(free&&(u.tap||u.jump)&&p.gr){p.vy=JUMP;p.gr=false;say(s,'jump',p.i,{x:p.x,z:p.z})}
  else if(free&&(u.s1||swing||(u.tap||u.jump)&&!p.gr&&p.vy<JUMP-1.5))dive(s,p)
  p.x+=(p.mx+p.vx)*dt;p.z+=(p.mz+p.vz)*dt
  const was=p.y;p.vy-=G*dt;p.y+=p.vy*dt
  const i=tileAt(p.x,p.z),floor=i>=0&&s.tiles[i]!=='2'
  if(p.y<=0&&was>=-.12&&floor){
   if(!p.gr&&p.vy<-9)say(s,'land',p.i,{x:p.x,z:p.z})
   p.y=0;p.vy=0;p.gr=true
   if(live&&s.am===1)shake(i,.75)
   if(live)for(const [a,b] of arenas[s.am].pads)if(Math.hypot(p.x-a,p.z-b)<.72&&s.tiles[tileAt(a,b)]!=='2'&&p.st!=='hurt'){p.vy=11.5;p.gr=false;p.y=.05;say(s,'spring',p.i,{x:p.x,z:p.z})}
  }else p.gr=false
  if(p.y<-7){
   // Falling is not the end, but the bomb is waiting for you.
   const spots=tiles.filter(([, ,k],j)=>k<.55&&s.tiles[j]==='0'),[a,b]=spots[Math.floor(Math.random()*spots.length)]||[0,0]
   Object.assign(p,{x:a,z:b,y:8,vx:0,vz:0,vy:0,mx:0,mz:0,st:'',tm:0,gr:false});say(s,'fall',p.i,{x:a,z:b})
   if(live&&s.bombs.length){const own=s.bombs.find(o=>o.i===p.i);if(own)own.t=Math.max(1.2,own.t-2);else if(!(p.safe>0)){const o=s.bombs[0];s.p[o.i].safe=1;o.i=p.i;o.t=Math.max(o.t,1.6);o.lock=.5;say(s,'fetch',p.i,{x:a,z:b})}}
   continue
  }
  if(!live)continue
  // Hazards against bodies.
  if(p.st!=='hurt'&&p.y>-.5){
   if(s.am===0&&s.clock>.8&&p.y<.62){const r=Math.hypot(p.x,p.z),a=Math.atan2(p.z,p.x);if(r>.5&&r<8)for(const k of [0,1]){const d=Math.atan2(Math.sin(a-s.arm-k*Math.PI),Math.cos(a-s.arm-k*Math.PI));if(Math.abs(d)*r<.42){const q=Math.sign(s.spin);knock(s,p,-Math.sin(a)*q+Math.cos(a)*.25,Math.cos(a)*q+Math.sin(a)*.25,7+r*.45,4.8,.6);say(s,'whack',p.i,{x:p.x,z:p.z})}}else if(r<=.5){p.vx+=rng(6);p.vz+=rng(6)}}
   if(s.am===2&&p.y<.6)for(const o of s.o)if(Math.abs((o.ax?p.z:p.x)-o.p)<.26){knock(s,p,o.ax?rng(.4):o.v,o.ax?o.v:rng(.4),5.5,4,.75);say(s,'zap',p.i,{x:p.x,z:p.z})}
   if(s.am===3)for(const o of s.o)if(o.type==='bola'&&!(o.w>0)&&p.y<1.5&&Math.hypot(o.x-p.x,o.z-p.z)<1.22){knock(s,p,o.vx,(p.z-o.z)*6,10,6,.7);say(s,'whack',p.i,{x:p.x,z:p.z})}
  }
 }
 if(!live)return
 // Contact: a dive passes the bomb or shoves people, a shoulder just nudges.
 const on=alive(s)
 for(const p of on)for(const q of on){
  if(p===q||Math.abs(p.y-q.y)>1.3)continue
  const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz)||.01
  if(p.st==='dive'&&d<1.2&&!(p.got&1<<q.i)){
   const b=s.bombs.find(o=>o.i===p.i);p.got|=1<<q.i
   if(b&&b.lock<=0&&!holds(s,q)){if(q.safe>0){p.got&=~(1<<q.i);continue}give(s,b,q,p);knock(s,q,dx,dz,4.5,2.6,.28);continue}
   knock(s,q,dx,dz,7.6,3.4,.42);say(s,'shove',q.i,{j:p.i,x:q.x,z:q.z})
  }else if(d<.8&&p.i<q.i){const o=(.8-d)/2;p.x-=dx/d*o;p.z-=dz/d*o;q.x+=dx/d*o;q.z+=dz/d*o
   // Bumping into somebody passes it too, just slower than a dive.
   for(const [a,b2] of [[p,q],[q,p]]){const b=s.bombs.find(o=>o.i===a.i);if(b&&b.lock<=0&&!(b2.safe>0)&&!holds(s,b2)&&a.run){give(s,b,b2,a);break}}}
 }
}
