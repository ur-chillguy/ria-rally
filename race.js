// Crazy Race: karts, slides, turbo reserves, jumps and items. The host runs this; phones only receive the state.
import {track,at,place,locate,ahead,height,hazard,order,VOID,SHOULDER} from './tracks.js'
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,u)=>a+(b-a)*u,turnTo=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d}
export const LAPS=3,FULL=10,BURN=1.14,GOOD=.5,PERFECT=.8,speeds=[17.5,21,23.5,26.5],points=[10,8,6,5,4,3,2,1]
// n: name, x: what ten mangoes add. The odds run from the leader to the last kart.
export const items=[
 {k:'kelapa',n:'Kelapa',x:'ledakan lebar',odds:[2,3.2,1]},{k:'roket',n:'Petasan',x:'lebih kencang',odds:[0,3.6,3.6]},
 {k:'dus',n:'Dus Mercon',x:'langsung meledak',odds:[4,1.8,0]},{k:'sambal',n:'Sambal',x:'bikin lemas',odds:[4,1.8,0]},
 {k:'tameng',n:'Tameng',x:'tahan sampai kena',odds:[3,2,.8]},{k:'jamu',n:'Jamu',x:'lebih lama',odds:[1.2,3,3]},
 {k:'topeng',n:'Topeng',x:'lebih lama',odds:[0,.6,3]},{k:'kentongan',n:'Kentongan',x:'lebih lama',odds:[0,.2,1.6]},{k:'tawon',n:'Tawon',x:'sengat semua di depan',odds:[0,.2,1.7]}]
