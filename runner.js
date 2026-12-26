// Lari Rintang: each player has a three lane strip. Everyone meets the same obstacles.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
export const goal=260,lanes=1.25
export const strip=(i,n)=>(i-(n-1)/2)*4.05
export function resetRun(s){
 s.goal=goal;s.o=[];let d=22,last='',seed=Math.floor(Math.random()*1e6);const r=()=>(seed=(seed*16807+11)%2147483647)/2147483647
 while(d<goal-10){
  let kind=['low','high','block','block'][Math.floor(r()*4)];if(kind===last&&kind!=='block')kind='block'
  const open=Math.floor(r()*3)-1
  s.o.push({type:'row',d:Math.round(d),kind,l:kind==='block'?[-1,0,1].filter(l=>r()<.35?l!==open:l===open?false:d<60?l===0||l===-open:true):[-1,0,1]})
  if(!s.o.at(-1).l.length)s.o.at(-1).l=[open===0?1:0]
  last=kind;d+=10.5+r()*4-Math.min(2.5,d/100)
 }
 for(const p of s.p)Object.assign(p,{d:0,v:0,lane:0,lx:0,vy:0,duck:0,next:0,done:0,x:strip(p.i,s.p.length),z:2,angle:0,pace:0})
}
function brain(s,p){
 const row=s.o[p.next],u={run:.56+.13*Math.sin(p.i*2.1+s.t*.35)};if(!row)return u
 const gap=row.d-p.d,late=Math.sin(p.next*7.3+p.i*3.1)>.86
 if(late)return u
 if(row.kind==='low'&&gap<p.v*.36&&gap>0)u.jump=true
 if(row.kind==='high'&&gap<p.v*.5)u.duck=true
 if(row.kind==='block'&&gap<9&&row.l.includes(p.lane)){const free=[-1,0,1].filter(l=>!row.l.includes(l)).sort((a,b)=>Math.abs(a-p.lane)-Math.abs(b-p.lane))[0];if(free!=null&&!p.think){u[free>p.lane?'goRight':'goLeft']=true;p.think=.22}}
 p.think=Math.max(0,(p.think||0)-1/60);if(!p.think)p.think=0
 return u
}
export function stepRun(s,dt,inputs){
 const n=s.p.length,lead=Math.max(...s.p.map(p=>p.d))
 for(const p of s.p){
  const u=p.bot?brain(s,p):inputs[p.id]||{}
  p.hit-=dt;p.stun=Math.max(0,p.stun-dt)
  // Keyboard and touch run at a steady pace. A phone in motion mode runs as fast as the arms swing.
  const effort=p.done?.12:p.stun>0?0:u.run==null?.72:clamp(u.run,0,1),chase=1+clamp((lead-p.d-7)/45,0,.22)
  p.pace=effort;p.v+=(((u.run===0?.4:2.4)+6.4*effort)*(p.stun>0?.12:1)*chase-p.v)*(1-Math.exp(-dt*(p.stun>0?14:7)))
  p.d+=p.v*dt;p.run=p.v>.9
  if(u.goLeft||u.goRight)p.lane=clamp(p.lane+(u.goRight?1:0)-(u.goLeft?1:0),-1,1)
  p.lx+=(p.lane-p.lx)*(1-Math.exp(-dt*17));p.x=strip(p.i,n)+p.lx*lanes
  if(u.jump&&p.y<=0&&p.stun<=0){p.vy=6.5;p.duck=0;p.leap=(p.leap||0)+1}
  if(p.y>0||p.vy>0){p.y=Math.max(0,p.y+p.vy*dt);p.vy-=17.5*dt;if(p.y<=0){p.y=0;p.vy=0}}
  if(u.duck){if(p.y>.4)p.vy=Math.min(p.vy,-7);p.duck=Math.max(p.duck,.42)}else p.duck=Math.max(0,p.duck-dt)
  const row=s.o[p.next]
  if(row&&p.d>=row.d-.25){
   const lane=Math.round(p.lx),there=row.l.includes(lane),bad=there&&(row.kind==='low'?p.y<.42:row.kind==='high'?p.duck<=0:p.y<1.5)
   p.next++
   if(bad){p.stun=.8;p.hit=.4;p.v*=.15}else if(there||row.kind==='block'){p.clean=(p.clean||0)+1}
  }
  if(!p.done&&p.d>=s.goal){p.done=s.t;p.rank=s.p.filter(q=>q.done).length}
  p.score=Math.floor(Math.min(p.d,s.goal))+(p.done?[60,40,25,10][p.rank-1]||0:0)
 }
 const real=s.p.filter(p=>!p.bot),wait=real.length?real:s.p
 if(!s.practice&&wait.every(p=>p.done&&s.t-p.done>1.6))s.left=0
 if(s.practice&&s.p.some(p=>p.d>s.goal-14)){for(const p of s.p)Object.assign(p,{d:0,next:0,done:0,rank:0})}
}
