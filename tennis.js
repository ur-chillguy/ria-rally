const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const side=i=>i%2?1:-1
const lane=i=>i<2?-1:1
export const names={serve:'Servis',fore:'Forehand',back:'Backhand',lob:'Lob',smash:'Smash'}
export const strokes=['fore','back','lob','smash']
export function classify(horizontal,vertical,power,left){
 if(Math.abs(vertical)>.45&&Math.abs(vertical)>Math.abs(horizontal)*.95){
  if(vertical>0)return 'lob'
  if(power>=.49)return 'smash'
 }
 return horizontal*(left?-1:1)>.15?'back':'fore'
}
export function resetTennis(s,server=0){
 s.server=server;s.phase='serve';s.wait=0
 s.doubles=s.p.length===4
 for(const p of s.p){
  p.x=side(p.i)*(p.i===server?6.65:5.2)
  p.z=s.doubles?lane(p.i)*2.32:0
  p.angle=side(p.i)*Math.PI/2
  p.run=false;p.action=p.cd=p.window=0;p.stroke='fore';p.shot=0
 }
 const p=s.p[server]
 s.ball={type:'ball',x:p.x-side(server)*.48,z:p.z,y:1.1,vx:0,vz:0,vy:0,bounce:0,lock:0,rally:0}
}
function startStroke(p,stroke,aim,swing,u){
 p.lefty=!!(swing?swing.left:u.left)
 p.power=swing?swing.power:stroke==='smash'?.88:.57
 p.shot=clamp(aim,-1,1)
 p.stroke=stroke;p.motion=!!swing&&!p.bot
 p.span=stroke==='serve'?.68:stroke==='smash'?.5:stroke==='lob'?.64:.59-.22*p.power
 p.action=p.span;p.cd=.31;p.window=stroke==='smash'?.23:.17
}
function launch(s,p){
 const b=s.ball,sd=side(p.i),k=p.power,kind=p.stroke
 const serve=kind==='serve',lob=kind==='lob',smash=kind==='smash',back=kind==='back'
 const depth=serve?3.3+k*.8:lob?5.9+k*1.1:smash?3.8+k*1.5:4.65+k*1.9
 const speed=serve?7.8+6.2*k:smash?13+6.3*k:(back?6.45:6.65)+(back?7.4:7.95)*k
 const target=serve?clamp(-p.z*.65+p.shot*2.6,-4.1,4.1):clamp(b.z*.18+p.shot*(back?4.95:4.75),-4.78,4.78)
 const dx=-sd*depth-b.x
 const flight=(lob?2.07-.23*k:clamp(Math.abs(dx)/speed,smash?.32:.47,1.85))*(s.chill?1.24:1)
 b.vx=dx/flight;b.vz=(target-b.z)/flight
 b.y=serve?2.95:smash?clamp(b.y,2.25,3.58):lob?1.05:1.33
 b.vy=4.5*flight-(b.y-.32)/flight
 b.bounce=0;b.striker=p.i;b.lock=.22;b.drive=k;b.kind=kind;b.rally++
 p.window=0;s.phase='rally';s.wait=0
 s.lastHit={i:p.i,aim:p.shot,power:k,time:s.t,rally:b.rally,kind}
 s.fx.push({x:b.x,z:b.z,t:.36,c:smash?'#ff5939':lob?'#4fffe9':'#ffe15a'})
}
function point(s,team){
 s.team[team]++
 for(const p of s.p){p.score=s.team[p.i%2];p.run=false}
 s.phase='point';s.wait=0;s.winner=team
 if(s.team[team]>=7&&!s.practice)s.left=0
}
function reach(p,b){
 return Math.hypot(p.x-b.x,p.z-b.z)<2.09&&(b.x-p.x)*side(p.i)<1.24
}
export function canSmash(b){
 return !b.bounce&&b.y>=1.56&&b.y<4.4&&b.vy<2.4
}
function track(s,p){
 const b=s.ball,sd=side(p.i),incoming=b.vx*sd>0
 const depth=b.kind==='lob'?4.8:5.18
 const eta=incoming?clamp((sd*depth-b.x)/b.vx,0,.68):0
 let z=incoming?clamp(b.z+b.vz*eta,-4.86,4.86):0
 if(s.doubles){
  const half=lane(p.i)
  // Keep the off-ball partner in their half to cover a crosscourt return.
  z=half*(!incoming?2.3:z*half<-.3?1.95:clamp(z*half,.96,4.82))
 }
 return [(depth*sd-p.x)*3,(z-p.z)*4.8]
}
function cpuShot(s,p){
 const b=s.ball
 if(b.vx*side(p.i)<=0||!reach(p,b)||b.lock>0||p.cd>0)return
 if(s.doubles&&(b.z*lane(p.i)<0||Math.abs(b.z)<.04&&p.i>1))return
 const seed=Math.sin((s.team[0]+s.team[1]+1)*2.17+b.rally*1.43+p.i*2.4)
 if((b.rally>2&&seed<-.73)||(b.kind==='smash'&&seed<.5))return
 if(Math.abs(b.x-p.x)>1.14||b.y>3.5)return
 const smash=canSmash(b)&&b.kind==='lob'
 if(!smash&&b.y>2.35)return
 const curve=Math.sin(s.t*1.95+p.i)*.82
 return {stroke:smash?'smash':seed>.64?'lob':curve>0?'back':'fore',curve,power:smash?.93:.56+.19*seed}
}
export function stepTennis(s,dt,inputs){
 const b=s.ball
 s.wait+=dt;b.lock-=dt;s.smashFor=-1
 for(const p of s.p){
  const i=p.i,sd=side(i),u=inputs[p.id]||{}
  let swing=p.bot?null:u.swing
  if(u.swing)u.swing=null
  p.cd-=dt;p.action=Math.max(0,p.action-dt);p.run=false
  if(!p.action)p.lefty=!!u.left
  // A swing always shows on the character, even when there is nothing to hit yet.
  const idle=()=>{if(swing&&p.cd<=0){startStroke(p,swing.stroke||'fore',0,swing,u);p.window=0}}
  if(s.phase==='point'){idle();continue}
  const view=u.pov&&sd===1?-1:1
  if(s.phase==='serve'){
   if(i!==s.server){idle();continue}
   b.y=1.1+.09*Math.sin(s.wait*6)
   b.z=p.z+(p.lefty?-.29:.29)*sd
   if(swing||u.a||s.wait>(p.bot?1.1:5)){
    const aim=swing?swing.curve*(swing.pov&&sd===1?-1:1):p.bot?Math.sin(s.t)*.75:(u.x||0)*view
    startStroke(p,'serve',aim,swing,u)
    s.phase='toss';s.wait=0
   }
   continue
  }
  if(s.phase!=='rally')continue
  let x=-(u.z||0)*view,z=(u.x||0)*view
  if(p.bot||u.assist&&!x&&!z)[x,z]=track(s,p)
  const d=Math.max(1,Math.hypot(x,z))
  p.run=Math.hypot(x,z)>.17
  p.x=sd*clamp(sd*(p.x+dt*x*6.85/d),.85,7.45)
  p.z=clamp(p.z+dt*z*6.85/d,-5,5)
  if(p.bot)swing=cpuShot(s,p)
  const incoming=b.vx*sd>0
  if(incoming&&!b.bounce&&b.vy<1.75&&b.y>=1.55&&b.y<5.8&&Math.abs(b.x-p.x)<4.6&&Math.abs(b.z-p.z)<2.5)s.smashFor=i
  if((u.a||swing)&&(p.cd<=0||swing?.fix)){
   const raw=swing?swing.curve:(u.x||0)
   const aim=raw*((swing?swing.pov:u.pov)&&sd===1?-1:1)
   const stroke=swing?.stroke||u.stroke||(!swing&&s.smashFor===i?'smash':classify(raw,0,.55,swing?swing.left:u.left))
   startStroke(p,stroke,aim,swing,u)
  }
  if(p.window>0){
   p.window-=dt
   if(!incoming||b.lock>0||!reach(p,b))continue
   if(p.stroke==='smash'&&!canSmash(b)){
    if(b.y>2.55)continue
    p.stroke='fore';p.power=Math.min(.73,p.power)
   }
   if(p.stroke!=='smash'&&b.y>2.88)continue
   launch(s,p);s.smashFor=-1
  }
 }
 if(s.phase==='point'){
  if(s.wait>.84)resetTennis(s,(s.server+1)%s.p.length)
  return
 }
 if(s.phase==='toss'){
  const f=Math.min(1,s.wait/.225)
  b.y=1.1+1.85*(1-(1-f)**2)
  if(f>=1)launch(s,s.p[s.server])
  return
 }
 if(s.phase!=='rally')return
 b.x+=dt*b.vx;b.z+=dt*b.vz;b.y+=dt*(b.vy-4.5*dt);b.vy-=9*dt
 if(b.y<.32){b.y=.32;b.vy=b.kind==='smash'?2.4:b.kind==='lob'?4.85:3.8;b.bounce++}
 if(Math.abs(b.x)>7.96||b.bounce>=2)point(s,b.striker%2)
}
