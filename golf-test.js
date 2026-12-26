// Rules of Golf Target, by hand and by CPUs: node golf-test.js
import assert from 'node:assert/strict'
import {start,step} from './game.js'
import {clubs,shots,spins,trace,caddie,launch,roll,pinDist,now,pointsOf,termOf,choose,zone,LATE} from './golf.js'
import {courses,count,hole,CUP,SEA} from './holes.js'
const D=1/60
// One golfer who does what the test says, on a windless hole.
function tee(map='teluk',no=0,{wind=0,n=1,practice=false}={}){
 const s=start(14,Array.from({length:n},(_,i)=>({id:'p'+i,name:'P'+i})),{map,practice});s.t=.01
 while(s.no!==no){for(const p of s.p){p.st='done';delete p.b}s.phase='end';s.pt=0;step(s,D,{});s.phase='play'}
 s.wx=s.wz=0;s.wv=wind;const seen=[];let n0=s.evn;for(const p of s.p){p.g=1;p.score=0}
 const run=(sec,f=()=>({}))=>{for(let t=0;t<sec-1e-9;t+=D){const u=f(t)||{};step(s,D,Array.isArray(u)?Object.fromEntries(u.map((u,i)=>['p'+i,u])):{p0:u});for(const e of s.ev)if(e.n>n0){n0=e.n;seen.push(e)}}}
 const g={s,p:s.p[0],seen,run,saw:(k,i=0)=>seen.find(e=>e.k===k&&e.i===i),
  put(x,z){Object.assign(g.p,{bx:x,bz:z,by:now(s).height(x,z),hits:1,st:'rest',tm:0});delete g.p.b;run(D*2)},
  // Start, power at pw, impact when the marker stands at q.
  hit(pw,q=0,extra={}){run(.3,()=>extra);const p=g.p;let k=0;run(D*2,()=>({a:!k++}));assert.equal(p.st,'bar');for(let i=0;i<200&&p.q<pw-.006;i++)run(D);k=0;run(D,()=>({a:!k++}));run(D);for(let i=0;i<200&&p.st==='bar'&&p.q>q+.008;i++)run(D);k=0;run(D,()=>({a:!k++}));run(.16)},
  land(){for(let i=0;i<1500&&g.p.st!=='aim'&&g.p.st!=='done';i++)run(D)}}
 run(.4);return g
}
// Every hole can be played: the pin on the green, stops on the fairway, nothing solid on the first line.
for(const c of courses){assert.equal(count(c),3);for(let i=0;i<3;i++){const H=hole(c,i);assert.equal(H.lie(H.px,H.pz),'green');assert.notEqual(H.lie(0,0),'air');for(const w of H.way)assert.equal(H.lie(...w),'fair',c+i);assert.ok(H.length>80&&H.length<340);assert.ok(!H.things.some(t=>t.k==='pohon'&&Math.hypot(t.x,t.z)<12),'tee bebas pohon')}}
// The caddie's mark is right: full bar power there, no wind, lands by the pin.
{const g=tee();const want=g.p.want;assert.ok(want>.3&&want<1);g.hit(want);assert.ok(g.saw('pangya'),'joss');assert.ok(g.saw('hit'));g.land();assert.ok(g.p.st==='done'||pinDist(now(g.s),g.p)<9,'dekat pin '+pinDist(now(g.s),g.p));assert.ok(g.p.g>1.2&&g.p.score>=1)}
// Early goes right, late goes left, both lose length; perfect goes straight.
{const go=q=>{const g=tee('teluk',2);g.p.h=0;g.p.sx=0;const r=[];g.run(.1);g.hit(.6,q);g.run(.3);const b=g.p.b;r.push(b?.vx||0,g.p.grade,Math.hypot(b?.vx,b?.vz));return r};const a=go(.16),b=go(0),c=go(-.1);assert.equal(b[1],2);assert.ok(Math.abs(b[0])<.2,'lurus');assert.ok(a[0]*c[0]<0,'dua arah');assert.ok(a[1]<2&&c[1]<2&&a[2]<b[2])}
// Letting the bar run out without a third press is a late shot; without a second press it is no shot at all.
{const g=tee();let k=0;g.run(D*2,()=>({a:!k++}));g.run(3);assert.equal(g.p.st,'aim');assert.equal(g.p.hits,0)}
{const g=tee();let k=0;g.run(D*2,()=>({a:!k++}));g.run(.6);k=0;g.run(D,()=>({a:!k++}));g.run(1.6);assert.equal(g.p.hits,1);assert.equal(g.saw('miss').v,-1)}
// A press that is held counts once.
{const g=tee();g.run(2.6,()=>({a:true}));assert.equal(g.p.hits,0)}
// Special shots: need a full gauge block, cost one, and each has its own flight.
{const g=tee();g.p.g=.5;g.run(D,()=>({s1:true}));assert.equal(g.p.sh,0);assert.ok(g.saw('empty'));g.p.g=1.4;g.run(D,()=>({s1:true}));assert.equal(shots[g.p.sh].k,'tenaga');g.hit(.7);assert.ok(g.p.g<.8,'satu balok habis')}
{const H=hole('teluk',2),p={...tee('teluk',2).p,h:0,club:2,sh:0},f=(sh,o={})=>{const trail=[],r=trace(H,{...p,sh,...o},.5,{trail});return {...r,d:-r.z,run:-r.z+(r.land?.[1]||0),top:Math.max(...trail.map(a=>a[1])),mid:trail[Math.floor(trail.length*.12)]?.[1]}}
 const [a,b,t,c,k]=[0,1,2,3,4].map(i=>f(i));assert.ok(b.land[1]<a.land[1],'tenaga lebih jauh');assert.ok(t.run<.5&&a.run>4,'tomahawk berhenti di tempat');assert.ok(t.top>a.top&&k.top>a.top,'tomahawk dan spike tinggi');assert.ok(c.mid<a.mid,'cobra rendah dulu');assert.ok(c.d<a.d*1.9,'cobra tidak liar '+c.d+' '+a.d)
 const back=f(0,{sz:1}),topS=f(0,{sz:-1}),left=f(0,{sx:-1});assert.ok(back.run<a.run&&topS.run>a.run,'spin');assert.ok(Math.abs(left.x-a.x)<6,'curve balik ke garis')
 // Tomahawk and cobra shrug off the wind.
 const w=sh=>trace(H,{...p,sh},.5,{wx:2}).x-trace(H,{...p,sh},.5).x;assert.ok(w(0)>1&&Math.abs(w(2))<w(0)*.7&&Math.abs(w(3))<w(0)*.9)}
