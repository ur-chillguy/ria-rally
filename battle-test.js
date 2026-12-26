// Rules of Battle Arena, played by hand: node battle-test.js
import assert from 'node:assert/strict'
import {start,step} from './game.js'
import {heroes,HP,SLIP,validDeck,randomDeck} from './battle.js'
import {maps,ground,steer,VOID} from './maps.js'
import {kinds,drop,pack,unpack} from './barang.js'
const D=1/60
// Two people facing each other, d apart. Returns the match and a runner.
function duel(deck='012',d=1.4,rival='012'){
 const s=start(0,[{id:'a',deck},{id:'b',deck:rival}]),[a,b]=s.p;s.b=[];Object.assign(a,{x:-d/2,z:0,y:0});Object.assign(b,{x:d/2,z:0,y:0,angle:Math.PI/2});a.angle=-Math.PI/2;s.left=99
 const run=(sec,ua={},ub={},each)=>{for(let t=0;t<sec;t+=D){step(s,D,{a:typeof ua==='function'?ua(t):ua,b:typeof ub==='function'?ub(t):ub});each?.(t)}}
 return {s,a,b,run,once:(u,sec=D)=>{step(s,D,{a:u,b:{}});if(sec>D)run(sec)}}
}
assert.ok(validDeck('510')&&!validDeck('511')&&!validDeck('06')&&!validDeck('069'));for(let i=0;i<50;i++)assert.ok(validDeck(randomDeck()))
heroes.forEach((h,i)=>{
 const deck=[i,(i+1)%6,(i+2)%6].join(''),near=h.far?3:1.4
 // Tapping chains the whole combo, and the last hit sends the rival flying or stumbling back.
 {const {a,b,run}=duel(deck,near),seen=new Set,st=new Set;let k=0;run(2,()=>({tap:k++%6===0}),{},()=>{if(a.st==='atk')seen.add(a.mv);st.add(b.st)});h.c.forEach((_,n)=>assert.ok(seen.has('c'+n),h.name+' kombo '+n));assert.ok(b.hp<HP-12,h.name+' kombo sakit');assert.ok(st.has('hurt')&&st.has('air'),h.name+' finisher')}
 // Hold is the heavy blow, upward swing launches, downward swing is heavy too.
 {const {a,run}=duel(deck,near),seen=new Set;run(1.2,{a:true,tap:false},{},()=>seen.add(a.mv));const d=duel(deck,near);d.once({a:true,tap:true});const m=new Set;d.run(1.4,{a:true},{},()=>{if(d.a.st==='atk')m.add(d.a.mv)});assert.ok(m.has('h'),h.name+' tahan')}
 {const {b,run,once}=duel(deck,1.3);once({swing:{stroke:'lob',power:.8}});let top=0;run(1,{},{},()=>{top=Math.max(top,b.y)});assert.ok(top>1,h.name+' lontar '+top.toFixed(1))}
 {const {a,once}=duel(deck,1.4);once({swing:{stroke:'smash',power:.8}});assert.equal(a.mv,'h')}
 // Both skills connect, ignore a guard, and then cool down.
 for(const n of [0,1]){const {a,b,run,once}=duel(deck,1.6);run(.1,{},{guard:true});once({['s'+(n+1)]:true});assert.equal(a.mv,'s'+n);assert.ok(a.cds[n]>5);let hurt=0;run(2.2,{},{guard:true},()=>{hurt=Math.max(hurt,HP-b.hp)});assert.ok(hurt>0,h.name+' '+h.s[n].n);const mv=a.mt;once({['s'+(n+1)]:true});assert.notEqual(a.st==='atk'&&a.mt<mv&&a.mv==='s'+n,true)}
})
// A raised guard stops normal blows from the front and breaks under pressure; from behind it does nothing.
{const {b,run}=duel();let k=0,broke=0;run(.8,()=>({tap:k++%6===0}),{guard:true});assert.equal(b.hp,HP);run(5,()=>({tap:k++%6===0}),{guard:true},()=>{broke|=b.st==='stun'});assert.ok(broke,'tangkis jebol')}
{const {b,run}=duel();b.angle+=Math.PI;let k=0;run(.5,()=>({tap:k++%6===0}),{guard:true});assert.ok(b.hp<HP)}
// Every stage: spawns and things stand on floor, and each spawn can be reached from the others.
for(const [k,m] of Object.entries(maps)){
 for(const [x,z] of m.spawn)assert.notEqual(ground(m,x,z),VOID,k+' tempat mulai');for(const [t,x,z] of m.things)assert.notEqual(ground(m,x,z),VOID,k+' '+t)
 for(const a of m.spawn)for(const b of m.spawn)if(a!==b)assert.ok(steer(m,...a,...b),k+' jalan buntu')
 // Walking and dashing in any direction never leaves the stage.
 for(let d=0;d<8;d++){const s=start(0,[{id:'a',deck:'012'}],{map:k}),[a]=s.p;for(let i=0;i<500;i++){step(s,D,{a:{x:Math.cos(d*.785),z:Math.sin(d*.785),dash:i%40===0}});assert.ok(a.st!=='out'&&a.hp===HP,k+' jatuh waktu jalan')}}
}
// Heights: stairs lead up to the terrace, a jump reaches it too, and stepping off it lands below.
{const {a,b,run,once}=duel();b.x=9;b.z=4;Object.assign(a,{x:0,z:0,y:0});run(1,{z:-1});assert.ok(a.y>1.1,'naik tangga');Object.assign(a,{x:3,z:-2.7,y:0,on:true,st:'free'});s0(a);run(.5,{z:-1});assert.ok(a.y<.1,'tembok teras');once({jump:true,z:-1});run(.9,{z:-1});assert.ok(a.y>1.1,'loncat ke teras');run(1.2,{z:1,x:.2});assert.ok(a.y<.1&&a.st!=='out')}
function s0(p){p.vx=p.vz=p.vy=0}
// A jump clears a gap; jumping into the pit costs a little and gives nobody a point.
{const {a,b,run,once}=duel();b.x=0;b.z=-6;b.y=1.2;Object.assign(a,{x:4.9,z:3.6});once({jump:true,x:1});run(.9,{x:1});assert.ok(a.x>7&&a.st!=='out','lompat celah');Object.assign(a,{x:4.9,z:3.6});s0(a);once({jump:true,x:1});run(.2,{x:1});run(3);assert.equal(a.hp,HP-SLIP);assert.equal(b.score,0);assert.ok(a.y>=0)}
// A blow at the edge sends you off, costs health and scores.
{const {a,b,run,once}=duel();Object.assign(a,{x:-1,z:3.4,angle:Math.PI});Object.assign(b,{x:-1,z:4.8});let out=0;once({swing:{stroke:'smash',power:1}});run(3,{},{},()=>{out|=b.st==='out'});assert.ok(out,'jatuh dari arena');assert.ok(b.hp<HP-30);assert.equal(a.score,1);assert.notEqual(ground(maps.kawah,b.x,b.z),VOID)}
/* Things on the stage */
const lay=(s,k,x,z)=>{s.b=[{i:0,k,x,z,y:0,a:0,vx:0,vz:0,vy:0,by:-1,w:0,t:0,st:'idle',hp:kinds[k].hp}]}
// A crate in the way takes the first punch, then flies and hurts whoever it meets.
{const {s,a,b,run,once}=duel('012',6);lay(s,'peti',-1.8,0);once({swing:{stroke:'smash',power:1}});let flew=0,hurt=0;run(1.6,{},{},()=>{flew|=s.b[0].st==='fly';hurt|=b.hp<HP});assert.ok(flew&&hurt,'peti kena lawan');assert.equal(a.hp,HP);assert.equal(s.b[0].st,'gone')}
// A barrel rolls, a keg explodes and spares the one who sent it.
{const {s,b,run,once}=duel('012',7);lay(s,'tong',-2.2,0);once({tap:true});let roll=0;run(1.6,{},{},()=>{roll|=s.b[0].st==='roll'});assert.ok(roll&&b.hp<HP,'tong menggelinding')}
{const {s,a,b,run,once}=duel('012',7);lay(s,'mesiu',-2.2,0);once({tap:true});let boom=0;run(1.6,{},{},()=>{boom|=s.ev.some(e=>e.k==='boom')});assert.ok(boom&&b.hp<=HP-15,'tong mesiu');assert.equal(a.hp,HP)}
// A jar always leaves a drop: a heart heals, a bolt readies every skill.
{const {s,a,run,once}=duel('012',8);lay(s,'guci',-2.6,0);once({tap:true});run(.4);assert.ok(s.o.some(o=>o.type==='orb'),'guci')}
{const {s,a,run}=duel('012',8);s.b=[];a.hp=40;a.cds=[5,6,0,0,0,0];a.swap=3;drop(s,a.x,a.z,0,'hp');run(.7);assert.equal(a.hp,70);assert.ok(a.cds[1]>5);drop(s,a.x,a.z,0,'cd');run(.7);assert.ok(a.cds.every(c=>c===0)&&a.swap===0,'jurus siap');assert.equal(a.hp,70)}
// Behind a pillar nothing gets through: shots, blasts and punches stop there. It breaks in the end and comes back.
{const {s,b,run}=duel('453',5);lay(s,'batu',.6,0);let k=0;run(1.2,()=>({tap:k++%8===0}));assert.equal(b.hp,HP,'pilar menahan peluru');s.b[0].hp=1;run(.6,()=>({tap:k++%8===0}));assert.equal(s.b[0].st,'gone');s.b[0].t=.1;s.p[0].x=3;run(2);assert.equal(s.b[0].st,'idle')}
// The compact form for the network keeps what the picture needs.
{const s=start(0,[{id:'a'}]);s.b[1].st='gone';Object.assign(s.b[2],{st:'fly',vx:3,vz:-2});const l=unpack(JSON.parse(JSON.stringify(pack(s.b))));assert.equal(l.length,s.b.length);l.forEach((b,i)=>{assert.equal(b.st,s.b[i].st);if(b.st!=='gone'){assert.equal(b.k,s.b[i].k);assert.ok(Math.abs(b.x-s.b[i].x)<.01)}})}
// Knock-out: three points, a health orb, then back in with full health.
{const {s,a,b,run,once}=duel();b.hp=3;once({tap:true});let orb=0,ko=0;run(4,{},{},()=>{orb|=s.o.some(o=>o.type==='orb');ko|=b.st==='ko'});assert.ok(ko&&orb);assert.equal(a.score,3);assert.equal(b.hp,HP)}
// Swapping brings in the next hero and cannot be spammed.
{const {a,once}=duel('350');once({swap:true},.5);assert.equal(a.hero,5);once({swap:true},.5);assert.equal(a.hero,5)}
// No endless juggles.
{let worst=0,seed=5;const r=Math.random;Math.random=()=>((seed=seed*48271%2147483647)/2147483647);for(const map of Object.keys(maps)){const s=start(0,Array.from({length:4},(_,i)=>({id:'p'+i,bot:true})),{map});while(s.left>0){step(s,D,{});for(const p of s.p)worst=Math.max(worst,p.cb)}}Math.random=r;assert.ok(worst<=12,'kombo '+worst)}
console.log('Battle Arena: semua aturan lolos untuk '+heroes.length+' hero')