export const itemAt=k=>items.findIndex(i=>i.k===k)
export function tie(s){if(!s.m||s.m.name!==s.map)Object.defineProperty(s,'m',{value:track(s.map),enumerable:false,configurable:true,writable:true});return s.m}
const event=(s,k,p,v,j)=>{s.ev.push({n:++s.evn,k,i:p?p.i:-1,...(v!=null?{v}:{}),...(j!=null?{j}:{}),x:p?.x||0,y:p?.y||0,z:p?.z||0});if(s.ev.length>16)s.ev.shift()}
export function resetRace(s){
 if(!order.includes(s.map))s.map=order[0]
 const m=tie(s);s.ev=[];s.evn=0;s.laps=LAPS;s.got=m.things.map(()=>0);s.o=[];s.uid=0;s.rare=0;s.first=0
 // People start at the back of the grid, like everyone who wants a race worth winning.
 const grid=[...s.p].sort((a,b)=>(a.bot?0:1)-(b.bot?0:1)||a.i-b.i)
 grid.forEach((p,j)=>{const back=-5-Math.floor(j/2)*4.4-(j%2)*1.6,q=place(m,back,j%2?2.7:-2.7)
  Object.assign(p,{x:q.x,z:q.z,y:q.y,vy:0,h:Math.atan2(-q.tx,-q.tz),v:0,s:(back+m.n)%m.n,d:back,off:0,cut:-1,gr:true,air:0,st:'ok',tm:0,sd:0,m:0,c:0,sl:0,lv:0,res:0,fr:0,it:-1,cnt:0,roll:0,sh:0,mk:0,slow:0,tnt:0,hops:0,inv:0,rev:0,lap:1,pos:j+1,done:0,rank:0,safe:0,best:0,sx:0,wrong:0,score:0})
  p.ai={sk:.58+Math.random()*.38,ln:Math.random()*2-1,pace:.9+Math.random()*.07,use:1,t:Math.random()*9,rev:.62+Math.random()*.42,hold:false,side:0};p.im={pad:0,lapAt:0,held:false,safe:q}
 })
}
const im=p=>p.im??={pad:0,lapAt:0,held:false},cutOf=(m,p)=>p.cut>=0?m.cuts[p.cut]:null
export function boost(p,lv,sec){p.lv=Math.max(p.res>0?p.lv:0,lv);p.res=Math.min(p.res+sec,3.6)}
// During the countdown: hold turbo to rev. Too much and the engine chokes at the start.
export function revUp(s,dt,inputs){
 for(const p of s.p){const u=inputs[p.id]||{},on=p.bot?p.rev<p.ai.rev&&s.t>-1.25:u.guard||u.z<-.5;p.rev=clamp(p.rev+(on?dt*.72:-dt*.85),0,1.25)}
}
function launch(s){for(const p of s.p){const r=p.rev;if(r>1){p.st='stall';p.tm=.75;event(s,'stall',p)}else if(r>.55){boost(p,r>.8?2:1,r>.8?1.25:.7);p.v=r>.8?13:8;event(s,'start',p,r>.8?2:1)}}}
/* ---------- Being hit ---------- */
export function hurt(s,p,kind,by){
 if(p.mk>0||p.inv>0||p.st==='fall'||p.done)return false
 if(p.sh>0){p.sh=0;p.inv=.7;event(s,'guard',p);return false}
 p.st=kind;p.tm=kind==='blast'?1.45:1.05;if(kind==='blast'){p.vy=7.5;p.gr=false}p.v*=.25;p.sd=p.m=p.c=p.lv=p.res=p.tnt=0;p.inv=p.tm+1.3;const lost=Math.min(p.fr,3);p.fr-=lost;event(s,kind,p,lost,by);return true
}
function blast(s,o,r,by){event(s,'boom',o,r);for(const p of s.p)if(Math.hypot(p.x-o.x,p.z-o.z)<r&&Math.abs(p.y-(o.y||0))<3.4)hurt(s,p,'blast',by)}
/* ---------- One kart ---------- */
function drive(s,m,p,u,dt){
 const a=im(p),up=!!(u.jump||u.tap||u.a&&!a.held);a.held=!!u.a
 for(const k of ['sh','mk','slow','inv','roll'])if(p[k]>0)p[k]=Math.max(0,p[k]-dt)
 a.pad-=dt;if(p.res>0){p.res-=dt;if(p.res<=0){p.res=0;p.lv=0}}
 if(p.st==='fall'){p.tm-=dt;if(p.tm<=0)rescue(s,m,p);return}
 if(p.st!=='ok'&&(p.tm-=dt)<=0)p.st='ok'
 const free=p.st==='ok',steer=free?clamp(u.x||0,-1,1):0;p.sx+=(steer-p.sx)*(1-Math.exp(-dt*14))
 if(p.roll===0&&a.roll){a.roll=false;give(s,p)}
 if(p.tnt>0){p.tnt-=dt;if(p.tnt<=0){p.tnt=0;p.inv=0;blast(s,p,2.6,-1)}}
 // Hop. Four hops shake a crate off your head.
 if(up&&free&&p.gr){p.vy=Math.max(p.vy,0)+4.5;p.gr=false;p.air=0;p.y+=.02;a.hop=true;event(s,'hop',p);if(p.tnt>0&&++p.hops>=4){p.tnt=0;p.inv=.8;event(s,'shed',p)}}
 // Slide: hold while turning. The meter fills, turbo in the red zone, three times per slide.
 if(!u.a||p.v<7||!free){if(p.sd){p.sd=0;p.m=0;p.c=0}}
 else if(p.gr&&!p.sd&&p.v>8.5&&Math.abs(steer)>.3){p.sd=Math.sign(steer);p.m=0;p.c=0;event(s,'slide',p)}
 if(p.sd&&p.gr&&p.c<3){p.m+=dt/1.02;if(p.m>BURN){p.m=0;p.c=3;p.v*=.88;event(s,'burn',p)}}
 if(u.s1&&free&&p.sd&&p.c<3&&p.m>.12){
  if(p.m>=GOOD){const top=p.m>=PERFECT;p.c++;boost(p,top?2:1,top?.95:.6);event(s,'turbo',p,top?2:1);if(p.c===3){event(s,'triple',p);boost(p,2,.35)}}else event(s,'early',p)
  p.m=0
 }
 if(u.s2&&free)use(s,m,p,u)
 // Speed.
 const cut=cutOf(m,p),soft=(cut||p.off)&&p.gr,fast=p.lv>0||p.mk>0
 let top=speeds[p.lv]+(p.fr*.13)+(p.mk>0?5.5:0);if(p.bot||p.done)top*=p.pull||1
 if(soft)top*=fast?.93:.56;if(p.slow>0)top*=.62;if(!free)top=0;if(p.done)top*=.8
 const brake=u.z>.6&&free;if(brake)top=p.v>1.5?0:-6
 p.v+=(top-p.v)*(1-Math.exp(-dt*(!free?2.2:brake?2.6:top>p.v?(fast?5.5:1.55):soft?3.2:1.15)))
 const grip=Math.min(1,Math.abs(p.v)/7)*(p.v<0?-1:1),w=p.gr?p.sd?p.sd*1.22+p.sx*1.08:p.sx*1.6*grip:p.sx*1.05
 p.h-=w*dt;p.sl+=((p.sd?p.sd*(.42+.16*p.sx*p.sd):p.sx*.12)-p.sl)*(1-Math.exp(-dt*9))
 p.x-=Math.sin(p.h)*p.v*dt;p.z-=Math.cos(p.h)*p.v*dt
 where(s,m,p,dt)
 // Up and down.
 const line=cutOf(m,p),lat=p.lat,g=height(m,line?p.cs:p.s,lat,line),old=p.y
 if(p.gr){
  if(g===VOID||g<p.y-.55){p.gr=false;p.air=0;p.vy=clamp(a.climb||0,-3,8.5)+(a.hop?1:0);p.y+=p.vy*dt}
  else{a.climb=lerp(a.climb||0,(g-p.y)/dt,.5);p.y=g}
 }
 if(!p.gr){
  p.air+=dt;p.vy-=19.5*dt;p.y+=p.vy*dt
  if(g!==VOID&&p.y<=g&&old>g-1.6){
   const t=p.air;p.y=g;p.gr=true;p.vy=0;a.climb=0;a.hop=false;p.air=0
   if(t>.52&&free){const l=t>1.02?3:t>.76?2:1;boost(p,l>2?2:1,[.45,.85,1.35][l-1]);event(s,'land',p,l)}else if(t>.3)event(s,'thud',p)
  }else if(p.y<m.spec.base-3||g===VOID&&p.y<at(m,p.s).y-7){p.st='fall';p.tm=1;p.sd=p.m=p.lv=p.res=p.tnt=0;p.v=0;const l=Math.min(p.fr,2);p.fr-=l;event(s,'fall',p,l)}
 }
 if(p.gr&&!line)for(const q of m.pads)if(a.pad<=0&&Math.abs(ahead(m,p.s,q.s))<q.len/2&&Math.abs(p.lat-q.d)<q.w/2+.4){a.pad=.7;const blue=p.lv>0;boost(p,blue?3:2,blue?1.3:1);p.v=Math.max(p.v,20.5);event(s,'pad',p,blue?2:1)}
 collect(s,m,p)
}
// Where the kart is on the circuit, and the walls beside it.
function where(s,m,p,dt){
 const a=im(p);let L=locate(m,p.x,p.z,p.s),i=Math.floor(L.s)%m.n,half=m.W[i]/2
 if(p.cut<0)for(let c=0;c<m.cuts.length;c++){const k=m.cuts[c],e=ahead(m,p.s,k.a);if(e<-9||e>14)continue;const q=locate(k,p.x,p.z,Math.max(0,e),14);if(Math.abs(L.d)>half-.4&&q.far<k.W[0]/2&&q.s>.3){p.cut=c;p.cs=q.s;break}}
 if(p.cut>=0){
  const k=m.cuts[p.cut],q=locate(k,p.x,p.z,p.cs,5),s0=lerp(k.a,k.b,q.s/k.n);p.cs=q.s;p.lat=q.d;p.off=0
  L=locate(m,p.x,p.z,s0,16);half=m.W[Math.floor(L.s)%m.n]/2
  if(Math.abs(L.d)<half-.8&&L.far<half&&(q.s<k.n*.25||q.s>k.n*.6)||q.s>=k.n-.05||q.s<=.05)p.cut=-1
  else{const lim=k.W[0]/2-.7;if(Math.abs(q.d)>lim)wall(s,p,at(k,q.s),q.d,lim);progress(s,m,p,s0,dt);return}
 }
 progress(s,m,p,L.s,dt);p.lat=L.d
 i=Math.floor(p.s)%m.n;half=m.W[i]/2
 const kind=L.d<0?m.L[i]:m.R[i];p.off=kind==='open'&&Math.abs(L.d)>half-.2?1:0
 // The rail opens where a short cut begins or ends.
 const lim=kind==='rail'?half-.85:kind==='open'?half+SHOULDER-1:1e9
 if(Math.abs(L.d)>lim&&!m.cuts.some(k=>locate(k,p.x,p.z,ahead(m,p.s,k.a)<20&&ahead(m,p.s,k.a)>-20?0:k.n,16).far<k.W[0]/2)){wall(s,p,at(m,L.s),L.d,lim);p.lat=clamp(L.d,-lim,lim)}
}
function wall(s,p,q,d,lim){
 const over=d-Math.sign(d)*lim;p.x-=-q.tz*over;p.z-=q.tx*over
 const along=Math.atan2(-q.tx,-q.tz),e=turnTo(p.h,along),out=(-Math.sin(p.h)*-q.tz+-Math.cos(p.h)*q.tx)*Math.sign(d)
 if(out<=0||Math.abs(e)>2)return
 p.v*=1-Math.min(.55,out*.7);p.h+=e*Math.min(1,.25+out*.8);if(out>.42){p.sd=p.m=p.c=0;event(s,'wall',p,+out.toFixed(2))}
}
function progress(s,m,p,to,dt){
 const step=ahead(m,to,p.s);if(Math.abs(step)<40)p.d+=step;p.s=to
 p.wrong=step<-.02?Math.min(2,(p.wrong||0)+dt):Math.max(0,(p.wrong||0)-dt*3)
 const lap=Math.floor(p.d/m.n)+1
 if(lap>p.lap&&!p.done){const a=im(p),t=s.t-a.lapAt;a.lapAt=s.t;if(!p.best||t<p.best)p.best=t;p.lap=lap;if(!s.practice&&lap>s.laps&&!p.done){p.done=s.t;p.rank=s.p.filter(q=>q.done).length;p.lap=s.laps;if(!s.first)s.first=s.t;event(s,'finish',p,p.rank)}else event(s,'lap',p,lap)}
}
// Back on the road: past the gap you missed, or where you left it.
function rescue(s,m,p){
 let to=p.s;for(const r of m.ramps){const e=ahead(m,p.s,r.s);if(e>-3&&e<r.gap+3)to=r.s+r.gap+3}
 const q=at(m,to);Object.assign(p,{x:q.x,z:q.z,y:q.y+2.4,vy:0,h:Math.atan2(-q.tx,-q.tz),v:7,st:'ok',tm:0,gr:false,air:0,cut:-1,lat:0,inv:1.6,off:0});const step=ahead(m,to,p.s);p.d+=step;p.s=(to+m.n)%m.n;event(s,'back',p)
}
/* ---------- Boxes, mangoes and items ---------- */
function collect(s,m,p){
 if(p.st==='fall')return
 for(let i=0;i<m.things.length;i++){
  const o=m.things[i];if(s.got[i]>0||Math.abs(o.x-p.x)>1.7||Math.abs(o.z-p.z)>1.7||Math.abs(o.y-p.y)>2.2)continue
  if(o.k==='mangga'){if(p.fr<FULL){p.fr++;event(s,p.fr===FULL?'full':'mango',p)}s.got[i]=9}
  else if(o.k==='peti'){const was=p.fr;p.fr=Math.min(FULL,p.fr+5);s.got[i]=8;event(s,was<FULL&&p.fr===FULL?'full':'crate',{i:p.i,x:o.x,y:o.y,z:o.z})}
  else{s.got[i]=5;event(s,'box',{i:p.i,x:o.x,y:o.y,z:o.z});if(p.it<0&&!p.roll&&!p.done){p.roll=1.15;im(p).roll=true}}
 }
}
export function oddsFor(f){return items.map(({odds:[a,b,c]})=>f<.5?lerp(a,b,f*2):lerp(b,c,f*2-1))}
function give(s,p){
 const f=s.p.length<2?.5:(p.pos-1)/(s.p.length-1),w=oddsFor(f);if(s.t<s.rare)w[7]=w[8]=0
 let r=Math.random()*w.reduce((a,b)=>a+b,0),i=0;while((r-=w[i])>0&&i<w.length-1)i++
 if(i>6)s.rare=s.t+14;p.it=i;p.cnt=i<2&&Math.random()<.12+.25*f?3:1;event(s,'item',p,i)
}
export function use(s,m,p,u={}){
 // A rolling coconut goes off on the second press.
 const mine=s.o.find(o=>o.k==='kelapa'&&o.i===p.i&&o.age>.18);if(mine){mine.life=0;return}
 if(p.it<0||p.roll>0)return
 const k=items[p.it].k,big=p.fr>=FULL,back=u.aim?u.aim>0:u.z>.5,far=u.aim?u.aim<0:u.z<-.5,dir=back?1:-1,fx=dir*Math.sin(p.h),fz=dir*Math.cos(p.h)
 event(s,'use',p,p.it);if(--p.cnt<=0){p.it=-1;p.cnt=0}
 const put=o=>{s.o.push({id:++s.uid,i:p.i,big,age:0,y:p.y,s:p.s,...o});if(s.o.length>26)s.o.shift()}
 if(k==='kelapa')put({k,x:p.x+fx*2,z:p.z+fz*2,h:back?p.h+Math.PI:p.h,v:Math.max(32,p.v+11),life:2.6,back})
 if(k==='roket'){const q=s.p.find(q=>q.pos===p.pos-1&&!q.done);put({k,x:p.x-Math.sin(p.h)*2.2,z:p.z-Math.cos(p.h)*2.2,h:p.h,v:big?37:32,life:big?7:5.5,to:q?q.i:-1})}
 if(k==='dus'||k==='sambal'){const b=far?-13:2.6;put({k,x:p.x+Math.sin(p.h)*b,z:p.z+Math.cos(p.h)*b,life:45,h:p.h,fly:far?.55:0,ox:p.x,oz:p.z})}
 if(k==='tameng')p.sh=big?99:9
 if(k==='jamu'){boost(p,3,big?2.3:1.4);p.v=Math.max(p.v,24)}
 if(k==='topeng'){p.mk=big?8:5.5;p.tnt=0;p.slow=0}
 if(k==='kentongan')for(const q of s.p)if(q!==p&&!(q.mk>0)&&!q.done)q.slow=Math.max(q.slow,big?5.5:3.6)
 if(k==='tawon')put({k,x:p.x,z:p.z,h:p.h,life:14,d:p.d,hit:[p.i]})
}
function objects(s,m,dt){
 for(const o of s.o){
  o.age+=dt;o.life-=dt
  if(o.k==='kelapa'||o.k==='roket'){
   if(o.k==='roket'){
    const q=s.p[o.to];const near=q&&q.st!=='fall'?Math.hypot(q.x-o.x,q.z-o.z):99
    const aim=near<15&&Math.abs(q.y-o.y)<4?q:at(m,o.s+7);o.h+=clamp(turnTo(o.h,Math.atan2(-(aim.x-o.x),-(aim.z-o.z))),-1,1)*Math.min(1,dt*(near<15?11:8))
    if(near<26&&near>1)o.near=1
   }else{const q=at(m,o.s+(o.back?-5:5));o.h+=clamp(turnTo(o.h,Math.atan2(-(q.x-o.x),-(q.z-o.z))),-.7,.7)*Math.min(1,dt*3.2)}
   o.x-=Math.sin(o.h)*o.v*dt;o.z-=Math.cos(o.h)*o.v*dt
   const L=locate(m,o.x,o.z,o.s);o.s=L.s;const i=Math.floor(L.s)%m.n,g=height(m,L.s,clamp(L.d,-m.W[i]/2,m.W[i]/2));o.y+=((g===VOID?at(m,L.s).y+.8:g)-o.y)*Math.min(1,dt*12)
   if(Math.abs(L.d)>m.W[i]/2+(m.L[i]==='open'?2:.2))o.life=0
   for(const p of s.p)if((p.i!==o.i||o.age>.8)&&p.st!=='fall'&&!p.done&&Math.hypot(p.x-o.x,p.z-o.z)<1.55&&Math.abs(p.y-o.y)<2.6){o.life=0;break}
   for(const q of s.o)if((q.k==='dus'||q.k==='sambal')&&q.life>0&&!(q.i===o.i&&o.age<.3)&&Math.hypot(q.x-o.x,q.z-o.z)<1.3){q.life=0;o.life=0}
   if(o.life<=0)blast(s,o,o.k==='kelapa'?o.big?5.4:3.1:2.1,o.i)
  }else if(o.k==='tawon'){
   o.d+=dt*52;const q=at(m,o.d);o.x=q.x+Math.sin(o.age*5)*1.6;o.z=q.z+Math.cos(o.age*4)*1.2;o.y=q.y;const lead=Math.max(...s.p.filter(p=>!p.done).map(p=>p.d))
   for(const p of s.p)if(!o.hit.includes(p.i)&&!p.done&&Math.abs(p.d-o.d)<2.4&&(o.big||p.pos<=2||p.d>=lead-1)){o.hit.push(p.i);hurt(s,p,'spin',o.i)}
   if(o.d>lead+3)o.life=0
  }else{
   if(o.fly>0){o.fly-=dt;if(o.fly<=0){const L=locate(m,o.x,o.z,o.s,20);o.s=L.s;const g=height(m,L.s,L.d);if(g===VOID)o.life=0;else o.y=g}continue}
   for(const p of s.p){
    if(p.i===o.i&&o.age<.9||p.st==='fall'||p.done||!p.gr&&p.y-o.y>1.1||Math.hypot(p.x-o.x,p.z-o.z)>1.45||Math.abs(p.y-o.y)>2)continue
    o.life=0
    if(o.k==='sambal'){if(hurt(s,p,'spin',o.i)&&o.big)p.slow=Math.max(p.slow,3.4)}
    else if(o.big)blast(s,o,2.4,o.i)
    else if(p.mk>0||p.sh>0||p.inv>0){p.sh=0;event(s,'boom',o,1.5)}
    else if(p.tnt<=0){p.tnt=3;p.hops=0;event(s,'head',p)}
    break
   }
  }
 }
 s.o=s.o.filter(o=>o.life>0)
 for(const h of m.hazards){
  const q=hazard(m,h,s.t);if(!q.on)continue
  for(const p of s.p){
   if(p.st==='fall'||p.done||Math.abs(p.y-q.y)>2.4)continue
   if(h.k==='kereta'){if(Math.abs(ahead(m,p.s,h.s))<1.9&&p.lat<q.d+1&&p.lat>q.d-9.4)hurt(s,p,'blast',-1)}
   else if(Math.hypot(p.x-q.x,p.z-q.z)<q.r+.75&&!(h.k==='kepiting'&&p.y-q.y>1.2)){if(h.k==='kepiting'&&p.mk>0)continue;hurt(s,p,h.k==='kepiting'?'spin':'blast',-1)}
  }
 }
}
function bumps(s){
 for(let i=0;i<s.p.length;i++)for(let j=i+1;j<s.p.length;j++){
  const p=s.p[i],q=s.p[j];if(p.st==='fall'||q.st==='fall'||Math.abs(p.y-q.y)>1.6)continue
  const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);if(d>=1.75||d<.001)continue
  const push=(1.75-d)/2,nx=dx/d,nz=dz/d;p.x-=nx*push;p.z-=nz*push;q.x+=nx*push;q.z+=nz*push
  for(const [a,b] of [[p,q],[q,p]])if(a.mk>0&&!(b.mk>0))hurt(s,b,'spin',a.i)
  if(push>.12&&!(im(p).bump>s.t)){im(p).bump=s.t+.4;event(s,'bump',{i:p.i,x:p.x+dx/2,y:p.y,z:p.z+dz/2},null,q.i)}
 }
}
/* ---------- Computer drivers: they press the same buttons ---------- */
export function brain(s,m,p,dt){
 const a=p.ai??={sk:.8,ln:0,pace:1,use:1,t:0,hold:false,side:0},u={x:0,z:0};a.t+=dt
 const best=s.p.reduce((b,q)=>q.bot||q.done?b:Math.max(b,q.d),-1e9);p.pull=a.pace*(best>-1e8?1+clamp((best-p.d)/170,-.06,.045):1)
 if(p.done)p.pull=.9
 const bend=(from,to)=>{let k=0,n=0;for(let i=from;i<=to;i+=2){k+=m.K[Math.floor(p.s+i)%m.n];n++}return k/n}
 const soon=bend(7,21),w=at(m,p.s+9).w,room=w/2-2.1
 // A line to the inside of the next bend, each driver with a side of the road they like.
 let want=clamp(-soon*24,-1,1)*room*.72+a.ln*1.7+Math.sin(a.t*.5)*.5
 if(p.it<0&&!p.roll){for(const o of m.things){if(o.k!=='kotak')continue;const e=ahead(m,o.s,p.s);if(e>3&&e<24){const k=clamp(Math.round((a.ln+1)*1.5),0,3);want=(k-1.5)*(w-3.6)/3;break}}}
 for(const o of s.o){if(o.k!=='dus'&&o.k!=='sambal')continue;const e=ahead(m,o.s,p.s);if(e>1&&e<15){const L=locate(m,o.x,o.z,o.s);if(Math.abs(L.d-want)<1.9)want=L.d+(L.d>0?-2.7:2.7)}}
 for(const h of m.hazards){const q=hazard(m,h,s.t+.35),e=ahead(m,q.s??h.s,p.s);if(h.k==='kereta'){if(e>2&&e<17&&(q.on&&q.u<2.6||q.warn&&q.u>h.w-.7))u.z=1}else if(e>0&&e<(h.k==='batu'?32:22)&&(q.on||q.warn||h.k==='semburan')&&Math.abs(q.d-want)<2.8)want=q.d+(q.d>0?-3.3:3.3)}
 const lead=5.5+Math.max(0,p.v)*.36,q=at(m,p.s+lead);want=clamp(want,-room,room);const tx=q.x-q.tz*want,tz=q.z+q.tx*want,e=turnTo(p.h,Math.atan2(-(tx-p.x),-(tz-p.z)))
 u.x=clamp(-e*2.7,-1,1)
 const near=bend(3,15);if(!p.sd&&p.gr&&p.v>14&&Math.abs(near)>.036&&Math.sign(-near)===Math.sign(u.x)&&Math.abs(u.x)>.32){a.hold=true;a.side=Math.sign(u.x);u.jump=!a.was}
 if(a.hold&&(Math.abs(bend(1,11))<.022||p.sd&&p.sd!==a.side||Math.abs(e)>.9||p.st!=='ok'))a.hold=false
 if(p.sd){u.x=clamp((-e*3.6-p.sd*1.22)/1.08,-1,1);if(p.m>=a.sk+(Math.sin(a.t*3.1)*.1))u.s1=true}
 u.a=a.hold;a.was=a.hold
 for(const r of m.ramps){const d=ahead(m,r.s,p.s);if(d>0&&d<p.v*.05&&a.sk>.7)u.jump=true}
 if(p.tnt>0&&p.gr&&Math.sin(a.t*9+p.i)>.4&&a.sk>.66)u.jump=true
 if(!p.done&&p.it>=0&&!p.roll&&(a.use-=dt)<0){
  const k=items[p.it].k,next=s.p.find(q=>q.pos===p.pos-1),tail=s.p.find(q=>q.pos===p.pos+1),gap=next?next.d-p.d:99,behind=tail?p.d-tail.d:99
  const go=k==='kelapa'?gap<22&&Math.abs(e)<.2||behind<9&&(u.z=1):k==='roket'?gap<75:k==='dus'||k==='sambal'?behind<26:k==='jamu'?Math.abs(soon)<.02&&!p.lv:k==='tameng'?s.o.some(o=>o.to===p.i)||a.t%7<.05:true
  if(go){u.s2=true;a.use=1.2+Math.random()*2.4}
 }
 const shot=s.o.find(o=>o.k==='kelapa'&&o.i===p.i&&o.age>.25);if(shot&&s.p.some(q=>q!==p&&Math.hypot(q.x-shot.x,q.z-shot.z)<2.4))u.s2=true
 return u
}
export function stepRace(s,dt,inputs){
 const m=tie(s);if(!s.gone){s.gone=1;launch(s)}
 for(let i=0;i<s.got.length;i++)if(s.got[i]>0)s.got[i]=Math.max(0,s.got[i]-dt)
 for(const p of s.p)drive(s,m,p,p.bot||p.done?brain(s,m,p,dt):inputs[p.id]||{},dt)
 bumps(s);objects(s,m,dt)
 const run=[...s.p].sort((a,b)=>(a.done?0:1)-(b.done?0:1)||(a.done?a.rank-b.rank:b.d-a.d));run.forEach((p,i)=>{p.pos=i+1;p.score=points[i]||1})
 if(s.practice)return
 const wait=s.p.filter(p=>!p.bot),all=wait.length?wait:s.p,last=Math.max(...all.map(p=>p.done||1e9))
 if(last<1e8&&s.t-last>2.4||s.first&&s.t-s.first>45)s.left=0
}