// The giant gate: a normal high shot from close by bounces off, a low one goes under it.
{const H=hole('teluk',2),p={...tee('teluk',2).p,bx:0,bz:-30,by:H.height(0,-30),lie:'fair',h:0,sx:0,sz:0};let hit=false;for(const pw of [.45,.55,.65]){const b=launch(H,{...p,club:3,sh:0},pw,0,0);for(let i=0;i<400;i++){const r=roll(H,b,D);if(r==='tree')hit=true;if(r==='rest'||r==='water'||r==='tree')break}}assert.ok(hit,'gapura menghalangi');const r=trace(H,{...p,club:2,sh:3},.6);assert.ok(r.z<-62,'cobra lolos '+r.z)}
// A ball dropped on any roof comes down again.
for(const c of courses)for(let i=0;i<3;i++){const H=hole(c,i);for(const s of H.solids){const b={...launch(H,{bx:s.x,bz:s.z,by:s.y1+2,lie:'fair',h:0,club:3,sh:0,sx:0,sz:0},.01),x:s.x+.1,z:s.z+.1,y:s.y1+3,vx:0,vy:0,vz:0,air:true};let r='',t=0;while(!['rest','water','cup'].includes(r)&&t<30){r=roll(H,b,1/120);t+=1/120}assert.ok(t<19,'nyangkut di '+c+' '+i+' '+t)}}
// Water costs a stroke and brings the ball back.
{const g=tee();g.p.h=Math.PI/2;g.p.want=null;const x=g.p.bx,z=g.p.bz;g.hit(.9);g.run(5);assert.ok(g.saw('water'));assert.equal(g.p.hits,2);assert.equal(g.p.bx,x);assert.equal(g.p.bz,z)}
// Lies: rough and sand shorten the shot; the caddie picks a putter on the green.
{const H=hole('teluk',0);const p={...tee().p,h:0,club:2,sh:0,sx:0,sz:0},d=lie=>-launch(H,{...p,lie},1).vz;assert.ok(d('fair')>d('rough')&&d('rough')>d('pasir'));assert.equal(clubs[choose(H,{...p,bx:H.px+3,bz:H.pz,lie:'green'})][0],'Putter')}
// Putting: the mark holes a putt aimed at the uphill side, a drained putt scores, and slopes bend.
{let sunk=0;const H=hole('teluk',0);for(const [x,z] of [[2,0],[-3,1],[0,4],[4,-3],[-5,-4]]){const g=tee();g.put(H.px+x,H.pz+z);assert.equal(clubs[g.p.club][0],'Putter');let best=[99,0];for(let a=-.25;a<=.25;a+=.01){const q={...g.p,h:g.p.h+a},k=caddie(H,q);if(k==null)continue;const r=trace(H,q,k);const m=r.r==='cup'?0:Math.hypot(r.x-H.px,r.z-H.pz);if(m<best[0])best=[m,a,k]}g.p.h+=best[1];g.hit(best[2]);g.land();if(g.p.st==='done'){sunk++;assert.equal(g.p.hits,2);assert.equal(g.p.term,termOf(3,2));assert.ok(g.p.score>=pointsOf(3,2))}}assert.ok(sunk>=4,'putt masuk '+sunk+'/5')}
assert.ok(pointsOf(4,2)>pointsOf(4,3)&&pointsOf(4,3)>pointsOf(4,4)&&pointsOf(3,1)>=120);assert.equal(termOf(3,1),'HOLE IN ONE!')
// Swinging the phone: a steady tempo is a perfect shot at the caddie's power, slower is shorter; the bar takes a swing as well.
{const go=power=>{const g=tee();g.run(.5,()=>({assist:true}));g.p.tempo=.52;let k=0;g.run(D,()=>({assist:true,swing:k++?null:{power}}));assert.equal(g.p.hits,1);return g.p};const a=go(.53),b=go(.4),c=go(.68);assert.equal(a.grade,2);assert.ok(Math.abs(a.pw-a.want)<.01&&b.pw<a.pw-.03&&c.pw>a.pw)}
{const g=tee();g.run(.3,()=>({assist:true}));let k=0;g.run(D*2,()=>({assist:true,a:!k++}));for(let i=0;i<200&&g.p.q<.6;i++)g.run(D,()=>({assist:true}));k=0;g.run(D,()=>({assist:true,a:!k++}));for(let i=0;i<200&&g.p.q>.01;i++)g.run(D,()=>({assist:true}));k=0;g.run(D,()=>({assist:true,swing:k++?null:{power:.5}}));assert.equal(g.p.hits,1);assert.equal(g.p.grade,2)}
{const g=tee();const a=zone({id:'x',mo:false,lie:'fair'}),b=zone({id:'host',mo:false,lie:'fair'});assert.ok(a>b,'HP dapat garis putih lebih lebar');assert.ok(zone({id:'x',mo:true,lie:'fair'})>a)}
// Nobody blocks the match: idle golfers pick up when the clock runs out, and the match ends after three holes.
{const g=tee('teluk',0,{n:2});let holes=new Set;for(let i=0;i<60*460&&g.s.left>0;i++){step(g.s,D,{});holes.add(g.s.no)}assert.equal(holes.size,3);assert.equal(g.s.left,0);assert.ok(g.p.term==='Angkat bola'&&g.p.card.length===3)}
// Practice goes round and round without a clock.
{const g=tee('kawah',2,{practice:true});g.p.st='done';g.run(8);assert.equal(g.s.no,0);const c=g.s.clock;g.run(1);assert.equal(g.s.clock,c)}
// CPUs: whole matches on both courses, finite numbers, sensible scores, and no step long enough to notice.
let worst=0,tot=[0,0]
for(const map of courses)for(let k=0;k<4;k++){const s=start(14,[0,1,2,3].map(i=>({id:'b'+i,bot:true,name:'B'+i})),{map});let t=0;while(s.left>0&&t<420){const a=performance.now();step(s,D,{});worst=Math.max(worst,performance.now()-a);t+=D;for(const p of s.p)assert.ok(Number.isFinite(p.bx+p.by+p.bz+p.h+p.g+p.score))}assert.ok(t<300,'lama '+t);for(const p of s.p){assert.equal(p.card.length,3);tot[0]+=p.tot;tot[1]++}}
assert.ok(Math.abs(tot[0]/tot[1])<4,'rata-rata CPU '+tot[0]/tot[1]);assert.ok(worst<40,'langkah terlama '+worst)
// What phones receive survives JSON.
{const g=tee('kawah',1);const c=JSON.parse(JSON.stringify(g.s));assert.equal(c.map,'kawah');assert.equal(c.no,1);assert.ok(JSON.stringify(g.s).length<6000)}
console.log('Golf Target OK, rata-rata CPU',(tot[0]/tot[1]).toFixed(2),'dari par, langkah terlama',worst.toFixed(1),'ms')
