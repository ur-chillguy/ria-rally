// Rules of the party games: Bomb Party, Meriam Ngamuk, Mini Futsal, Hoop Shot, Buru Monster, Ramein Beat.
// node party-test.js          every game
// node party-test.js 6        one game
import assert from 'node:assert/strict'
import {start,step,limit,isTeam} from './game.js'
import {rides} from './meriam.js'
import {kinds} from './futsal.js'
import {arrange,songs,chartOf} from './irama.js'
const D=1/60,only=process.argv[2]
const people=(n,human=n)=>Array.from({length:n},(_,i)=>({id:'p'+i,name:'P'+i,bot:i>=human}))
const run=(s,sec,u={},each)=>{for(let t=0;t<sec&&s.left>0;t+=D){step(s,D,u);if(each?.()===true)return true}return false}
const seen=(s,k,from=0)=>s.ev.some(e=>e.k===k&&e.n>from)
const clean=s=>JSON.parse(JSON.stringify(s,(k,v)=>['ai','buf','im'].includes(k)?undefined:v))
// Computer players finish a match by themselves, nobody leaves the numbers, and a frame stays small enough for a phone.
function whole(g,ns,max){for(const n of ns){const s=start(g,people(n,0));let f=0,big=0;while(s.left>0&&f++<60*520){step(s,D,{});if(f%120===0){big=Math.max(big,JSON.stringify(clean(s),(k,v)=>typeof v==='number'?Math.round(v*100)/100:v).length);for(const p of s.p)for(const k of ['x','y','z','score'])assert.ok(Number.isFinite(p[k]),g+' '+k)}}
 assert.ok(s.left<=0,'game '+g+' with '+n+' never ends');assert.ok(big<11000,'frame '+big);console.log('  main sendiri',n,'orang:',s.t.toFixed(0)+' detik, frame',big,'byte');if(max)assert.ok(s.t<max)}}
