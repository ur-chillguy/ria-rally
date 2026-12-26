// Rules of Crazy Race, driven by hand and by CPUs: node race-test.js
import assert from 'node:assert/strict'
import {start,step} from './game.js'
import {items,itemAt,oddsFor,revUp,hurt,LAPS,FULL} from './race.js'
import {track,order,at,place,locate,ahead} from './tracks.js'
const D=1/60
// n karts that only do what they are told, all parked out of the way except the first two.
function grid(map='pantai',n=2){
 const s=start(1,Array.from({length:n},(_,i)=>({id:'p'+i,name:'P'+i})),{map}),m=s.m,put=(p,at0,d=0,v=0)=>{const q=place(m,at0,d);Object.assign(p,{x:q.x,y:at(m,at0).y,z:q.z,h:Math.atan2(-q.tx,-q.tz),s:at0,d:at0,lat:d,v,cut:-1,gr:true,vy:0,st:'ok',inv:0,sd:0,m:0,c:0,lv:0,res:0})}
 s.t=.01;const seen=[];let n0=0
 const run=(sec,f=()=>({}),each)=>{for(let t=0;t<sec-1e-9;t+=D){const u=f(t)||{};step(s,D,Array.isArray(u)?Object.fromEntries(u.map((u,i)=>['p'+i,u])):{p0:u});for(const e of s.ev)if(e.n>n0){n0=e.n;seen.push(e)}each?.(t)}}
 return {s,m,p:s.p[0],q:s.p[1],put,run,seen,saw:(k,i=0)=>seen.some(e=>e.k===k&&e.i===i)}
}
// Steers along the middle of the road, as a person would.
const follow=(m,p,d=0)=>{const q=place(m,p.s+9,d),h=Math.atan2(-(q.x-p.x),-(q.z-p.z));let e=(h-p.h)%(Math.PI*2);if(e>Math.PI)e-=Math.PI*2;if(e<-Math.PI)e+=Math.PI*2;return Math.max(-1,Math.min(1,-e*2.6))}
// A long bend without ramps or dangers.
function bend(m){let best=[0,0];for(let i=30;i<m.n-40;i++){if(m.ramps.some(r=>Math.abs(r.s-i-15)<45)||m.hazards.some(h=>Math.abs(h.s-i-15)<25))continue;let k=0;for(let j=0;j<34;j++)k+=m.K[i+j];if(Math.abs(k)>Math.abs(best[0]))best=[k,i]}return best}
// Circuits close, stay finite, and every box, mango and crate lies on ground you can drive.
for(const name of order){const m=track(name);assert.ok(m.n>400&&m.n<800);assert.ok(Math.hypot(m.X[0]-m.X[m.n-1],m.Z[0]-m.Z[m.n-1])<2.5,name+' tertutup');assert.ok(m.ramps.length&&m.pads.length&&m.cuts.length+m.kicks.length>0);for(const o of m.things)assert.ok(Number.isFinite(o.x+o.y+o.z));assert.ok(m.things.filter(o=>o.k==='kotak').length>=8)}
// The start: a good rev launches, a perfect one launches harder, too much chokes.
{const go=sec=>{const g=grid();g.s.t=-3;while(g.s.t<0){revUp(g.s,D,{p0:{guard:g.s.t>-sec}});g.s.t+=D}g.s.t=0;g.run(.8,()=>({x:follow(g.m,g.p)}));return g};const a=go(0),b=go(.95),c=go(1.25),d=go(1.6);assert.ok(!a.saw('start')&&b.saw('start')&&c.saw('start')&&d.saw('stall'));assert.ok(b.p.d>a.p.d&&c.p.d>b.p.d&&d.p.d<a.p.d,'urutan start')}
// Three well timed turbos in one slide; mashing gains nothing; holding too long overheats.
{const g=grid(),[k,i]=bend(g.m),sg=k>0?-1:1;g.put(g.p,i-6,-sg*2,20);const drift=t=>({x:Math.abs(g.p.sl)>.2||t>.4?Math.max(-1,Math.min(1,follow(g.m,g.p)*1.2-g.p.sd*.9)):sg,a:true,s1:g.p.m>.86});g.p.x+=0;g.run(3.6,t=>t<.55?{x:sg,a:t>.05}:drift(t));assert.ok(g.saw('slide'),'drift');assert.ok(g.seen.filter(e=>e.k==='turbo').length>=2,'turbo beruntun '+g.seen.map(e=>e.k));assert.ok(g.p.v>19)}
{const g=grid(),[k,i]=bend(g.m),sg=k>0?-1:1;g.put(g.p,i,0,20);let n=0;g.run(1.1,()=>({x:sg*.8,a:true,s1:n++%8===0}));assert.ok(!g.saw('turbo'),'asal pencet tidak dapat turbo')}
{const g=grid(),[k,i]=bend(g.m),sg=k>0?-1:1;g.put(g.p,i,0,20);g.run(2,t=>({x:t<.5?sg:Math.max(-1,Math.min(1,follow(g.m,g.p)*1.2-g.p.sd*.9)),a:true}));assert.ok(g.saw('burn'),'kepanasan')}
// Jumps: a hop at the lip pays more than rolling over it, and the slow fall in.
{const m=track('pantai'),r=m.ramps[0],fly=(v,hop)=>{const g=grid();g.put(g.p,r.s-14,0,v);g.p.fr=0;g.run(2.6,()=>({x:follow(g.m,g.p),z:v<8?1:0,jump:hop&&g.p.gr&&ahead(m,r.s,g.p.s)<1.2&&ahead(m,r.s,g.p.s)>0}));return g};const a=fly(20,true),b=fly(20,false),v=g=>Math.max(0,...g.seen.filter(e=>e.k==='land').map(e=>e.v));assert.ok(v(a)>=1&&v(a)>=v(b),'loncat '+v(a)+' '+v(b))}
{const g=grid('kota'),r=g.m.ramps[0];g.put(g.p,r.s+r.gap/2,0,0);g.p.y-=1.5;g.p.gr=false;g.p.fr=6;g.run(3.2);assert.ok(g.saw('fall')&&g.saw('back'),'jatuh lalu kembali');assert.equal(g.seen.find(e=>e.k==='fall').v,2);assert.equal(g.p.st,'ok')}
// Items: aim both ways, block, shake off, and the ten mango upgrade.
{const g=grid();g.put(g.p,30,0,12);g.put(g.q,48,0,0);g.p.it=itemAt('kelapa');g.p.cnt=1;g.run(1,t=>({s2:t<D/2}));assert.ok(g.saw('blast',1),'kelapa ke depan')}
{const g=grid();g.put(g.p,60,0,12);g.put(g.q,46,0,0);g.p.it=itemAt('kelapa');g.p.cnt=1;g.run(1,t=>({s2:t<D/2,aim:1}));assert.ok(g.saw('blast',1),'kelapa ke belakang')}
{const g=grid();g.put(g.p,30,0,10);g.put(g.q,58,0,0);g.p.pos=2;g.q.pos=1;g.p.it=itemAt('roket');g.p.cnt=1;g.run(4,t=>({s2:t<D/2,z:1}));assert.ok(g.saw('blast',1),'petasan mengejar')}
{const g=grid();g.put(g.p,30,0,0);g.p.it=itemAt('tameng');g.p.cnt=1;g.run(.1,t=>({s2:t<D/2}));assert.ok(g.p.sh>8);assert.equal(hurt(g.s,g.p,'blast',1),false);assert.equal(g.p.st,'ok');assert.equal(g.p.sh,0)}
{const head=hop=>{const g=grid();g.put(g.p,30,0,0);g.s.o.push({id:1,k:'dus',i:1,big:false,age:5,life:30,x:g.p.x,y:g.p.y,z:g.p.z,s:30,fly:0});let n=0;g.run(3.4,()=>({z:1,jump:hop&&g.p.gr&&n++%2===0}));return g};const a=head(true),b=head(false);assert.ok(a.saw('head')&&a.saw('shed')&&!a.saw('blast'),'loncat melepas mercon');assert.ok(b.saw('blast'),'mercon meledak')}
{const g=grid();g.put(g.p,30,0,0);g.p.fr=FULL;g.p.it=itemAt('topeng');g.p.cnt=1;g.run(.1,t=>({s2:t<D/2}));assert.ok(g.p.mk>7,'sakti lebih lama')}
// The leader never draws what is meant for the last, and the other way round.
{const a=oddsFor(0),z=oddsFor(1);for(const k of ['roket','topeng','kentongan','tawon'])assert.equal(a[itemAt(k)],0);for(const k of ['dus','sambal'])assert.equal(z[itemAt(k)],0);assert.equal(items.length,9)}
// Driving the wrong way over the line does not count as a lap.
{const g=grid();g.put(g.p,4,0,0);g.p.h+=Math.PI;g.run(2);assert.equal(g.p.lap,1);assert.ok(!g.p.done);assert.ok(g.p.wrong>.5)}
// Full CPU races on every circuit end, with everybody home and a state small enough for phones.
for(const map of order){const s=start(1,Array.from({length:8},(_,i)=>({id:'c'+i,name:'C'+i,bot:true})),{map});s.t=-3;while(s.t<0){revUp(s,D,{});s.t+=D}s.t=0;let max=0,n=0;while(s.left>0&&s.t<290){step(s,D,{});for(const p of s.p)assert.ok(Number.isFinite(p.x+p.y+p.z+p.v+p.h));if(n++%200===0)max=Math.max(max,JSON.stringify(s,(k,v)=>k==='ai'||k==='im'?undefined:typeof v==='number'?Math.round(v*100)/100:v).length)}
 assert.ok(s.p.every(p=>p.done),map+' semua finis');assert.deepEqual(s.p.map(p=>p.rank).sort(),[1,2,3,4,5,6,7,8]);const t=Math.min(...s.p.map(p=>p.done));assert.ok(t>50&&t<130,map+' '+t);assert.ok(max<9000,'besar state '+max);console.log(map.padEnd(7),'juara',t.toFixed(1)+' dtk,',LAPS,'putaran, state',max,'byte')}
console.log('Crazy Race lolos')
