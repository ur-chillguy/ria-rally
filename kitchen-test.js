// Rules of Kitchen Chaos, by hand and by CPUs: node kitchen-test.js
import assert from 'node:assert/strict'
import {start,step} from './game.js'
import {HEARTS,CHAIN,COOK,RUSH,LAST,kinds,spot,slots,tablesFor,options,stars,at,base} from './kitchen.js'
const D=1/60
function shop(n=1,o={}){
 const s=start(5,Array.from({length:n},(_,i)=>({id:'p'+i,name:'P'+i})),o);s.t=.01;s.come=1e9;const seen=[];let n0=0
 const run=(sec,f=()=>({}))=>{for(let t=0;t<sec-1e-9;t+=D){const u=f(t)||{};step(s,D,Array.isArray(u)?Object.fromEntries(u.map((u,i)=>['p'+i,u])):{p0:u});for(const e of s.ev)if(e.n>n0){n0=e.n;seen.push(e)}}}
 const g={s,p:s.p[0],seen,run,saw:k=>seen.filter(e=>e.k===k),
  guest(c=0,ty=0,x={}){const q={id:++s.uid,ty,c,n:kinds[ty].size,st:'line',t:-1,hp:HEARTS,tm:0,x:-7.35,z:2.9,f:1,r:0,...x};s.q.push(q);return q},
  go(x,z,p=g.p){p.x=x;p.z=z;p.vx=p.vz=0;run(D)},press(i=0){const u=s.p.map(()=>({}));u[i]={a:true};let k=0;run(D*2,()=>k++?s.p.map(()=>({})):u)},
  table(i,p=g.p){g.go(s.tb[i].x,s.tb[i].z+1.4,p)}}
 return g
}
// One table from door to sink, step by step, with the points of every step.
{const g=shop(),{s,p}=g,q=g.guest(0);g.go(-6.2,2.9);assert.equal(p.near.k,'grab');g.press();assert.equal(p.lead,q.id);assert.equal(s.pts,0)
 g.table(0);assert.equal(s.tb[0].c,0);assert.equal(p.near.k,'seat');g.press();assert.equal(q.t,0);assert.equal(s.pts,base.seat+5,'warna cocok');assert.equal(p.lead,0);assert.equal(p.near,null,'masih baca menu')
 g.run(3.1);assert.equal(q.st,'order');g.press();assert.deepEqual(p.tix,[0]);assert.equal(q.st,'wait');g.go(spot.rail.x,-3.95);assert.equal(p.near.k,'hang');g.press();assert.equal(s.k.length,1);assert.equal(p.tix.length,0)
 g.run(COOK+.2);assert.equal(s.k.length,0);assert.equal(s.ps[0].t,0);assert.ok(g.saw('ready').length);g.go(slots[0].x,-3.95);assert.equal(p.near.k,'pick');g.press();assert.equal(p.h[0].k,'dish')
 g.table(1);assert.notEqual(p.near?.k,'serve','salah meja');g.table(0);assert.equal(p.near.k,'serve');g.press();assert.equal(q.st,'eat');assert.equal(p.h.length,0)
 g.run(5.6);assert.equal(q.st,'bill');const before=s.pts;g.press();assert.ok(s.pts>=before+base.bill+4,'ada tip');assert.equal(s.tb[0].d,2);assert.equal(s.fed,1);assert.equal(p.near.k,'clear');g.press();assert.equal(s.tb[0].d,0);assert.equal(p.h[0].k,'dirty')
 g.go(7.2,spot.sink.z);assert.equal(p.near.k,'wash');g.press();assert.equal(p.h.length,0);assert.equal(p.score,s.pts);g.run(6);assert.equal(s.q.length,0,'tamu pulang')}
// The wrong colour is allowed, only without the bonus. A held button acts once.
{const g=shop(),q=g.guest(1);g.go(-6.2,2.9);g.run(.5,()=>({a:true}));assert.equal(g.p.lead,q.id);g.table(0);g.press();assert.equal(g.s.pts,base.seat);assert.equal(q.ok,0)}
// The same job in a row pays 1x, 2x, 3x up to five; another job starts over.
{const g=shop();for(let i=0;i<6;i++){const q=g.guest(0,0,{t:i,st:'order'});void q}let last=0;for(let i=0;i<6;i++){g.table(i);assert.equal(g.p.near.k,'order');g.press();const got=g.s.pts-last;last=g.s.pts;assert.equal(got,base.order*Math.min(CHAIN,i+1))}
 g.go(spot.rail.x,-3.95);g.press();assert.equal(g.saw('hang').length,6);assert.equal(g.p.cn,5);assert.equal(g.s.k.length,6)}
