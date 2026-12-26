// Golf Target: everyone plays the same hole at once. Three presses per shot, power shots from a gauge, wind, lies and slopes.
import {hole,count,slope,SEA,CUP,courses} from './holes.js'
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rad=Math.PI/180,rnd=n=>(Math.random()*2-1)*n
export const G=18
// name, carry in metres at full power, loft in degrees
export const clubs=[['Driver',150,36],['Kayu 3',125,39],['Besi 5',100,43],['Besi 8',75,47],['Wedge',50,53],['Cungkil',28,58],['Putter',24,0]]
const PUTT=6
export const shots=[{k:'biasa',n:'Biasa'},{k:'tenaga',n:'Tenaga'},{k:'tomahawk',n:'Tomahawk'},{k:'cobra',n:'Cobra'},{k:'spike',n:'Spike'}]
export const spins=[['Lurus',0,0],['Backspin',0,1],['Topspin',0,-1],['Curve kiri',-1,0],['Curve kanan',1,0]]
export const lies={tee:['Tee',1],fair:['Fairway',1],green:['Green',1],rough:['Rough',.86],pasir:['Pasir',.7]}
// Bar: seconds to full power, half width of the white line, and how far a decent hit may be off.
export const RISE=1.15,FALL=1.05,ZONE=.036,DECENT=2.7,LATE=-.14
const ground={green:[.3,.56,3.1],fair:[.34,.52,6],rough:[.2,.36,13],pasir:[.02,.12,45]}
export const relPar=n=>n===0?'E':n>0?'+'+n:String(n)
export const termOf=(par,n)=>n===1?'HOLE IN ONE!':({'-3':'ALBATROSS!','-2':'EAGLE!','-1':'BIRDIE!',0:'PAR',1:'Bogey',2:'Double bogey'})[n-par]||'+'+(n-par)
export const pointsOf=(par,n)=>Math.max(5,40-(n-par)*20)+(n===1?40:0)
export const now=s=>hole(s.map,s.no)
const say=(s,k,i,o={})=>{s.evn++;s.ev.push({n:s.evn,k,i,...o});if(s.ev.length>16)s.ev.shift()}
/* ---------- Ball ---------- */
// Launches a ball object. pw is power 0..1.12, e the signed impact error in the range -1..1, 0 is perfect.
export function launch(H,p,pw,e=0,sh=p.sh,ok=true){
 const [,carry,loft]=clubs[p.club],b={x:p.bx,y:p.by,z:p.bz,vx:0,vy:0,vz:0,w:1,cv:0,sp:0,t:0,air:true,hit:0,kind:'',still:0,ox:p.bx,oz:p.bz}
 const dev=-e*12*rad*Math.min(1,.2+Math.abs(e)),h=p.h+dev,power=pw*(1-.22*Math.max(0,Math.abs(e)-.25))
 b.dx=-Math.sin(h);b.dz=-Math.cos(h)
 if(p.club===PUTT){const v=Math.sqrt(2*ground.green[2]*carry*power);b.vx=b.dx*v;b.vz=b.dz*v;b.air=false;b.putt=true;return b}
 const kind=ok?shots[sh].k:'biasa',D=carry*power*(lies[p.lie]?.[1]??1)*(p.lie==='pasir'&&p.club>=4?1.25:1)*(kind==='tenaga'?1.12:1)
 b.sp=p.sz||0
 if(kind==='tomahawk'||kind==='cobra'||kind==='spike'){Object.assign(b,{kind,D,oy:b.y,T:kind==='tomahawk'?1.9:kind==='cobra'?.9+D/85:1.2+D/95,w:kind==='tomahawk'?.35:.55,lx:0,lz:0,wx:0,wz:0});return b}
 const a=(loft+(b.sp>0?4:0)*b.sp+(b.sp<0?7:0)*b.sp)*rad,v=Math.sqrt(D*G/Math.sin(2*a))
 // A curve starts out to one side and bends back to the line.
 const side=(p.sx||0),T=2*v*Math.sin(a)/G,off=side*11*rad,c=Math.cos(off),q=Math.sin(off),dx=b.dx*c+b.dz*q,dz=b.dz*c-b.dx*q
 b.vx=dx*v*Math.cos(a);b.vz=dz*v*Math.cos(a);b.vy=v*Math.sin(a);b.y+=.05
 if(side){const l=2*v*Math.cos(a)*q/T;b.cx=-b.dz*l;b.cz=b.dx*l;b.cv=1}
 return b
}
// One small step. Returns what happened: '', 'bounce', 'boom', 'tree', 'water', 'cup' or 'rest'.
export function roll(H,b,dt,wx=0,wz=0){
 let out='';b.t+=dt
 if(b.air&&b.t>20){b.y=Math.max(SEA,H.height(b.x,b.z));return b.y<=SEA?'water':'rest'}
 if(b.air){
  const x0=b.x,y0=b.y,z0=b.z
  if(b.kind&&!b.fall){
   // Special shots follow their own path; only the wind may push them.
   const u=Math.min(1.25,b.t/b.T),D=b.D;b.wx+=wx*b.w*dt;b.wz+=wz*b.w*dt;b.lx+=b.wx*dt;b.lz+=b.wz*dt
   const y=b.kind==='tomahawk'?(20+D*.2)*(1-(1-Math.min(1,u))**2):b.kind==='cobra'?u<.6?1.9*Math.min(1,u*9):1.9+(9+D*.05)*4*((u-.6)/.4)*(1-(u-.6)/.4)-1.9*(u-.6)/.4:u<.34?(24+D*.2)*Math.sin(u/.34*Math.PI/2):(24+D*.2)*(1-(u-.34)/.66)
   const k=b.kind==='tomahawk'?Math.min(1,u):u;b.x=b.ox+b.dx*D*k+b.lx;b.z=b.oz+b.dz*D*k+b.lz;b.y=b.oy+y;b.vx=(b.x-x0)/dt;b.vy=(b.y-y0)/dt;b.vz=(b.z-z0)/dt;b.path=true
   if(b.kind==='tomahawk'&&u>=1){b.fall=true;b.vx=b.vz=0;b.vy=-46}
  }else{b.vx+=(wx*b.w+(b.cv?b.cx:0))*dt;b.vz+=(wz*b.w+(b.cv?b.cz:0))*dt;b.vy-=(b.fall?60:G)*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt}
  for(const s of H.solids){
   if(b.y<s.y0||b.y>s.y1)continue
   const dx=b.x-s.x,dz=b.z-s.z
   if(s.r?dx*dx+dz*dz>s.r*s.r:Math.abs(dx)>s.w||Math.abs(dz)>s.d)continue
   let nx,nz;if(s.r){const l=Math.hypot(dx,dz)||1;nx=dx/l;nz=dz/l;b.x=s.x+nx*s.r;b.z=s.z+nz*s.r}else if(z0>=s.z+s.d||z0<=s.z-s.d){nx=0;nz=Math.sign(z0-s.z);b.z=s.z+nz*s.d}else if(x0>=s.x+s.w||x0<=s.x-s.w){nz=0;nx=Math.sign(x0-s.x);b.x=s.x+nx*s.w}else{b.y=y0;b.vy=Math.abs(b.vy)*.3;b.vx*=.6;b.vz*=.6;b.kind='';
    // Nothing stays on a roof: a slow ball rolls off on the side it is nearest to.
    if(Math.hypot(b.vx,b.vz)<3.5){if(s.w-Math.abs(dx)<s.d-Math.abs(dz))b.vx=(dx<0?-1:1)*3.5;else b.vz=(dz<0?-1:1)*3.5}break}
   const v=b.vx*nx+b.vz*nz,k=s.soft?.22:.45;if(v<0){b.vx=(b.vx-2*v*nx)*k;b.vz=(b.vz-2*v*nz)*k;b.vy*=s.soft?.2:.6}
   b.kind='';b.cv=0;b.sp=0;out='tree';break
  }
  const g=H.height(b.x,b.z)
  if(b.y<=g||b.y<SEA){
   if(g<=SEA){b.y=SEA;return 'water'}
   const lie=H.lie(b.x,b.z),[e,f]=ground[lie]||ground.rough,near=Math.hypot(b.x-H.px,b.z-H.pz);b.y=g;b.lie=lie
   if(near<CUP+.12&&b.vy<0)return 'cup'
   if(b.kind==='tomahawk'){b.vx=b.vy=b.vz=0;b.air=false;b.kind='';b.still=.3;return near<1.1?'cup':'boom'}
   const [sx,sz]=slope(H,b.x,b.z),l=Math.hypot(sx,1,sz),nx=-sx/l,ny=1/l,nz=-sz/l,vn=b.vx*nx+b.vy*ny+b.vz*nz
   let tx=b.vx-vn*nx,ty=b.vy-vn*ny,tz=b.vz-vn*nz;const first=!b.hit++,rest=e*(b.kind==='spike'?.6:1)*(b.sp>0&&first?.75:1);tx*=f;ty*=f;tz*=f
   // Spin bites on the first two touches.
   if(b.sp&&b.hit<3&&lie!=='pasir'){const k=(b.sp>0?-5.2*b.sp:-3.6*b.sp)*(first?1:.7);tx+=b.dx*k;tz+=b.dz*k}
   if(b.path){tx*=.5;ty*=.5;tz*=.5;b.path=false}b.kind='';b.cv=0
   if(-vn*rest>1.1){b.vx=tx-vn*rest*nx;b.vy=ty-vn*rest*ny;b.vz=tz-vn*rest*nz;return out||'bounce'}
   b.vx=tx;b.vz=tz;b.vy=0;b.air=false;return out||'bounce'
  }
  return out
 }
 const lie=b.lie=H.lie(b.x,b.z);if(lie==='air'){return 'water'}
 const mu=(ground[lie]||ground.rough)[2],[sx,sz]=slope(H,b.x,b.z);let v=Math.hypot(b.vx,b.vz)
 b.vx-=sx*G*.8*dt;b.vz-=sz*G*.8*dt;const n=Math.hypot(b.vx,b.vz),k=Math.max(0,n-mu*dt)/(n||1);b.vx*=k;b.vz*=k;v=n*k
 b.x+=b.vx*dt;b.z+=b.vz*dt
 const g=H.height(b.x,b.z);if(g<b.y-.35&&v>4){b.air=true;b.vy=0;return out}b.y=g
 if(Math.hypot(b.x-H.px,b.z-H.pz)<CUP&&v<5.2)return 'cup'
 for(const s of H.solids){if(b.y>s.y1||b.y+.5<s.y0)continue;const dx=b.x-s.x,dz=b.z-s.z,r=s.r?s.r*(s.soft?.25:1):0;if(s.r?Math.hypot(dx,dz)<r:Math.abs(dx)<s.w&&Math.abs(dz)<s.d){const l=Math.hypot(dx,dz)||1;b.x+=dx/l*.3;b.z+=dz/l*.3;b.vx=dx/l*v*.3;b.vz=dz/l*v*.3;return 'tree'}}
 b.still=v<.3?b.still+dt:0;return b.still>.22||b.t>16?'rest':out
}
// Plays a shot ahead of time. trail collects points for drawing.
export function trace(H,p,pw,{wx=0,wz=0,e=0,trail,step=1/60,sh}={}){
 const b=launch(H,p,pw,e,sh??p.sh);let r='',land=null
 for(let i=0;i<1100;i++){r=roll(H,b,step,wx,wz);if(trail&&i%3===0)trail.push([b.x,b.y,b.z]);if(r&&!land&&r!=='tree')land=[b.x,b.z,i*step];if(r==='water'||r==='cup'||r==='rest'||r==='boom')break}
 return {x:b.x,z:b.z,y:b.y,r,land}
}
// The caddie's mark: the power that reaches the pin with no wind. Null when it is out of reach.
export function caddie(H,p){
 const dx=-Math.sin(p.h),dz=-Math.cos(p.h),want=(H.px-p.bx)*dx+(H.pz-p.bz)*dz;if(want<.3)return null
 const far=k=>{const q=trace(H,p,k,{step:p.club===PUTT?1/60:1/45});return q.r==='cup'?want+9:(q.x-p.bx)*dx+(q.z-p.bz)*dz}
 if(far(1)<want-1.5)return null
 let a=.02,b=1;for(let i=0;i<9;i++){const m=(a+b)/2;far(m)<want?a=m:b=m}
 // A putt should reach the hole with a metre to spare.
 return Math.round(Math.min(1,(a+b)/2+(p.club===PUTT?.04:0))*1000)/1000
}
/* ---------- Turns ---------- */
export const pinDist=(H,p)=>Math.hypot(H.px-p.bx,H.pz-p.bz)
export function choose(H,p,x=H.px,z=H.pz){
 if(p.lie==='green')return PUTT
 // Laying up counts the roll as well, so one club less.
 const d=Math.hypot(x-p.bx,z-p.bz)*(x===H.px?1:.88)+(H.height(H.px,H.pz)-p.by)*.8,k=lies[p.lie]?.[1]??1
 for(let c=5;c>=0;c--)if(clubs[c][1]*k*(p.lie==='pasir'&&c>=4?1.25:1)*.98>=d-2)return c
 return p.lie==='pasir'?2:0
}
const headTo=(p,x,z)=>Math.atan2(-(x-p.bx),-(z-p.bz))
function goal(H,p){
 const d=pinDist(H,p);if(d<156)return [H.px,H.pz]
 let best=null;for(const w of H.way){const l=Math.hypot(w[0]-p.bx,w[1]-p.bz),left=Math.hypot(H.px-w[0],H.pz-w[1]);if(l<150&&left<d-25)best=w}
 return best||[H.px,H.pz]
}
function ready(s,p){
 const H=now(s);p.lie=p.hits===0?'tee':H.lie(p.bx,p.bz);if(p.lie==='air')p.lie='rough'
 const [x,z]=goal(H,p);Object.assign(p,{st:'aim',tm:0,h:headTo(p,x,z),q:0,dir:0,pw:0,sh:0,ef:0,sx:0,sz:0,b:undefined,turn:0,rep:0,want:null,dirty:true,gone:0});delete p.b
 p.club=choose(H,p,x,z);stand(p);p.think=.5+Math.random()*1.1;p.plan=p.ai=null
}
// The golfer stands to the left of the ball, side on.
function stand(p){const d=p.lefty?-1:1;p.x=p.bx-Math.cos(p.h)*.95*d;p.z=p.bz+Math.sin(p.h)*.95*d;p.y=p.by}
function open(s,no){
 s.no=no;const H=now(s),n=s.p.length,a=Math.random()*6.283,w=(.35+Math.random()*.65)*H.wind;s.wv=Math.round(w);s.wx=Math.sin(a)*s.wv*.19;s.wz=-Math.cos(a)*s.wv*.19;s.wa=a;s.par=H.par
 s.clock=H.par*24+(H.par>4?10:0);s.phase='play'
 for(const p of s.p){Object.assign(p,{hits:0,done:0,term:'',bx:(p.i-(n-1)/2)*2.6,bz:0});p.by=H.height(p.bx,p.bz);p.g=Math.max(1,p.g);ready(s,p)}
}
export function resetGolf(s){
 if(!courses.includes(s.map))s.map=courses[0]
 Object.assign(s,{ev:[],evn:0,no:0,holes:count(s.map),pt:0,duration:999});s.left=999
 for(const p of s.p)Object.assign(p,{g:1,tot:0,combo:0,best:0,action:0,span:.62,power:.8,tempo:0,down:false,card:[],angle:0,skill:.15+Math.random()*.6})
 open(s,0)
}
const wide=(p,swing)=>(swing?.085:p.id==='host'||p.id==='two'||p.bot?ZONE:.052)*(p.lie==='rough'?.85:p.lie==='pasir'?.7:p.lie==='green'?1.35:1)
export const zone=p=>wide(p,p.mo&&!p.bot)
// Hits the ball. q is where the marker stood when the club met it.
function strike(s,p,q,w){
 const H=now(s),off=Math.abs(q)/w,e=off<=1?0:off<=DECENT?Math.sign(q)*(off-1)/(DECENT-1)*.25:Math.sign(q)*clamp(.3+(off-DECENT)*.12,.3,1),grade=off<=1?2:off<=DECENT?1:0,cost=p.sh>0?1:0
 p.hits++;p.g=clamp(p.g-cost+[0,.12,.34][grade],0,3);p.combo=grade===2?p.combo+1:0;p.best=Math.max(p.best,p.combo)
 if(grade===2)p.score+=Math.min(5,1+p.combo)
 p.fails=cost&&!grade?1:0;p.e=e;p.st='swing';p.tm=.13;p.grade=grade;p.action=p.span*.88;p.power=clamp(p.pw,.2,1);p.q=q
 say(s,grade===2?'pangya':grade?'good':'miss',p.i,{v:grade===2?p.combo:Math.sign(q),x:p.bx,y:p.by,z:p.bz})
}
function sink(s,p){
 const H=now(s),chip=p.from!=='green'&&p.hits>1;p.st='done';p.done=s.t;p.term=termOf(H.par,p.hits);p.tot+=p.hits-H.par;p.card.push(p.hits);p.score+=pointsOf(H.par,p.hits)+(chip?10:0);p.g=Math.min(3,p.g+.2);p.bx=H.px;p.bz=H.pz;p.by=H.height(H.px,H.pz)-.2;delete p.b
 say(s,'cup',p.i,{v:p.hits-H.par,j:p.hits,c:chip?1:0,x:H.px,y:p.by,z:H.pz})
}
function giveUp(s,p){if(p.st==='done')return;const H=now(s);p.st='done';p.done=s.t;p.hits=Math.max(p.hits,H.par+3);p.tot+=3;p.card.push(H.par+3);p.term='Angkat bola';p.score+=pinDist(H,p)<30?5:0;delete p.b;say(s,'pick',p.i,{x:p.bx,y:p.by,z:p.bz})}
function settle(s,p,why){
 const H=now(s),b=p.b
 if(why==='cup')return sink(s,p)
 if(why==='water'){p.hits++;say(s,'water',p.i,{x:b.x,y:SEA,z:b.z});p.st='wet';p.tm=1.15;delete p.b}
 else{p.bx=b.x;p.bz=b.z;p.by=H.height(b.x,b.z);delete p.b;const d=pinDist(H,p);p.st='rest';p.tm=.55;if(d<.95){p.hits++;sink(s,p);return}say(s,'rest',p.i,{v:Math.round(d*10)/10,x:p.bx,y:p.by,z:p.bz})}
 if(p.hits>=H.par+3)giveUp(s,p)
}
/* ---------- CPU ---------- */
function bot(s,p,dt){
 const H=now(s),u={};if(p.st==='aim'){
  p.think-=dt;if(p.think>0)return u
  if(!p.plan){
   // Aim, watch where the wind takes it, correct a few times. Two trial shots per frame keep the picture smooth.
   const [gx,gz]=goal(H,p);if(!p.ai){p.ai={q:{...p,ai:null,sx:0,sz:0,sh:0},kinds:p.club===PUTT||p.g<1?[0]:[0,4,2,3],n:0,i:0,j:0,a:.03,b:1,tx:gx,tz:gz,best:null}}
   const m=p.ai,q=m.q;for(let two=0;two<2;two++){
    q.sh=m.kinds[m.n];q.h=headTo(q,m.tx,m.tz);const k=(m.a+m.b)/2,r=trace(H,q,k,{wx:s.wx,wz:s.wz,step:q.club===PUTT?1/40:1/30})
    if(m.j<7){Math.hypot(r.x-q.bx,r.z-q.bz)<Math.hypot(m.tx-q.bx,m.tz-q.bz)&&r.r!=='cup'?m.a=k:m.b=k;m.j++;continue}
    const e=r.r==='cup'?0:Math.hypot(r.x-gx,r.z-gz)+(r.r==='water'?60:0);if(!m.best||e<m.best.m-(q.sh!==m.best.sh?6:0))m.best={m:e,h:q.h,k,sh:q.sh}
    m.tx+=(gx-r.x)*.9;m.tz+=(gz-r.z)*.9;m.j=0;m.a=.03;m.b=1
    if(e<.5||++m.i>3){m.i=0;m.tx=gx;m.tz=gz;if(m.best.m<14||++m.n>=m.kinds.length){m.done=1;break}}
   }
   if(!m.done)return u
   const best=m.best;p.ai=null
   const w=1-p.skill;p.plan={h:best.h+rnd(p.club===PUTT?.12:.11)*w,k:clamp(best.k*(1+rnd(p.club===PUTT?.55:.2)*w)+(p.club===PUTT?.015:0),.04,.98),e:Math.random()<p.skill*.6?rnd(.03):rnd(.06+.1*w),sh:best.sh};p.think=.25;p.club===PUTT||(p.dirty=true);return u
  }
  const g=Math.atan2(Math.sin(p.plan.h-p.h),Math.cos(p.plan.h-p.h));if(Math.abs(g)>.004){p.h+=clamp(g,-dt*.9,dt*.9);stand(p);return u}
  p.h=p.plan.h;p.sh=p.plan.sh;u.a=true
 }else if(p.st==='bar'){if(p.dir>0&&!p.pw&&p.q>=p.plan.k){p.q=p.plan.k;u.a=true}else if(p.pw&&p.dir<0&&p.q<=p.plan.e)u.a=true}
 return u
}
/* ---------- Clock ---------- */
export function stepGolf(s,dt,inputs){
 const H=now(s);s.left=999
 if(s.phase==='end'){s.pt-=dt;for(const p of s.p)p.action=Math.max(0,p.action-dt);if(s.pt<=0){if(s.no+1>=s.holes&&!s.practice){s.left=0;return}open(s,(s.no+1)%s.holes);s.phase='intro';s.pt=2.8;say(s,'hole',-1,{v:s.no})}return}
 if(s.phase==='intro'){s.pt-=dt;if(s.pt<=0)s.phase='play';return}
 if(!s.practice)s.clock=Math.max(0,s.clock-dt)
 for(const p of s.p){
  const u=p.bot?bot(s,p,dt):inputs[p.id]||{},swing=u.swing;if(swing)u.swing=null
  if(!p.bot)p.mo=!!u.assist
  p.action=Math.max(0,p.action-dt);p.run=false
  const press=!!u.a&&!p.down;p.down=!!u.a
  if(p.st==='aim'){
   p.tm+=dt;if(!!u.left!==p.lefty){p.lefty=!!u.left;stand(p)}
   const x=Math.abs(u.x||0)>.12?u.x:0;p.turn=x?Math.min(1,p.turn+dt*1.4):0
   if(x&&!p.bot){p.h-=x*Math.abs(x)*(.1+.75*p.turn)*(p.lie==='green'?.45:1)*dt;p.dirty=true;stand(p)}
   if(Math.abs(u.z||0)>.6){p.rep-=dt;if(p.rep<=0&&p.lie!=='green'){p.rep=p.rep<-9?.3:.32;const c=clamp(p.club+Math.sign(u.z),0,p.lie==='fair'&&pinDist(H,p)<30?PUTT:5);if(c!==p.club){p.club=c;if(c===PUTT)p.sh=0;p.dirty=true;say(s,'club',p.i)}}}else p.rep=0
   if(u.s1&&p.club!==PUTT){if(p.g<1){p.sh=0;say(s,'empty',p.i)}else{p.sh=(p.sh+1)%5;p.dirty=true;say(s,'shot',p.i,{v:p.sh})}}
   if(u.s2&&p.club!==PUTT){p.ef=(p.ef+1)%5;[,p.sx,p.sz]=spins[p.ef];p.dirty=true;say(s,'spin',p.i,{v:p.ef})}
   p.wait=(p.wait||0)-dt;if(p.dirty&&p.wait<=0){p.dirty=false;p.wait=.12;if(!p.bot)p.want=caddie(H,p)}
   if(swing&&p.tm>.35){
    // The first swing sets it. A plain swing: your own steady tempo is the caddie's power, slower falls short, faster runs long.
    p.tempo||=clamp(swing.power,.35,.95);const d=swing.power-p.tempo,full=p.want==null?1:p.want;p.pw=clamp(full*(1+Math.sign(d)*Math.max(0,Math.abs(d)-.05)*.9),.03,1);p.tempo=clamp(p.tempo+d*.3,.35,.95);p.from=p.lie
    strike(s,p,Math.abs(d)<.05?0:Math.sign(d)*clamp(Math.abs(d)*.42,.05,.13),.05)
   }else if(press&&p.tm>.2){p.st='bar';p.q=0;p.dir=1;p.pw=0;p.from=p.lie;say(s,'bar',p.i)}
  }else if(p.st==='bar'){
   if(p.dir>0){p.q+=dt/RISE;if(p.q>=1||p.pw&&p.q>=Math.max(.45,p.pw)){p.q=Math.min(p.q,1);p.dir=-1}}else p.q-=dt/FALL
   if(!p.bot&&p.club!==PUTT&&(Math.abs(u.x||0)>.35||Math.abs(u.z||0)>.35)){p.sx=clamp(u.x||0,-1,1);p.sz=clamp(u.z||0,-1,1)}
   if(!p.pw){if(press){p.pw=Math.max(.03,p.q);say(s,'power',p.i,{v:p.pw})}else if(p.dir<0&&p.q<=0){p.st='aim';p.q=0;p.tm=0}}
   // A swing reaches us a moment after the hand did it.
   else if(p.dir<0&&(press||swing)&&p.q<.4){strike(s,p,p.q+(swing?.05:0),zone(p))}
   else if(p.dir<0&&p.q<LATE)strike(s,p,LATE,ZONE)
  }else if(p.st==='swing'){p.tm-=dt;if(p.tm<=0){p.b=launch(H,p,p.pw,p.e,p.sh,!p.fails);p.st='fly';p.acc=0;p.used=p.fails?0:p.sh;say(s,'hit',p.i,{v:p.used,x:p.bx,y:p.by,z:p.bz,p:p.pw})}}
  else if(p.st==='fly'){
   p.acc+=dt;const b=p.b
   while(p.acc>=1/120){p.acc-=1/120;const r=roll(H,b,1/120,s.wx,s.wz);if(!r)continue
    if(r==='bounce'||r==='tree'||r==='boom')say(s,r,p.i,{v:b.lie,x:b.x,y:b.y,z:b.z})
    if(r==='boom')b.still=0
    if(r==='cup'||r==='water'||r==='rest'){settle(s,p,r);break}}
  }else if(p.st==='rest'||p.st==='wet'){p.tm-=dt;if(p.tm<=0)ready(s,p)}
 }
 const all=s.p.every(p=>p.st==='done')
 // Balls already on their way may finish after the bell.
 if(s.clock<=0)for(const p of s.p)if(p.st!=='done'&&p.st!=='fly'&&p.st!=='swing')giveUp(s,p)
 if(all||s.practice&&s.p.filter(p=>!p.bot).every(p=>p.st==='done')){s.phase='end';s.pt=3.4;say(s,'end',-1,{v:s.no})}
}