const tests={
 2(){
  const s=start(2,people(4));run(s,2.9);assert.equal(s.phase,'play');s.o=[];s.am=1
  const hush=()=>{for(const q of s.p){q.stun=0;q.vx=q.vz=0}},[a,b,c,d]=s.p
  s.bombs=[{i:0,t:6,T:8,lock:0}];s.spare=99;Object.assign(a,{x:0,z:0});Object.assign(b,{x:-1.5,z:0});Object.assign(c,{x:6,z:0});Object.assign(d,{x:6,z:2});a.angle=Math.PI/2
  const u={p0:{x:-1,z:0,s1:true}};step(s,D,u);assert.equal(a.st,'dive');u.p0={};run(s,.5,u);assert.equal(s.bombs[0].i,1,'a dive hands the bomb over');assert.equal(a.pass,1)
  s.bombs[0].t=.01;step(s,D,{});assert.ok(b.out,'the holder is knocked out');assert.ok(!c.out)
  s.p[0].score=0;c.gr=true;c.y=0;c.st='';step(s,D,{p2:{tap:true}});assert.ok(c.vy>5&&!c.gr,'space jumps');hush()
  whole(2,[2,8],260)
 },
 3(){
  const s=start(3,people(2),{opt:{land:'candi',all:false,duo:false}});assert.equal(s.phase,'pick')
  step(s,D,{p0:{s1:true}});assert.equal(s.p[0].mob,1);run(s,.6);step(s,D,{p0:{tap:true},p1:{tap:true}});run(s,1.2);assert.equal(s.phase,'turn');assert.equal(s.on.length,1)
  const p=s.p[s.on[0]],id=p.id,a0=p.ang;run(s,.4,{[id]:{z:-1}});assert.ok(p.ang>a0+8,'up raises the barrel')
  run(s,.3,{[id]:{x:0,z:0,rod:.9,assist:true}});const hi=p.ang;run(s,.4,{[id]:{x:0,z:0,rod:.1,assist:true}});assert.ok(hi>70&&p.ang<25,'the tilt of a phone aims')
  run(s,.8,{[id]:{a:true}});assert.ok(p.ch&&p.pw>.3&&p.pw<.6);const pw=p.pw;step(s,D,{[id]:{}});assert.ok(p.lock);assert.ok(Math.abs(p.last-pw)<.03);assert.equal(s.phase,'fly')
  const who=s.on[0];assert.ok(run(s,14,{},()=>s.phase==='turn'));assert.notEqual(s.on[0],who,'the other one is next')
  // Digging: ground goes away, and nobody stands on nothing.
  // A shot can still fly out to sea, so a few turns count.
  const land=()=>s.buf.reduce((a,v)=>a+v,0),before=land();for(let i=0;i<6&&land()>before-.5&&s.phase==='turn';i++){const q=s.p[s.on[0]];q.dir=q.x>0?-1:1;run(s,.2);run(s,.5,{[q.id]:{a:true}});step(s,D,{});run(s,12,{},()=>s.phase==='turn')}
  assert.ok(land()<before-.5,'shells dig')
  s.buf.fill(0);run(s,5);assert.ok(s.p.some(p=>p.hp<=0),'no land means the sea')
  assert.equal(rides.length,6);for(const r of rides)assert.equal(r.s.length,3)
  assert.ok(start(3,people(4),{opt:{duo:true}}).duo)
  whole(3,[2,4,8],421)
 },
 6(){
  const s=start(6,people(2)),b=s.ball,[p,q]=s.p;s.drop=1e9
  Object.assign(b,{x:7.4,z:0,y:.42,vx:14,vz:0,lock:0});s.kp[1].z=s.kp[1].t=9;s.kp[1].s=0
  run(s,1.2,{},()=>s.phase==='goal');if(s.phase!=='goal'){Object.assign(b,{x:7.8,z:1.2,vx:16,vz:0,y:.42,fire:2});run(s,1,{},()=>s.phase==='goal')}
  assert.equal(s.phase,'goal');assert.equal(s.team[0],1);const clock=s.left
  const t0=s.t;assert.ok(run(s,9,{p0:{tap:true},p1:{tap:true}},()=>s.phase==='play'));assert.ok(s.t-t0>4,'a real pause after a goal: '+(s.t-t0).toFixed(1));assert.ok(Math.abs(s.left-clock)<.1,'and the clock waits');assert.ok(Math.abs(s.ball.x)<.01&&s.ball.vx===0)
  // One trick at a time.
  const use=(k,who=p)=>{who.jr=k;step(s,D,{[who.id]:{s1:true}});assert.equal(who.jr,'')}
  Object.assign(p,{x:-4,z:0});Object.assign(q,{x:4,z:0});use('raksasa');run(s,.8);assert.ok(p.sz>1.5);use('kecil');run(s,.8);assert.ok(q.sz<.65)
  use('pisang');const o=s.o.find(o=>o.type==='pisang');assert.ok(o);run(s,.5);Object.assign(q,{x:o.x,z:o.z,vx:0,vz:0});step(s,D,{});assert.ok(q.slip>1,'bananas are slippery');const x=q.x;step(s,D,{p1:{tap:true}});assert.ok(q.action===0,'and you cannot kick while lying down')
  use('es');assert.ok(q.ice>2);use('kilat');assert.ok(p.fast>5);use('magnet');assert.ok(p.mag>4);use('angin');assert.ok(q.vx>5)
  // Fence of the red goal: rolling balls bounce, flying ones pass.
  const shoot=(y,vy,fire=0)=>{const r=start(6,people(2));r.drop=1e9;for(const w of r.p)Object.assign(w,{x:-6,z:4.5});r.p[1].z=-4.5;r.fence[1]=9;r.kp[1].t=9;r.kp[1].s=0;Object.assign(r.ball,{x:5.5,z:0,y,vx:15,vy,vz:0,lock:9,fire,striker:0});let k=0;while(k++<70&&r.phase==='play'){r.kp[1].z=99;step(r,D,{})}return r.phase==='goal'}
  assert.equal(shoot(.42,0),false,'a rolling ball is stopped by the fence');assert.equal(shoot(1.1,3.2),true,'a flying one is not')
  // Fire goes through keepers.
  let past=0;for(let i=0;i<20;i++){const r=start(6,people(2));r.drop=1e9;for(const w of r.p)Object.assign(w,{x:-6,z:4.5*(w.i?1:-1)});r.p[0].hot=true;Object.assign(r.p[0],{x:3,z:0});Object.assign(r.ball,{x:3.4,z:0});r.free=0;step(r,D,{p0:{tap:true}});assert.ok(r.ball.fire>0);run(r,2,{},()=>r.phase==='goal');if(r.phase==='goal')past++}assert.ok(past>=16,'fire scored '+past+' of 20')
  assert.equal(kinds.length,9);whole(6,[2,8],260)
 },
 9(){
  const s=start(9,people(2)),b=s.ball;run(s,2,{},()=>s.phase==='play');const p=s.p[b.i],q=s.p[1-b.i]
  Object.assign(q,{x:-6,z:4.8});Object.assign(p,{x:0,z:-1.2,cl:0});s.clear=false
  let made=0;for(let k=0;k<30;k++){const r=start(9,people(2));run(r,2,{},()=>r.phase==='play');const a=r.p[r.ball.i],o=r.p[1-r.ball.i],u={[a.id]:{a:true,tap:true}};Object.assign(o,{x:-6,z:4.8});Object.assign(a,{x:0,z:-.8,cl:0});r.clear=false;step(r,D,u);u[a.id].tap=false;run(r,2,u,()=>a.q>=.48);u[a.id].a=false;step(r,D,u);const e=r.ev.find(e=>e.k==='shoot');assert.ok(e,'released');assert.equal(e.g,2,'letting go in the green is perfect');run(r,2,{},()=>r.team[a.i%2]>0);made+=r.team[a.i%2]===2}
  assert.ok(made>=18,'open green shots fall: '+made+' of 30')
  // A rebound must be taken outside first.
  s.clear=true;step(s,D,{[p.id]:{tap:true}});assert.ok(seen(s,'must'));Object.assign(p,{x:0,z:3});step(s,D,{});assert.equal(s.clear,false)
  // Dunk with a forward close by, three points from outside.
  Object.assign(p,{x:0,z:-2.2,cl:1,cd:0,st:''});Object.assign(q,{x:-6,z:4.8});step(s,D,{[p.id]:{z:-1,tap:true}});assert.equal(p.st,'dunk');run(s,2,{},()=>s.team[p.i%2]>0);assert.equal(s.team[p.i%2],2)
  const m=start(9,people(2));run(m,2,{},()=>m.phase==='play');const h=m.p[m.ball.i],f=m.p[1-m.ball.i];Object.assign(f,{x:h.x+.5,z:h.z});let fell=0;for(let i=0;i<20;i++){h.cdg=0;h.st='';f.st='';Object.assign(f,{x:h.x+.7,z:h.z});step(m,D,{[h.id]:{s2:true}});fell+=f.st==='stun'}assert.ok(fell>3&&fell<19,'crossovers sometimes drop the defender: '+fell)
  whole(9,[2,4,6],140)
 },
 12(){
  const s=start(12,people(1)),p=s.p[0];run(s,4,{},()=>s.o.some(o=>o.type==='mon'));assert.equal(s.phase,'play')
  const put=(k,x,y)=>{s.o=[{type:'mon',id:999,k,x,y,r:.7,hp:1,vx:0,vy:0,sp:0,a:1,turn:9,life:9,f:0}];return s.o[0]},aim=(x,y)=>[x/9,(y-.5)/8.2*2-1]
  put('lawa',3,5);p.am=3;step(s,D,{p0:{at:aim(3,5),tap:true}});assert.equal(p.score>=10,true,'a hit pays');assert.equal(p.am,2);assert.equal(p.cb,1)
  run(s,.3);const n=p.score;put('ayam',-3,4);step(s,D,{p0:{at:aim(-3,4),tap:true}});assert.equal(p.score,Math.max(0,n-15),'Pak RT wants the chicken back');assert.equal(p.cb,0)
  run(s,.3);put('lawa',-6,7);step(s,D,{p0:{at:aim(6,2),tap:true}});assert.ok(seen(s,'miss'));assert.ok(p.re>0,'three shots and the clip is empty');run(s,1);assert.equal(p.am,3)
  const u={p0:{px:.5,py:-.5}};step(s,D,u);assert.ok(Math.abs(p.px-4.5)<.4,'the crosshair follows the phone')
  whole(12,[1,3,6],200)
 },
 16(){
  for(let k=0;k<songs.length;k++)for(const lv of [0,1,2])for(const keys of [4,7]){const c=chartOf(k,lv,keys),last=Array(keys).fill(-9);assert.ok(c.length>35,'song '+k);for(const [t,l,len] of c){assert.ok(l>=0&&l<keys);assert.ok(t>=last[l]-.001,songs[k].n+' overlaps');last[l]=t+len}assert.ok(c.at(-1)[0]<arrange(k).length)}
  // Perfect fingers, late fingers, no fingers.
  const play=(err,hold=true)=>{const s=start(16,people(1),{opt:{song:0,level:1}}),p=s.p[0],c=chartOf(0,1,7),u={p0:{k:7,hits:[]}};let i=0;const up=[];while(s.left>0){const h=[];while(i<c.length&&c[i][0]+err<=s.t+D){h.push([c[i][1],1]);up.push([c[i][0]+c[i][2]+err+(hold?0:-9),c[i][1]]);i++}for(const e of up)if(e[0]<=s.t+D&&!e.d&&e[0]>-5){if(!h.some(q=>q[0]===e[1]))h.push([e[1],0]);e.d=1}if(err<9)u.p0.hits=h;step(s,D,u)}return p}
  const good=play(0),late=play(.075),none=play(99);assert.ok(good.cnt[0]/good.cnt.reduce((a,v)=>a+v)>.9,'on the beat is COOL: '+good.cnt);assert.ok(good.jam>0&&good.mx>60);assert.ok(late.score>good.score*.5,'a steady delay is learned: '+late.cnt);assert.equal(none.score,0);assert.ok(none.weak)
  console.log('  tepat',good.cnt.join('/'),' telat 75 ms',late.cnt.join('/'));whole(16,[1,8],200)
 }
}
for(const g of Object.keys(tests))if(!only||only===g){tests[g]();assert.ok(limit(+g)>=2);console.log('Aturan lolos, game',g)}
