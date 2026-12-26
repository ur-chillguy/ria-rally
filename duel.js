// Duel Bambu: guard with the blade across the incoming cut, strike when the rival is open. First to 3.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),side=i=>i?1:-1
export const edge=4.3
export function resetDuel(s){for(const p of s.p)Object.assign(p,{x:side(p.i)*1.05,z:0,y:0,vx:0,angle:side(p.i)*Math.PI/2,guard:false,blade:0,stun:0,wind:0,action:0,cd:.3,span:.36,cut:'h',landed:true,fall:0,run:false});s.phase='fight';s.wait=0;s.bout=(s.bout||0)+1}
export function stepDuel(s,dt,inputs){
 s.wait+=dt
 if(s.phase==='point'){for(const p of s.p){p.action=Math.max(0,p.action-dt);if(p.fall>0){p.fall-=dt;p.x+=side(p.i)*2.2*dt;p.y-=(1.3-p.fall)*11*dt}}if(s.wait>1.5)resetDuel(s);return}
 s.p.forEach((p,i)=>{
  const q=s.p[1-i],sd=side(i);let u=inputs[p.id]||{},swing=u.swing
  p.cd-=dt;p.stun=Math.max(0,p.stun-dt);p.hit-=dt;p.action=Math.max(0,p.action-dt);p.flash-=dt
  if(p.bot){
   p.mind=(p.mind??1)-dt
   // Bots show the cut they are winding up, so there is time to answer with the right guard.
   if(p.wind>0&&p.stun<=0){p.wind-=dt;if(p.wind<=0)swing={cut:p.want,power:.4+Math.random()*.4,curve:1}}
   if(p.mind<=0){const r=Math.random(),open=q.stun>0;p.mind=.35+Math.random()*.75;p.plan=open||r<.5?'cut':'guard';p.want=Math.random()<.5?'h':'v';if(p.plan==='cut'){if(q.guard&&Math.random()<.68)p.want=Math.abs(q.blade)<.79?'v':'h';p.wind=open?.12:.46;p.mind+=p.wind}}
   u={guard:p.plan==='guard',blade:p.want==='h'?0:1.5}
  }
  // A held blade: 0 is upright, about 1.57 is level.
  const target=u.blade??(u.z<-.4?0:u.z>.4?1.55:p.blade);p.blade+=(target-p.blade)*(1-Math.exp(-dt*30))
  p.guard=!!(u.guard||Math.abs(u.z||0)>.4)&&p.stun<=0&&p.action<=0
  p.x+=p.vx*dt;p.vx*=Math.exp(-6*dt)
  // Whoever is attacking steps into range, so lost ground stays lost.
  const gap=Math.abs(p.x-q.x),center=(p.x+q.x)/2;p.run=false
  if(p.stun<=0&&gap>2.15&&!p.guard){p.x-=sd*Math.min(gap-2.1,3.4*dt);p.run=gap>2.3}
  if(!swing&&u.stroke)swing={cut:u.stroke==='lob'||u.stroke==='smash'?'v':'h',power:.6,curve:0}
  if(!swing&&u.a&&!p.guard)swing={cut:'h',power:.6,curve:0}
  if(swing&&p.stun<=0&&(p.cd<=0||swing.fix)&&!p.guard){Object.assign(p,{cut:swing.cut||'h',power:swing.power,motion:!!swing.stroke,sweep:Math.sign(swing.curve)||1,action:.36,span:.36,cd:.42,landed:false,lefty:!!u.left});}
  if(inputs[p.id]?.swing)inputs[p.id].swing=null
  if(!p.landed&&p.action<.36-.075){
   p.landed=true
   if(gap<2.75){
    const level=Math.abs(q.blade)>.79,blocked=q.guard&&(p.cut==='h'?!level:level)
    if(blocked){p.stun=.85;p.wind=0;p.vx=sd*3.2;s.clash={t:s.t,x:center,cut:p.cut};q.score+=0}
    else{q.vx=-sd*(5.6+5*p.power)*(q.guard?.85:1);q.stun=.34;q.wind=0;q.hit=.3;q.guard=false;s.touch={t:s.t,i:q.i,power:p.power}}
   }
  }
 })
 for(const p of s.p)if(Math.abs(p.x)>edge&&s.phase==='fight'){p.fall=1.3;p.stun=1.3;s.phase='point';s.wait=0;const w=s.p[1-p.i];w.score++;s.winner=w.i;if(w.score>=3&&!s.practice)s.left=0}
}
