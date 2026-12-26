// Things on the stage: cover to hide behind, crates and barrels to knock into people, powder kegs and jars. Broken ones may leave a drop.
import {ground,solid,VOID} from './maps.js'
import {strike,blast,gone,event} from './battle.js'
const G=24,hyp=Math.hypot,rnd=(a,b)=>a+Math.random()*(b-a)
// r: radius, h: height, hp: how much it takes, dmg: what it does to whoever it lands on, drop: chance to leave something.
export const kinds={
 peti:{r:.56,h:1.1,hp:15,dmg:13,drop:.7},
 tong:{r:.46,h:1.15,hp:1,dmg:11,drop:.65,roll:1},
 mesiu:{r:.46,h:1.1,hp:1,dmg:20,drop:0,boom:2.7},
 guci:{r:.4,h:.95,hp:1,dmg:0,drop:1},
 batu:{r:.8,h:1.75,hp:80,dmg:0,drop:.8,wall:1},
}
const still=b=>b.st==='idle'
export function resetThings(s){s.b=s.m.things.map(([k,x,z],i)=>{const b={i,x,z,y:0,a:rnd(0,6),vx:0,vz:0,vy:0,by:-1,w:0,t:0};fresh(b,k);b.y=ground(s.m,x,z);return b})}
function fresh(b,k){const l=k.split('|');b.k=l[Math.floor(Math.random()*l.length)];b.hp=kinds[b.k].hp;b.st='idle'}
// Highest thing one can stand on at this spot, given how high the feet are.
export function top(s,x,z,y){let h=VOID;for(const b of s.b)if(still(b)){const k=kinds[b.k],v=b.y+k.h;if(y>=v-.3&&v>h&&hyp(b.x-x,b.z-z)<k.r+.12)h=v}return h}
// Something solid between two points? Returns it.
export function cover(s,x0,z0,x1,z1,y,big=false){
 const dx=x1-x0,dz=z1-z0,l=dx*dx+dz*dz;if(l<.5)return null
 for(const b of s.b){const k=kinds[b.k];if(!still(b)||big&&!k.wall||b.y+k.h<y+.75||b.y>y+1.2)continue
  const u=((b.x-x0)*dx+(b.z-z0)*dz)/l;if(u<.12||u>.88)continue
  if(hyp(x0+dx*u-b.x,z0+dz*u-b.z)<k.r*.8)return b}
 return null
}
// Keeps a body out of a standing thing.
export function push(s,p){for(const b of s.b){if(!still(b))continue;const k=kinds[b.k],dx=p.x-b.x,dz=p.z-b.z,d=hyp(dx,dz)||.01,r=k.r+.36;if(d<r&&p.y<b.y+k.h-.3&&p.y+1.6>b.y){
  // Someone thrown hard breaks a crate, but bounces off a pillar.
  if(p.st==='air'&&hyp(p.vx,p.vz)>5.5){if(k.wall){p.vx*=-.45;p.vz*=-.45}else{b.by=p.by;p.vx*=.6;p.vz*=.6;smash(s,b);continue}}
  p.x=b.x+dx/d*r;p.z=b.z+dz/d*r;p.bump=b.i}}}