// Two hands: no third thing, no leading guests with full hands.
{const g=shop();g.s.tb[0].d=g.s.tb[1].d=g.s.tb[2].d=1;for(const i of [0,1]){g.table(i);g.press()}assert.equal(g.p.h.length,2);g.table(2);assert.equal(g.p.near,null);g.guest();g.go(-6.2,2.9);assert.equal(g.p.near,null)}
// Hearts: impatient guests lose them faster, an empty heart row means they leave and it costs points.
{const g=shop();g.s.pts=50;const a=g.guest(0,1,{t:0,st:'order'}),b=g.guest(0,2,{t:5,st:'order'});g.run(5);assert.ok(a.hp>b.hp+.6);g.run(30);assert.ok(g.saw('angry').length>=1);assert.equal(g.s.gone,g.saw('angry').length);assert.ok(g.s.pts<50);assert.equal(at(g.s,5),undefined)}
// Leaving takes the ticket, the pan and the plate along, so nobody carries food for an empty table.
{const g=shop();const q=g.guest(0,0,{t:0,st:'wait',hp:.05});g.s.k.push({t:0,id:q.id,f:0,c:0});g.p.h.push({k:'dish',t:0,f:0});g.run(1.5);assert.equal(g.s.k.length,0);assert.equal(g.p.h.length,0)}
{const g=shop();const q=g.guest();g.go(-6.2,2.9);g.press();q.hp=.01;g.run(3);assert.equal(g.p.lead,q.id,'yang diantar tidak kehilangan sabar')}
// Iced tea brings two hearts back; influencers annoy their neighbours.
{const g=shop();const q=g.guest(0,0,{t:0,st:'wait',hp:2});g.go(spot.teh.x,-3.95);g.press();assert.equal(g.p.h[0].k,'teh');g.table(0);assert.equal(g.p.near.k,'give');const h=q.hp;g.press();assert.ok(q.hp>h+1.8);assert.equal(g.p.h.length,0)}
{const calm=shop(),loud=shop();for(const g of [calm,loud])g.q=g.guest(0,0,{t:0,st:'order'});loud.guest(1,5,{t:1,st:'read',tm:99});calm.run(4);loud.run(4);assert.ok(loud.q.hp<calm.q.hp-.1)}
// Stirring helps the cook, and a full pass makes the pans wait.
{const a=shop(),b=shop();for(const g of [a,b]){const q=g.guest(0,0,{t:0,st:'wait'});g.s.k.push({t:0,id:q.id,f:0,c:0});g.go(spot.stove.x,-3.95)}a.run(3);b.run(3,t=>({a:Math.floor(t*6)%2===0}));assert.ok(b.s.k.length===0||b.s.k[0].c>a.s.k[0].c+1.5)}
{const g=shop();g.s.ps=slots.map(()=>({t:1,id:99,f:0}));const q=g.guest(0,0,{t:0,st:'wait'});g.s.k.push({t:0,id:q.id,f:0,c:COOK});g.run(1);assert.equal(g.s.k.length,1);g.s.ps[3]=null;g.run(.1);assert.equal(g.s.ps[3].t,0)}
// Nobody walks through tables, the counter or each other, and nobody gets stuck head on.
{const g=shop(2),[a,b]=g.s.p;g.go(-3.6,3,a);g.run(3,t=>[{x:Math.sin(t*3),z:Math.cos(t*2)},{x:-1,z:-1}]);for(const p of g.s.p)for(const t of g.s.tb)assert.ok(Math.hypot(p.x-t.x,p.z-t.z)>1.25);Object.assign(a,{x:-1,z:-3.95});Object.assign(b,{x:1,z:-3.95});g.run(1.6,()=>[{x:1},{x:-1}]);assert.ok(a.x>b.x,'bisa papasan')}
for(let n=1;n<=8;n++){const l=tablesFor(n);assert.equal(l.length,n>4?8:6);assert.equal(new Set(l.map(t=>t.c)).size,3)}
// Practice: no clock pressure, no penalty.
{const g=shop(1,{practice:true});g.s.pts=20;g.guest(0,0,{t:0,st:'order',hp:.01});g.run(1);assert.equal(g.s.pts,20)}
// CPU teams of every size: no jams, stars within reach, guests stop coming before closing time.
const line=[]
for(let n=1;n<=8;n++){let sum=0,left=0,idle=0;for(let k=0;k<4;k++){const s=start(5,Array.from({length:n},(_,i)=>({id:'b'+i,bot:true,name:'B'})));let last=0,when=0,rush=false;while(s.left>0){step(s,D,{});if(s.pts!==last){last=s.pts;when=s.t}if(s.q.length&&s.t>20)idle=Math.max(idle,s.t-when);for(const e of s.ev){if(e.k==='come')assert.ok(e.n);rush||=e.k==='rush'}for(const p of s.p)assert.ok([p.x,p.z,p.vx,p.vz,p.score].every(Number.isFinite)&&p.h.length<=2)}assert.ok(rush);sum+=s.pts;left+=s.gone;assert.ok(stars(s)>=1,'minimal satu bintang');assert.ok(JSON.stringify(s).length<9000)}assert.ok(idle<16,'macet '+idle.toFixed(1)+' dtk di '+n);line.push(n+':'+Math.round(sum/4))}
assert.ok(RUSH<LAST)
console.log('Kitchen Chaos OK, poin CPU per ukuran tim',line.join(' '))
