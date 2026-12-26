// Kitchen Chaos: a warung run together. Seat, take the order, hang it, cook, serve, bill, clear; the same job in a row pays more.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const HEARTS=5,CHAIN=5,HANDS=2,REACH=1.95,LAST=128,RUSH=92,SHIFT=150
export const hues=[['Merah','#f0483e'],['Biru','#2c8cf0'],['Kuning','#ffb020']]
// drain: how fast hearts go, pay: tip factor, slow: reading and eating time, n: how many sit down
export const kinds=[
 {n:'Warga',drain:1,pay:1,slow:1,size:2},{n:'Mahasiswa',drain:.6,pay:.7,slow:1.1,size:2},{n:'Bos',drain:1.65,pay:2.2,slow:.8,size:1},
 {n:'Nenek',drain:.7,pay:1.3,slow:1.6,size:1},{n:'Ojol',drain:1.3,pay:1.1,slow:.5,size:1},{n:'Anak konten',drain:.9,pay:1.5,slow:1.2,size:2,noisy:true}]
export const menu=['Nasi goreng','Sate','Mi ayam','Soto']
export const base={seat:3,order:3,hang:2,serve:5,bill:8,clear:3,wash:2}
export const verbs={grab:'Antar',seat:'Dudukkan',order:'Catat',hang:'Gantung',pick:'Ambil',serve:'Sajikan',bill:'Bayar',clear:'Beresin',wash:'Cuci',teh:'Es teh',give:'Kasih teh',stir:'Aduk'}
// Stations along the back, the sink on the right, the door on the left.
export const spot={teh:{x:-4.4,z:-4.9},rail:{x:-1.7,z:-4.9},stove:{x:1,z:-4.9},sink:{x:7.9,z:-2.3},door:{x:-8.6,z:4.7}}
export const slots=[3.1,4.1,5.1,6.1,7.1].map(x=>({x,z:-4.9})),queueAt=i=>({x:-7.35,z:2.9-i*1.35})
export const tablesFor=n=>{const xs=n>4?[-4.1,-1.05,2,5.05]:[-3.6,.4,4.4];return [-1.1,2.75].flatMap((z,r)=>xs.map((x,i)=>({x,z,c:(i+r)%3})))}
const BOUND={x0:-6.3,x1:7.2,z0:-3.95,z1:5.3},R=1.32
const say=(s,k,i,o={})=>{s.evn++;s.ev.push({n:s.evn,k,i,...o});if(s.ev.length>20)s.ev.shift()}
export const stars=s=>s.goal.filter(v=>s.pts>=v).length
export const at=(s,t)=>s.q.find(g=>g.t===t&&!['bye','lead','line'].includes(g.st))
export function resetKitchen(s){
 const n=s.p.length;Object.assign(s,{q:[],tb:tablesFor(n).map(t=>({...t,d:0})),k:[],ps:[null,null,null,null,null],pts:0,gone:0,fed:0,ev:[],evn:0,uid:0,come:.6,rush:0,goal:[.42,.68,.94].map(v=>Math.round(v*[0,480,850,1200,1520,1800,1990,2160,2270][n]/10)*10)})
 s.p.forEach((p,i)=>Object.assign(p,{x:-2+(i%4)*1.5,z:.85+(i>3?1:0)*.6-(i>3?0:0),h:[],tix:[],lead:0,near:null,ch:'',cn:0,down:false,wait:0,job:'',angle:0,run:false}))
}
function arrive(s){
 const r=Math.random(),ty=s.t<14?0:r<.34?0:r<.5?1:r<.63?2:r<.75?3:r<.89?4:5,k=kinds[ty],line=s.q.filter(g=>g.st==='line').length;if(line>=5)return
 const g={id:++s.uid,ty,c:Math.floor(Math.random()*3),n:k.size,st:'line',t:-1,hp:HEARTS,tm:0,x:spot.door.x,z:spot.door.z,f:Math.floor(Math.random()*4),r:0};s.q.push(g);say(s,'come',-1,{v:ty,x:g.x,z:g.z})
}
// Points for one job. The same job again pays double, then triple, up to five times.
function earn(s,p,k,extra=0,o={}){
 p.cn=p.ch===k?Math.min(CHAIN,p.cn+1):1;p.ch=k;const v=Math.round(base[k]*p.cn+extra);p.score+=v;s.pts+=v;say(s,k,p.i,{v,c:p.cn,...o})
}
const love=(g,v)=>{g.hp=clamp(g.hp+v,0,HEARTS)}
// Everything this player could do right now, nearest first.
export function options(s,p){
 const l=[],add=(k,i,o,far=REACH)=>{const d=dist(p,o);if(d<far)l.push({k,i,x:o.x,z:o.z,d})},free=p.h.length<HANDS,tea=p.h.some(h=>h.k==='teh')
 if(p.lead){s.tb.forEach((t,i)=>{if(!t.d&&!at(s,i))add('seat',i,t)});return l.sort((a,b)=>a.d-b.d)}
 s.tb.forEach((t,i)=>{const g=at(s,i)
  if(g){if(g.st==='wait'&&p.h.some(h=>h.k==='dish'&&h.t===i))add('serve',i,t);else if(g.st==='order')add('order',i,t);else if(g.st==='bill')add('bill',i,t);else if(tea&&g.st==='wait'&&g.hp<HEARTS)add('give',g.id,t)}
  else if(t.d&&free)add('clear',i,t)})
 const line=s.q.filter(g=>g.st==='line');for(const g of line){if(tea&&g.hp<HEARTS)add('give',g.id,g);else if(!p.h.length)add('grab',g.id,g)}
 if(p.tix.length)add('hang',0,spot.rail)
 if(free)s.ps.forEach((d,i)=>{if(d)add('pick',i,slots[i],1.6)})
 if(p.h.some(h=>h.k==='dirty'))add('wash',0,spot.sink)
 if(free&&!tea)add('teh',0,spot.teh)
 if(s.k.length)add('stir',0,spot.stove,1.7)
 return l.sort((a,b)=>a.d-b.d)
}
function act(s,p,o){
 const t=s.tb[o.i],g=['grab','give'].includes(o.k)?s.q.find(g=>g.id===o.i):t&&at(s,o.i),e={x:o.x,z:o.z};p.action=.3
 if(o.k==='grab'){g.st='lead';g.by=p.i;p.lead=g.id;say(s,'grab',p.i,e)}
 else if(o.k==='seat'){const g=s.q.find(g=>g.id===p.lead);p.lead=0;if(!g)return;const same=g.c===t.c;Object.assign(g,{st:'read',t:o.i,tm:3*kinds[g.ty].slow,x:t.x,z:t.z,ok:same?1:0});love(g,1);earn(s,p,'seat',same?5:0,{...e,m:same?1:0})}
 else if(o.k==='order'){g.st='wait';g.tm=0;p.tix.push(o.i);love(g,.6);earn(s,p,'order',0,e)}
 else if(o.k==='hang'){const n=p.tix.length;for(const i of p.tix){const g=at(s,i);if(g)s.k.push({t:i,id:g.id,f:g.f,c:0})}p.tix=[];for(let i=0;i<n;i++)earn(s,p,'hang',0,e)}
 else if(o.k==='pick'){p.h.push({k:'dish',t:s.ps[o.i].t,f:s.ps[o.i].f});s.ps[o.i]=null;say(s,'pick',p.i,e)}
 else if(o.k==='serve'){p.h.splice(p.h.findIndex(h=>h.k==='dish'&&h.t===o.i),1);g.st='eat';g.tm=5.5*kinds[g.ty].slow;love(g,1.5);earn(s,p,'serve',0,e)}
 else if(o.k==='bill'){const tip=Math.round(g.hp*1.6*kinds[g.ty].pay);t.d=g.n;leave(s,g,0);s.fed++;earn(s,p,'bill',tip,{...e,m:tip})}
 else if(o.k==='clear'){t.d=0;p.h.push({k:'dirty'});earn(s,p,'clear',0,e)}
 else if(o.k==='wash'){const n=p.h.filter(h=>h.k==='dirty').length;p.h=p.h.filter(h=>h.k!=='dirty');for(let i=0;i<n;i++)earn(s,p,'wash',0,e)}
 else if(o.k==='teh'){p.h.push({k:'teh'});say(s,'teh',p.i,e)}
 else if(o.k==='give'){p.h.splice(p.h.findIndex(h=>h.k==='teh'),1);love(g,2);say(s,'give',p.i,e)}
 else if(o.k==='stir'){for(const c of s.k.slice(0,burners(s)))c.c+=.7;say(s,'stir',p.i,e)}
}
export const burners=s=>s.p.length>4?3:2
export const COOK=7
function leave(s,g,angry){
 const id=g.id;if(g.st==='lead'){const p=s.p[g.by];if(p)p.lead=0}
 if(angry){const i=g.t;if(i>=0){s.k=s.k.filter(c=>c.id!==id);s.ps=s.ps.map(d=>d&&d.id===id?null:d);for(const p of s.p){p.tix=p.tix.filter(t=>t!==i);p.h=p.h.filter(h=>!(h.k==='dish'&&h.t===i))}}s.gone++;if(!s.practice){const v=Math.min(10,s.pts);s.pts-=v}say(s,'angry',-1,{x:g.x,z:g.z,v:g.ty})}
 g.st='bye';g.mad=angry;g.t=-1;g.tm=0
}
/* ---------- CPU helpers: pick the most useful job nobody else is on ---------- */
function wish(s,p){
 const taken=new Set(s.p.filter(q=>q!==p&&q.job).map(q=>q.job)),l=[],add=(k,i,o,w=0)=>{const key=k+i;if(!taken.has(key))l.push({k,i,key,x:o.x,z:o.z,w:dist(p,o)*.55-w})},hands=p.h.length,free=hands<HANDS
 if(p.lead){const g=s.q.find(g=>g.id===p.lead);s.tb.forEach((t,i)=>{if(!t.d&&!at(s,i))add('seat',i,t,g?.c===t.c?3:0)});return l}
 s.tb.forEach((t,i)=>{const g=at(s,i),mad=g?(HEARTS-g.hp)*1.3:0
  if(g){if(g.st==='wait'&&p.h.some(h=>h.k==='dish'&&h.t===i))add('serve',i,t,9+mad);else if(g.st==='order')add('order',i,t,4.4+mad+(p.ch==='order'?1.5:0));else if(g.st==='bill')add('bill',i,t,4.6+mad+(p.ch==='bill'?1.5:0));else if(g.st==='wait'&&p.h.some(h=>h.k==='teh')&&g.hp<4)add('give',g.id,t,3+mad*2)}
  else if(t.d&&free)add('clear',i,t,s.tb.every((t,i)=>t.d||at(s,i))?7:3.6)})
 if(p.tix.length)add('hang',0,spot.rail,5+p.tix.length*1.4)
 if(free)s.ps.forEach((d,i)=>{if(d)add('pick',i,slots[i],5.2)})
 if(p.h.some(h=>h.k==='dirty'))add('wash',0,spot.sink,hands===HANDS?7:2.6)
 const open=s.tb.filter((t,i)=>!t.d&&!at(s,i)).length-s.p.filter(q=>q.lead).length,line=s.q.filter(g=>g.st==='line')
 if(!hands&&open>0)for(const g of line)add('grab',g.id,g,4+(HEARTS-g.hp)*1.3);for(const g of line)if(p.h.some(h=>h.k==='teh')&&g.hp<4)add('give',g.id,g,3+(HEARTS-g.hp)*2)
 if(!hands&&s.q.some(g=>g.hp<2&&['line','wait'].includes(g.st)))add('teh',0,spot.teh,4.5);if(p.h.some(h=>h.k==='teh')&&!l.some(a=>a.k==='give')&&hands===HANDS)add('wash',9,spot.sink,1)
 if(s.k.length&&!l.length)add('stir',0,spot.stove,1)
 return l
}
function bot(s,p,dt){
 p.wait-=dt;const l=wish(s,p).sort((a,b)=>a.w-b.w);let o=l[0];const old=l.find(a=>a.key===p.job);if(old&&o&&old.w<o.w+2.2)o=old
 p.job=o&&o.k!=='stir'?o.key:'';if(!o)return {x:0,z:0}
 const near=p.near,right=near&&near.k===o.k&&(near.i===o.i||o.k==='stir'||o.k==='hang');if(right&&p.wait<=0){p.wait=o.k==='stir'?.45:.45+Math.random()*.6;return {x:0,z:0,a:true}}
 let dx=o.x-p.x,dz=o.z-p.z;const d=Math.hypot(dx,dz)||1;dx/=d;dz/=d;if(right||d<1.2)return {x:0,z:0}
 // Walk around tables that stand in the way.
 for(const t of s.tb){const ax=t.x-p.x,az=t.z-p.z,f=ax*dx+az*dz,side=ax*-dz+az*dx;if(f<0||f>d-.6||f>2.6||Math.abs(side)>R+.12)continue;const k=(R+.5-Math.abs(side))/f*(side>0?-1:1);const nx=dx-dz*k*1.1,nz=dz+dx*k*1.1,m=Math.hypot(nx,nz)||1;dx=nx/m;dz=nz/m;break}
 return {x:dx*.92,z:dz*.92}
}
/* ---------- One step ---------- */
export function stepKitchen(s,dt,inputs){
 const n=s.p.length,noisy=s.q.filter(g=>g.t>=0&&kinds[g.ty].noisy)
 if(!s.rush&&s.t>RUSH&&!s.practice){s.rush=1;say(s,'rush',-1)}
 s.come-=dt;if(s.come<=0&&(s.t<LAST||s.practice)){arrive(s);s.come=[0,10.5,7.4,5.4,4.3,3.7,3.3,3,2.8][n]*(s.t>RUSH&&!s.practice?.68:s.t<20?.8:1)*(.8+Math.random()*.4)}
 for(const p of s.p){
  p.action=Math.max(0,p.action-dt);p.near=null;const u=p.bot?(p.near=options(s,p)[0]||null,bot(s,p,dt)):inputs[p.id]||{}
  let x=u.x||0,z=u.z||0,m=Math.hypot(x,z);if(m>1){x/=m;z/=m}m=Math.min(1,m);const v=(p.lead?4.7:5.4)*(p.bot?.82:1)*(p.h.length>1?.95:1),k=1-Math.exp(-14*dt)
  p.vx+=(x*v-p.vx)*k;p.vz+=(z*v-p.vz)*k;p.x+=p.vx*dt;p.z+=p.vz*dt;p.run=m>.15;if(p.run)p.angle=Math.atan2(-x,-z)
  for(const t of s.tb){const dx=p.x-t.x,dz=p.z-t.z,d=Math.hypot(dx,dz)||.01;if(d<R){p.x=t.x+dx/d*R;p.z=t.z+dz/d*R}}
  // People who walk into each other slip past on the same side, so nobody gets stuck.
  for(const q of s.p)if(q.i>p.i){const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz)||.01;if(d<.72){const f=(.72-d)/2,ux=dx/d,uz=dz/d,k=p.run&&q.run?2.4*dt:0;p.x-=ux*f-uz*k;p.z-=uz*f+ux*k;q.x+=ux*f-uz*k;q.z+=uz*f+ux*k}}
  p.x=clamp(p.x,BOUND.x0,BOUND.x1);p.z=clamp(p.z,BOUND.z0,BOUND.z1)
  const o=options(s,p)[0]||null;p.near=o&&{k:o.k,i:o.i,x:o.x,z:o.z};const press=!!u.a&&!p.down;p.down=p.bot?false:!!u.a;if(press&&o){act(s,p,o);const q=options(s,p)[0];p.near=q?{k:q.k,i:q.i,x:q.x,z:q.z}:null}
 }
 // Guests: hearts only drop while they wait for somebody.
 let line=0
 for(const g of s.q){
  const k=kinds[g.ty];g.tm+=g.st==='read'||g.st==='eat'?-dt:dt
  if(g.st==='line'){const q=queueAt(line++);walk(g,q.x,q.z,3.2,dt)}
  else if(g.st==='lead'){const p=s.p[g.by],d=dist(g,p);if(d>1.05)walk(g,p.x,p.z,6.2,dt)}
  else if(g.st==='read'&&g.tm<=0){g.st='order';g.tm=0;say(s,'hand',-1,{x:g.x,z:g.z})}
  else if(g.st==='eat'&&g.tm<=0){g.st='bill';g.tm=0;say(s,'full',-1,{x:g.x,z:g.z})}
  else if(g.st==='bye'){if(walk(g,spot.door.x,spot.door.z,g.mad?4.6:3.4,dt))g.r=1}
  if(['line','order','wait','bill'].includes(g.st)){const loud=g.t>=0&&noisy.some(q=>q!==g&&Math.hypot(q.x-g.x,q.z-g.z)<4.7);g.hp-=dt/(g.st==='line'?7:g.st==='wait'?8.5:6.5)*k.drain*(loud?1.5:1);if(g.hp<=0){g.hp=0;leave(s,g,1)}}
 }
 s.q=s.q.filter(g=>!g.r)
 // The cook: a few pans at a time, finished plates go on the counter.
 for(const c of s.k.slice(0,burners(s)))c.c+=dt
 for(const c of [...s.k]){if(c.c<COOK)continue;const i=s.ps.indexOf(null);if(i<0)break;s.ps[i]={t:c.t,id:c.id,f:c.f};s.k.splice(s.k.indexOf(c),1);say(s,'ready',-1,{v:c.t,x:slots[i].x,z:slots[i].z})}
}
function walk(g,x,z,v,dt){const dx=x-g.x,dz=z-g.z,d=Math.hypot(dx,dz);g.mv=d>.08?1:0;if(d<.05)return true;const k=Math.min(1,v*dt/d);g.x+=dx*k;g.z+=dz*k;if(d>.1)g.a=Math.round(Math.atan2(-dx,-dz)*100)/100;return d<.3}