// A blow lands on a thing. Strong blows send it flying at whoever stands that way.
export function knock(s,b,a,dx,dz,dmg,heavy){
 const k=kinds[b.k],l=hyp(dx,dz)||1;dx/=l;dz/=l;if(b.st==='gone'||b.st==='drop')return false
 b.hp-=dmg;b.by=a.i;b.w=.3;event(s,'bump',a.i,{x:b.x-dx*k.r,y:b.y+k.h*.6,z:b.z-dz*k.r,v:b.k})
 if(k.wall){if(b.hp<=0)smash(s,b);return true}
 if(b.k==='guci'){smash(s,b);return true}
 if(b.k==='peti'&&!heavy&&b.hp>0&&still(b)){b.vx=dx*4.5;b.vz=dz*4.5;return true}
 // Help the aim: the nearest rival roughly in that direction.
 let q=null,low=9;for(const p of s.p){if(p===a||gone(p))continue;const x=p.x-b.x,z=p.z-b.z,d=hyp(x,z)||1;if((x*dx+z*dz)/d>.78&&d<low&&Math.abs(p.y-b.y)<2.6){low=d;q=p}}
 if(q){dx=(q.x-b.x)/low;dz=(q.z-b.z)/low}
 const v=k.roll?10.5:12.5;b.vx=dx*v;b.vz=dz*v;b.vy=k.roll?1.5:q?Math.min(6.5,Math.max(2.4,low/v*G/2+(q.y-b.y)*v/low*.8)):4;b.y+=.05
 b.st=k.roll?'roll':'fly';b.t=k.roll?2.4:3;b.hit=0;b.n=0;event(s,'launch',a.i,{x:b.x,y:b.y,z:b.z,v:b.k});return true
}
export function smash(s,b){
 const k=kinds[b.k],a=s.p[b.by],g=ground(s.m,b.x,b.z);event(s,'crash',b.by,{x:b.x,y:b.y+k.h*.4,z:b.z,v:b.k});b.st='gone';b.t=s.practice?5:rnd(13,19);b.vx=b.vz=0
 if(k.boom&&a){a.pw=1;blast(s,{x:b.x,y:g===VOID?b.y:g,z:b.z,i:b.by,k:'keg'},{dmg:k.dmg,kb:9,up:8,hard:1,low:1},k.boom)}
 else if(Math.random()<k.drop)drop(s,b.x,b.z,b.y+.4)
}
// Green heart: health. Blue bolt: every skill is ready again.
export function drop(s,x,z,y=0,v=Math.random()<.55?'hp':'cd'){
 if(s.o.filter(o=>o.type==='orb').length>=7)return
 const [a,b]=solid(s.m,x+rnd(-.5,.5),z+rnd(-.5,.5));s.o.push({type:'orb',v,x:a,z:b,y:ground(s.m,a,b),t:11,up:y})
}
// Over the network a thing is a short list, about twenty characters instead of a hundred and forty.
const names=Object.keys(kinds),states=['idle','fly','roll','drop','gone'],n1=v=>Math.round(v*100)/100
export const pack=l=>l.map(b=>b.st==='gone'?[]:[names.indexOf(b.k),n1(b.x),n1(b.y),n1(b.z),n1(b.a%6.2832),...(b.st==='idle'&&b.w<=0?[]:[states.indexOf(b.st),n1(b.vx),n1(b.vz),n1(b.w)])])
export const unpack=l=>l.map(([k,x,y,z,a,st=0,vx=0,vz=0,w=0],i)=>k==null?{i,st:'gone'}:{i,k:names[k],x,y,z,a,st:states[st],vx,vz,w})
export function stepThings(s,dt){
 for(const b of s.b){
  const k=kinds[b.k];b.w=Math.max(0,b.w-dt)
  if(b.st==='gone'){if((b.t-=dt)<=0){const [n,x,z]=s.m.things[b.i];if(s.p.some(p=>hyp(p.x-x,p.z-z)<1.5)||s.b.some(c=>c!==b&&c.st==='idle'&&hyp(c.x-x,c.z-z)<1.3)){b.t=1;continue}fresh(b,n);Object.assign(b,{x,z,y:ground(s.m,x,z)+8,vx:0,vz:0,vy:0,st:'drop',by:-1})}continue}
  let g=ground(s.m,b.x,b.z)
  if(b.st==='drop'){b.vy-=G*dt;b.y+=b.vy*dt;if(b.y<=g){b.y=g;b.vy=0;b.st='idle';event(s,'thud',0,{x:b.x,y:g,z:b.z})}continue}
  if(still(b)){
   if(!b.vx&&!b.vz)continue
   const x=b.x+b.vx*dt,z=b.z+b.vz*dt,h=ground(s.m,x,z);if(h>b.y+.3||s.b.some(c=>c!==b&&still(c)&&hyp(c.x-x,c.z-z)<kinds[c.k].r+k.r))b.vx=b.vz=0
   else if(h<b.y-.4){b.x=x;b.z=z;b.st='fly';b.vy=0;b.t=3}else{b.x=x;b.z=z;b.y=h;const f=Math.exp(-7*dt);b.vx*=f;b.vz*=f;if(hyp(b.vx,b.vz)<.25)b.vx=b.vz=0}
   continue
  }
  // Flying or rolling.
  b.t-=dt;b.a+=dt*(b.st==='roll'?14:9);const x=b.x+b.vx*dt,z=b.z+b.vz*dt,h=ground(s.m,x,z);let end=b.t<=0
  if(h>b.y+(b.st==='roll'?.45:.25)&&h!==VOID)end=true;else{b.x=x;b.z=z;g=h}
  b.vy-=G*dt;b.y+=b.vy*dt
  if(g!==VOID&&b.y<=g){if(b.st==='roll'){b.y=g;b.vy=0}else{b.y=g;end=true}}
  if(b.y<-5){b.st='gone';b.t=rnd(12,18);event(s,'splash',0,{x:b.x,y:-3,z:b.z});continue}
  const a=s.p[b.by]
  if(a&&!end)for(const q of s.p){if(q===a||gone(q)||b.hit&1<<q.i||hyp(q.x-b.x,q.z-b.z)>k.r+.55||Math.abs(q.y+.7-b.y-k.h*.4)>1.35)continue
   a.pw=1;if(k.boom){end=true;break}if(strike(s,a,q,{dmg:k.dmg,kb:9,up:6.5,low:1,shot:1},b.vx,b.vz,{big:true})){b.hit|=1<<q.i;b.n++;if(b.st==='fly'||b.n>2){end=true;break}}}
  if(!end)for(const c of s.b)if(c!==b&&still(c)&&hyp(c.x-b.x,c.z-b.z)<kinds[c.k].r+k.r&&b.y<c.y+kinds[c.k].h){if(a)knock(s,c,a,b.vx,b.vz,14,true);end=true;break}
  if(end)smash(s,b)
 }
}
