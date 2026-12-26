// Hoop Shot: half-court street basketball. Blue and red share one ring, 2 points inside the line and 3 outside.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rng=n=>(Math.random()*2-1)*n
export const TIME=120,SHOT=14,RIM=[0,2.9,-4],ARC=5.9,G=18,JUMP=6.8,BEST=[.38,.58]
// speed, three, mid, inside, block, rebound, steal, dunks
export const roles=[
 {n:'Guard',tip:'Lari kencang, jago 3 angka',v:6.4,s:[.92,.88,.8],b:.5,r:.55,t:1.25,d:0,z:.94},
 {n:'Forward',tip:'Serba bisa, bisa dunk',v:6,s:[.76,.86,.95],b:.8,r:.85,t:.95,d:1,z:1.04},
 {n:'Center',tip:'Jago blok, rebound, dunk',v:5.45,s:[.5,.74,1],b:1.15,r:1.25,t:.65,d:1,z:1.16},
]
const say=(s,k,i,o)=>{s.ev.push({n:++s.evn,k,i,...o});if(s.ev.length>14)s.ev.shift()}
export const range=(x,z)=>Math.hypot(x-RIM[0],z-RIM[2])
const gap=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z),mates=(s,p)=>s.p.filter(q=>q!==p&&q.i%2===p.i%2),foes=(s,p)=>s.p.filter(q=>q.i%2!==p.i%2)
const mark=(s,p)=>s.p[p.i^1]||foes(s,p)[0]
const busy=p=>p.st==='stun'||p.st==='dunk'||p.st==='shot'
function lineup(s,w){
 const n=s.p.length;s.own=w;s.clear=false;s.sc=SHOT;s.phase='check';s.wait=1.5
 for(const p of s.p){const k=Math.floor(p.i/2),a=[Math.PI/2,Math.PI*.22,Math.PI*.78][k]??Math.PI/2,R=p.i%2===w?ARC+.75:ARC-.7;Object.assign(p,{hx:Math.cos(a)*R,hz:clamp(RIM[2]+Math.sin(a)*R,-4.6,4.6),st:'',tm:0,vx:0,vz:0,q:0,hold:false,feint:0})}
 const p=s.p.filter(p=>p.i%2===w)[0];s.ball={type:'ball',st:'held',i:p.i,x:p.x,y:1,z:p.z,vx:0,vy:0,vz:0,t:0}
}
export function resetRing(s){
 Object.assign(s,{ev:[],evn:0,sc:SHOT,own:0,clear:false,phase:'check',wait:.3,o:[]})
 s.p.forEach((p,i)=>Object.assign(p,{cl:s.p.length<3?1:[0,2,1][Math.floor(i/2)%3],y:0,vy:0,cds:0,cdg:0,pts:0,run3:0,ai:{},made:0,reb:0,blk:0,stl:0,ask:0,cd:0}))
 lineup(s,Math.random()<.5?0:1);s.wait=.3;for(const p of s.p){p.x=p.hx;p.z=p.hz;p.angle=Math.atan2(p.x,p.z-RIM[2])}
}
const holder=s=>s.ball.st==='held'?s.p[s.ball.i]:null
function gain(s,p,how){
 const b=s.ball,w=p.i%2;b.st='held';b.i=p.i;b.fire=0;if(s.own!==w){s.own=w;s.sc=SHOT;s.clear=range(p.x,p.z)<ARC}else if(how==='reb')s.sc=Math.max(s.sc,8)
 if(how)say(s,how,p.i,{x:p.x,z:p.z});p.ask=0
}
function loose(s,vx,vy,vz){Object.assign(s.ball,{st:'loose',vx,vy,vz,t:0,i:-1})}
export function chance(s,p,grade){
 const R=range(p.x,p.z),o=roles[p.cl],zone=R>ARC?0:R>3?1:2;let c=o.s[zone]*[.6,.66,.86][zone]-(R>ARC?(R-ARC)*.075:0)
 c*=grade===2?1.42:grade===1?1.02:.45;const d=foes(s,p).filter(q=>q.st!=='stun').reduce((a,q)=>{const e=gap(p,q),front=(q.x-p.x)*(RIM[0]-p.x)+(q.z-p.z)*(RIM[2]-p.z)>-.2;return front?Math.max(a,(1-Math.min(1,e/1.7))*(q.y>.3?1.5:1)):a},0)
 return clamp(c-d*.36+(p.run3>=3?.14:0),.03,grade===2?.96:.88)
}
function release(s,p,grade){
 const b=s.ball,R=range(p.x,p.z),c=chance(s,p,grade);p.st='jump';p.rel=.25;p.hold=false;p.cd=.4
 const blocker=foes(s,p).find(q=>q.y>.28&&q.st!=='stun'&&gap(p,q)<1.45&&Math.random()<roles[q.cl].b*.8);if(blocker){blocker.blk++;const dx=p.x-blocker.x,dz=p.z-blocker.z,l=Math.hypot(dx,dz)||1;b.x=p.x;b.z=p.z;b.y=2.4;loose(s,dx/l*5+rng(2),2.4,dz/l*5+rng(2));s.own=-1;s.last=p.i%2;say(s,'block',blocker.i,{x:p.x,z:p.z,j:p.i});return}
 const ok=Math.random()<c;Object.assign(b,{st:'shot',i:p.i,ox:p.x,oy:2.15+p.y,oz:p.z,t:0,T:.62+R*.075,ok:ok?1:0,v:R>ARC?3:2,g:grade,fire:p.run3>=3?1:0,mx:ok?0:rng(.55),mz:ok?0:rng(.4)});p.action=p.span=.42
 say(s,'shoot',p.i,{v:b.v,g:grade,c:+c.toFixed(2),x:p.x,z:p.z})
}
function score(s,p,v,dunk){
 const w=p.i%2;s.team[w]+=v;p.pts+=v;p.made++;p.run3++;for(const q of foes(s,p))q.run3=0
 say(s,dunk?'dunk':'score',p.i,{v,q:p.run3,x:p.x,z:p.z});if(p.run3===3)say(s,'fire',p.i,{x:p.x,z:p.z})
 s.phase='made';s.wait=1.5;s.own=1-w;for(const q of s.p)if(q.i%2===w)q.joy=1.5
}
function pass(s,p,q){const b=s.ball;Object.assign(b,{st:'pass',i:p.i,j:q.i,x:p.x,y:1.35,z:p.z,t:0,cut:0});p.cd=.35;p.action=p.span=.3;say(s,'pass',p.i,{j:q.i,x:p.x,z:p.z})}
// The mate you point at, or whoever is most open.
function target(s,p,x,z){return mates(s,p).filter(q=>!busy(q)).map(q=>{const d=gap(p,q)||1,dot=((q.x-p.x)*x+(q.z-p.z)*z)/d,open=foes(s,q).reduce((a,f)=>Math.min(a,gap(f,q)),4);return [q,(Math.abs(x)+Math.abs(z)>.2?dot*3:0)+open*.7+(q.ask>0?4:0)]}).sort((a,b)=>b[1]-a[1])[0]?.[0]}
// Where somebody without orders should be. Also steers phones on automatic running.
function wander(s,p){
 const b=s.ball,h=holder(s),off=s.own===p.i%2,A=p.ai;let x=p.x,z=p.z
 if(b.st==='loose'){const first=s.p.filter(q=>q.i%2===p.i%2&&q.st!=='stun').sort((a,c)=>gap(a,b)-gap(c,b))[0]===p;if(first||s.p.length<3){x=b.x+b.vx*.25;z=b.z+b.vz*.25}else{x=b.x*.5+(p.i%4<2?-1.5:1.5);z=b.z*.5}}
 else if(b.st==='shot'&&!off||b.st==='shot'&&b.i!==p.i){const a=Math.atan2(p.z-RIM[2],p.x)||1;x=Math.cos(a)*1.6;z=RIM[2]+Math.abs(Math.sin(a))*1.7+.5}
 else if(h===p){
  if(s.clear){const a=Math.atan2(p.z-RIM[2],p.x);x=Math.cos(a)*(ARC+.8);z=Math.max(-3.8,RIM[2]+Math.sin(a)*(ARC+.8))}
  else{A.lane??=rng(1);x=A.lane*2.2;z=RIM[2]+(roles[p.cl].d?1.3:2.8)}
 }
 else if(off){const k=Math.floor(p.i/2),a=(k%2?.18:.82)*Math.PI+Math.sin(s.t*.35+p.i)*.35,cut=Math.sin(s.t*.8+p.i*2)>.55,R=cut?2.4:p.cl===2?3.4:ARC+.45;x=Math.cos(a)*R;z=clamp(RIM[2]+Math.sin(a)*R,-4,4.4)}
 else{const m=mark(s,p),d=range(m.x,m.z)||1,k=h===m?.92:1.7;x=m.x-(m.x-RIM[0])/d*k;z=m.z-(m.z-RIM[2])/d*k}
 return {x:(x-p.x)*2.4,z:(z-p.z)*2.4}
}
function bot(s,p,dt){
 const b=s.ball,A=p.ai,u=wander(s,p),h=holder(s);A.t=(A.t??.4)-dt
 if(p.st==='shot'){u.a=p.q<(A.q??.45);return u}
 if(A.t>0)return u;A.t=.16+Math.random()*.16
 if(h===p){
  const near=foes(s,p).reduce((a,q)=>q.st==='stun'?a:Math.min(a,gap(p,q)),9),R=range(p.x,p.z),c=chance(s,p,1),ask=mates(s,p).find(q=>q.ask>0)
  if(s.clear)return u
  if(ask&&Math.random()<.5){u.s1=true;u.to=ask;return u}
  if(R<2.3&&Math.random()<.5||c>.5&&Math.random()<.16||near>1.8&&c>.38&&Math.random()<.2||R>ARC&&Math.random()<.05||s.sc<2.5&&Math.random()<.6){A.q=Math.random()<.3?.42+Math.random()*.14:.25+Math.random()*.42;u.a=u.press=true;A.lane=rng(1);return u}
  if(near<1.5){const r=Math.random();if(r<.16&&p.cdg<=0)u.s2=true;else if(r<.3)u.s1=true}
  if(Math.random()<.05)A.lane=rng(1)
 }else if(s.own!==p.i%2&&h){
  const d=gap(p,h);if((h.st==='shot'&&d<1.7||h.st==='dunk'&&d<2.4)&&p.y===0&&Math.random()<.5)u.a=u.press=true;else if(d<1.3&&h.st===''&&Math.random()<.055)u.s1=true
 }else if((b.st==='loose'||b.st==='shot'&&b.t>b.T*.75)&&gap(p,b)<1.5&&b.y>1.7&&b.y<3.6&&Math.random()<.35)u.a=u.press=true
 return u
}
export function stepRing(s,dt,inputs){
 const b=s.ball,flying=b.st==='shot'||s.phase==='made'
 s.left=s.practice?TIME:Math.max(flying?.02:0,TIME-s.t);s.wait-=dt
 if(s.phase==='check'&&s.wait<=0){s.phase='play';say(s,'check',b.i)}
 if(s.phase==='made'&&s.wait<=0){lineup(s,s.own);if(!s.practice&&s.t>=TIME){s.left=0;return}}
 const live=s.phase==='play'
 if(live&&b.st!=='shot'){s.sc-=dt;if(s.sc<=0&&s.own>=0){say(s,'late',-1,{v:s.own});lineup(s,1-s.own)}}
 for(const p of s.p){
  p.cd-=dt;p.cds-=dt;p.cdg=Math.max(0,p.cdg-dt);p.hit-=dt;p.flash-=dt;p.ask=Math.max(0,p.ask-dt);p.joy=Math.max(0,(p.joy||0)-dt);p.action=Math.max(0,p.action-dt);p.rel=Math.max(0,(p.rel||0)-dt)
  const o=roles[p.cl],raw=inputs[p.id]||{},u=p.bot?bot(s,p,dt):raw,has=holder(s)===p,swing=u.swing;if(swing)u.swing=null
  let x=u.x||0,z=u.z||0;if(!p.bot&&u.assist&&!x&&!z&&live)({x,z}=wander(s,p))
  if(s.phase==='check'){x=(p.hx-p.x)*3;z=(p.hz-p.z)*3}else if(s.phase==='made')x=z=0
  const l=Math.max(1,Math.hypot(x,z));x/=l;z/=l
  if(p.tm>0&&(p.tm-=dt)<=0&&p.st!=='shot')p.st=''
  // Dunks fly along a set path to the ring.
  if(p.st==='dunk'){const k=1-Math.max(0,p.tm)/.62;p.x=p.ox+(0-p.ox)*k;p.z=p.oz+(RIM[2]+.75-p.oz)*k;p.y=Math.sin(Math.min(1,k*1.15)*Math.PI*.62)*1.75;p.angle=Math.atan2(p.ox,p.oz-RIM[2]);p.run=false
   if(b.st==='held'&&b.i===p.i&&!p.tried&&k>.45){p.tried=true;const q=foes(s,p).find(q=>q.y>.3&&gap(p,q)<1.6&&Math.random()<roles[q.cl].b*.6);if(q){q.blk++;loose(s,rng(3),3,5);s.last=p.i%2;s.own=-1;p.st='stun';p.tm=.7;p.vy=0;say(s,'block',q.i,{x:p.x,z:p.z,j:p.i});continue}}
   if(p.tm<=.06&&b.i===p.i&&b.st==='held'){b.st='net';b.t=0;b.x=0;b.y=RIM[1];b.z=RIM[2];score(s,p,2,true);p.st='hang';p.tm=.5;p.y=1.55;p.vy=0}
   continue}
  if(p.st==='hang'){continue}
  const slow=p.st==='shot'?.25:p.st==='stun'||p.st==='steal'?0:p.st==='drive'?0:1,v=o.v*(has?s.p.some(q=>q.i%2!==p.i%2&&q.st===''&&gap(p,q)<1.15&&(q.x-p.x)*x+(q.z-p.z)*z>.2)?.55:.9:1)*slow
  p.x+=(x*v+p.vx)*dt;p.z+=(z*v+p.vz)*dt;const drag=Math.exp(-(p.st==='drive'?2:6)*dt);p.vx*=drag;p.vz*=drag;p.x=clamp(p.x,-7.5,7.5);p.z=clamp(p.z,-4.75,5)
  p.run=slow>0&&Math.abs(x)+Math.abs(z)>.12&&p.y===0
  if(p.vy||p.y>0){p.vy-=G*dt;p.y+=p.vy*dt;if(p.y<=0){p.y=0;p.vy=0;if(p.st==='jump')p.st=''}}
  const rim=Math.atan2(p.x-RIM[0],p.z-RIM[2]),h=holder(s)
  if(p.st==='shot'||has&&!p.run)p.angle=rim;else if(p.run)p.angle=Math.atan2(-x,-z);else if(h&&h!==p)p.angle=Math.atan2(p.x-h.x,p.z-h.z);else if(!h)p.angle=Math.atan2(p.x-b.x,p.z-b.z)
  if(!live)continue
  if(u.swap&&!has&&p.cds<=0){p.cl=(p.cl+1)%3;p.cds=1;say(s,'role',p.i,{v:p.cl,x:p.x,z:p.z})}
  const press=p.bot?u.press:u.tap||u.jump,down=p.bot?u.a:!!u.a
  if(p.st==='shot'){
   p.q+=dt/.76;p.held=(p.held||0)+dt
   const auto=p.snap>0;if(p.snap===0&&!down&&p.held<.13)p.snap=1
   if(auto?p.q>=.47:!down&&p.snap===0||p.q>.86){const g=auto?p.grade:p.q>=BEST[0]&&p.q<=BEST[1]?2:p.q>.24&&p.q<.72?1:0;release(s,p,g)}
   continue
  }
  if(p.st==='stun'||p.st==='steal'||p.st==='drive')continue
  if(has){
   const R=range(p.x,p.z)
   if(s.clear&&R>=ARC){s.clear=false;say(s,'clear',p.i,{x:p.x,z:p.z})}
   if((press||swing)&&p.cd<=0){
    if(s.clear){if(p.cds<=0){p.cds=1;say(s,'must',p.i,{x:p.x,z:p.z})}}
    else if(R<2.35&&o.d&&(p.run||R<1.7)){p.st='dunk';p.tm=.62;p.ox=p.x;p.oz=p.z;p.tried=false;say(s,'fly',p.i,{x:p.x,z:p.z})}
    else{p.st='shot';p.tm=0;p.q=0;p.held=0;p.vy=JUMP;p.y=.01;p.snap=0;p.grade=1;if(swing){p.snap=1;p.grade=swing.power>.4&&swing.power<.85?2:1;p.motion=true;p.lefty=!!swing.left}}
   }
   else if(u.s1&&p.cd<=0){const q=u.to||target(s,p,x,z);if(q)pass(s,p,q);else if(p.cdg<=0)drive(s,p,x,z)}
   else if(u.s2&&p.cdg<=0)drive(s,p,x,z)
  }else{
   if((press||swing)&&p.y===0&&p.cd<=0){p.vy=JUMP*(p.cl===2?1.08:1);p.y=.01;p.st='jump';p.cd=.25;say(s,'jump',p.i,{x:p.x,z:p.z})}
   if(u.s1){if(s.own===p.i%2)p.ask=1.6;else if(p.cds<=0&&h){p.cds=1.15;p.st='steal';p.tm=.3;const d=gap(p,h),a=Math.atan2(p.x-h.x,p.z-h.z);p.angle=a;p.vx=-Math.sin(a)*5;p.vz=-Math.cos(a)*5;p.action=p.span=.3
    if(d<1.55&&h.st!=='drive'&&h.st!=='dunk'&&Math.random()<(h.st==='shot'?.15:.42)*o.t){p.stl++;gain(s,p,'steal');h.st='stun';h.tm=.4}else{p.tm=.48;say(s,'whiff',p.i,{x:p.x,z:p.z})}}}
   if(u.s2&&p.cdg<=0){p.cdg=1.7;const a=Math.abs(x)+Math.abs(z)>.1?Math.atan2(-x,-z):p.angle;p.vx-=Math.sin(a)*10;p.vz-=Math.cos(a)*10;say(s,'dash',p.i,{x:p.x,z:p.z})}
  }
 }
 // Bodies.
 for(const p of s.p)for(const q of s.p){if(p.i>=q.i||p.st==='dunk'||q.st==='dunk'||p.st==='hang'||q.st==='hang')continue;const d=gap(p,q)||.01,r=.82;if(d<r){const w=roles[q.cl].z/(roles[p.cl].z+roles[q.cl].z),e=r-d,nx=(q.x-p.x)/d,nz=(q.z-p.z)/d;p.x-=nx*e*w;p.z-=nz*e*w;q.x+=nx*e*(1-w);q.z+=nz*e*(1-w)}}
 ballStep(s,dt)
 for(const p of s.p)p.score=s.team[p.i%2]
}
function drive(s,p,x,z){
 p.cdg=2.6;p.st='drive';p.tm=.34;const a=Math.abs(x)+Math.abs(z)>.1?Math.atan2(-x,-z):Math.atan2(p.x-RIM[0],p.z-RIM[2])+(Math.random()<.5?.7:-.7);p.angle=a;p.vx=-Math.sin(a)*11.5;p.vz=-Math.cos(a)*11.5;say(s,'cross',p.i,{x:p.x,z:p.z})
 for(const q of foes(s,p))if(q.st===''&&gap(p,q)<1.9&&Math.random()<.55){q.st='stun';q.tm=.85;say(s,'ankle',q.i,{x:q.x,z:q.z,j:p.i})}
}
function ballStep(s,dt){
 const b=s.ball;b.t+=dt
 if(b.st==='held'){const p=s.p[b.i],up=p.st==='shot'||p.st==='dunk',f=up?.18:.55;b.x=p.x-Math.sin(p.angle)*f+Math.cos(p.angle)*(up?0:.28);b.z=p.z-Math.cos(p.angle)*f-Math.sin(p.angle)*(up?0:.28);b.y=up?p.y+2.05:.35+.75*Math.abs(Math.cos(s.t*7.5));b.vx=b.vz=b.vy=0;return}
 if(b.st==='net'){b.y=Math.max(.32,RIM[1]-b.t*b.t*7);return}
 if(b.st==='shot'){
  const u=Math.min(1,b.t/b.T),h=1.5+Math.hypot(b.ox,b.oz+4)*.16;b.x=b.ox+(RIM[0]+b.mx-b.ox)*u;b.z=b.oz+(RIM[2]+b.mz-b.oz)*u;b.y=b.oy+(RIM[1]+.1-b.oy)*u+4*h*u*(1-u)
  if(u>=1){const p=s.p[b.i];if(b.ok){b.st='net';b.t=0;score(s,p,b.v)}else{p.run3=0;s.last=p.i%2;s.own=-1;loose(s,rng(3.4),3.2+Math.random()*2.2,1.2+Math.random()*3.6);say(s,'rim',p.i,{x:0,z:RIM[2]})}}
  return
 }
 if(b.st==='pass'){
  const q=s.p[b.j],dx=q.x-b.x,dz=q.z-b.z,d=Math.hypot(dx,dz)||.01,v=15*dt;b.x+=dx/d*Math.min(v,d);b.z+=dz/d*Math.min(v,d);b.y=1.35
  const thief=s.p.find(f=>f.i%2!==q.i%2&&f.st!=='stun'&&!(b.cut>>f.i&1)&&gap(f,b)<.85);if(thief){b.cut|=1<<thief.i;if(Math.random()<.34*roles[thief.cl].t){thief.stl++;gain(s,thief,'steal');return}}
  if(d<.6)gain(s,q,'catch');return
 }
 // Loose ball.
 b.vy-=G*.72*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt
 if(b.y<.32){b.y=.32;b.vy=Math.abs(b.vy)*.62;b.vx*=.82;b.vz*=.82;if(b.vy>1)say(s,'bounce',-1,{x:b.x,z:b.z});else b.vy=0}
 if(Math.abs(b.x)>7.6){b.x=clamp(b.x,-7.6,7.6);b.vx*=-.7}if(b.z>5.1||b.z<-4.7){b.z=clamp(b.z,-4.7,5.1);b.vz*=-.7}
 if(s.phase!=='play')return
 const near=s.p.filter(p=>p.st!=='stun'&&p.st!=='steal'&&!(p.rel>0)&&Math.hypot(p.x-b.x,p.z-b.z)<(p.y>0?1.25:.95)&&b.y<1.75+p.y*1.15+(p.cl===2?.25:0))
 if(near.length&&b.t>.12){const p=near.sort((a,c)=>(roles[c.cl].r+(c.y>.2?.6:0)+Math.random()*.7)-(roles[a.cl].r+(a.y>.2?.6:0)+Math.random()*.7))[0],o=s.last??-1;s.own=o;p.reb++;gain(s,p,b.y>1.3||p.y>.2?'reb':'grab')}
}
