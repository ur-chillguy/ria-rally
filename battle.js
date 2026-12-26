// Battle Arena rules: a hero brawler with combos, launchers, guard, dash, skills on cooldown, hero swaps and ring outs.
// Pure simulation. maps.js holds the stages, barang.js the things on them, moves.js animates, brawl.js draws.
import {mapOf,maps,ground,steer,clear,solid,VOID} from './maps.js'
import {resetThings,stepThings,knock,cover,push,top,drop,kinds} from './barang.js'
export const HP=100,FALL=35,SLIP=15,SWAP=4,ROUND=150
const G=24,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),hyp=Math.hypot,rnd=(a,b)=>a+Math.random()*(b-a)
// Move fields. on: seconds until the hit, d: length, r: reach, w: cosine of the half arc, dmg, kb: push, up: launch speed, st: stun,
// go: lunge speed, fin: knocks down, hits: several hit times, hard: ignores guard, low: reaches fighters on the floor, all: every direction,
// shot: what is fired, nx: earliest time the next move may start.
export const heroes=[
 {name:'Jawara',role:'Tinju, cepat dan rapat',look:69,gear:'tinju',st:'fist',k:'fist',spd:6,near:1.5,tough:.92,
  c:[{a:'jab',on:.07,d:.27,r:1.95,dmg:5,kb:2.6,go:7},{a:'cross',on:.07,d:.29,r:1.95,dmg:5,kb:2.8,go:7},{a:'round',on:.12,d:.36,r:2.1,dmg:7,kb:3.4,go:6},{a:'upper',on:.13,d:.5,r:2,dmg:9,kb:3.5,up:9.2,go:6}],
  h:{a:'haymaker',on:.27,d:.6,r:2.2,dmg:15,kb:11,up:4.5,go:9,crush:1},u:{a:'upper',on:.12,d:.48,r:2.1,dmg:9,kb:2.5,up:10,go:10},j:{a:'jumpkick',on:.1,d:.6,r:2,dmg:8,kb:4,st:.55,go:5},
  s:[{n:'Roket',a:'rocket',on:.2,d:.62,hits:[.2,.28,.36,.44],one:1,r:2.1,dmg:17,kb:12,up:6,go:17,run:.46,hard:1,cd:7},{n:'Rentetan',a:'flurry',on:.12,d:1.2,hits:[.12,.21,.3,.39,.48,.57,.66,.75,.92],act:.05,r:2.3,w:-.1,dmg:2.6,last:9,kb:1.2,st:.4,go:3,run:.9,hard:1,cd:10}]},
 {name:'Ksatria',role:'Pedang, seimbang',look:100,gear:'pedang',st:'sword',k:'blade',spd:5.1,near:1.9,
  c:[{a:'slashR',on:.09,d:.32,r:2.45,w:-.1,dmg:6,kb:2.8,go:6},{a:'slashL',on:.09,d:.32,r:2.45,w:-.1,dmg:6,kb:3,go:6},{a:'cleave',on:.17,d:.56,r:2.5,dmg:11,kb:8,up:5.5,go:7}],
  h:{a:'thrust',on:.27,d:.6,r:3,w:.7,dmg:14,kb:6,st:1.1,go:10,crush:1},u:{a:'rise',on:.13,d:.5,r:2.4,dmg:10,kb:2.5,up:10,go:9},j:{a:'airslash',on:.12,d:.6,r:2.3,dmg:9,kb:4,st:.55,go:4},
  s:[{n:'Angin',a:'windcut',on:.2,d:.55,shot:'wind',dmg:14,kb:8,up:4.5,hard:1,cd:6},{n:'Puyuh',a:'whirl',on:.16,d:1.25,hits:[.16,.3,.44,.58,.72,.86,1],act:.06,all:1,r:2.7,dmg:3.2,last:8,kb:-1.2,st:.4,steer:4.6,hard:1,cd:10}]},
 {name:'Raksasa',role:'Palu, lambat tapi sakit',look:53,gear:'palu',st:'hammer',k:'blunt',spd:4.6,near:2.1,tough:.92,
  c:[{a:'pound',on:.2,d:.5,r:2.6,dmg:10,kb:4,st:.5,go:5},{a:'upswing',on:.17,d:.5,r:2.6,dmg:10,kb:4,st:.5,go:5},{a:'bigpound',on:.26,d:.72,r:2.7,dmg:15,kb:9,up:6.5,go:6,low:1}],
  h:{a:'homerun',on:.38,d:.85,r:2.8,w:-.2,dmg:20,kb:15,up:6,go:6,crush:1,armor:1},u:{a:'upswing',on:.16,d:.55,r:2.6,dmg:12,kb:2.5,up:10.5,go:8},j:{a:'airpound',on:.16,d:.7,r:2.6,all:1,dmg:12,kb:5,up:4,dive:1,low:1},
  s:[{n:'Gempa',a:'quake',on:.36,d:.85,shot:'crack',dmg:16,kb:3,up:9.5,hard:1,low:1,cd:8},{n:'Raung',a:'roar',on:.28,d:.85,all:1,r:3.5,dmg:5,kb:2,stun:1.5,hard:1,low:1,cd:11}]},
 {name:'Ninja',role:'Belati, paling lincah',look:38,gear:'belati',st:'ninja',k:'blade',spd:6.4,near:1.6,
  c:[{a:'stabR',on:.06,d:.22,r:2,dmg:4,kb:2,go:8},{a:'stabL',on:.06,d:.22,r:2,dmg:4,kb:2,go:8},{a:'crossCut',on:.07,d:.26,r:2.1,dmg:5,kb:2.4,go:8},{a:'spinkick',on:.13,d:.46,r:2.2,w:-.2,dmg:11,kb:9,up:5,go:7}],
  h:{a:'crossCut',on:.24,d:.52,hits:[.24,.33],r:2.4,dmg:7,kb:4,last:9,go:16,crush:1},u:{a:'somersault',on:.12,d:.5,r:2.1,dmg:8,kb:2,up:10,go:8},j:{a:'dive',on:.08,d:.6,r:2,dmg:8,kb:4,st:.55,go:9},
  s:[{n:'Bayang',a:'blink',on:.24,d:.6,blink:7.5,r:2.4,dmg:15,kb:5,st:1.2,hard:1,cd:7},{n:'Bintang',a:'fan',on:.14,d:.42,shot:'star',n5:5,dmg:5,kb:3.5,st:.45,hard:1,cd:6}]},
 {name:'Koboi',role:'Pistol, jaga jarak',look:42,gear:'pistol',st:'gun',k:'shot',spd:5.4,near:5,far:1,
  c:[{a:'shootR',on:.06,d:.27,shot:'bullet',dmg:4,kb:1.8,r:8},{a:'shootL',on:.06,d:.27,shot:'bullet',dmg:4,kb:1.8,r:8},{a:'shootBoth',on:.14,d:.56,shot:'bullet',n2:1,dmg:4.5,kb:6,up:3.5,r:8}],
  h:{a:'shootBoth',on:.36,d:.75,shot:'slug',dmg:13,kb:10,up:4.5,r:9,crush:1},u:{a:'somersault',on:.12,d:.5,r:2.1,dmg:8,kb:5,up:8.5,go:5},j:{a:'airshot',on:.1,d:.5,shot:'bullet',n2:1,dmg:4,kb:4,st:.45,r:7},
  s:[{n:'Meriam',a:'cannon',on:.3,d:.8,shot:'shell',dmg:18,kb:9,up:8,hard:1,r:9,cd:8},{n:'Ranjau',a:'backflip',on:.1,d:.55,shot:'mine',dmg:16,kb:7,up:9,go:-11,run:.36,hard:1,low:1,cd:7}]},
 {name:'Penyihir',role:'Tongkat, serangan area',look:71,gear:'tongkat',st:'staff',k:'magic',spd:4.8,near:4.4,far:1,tough:1.06,
  c:[{a:'castR',on:.11,d:.34,shot:'bolt',dmg:5,kb:2,r:7.5},{a:'castL',on:.11,d:.34,shot:'bolt',dmg:5,kb:2,r:7.5},{a:'burst',on:.2,d:.62,shot:'orb',dmg:9,kb:9,up:5,r:8}],
  h:{a:'burst',on:.34,d:.72,shot:'orb',dmg:13,kb:8,up:6,r:9,crush:1},u:{a:'rise',on:.14,d:.52,r:2.4,dmg:8,kb:4,up:9,go:5},j:{a:'castAir',on:.12,d:.55,shot:'bolt',dmg:7,kb:4,st:.5,r:7.5},
  s:[{n:'Meteor',a:'meteor',on:.34,d:.85,shot:'meteor',dmg:21,kb:7,up:9,hard:1,low:1,r:9,cd:9},{n:'Es',a:'frost',on:.26,d:.75,all:1,r:3.3,dmg:7,ice:1.6,kb:0,hard:1,cd:11}]},
]
// Things that fly, burn or wait. v: speed, l: life, s: size, home: turning rate, pierce, blast radius.
export const shots={
 bullet:{v:19,l:.45,s:.75},slug:{v:21,l:.5,s:1,pierce:1},bolt:{v:12,l:.75,s:.9,home:3.2},orb:{v:9,l:1.1,s:1.2,home:1.6,blast:2},star:{v:16,l:.55,s:.8},wind:{v:13,l:.6,s:1.5,pierce:1},
 shell:{v:15,l:.7,s:1,blast:2.2},mine:{v:0,l:1,s:0,blast:2.7},meteor:{v:0,l:.95,s:0,blast:2.5},crack:{v:0,l:.07,s:0}
}
export const info=(p,id=p.mv)=>{const h=heroes[p.hero];return id[0]==='c'?h.c[+id[1]]:id[0]==='s'?h.s[+id[1]]:h[id]}
export const validDeck=d=>typeof d==='string'&&/^[0-5]{3}$/.test(d)&&new Set(d).size===3
export const randomDeck=(first)=>{const l=[0,1,2,3,4,5].sort(()=>Math.random()-.5);if(first!=null){l.splice(l.indexOf(first),1);l.unshift(first)}return l.slice(0,3).join('')}
const face=(p,x,z)=>{p.angle=Math.atan2(p.x-x,p.z-z)},dirOf=p=>[-Math.sin(p.angle),-Math.cos(p.angle)]
export const gone=p=>p.st==='ko'||p.st==='out'||p.st==='drop'
export {ev as event}
function ev(s,k,i,o={}){s.ev.push({n:++s.evn,t:.45,k,i,...o});if(s.ev.length>30)s.ev.shift()}
export function resetBattle(s){
 s.map=maps[s.map]?s.map:'kawah';hide(s,mapOf(s.map));s.ev=[];s.evn=0;s.slow=0;s.left=ROUND;resetThings(s)
 const n=s.p.length
 s.p.forEach((p,i)=>{
  const deck=validDeck(p.deck)?p.deck:randomDeck(),[x,z]=s.m.spawn[i%8],y=ground(s.m,x,z)
  Object.assign(p,{deck,hi:0,hero:+deck[0],x,z,y,on:true,im:0,bump:-1,vy:0,vx:0,vz:0,st:'free',mv:'c0',mt:0,tm:0,hs:0,inv:0,hp:HP,gd:HP,cds:[0,0,0,0,0,0],swap:0,ci:0,cwin:0,hold:0,dash:0,cb:0,cbT:0,out:0,ko:0,by:-1,byT:0,mask:0,hn:0,pw:1,buf:null,ai:null,helped:{}})
  face(p,0,0)
 })
}
// The stage itself is not part of the state that travels to the phones.
const hide=(s,m)=>Object.defineProperty(s,'m',{value:m,enumerable:false,configurable:true})
// A phone that shows the match gets it over the network and looks the stage up by name.
export const tie=s=>s.m||hide(s,mapOf(s.map))
// Floor under a fighter, including the top of a crate.
export const under=(s,p)=>Math.max(ground(s.m,p.x,p.z),top(s,p.x,p.z,p.y))
function target(s,p,reach,x=0,z=0){
 const push=hyp(x,z)>.25,[fx,fz]=push?[x/hyp(x,z),z/hyp(x,z)]:dirOf(p);let best=null,low=1e9
 for(const q of s.p){if(q===p||gone(q)||q.inv>.8)continue;const dx=q.x-p.x,dz=q.z-p.z,d=hyp(dx,dz)||.01;if(d>reach)continue
  if(d>2.6&&Math.abs(q.y-p.y)>2)continue;const c=(dx*fx+dz*fz)/d,v=d*(1.35-c*(push?.9:.4))+(q.st==='down'?2:0);if(push&&c<-.2&&d>2)continue;if(v<low){low=v;best=q}}
 return best
}
function begin(s,p,id,pw=1,x=0,z=0){
 const m=info(p,id),reach=m.shot?m.r||9:m.blink||Math.max(3.4,(m.r||2)+(p.assist?3.4:1.2)),q=target(s,p,reach,x,z),b=!m.blink&&(!q||hyp(q.x-p.x,q.z-p.z)>2.5)&&nearThing(s,p,x,z)
 if(b){face(p,b.x,b.z)}else if(q)face(p,q.x,q.z);else if(hyp(x,z)>.25)p.angle=Math.atan2(-x,-z)
 Object.assign(p,{st:'atk',mv:id,mt:0,mask:0,hn:0,pw,im:0,tg:q&&!b?q.i:-1,run:false,far:p.assist&&q&&!b?hyp(q.x-p.x,q.z-p.z)>2.4:false,done:0})
 if(id[0]==='s'){p.cds[p.hi*2+ +id[1]]=m.cd;p.inv=Math.max(p.inv,.22);ev(s,'cast',p.i,{x:p.x,y:p.y,z:p.z,v:m.n})}else ev(s,'swing',p.i,{x:p.x,y:p.y,z:p.z,v:heroes[p.hero].k})
}
// A crate or barrel close at hand, in the direction being pushed or faced.
function nearThing(s,p,x,z){
 const push=hyp(x,z)>.25,[fx,fz]=push?[x/hyp(x,z),z/hyp(x,z)]:dirOf(p);let best=null,low=1.9
 for(const b of s.b){if(b.st!=='idle'||Math.abs(b.y-p.y)>1)continue;const dx=b.x-p.x,dz=b.z-p.z,d=hyp(dx,dz)-kinds[b.k].r;if(d<low&&(dx*fx+dz*fz)/(hyp(dx,dz)||1)>(push?.55:.2)){low=d;best=b}}
 return best
}
// One fighter is struck. Returns true when it connects.
export function strike(s,a,q,m,dx,dz,{dmg=m.dmg,big=false,x=q.x,z=q.z}={}){
 if(q===a||gone(q)||q.inv>0||q.st==='down'&&!m.low||q.st==='rise')return false
 const l=hyp(dx,dz)||1;dx/=l;dz/=l
 const [fx,fz]=dirOf(q),kind=heroes[a.hero].k
 if(q.st==='guard'&&!m.hard&&fx*dx+fz*dz<.25){
  q.gd-=dmg*(m.crush?4.2:2.1)+5;q.vx=dx*4.4;q.vz=dz*4.4;q.hs=a.hs=.05;ev(s,'block',q.i,{j:a.i,x:q.x-dx*.5,y:q.y+1.2,z:q.z-dz*.5})
  if(q.gd<=0){q.gd=45;q.st='stun';q.tm=1.4;ev(s,'break',q.i,{x:q.x,y:q.y+1.3,z:q.z})}
  return true
 }
 const juggle=q.cbT>0?q.cb:0;q.cb=juggle+1;q.cbT=.95;q.byT=4;q.by=a.i;q.helped[a.i]=6
 dmg=Math.max(1,dmg*(a.pw||1)*(heroes[q.hero].tough||1)*Math.max(.45,1-juggle*.07));q.hp-=dmg;a.dealt=(a.dealt||0)+dmg
 big=big||!!(m.up||m.fin||m.crush||m.hard)&&dmg>5;const stop=clamp(.035+dmg*.0065,.045,.15);q.hs=stop;a.hs=Math.max(a.hs,m.shot?0:stop);if(s.p.length>5){a.hs*=.8}
 const armored=q.st==='atk'&&info(q).armor&&q.mt<info(q).on&&q.hp>0
 ev(s,'hit',q.i,{j:a.i,x:q.x-dx*.45,y:q.y+(q.st==='down'?.4:1.15),z:q.z-dz*.45,v:Math.round(dmg),c:q.cb,b:+big,h:kind})
 if(q.hp<=0)return defeat(s,q,a,dx,dz),true
 if(armored)return true
 const kb=m.kb??3,tired=q.cb>=10
 q.angle=Math.atan2(dx,dz);if(kb>=0){q.vx=dx*kb;q.vz=dz*kb}else{q.vx=dx*kb*2;q.vz=dz*kb*2}
 q.buf=null;q.side=(q.side||1)*-1
 if(m.ice){q.st='ice';q.tm=m.ice}
 else if(m.stun){q.st='stun';q.tm=m.stun}
 else if(m.up||q.st==='air'||!q.on||tired){q.st='air';q.vy=tired?5:Math.max(m.up?m.up*(juggle>4?.75:1):0,!q.on||q.st==='air'?4.4:0);q.on=false;if(tired){q.vx*=1.9;q.vz*=1.9;q.inv=.9}q.tm=0;q.bn=0}
 else{q.st='hurt';q.tm=m.st||.38}
 return true
}
function defeat(s,q,a,dx,dz){
 q.hp=0;q.out++;q.vx=dx*8.5;q.vz=dz*8.5;q.vy=8.5;q.tm=2.4;q.on=false;q.st='ko';q.run=false;q.bn=0;q.buf=null;s.slow=s.p.length>4?.16:.3
 if(a){a.score+=3;a.ko++;for(const k in q.helped)if(+k!==a.i&&+k!==q.i&&q.helped[k]>0)s.p[k].score+=1}
 q.helped={};ev(s,'ko',q.i,{j:a?a.i:-1,x:q.x,y:q.y+1,z:q.z})
 drop(s,q.x,q.z,q.y+1,'hp')
}
function sweep(s,p,m,k,last){
 const [fx,fz]=dirOf(p)
 for(const q of s.p){if(q===p||p.mask&1<<q.i)continue
  if(!m.hard&&cover(s,p.x,p.z,q.x,q.z,Math.min(p.y,q.y)))continue
  const dx=q.x-p.x,dz=q.z-p.z,d=hyp(dx,dz);if(d>m.r+.25||Math.abs(q.y-p.y)>(m.dive?2.6:1.9))continue
  if(!m.all&&d>.6&&(dx*fx+dz*fz)/d<(m.w??.3))continue
  const end=last&&m.last,mm=end?{...m,dmg:m.last,up:6.5,kb:9,st:0}:m
  if(strike(s,p,q,mm,d>.05?dx:fx,d>.05?dz:fz)){p.mask|=1<<q.i;if(m.one)p.done=1}
 }
 const heavy=!!(m.up||m.crush||m.hard||m.kb>=8||last&&m.last)
 for(const b of s.b){if(b.st==='gone'||b.st==='drop'||p.im&2**b.i)continue
  const dx=b.x-p.x,dz=b.z-p.z,d=hyp(dx,dz);if(d>m.r+kinds[b.k].r*.7||Math.abs(b.y-p.y)>1.9||!m.all&&d>.9&&(dx*fx+dz*fz)/d<(m.w??.3))continue
  if(knock(s,b,p,m.all?dx:fx+dx/d*.4,m.all?dz:fz+dz/d*.4,m.dmg*p.pw,heavy)){p.im|=2**b.i;p.hs=Math.max(p.hs,.05);if(m.one&&kinds[b.k].wall)p.done=1}
 }
}
function fire(s,p,m){
 const [fx,fz]=dirOf(p),k=m.shot,w=shots[k],add=(a,o={})=>s.o.push({type:'shot',k,i:p.i,hero:p.hero,mv:p.mv,pw:p.pw,x:p.x-Math.sin(p.angle+a)*.7,z:p.z-Math.cos(p.angle+a)*.7,y:p.y+1.05,by:p.y,a:p.angle+a,t:w.l,m:0,...o})
 if(k==='star')for(let i=-2;i<=2;i++)add(i*.2)
 else if(k==='mine')add(0,{x:p.x+fx*.6,z:p.z+fz*.6,y:p.y})
 else if(k==='meteor'){const q=s.p[p.tg];const [x,z]=q&&!gone(q)?solid(s.m,q.x+q.vx*.12,q.z+q.vz*.12,0):solid(s.m,p.x+fx*3.6,p.z+fz*3.6,0);add(0,{x,z,y:ground(s.m,x,z)})}
 else if(k==='crack')add(0,{x:p.x+fx*1.5,z:p.z+fz*1.5,y:p.y,st:0})
 else if(m.n2){add(-.05);add(.05)}else add(0)
 ev(s,'fire',p.i,{x:p.x+fx*.9,y:p.y+1.05,z:p.z+fz*.9,v:k})
}
export function blast(s,o,m,r){for(const q of s.p){const dx=q.x-o.x,dz=q.z-o.z,d=hyp(dx,dz);if(d<r+.3&&Math.abs(q.y+.4-o.y)<2.1&&!cover(s,o.x,o.z,q.x,q.z,q.y,true))strike(s,s.p[o.i],q,m,d>.1?dx:rnd(-1,1),d>.1?dz:rnd(-1,1),{big:true})}
 ev(s,'boom',o.i,{x:o.x,y:Math.max(o.y-1.2,ground(s.m,o.x,o.z)),z:o.z,v:r,h:o.k})
 for(const b of s.b){const dx=b.x-o.x,dz=b.z-o.z;if(b.st==='idle'&&hyp(dx,dz)<r+.2&&Math.abs(b.y-o.y)<2)knock(s,b,s.p[o.i],dx,dz,m.dmg*1.4,true)}}
function flying(s,dt){
 for(const o of [...s.o]){
  o.t-=dt
  if(o.type==='orb'){if(o.t<=0){o.dead=1;continue}for(const p of s.p)if(!gone(p)&&p.st!=='down'&&o.t<10.6&&hyp(p.x-o.x,p.z-o.z)<.95&&Math.abs(p.y-o.y)<1.3&&!o.dead){o.dead=1;if(o.v==='cd'){p.cds=p.cds.map(()=>0);p.swap=0}else p.hp=Math.min(HP,p.hp+30);ev(s,'orb',p.i,{x:o.x,y:o.y+1,z:o.z,v:o.v})}continue}
  const w=shots[o.k],a=s.p[o.i],h=heroes[o.hero],m=o.mv[0]==='c'?h.c[+o.mv[1]]:o.mv[0]==='s'?h.s[+o.mv[1]]:h[o.mv];a.pw=o.pw
  if(o.k==='crack'){if(o.t<=0){o.dead=1;const r=1.15;for(const q of s.p){const dx=q.x-o.x,dz=q.z-o.z;if(hyp(dx,dz)<r+.3&&Math.abs(q.y-o.y)<1&&!(o.m&1<<q.i)&&strike(s,a,q,m,-Math.sin(o.a),-Math.cos(o.a)))o.m|=1<<q.i}for(const b of s.b)if(b.st==='idle'&&hyp(b.x-o.x,b.z-o.z)<r&&Math.abs(b.y-o.y)<1)knock(s,b,a,-Math.sin(o.a),-Math.cos(o.a),m.dmg,true);ev(s,'spike',o.i,{x:o.x,y:o.y,z:o.z,a:o.a});const x=o.x-Math.sin(o.a)*1.15,z=o.z-Math.cos(o.a)*1.15;const g=ground(s.m,x,z);if(o.st<6&&g!==VOID&&Math.abs(g-o.y)<1)s.o.push({...o,x,z,y:g,st:o.st+1,t:w.l,dead:0})}continue}
  if(!w.v){if(o.t<=0){o.dead=1;blast(s,o,m,w.blast)}else if(o.k==='mine'&&o.t<w.l-.3&&s.p.some(q=>q.i!==o.i&&!gone(q)&&hyp(q.x-o.x,q.z-o.z)<1&&Math.abs(q.y-o.y)<1))o.t=Math.min(o.t,.08);continue}
  if(w.home){let q=null,b=5;for(const c of s.p){if(c===a||gone(c))continue;const d=hyp(c.x-o.x,c.z-o.z);if(d<b){b=d;q=c}}if(q){let e=Math.atan2(o.x-q.x,o.z-q.z)-o.a;e=Math.atan2(Math.sin(e),Math.cos(e));o.a+=clamp(e,-w.home*dt,w.home*dt)}}
  o.x-=Math.sin(o.a)*w.v*dt;o.z-=Math.cos(o.a)*w.v*dt;// Shots follow the floor, stop at ledges and are caught by whatever stands in the way.
  const g=ground(s.m,o.x,o.z);if(g!==VOID){if(g>o.y-.1){o.dead=1;ev(s,'chip',o.i,{x:o.x,y:o.y,z:o.z});if(w.blast)blast(s,o,m,w.blast);continue}if(o.y>g+1.1)o.y=Math.max(g+1.05,o.y-6*dt);else if(o.y<g+.9)o.y=g+.9}
  for(const b of s.b)if(b.st==='idle'&&!o.dead&&!((o.im||0)&2**b.i)&&hyp(b.x-o.x,b.z-o.z)<kinds[b.k].r+w.s*.25&&o.y<b.y+kinds[b.k].h+.15&&o.y>b.y-.3){o.im=(o.im||0)|2**b.i;knock(s,b,a,-Math.sin(o.a),-Math.cos(o.a),m.dmg,!!(w.pierce||w.blast||m.dmg>=9));if(w.blast)blast(s,o,m,w.blast);if(!w.pierce||kinds[b.k].wall)o.dead=1}
  if(o.dead)continue
  for(const q of s.p){if(q===a||o.m&1<<q.i||o.dead||gone(q)||q.inv>0||q.st==='rise'||q.st==='down')continue
   if(hyp(q.x-o.x,q.z-o.z)<w.s*.5+.5&&Math.abs(q.y+1-o.y)<1.35){if(w.blast){o.dead=1;blast(s,o,m,w.blast)}else if(strike(s,a,q,m,-Math.sin(o.a),-Math.cos(o.a))){o.m|=1<<q.i;if(!w.pierce)o.dead=1}}}
  if(o.t<=0&&!o.dead){o.dead=1;if(w.blast)blast(s,o,m,w.blast)}
 }
 s.o=s.o.filter(o=>!o.dead)
}
/* ---------- Computer players ---------- */
const reachOf=p=>heroes[p.hero].near
function brain(s,p,dt){
 const b=p.ai||={t:0,x:0,z:0,rest:rnd(.4,1),tap:0,q:-1,guard:0,strafe:1};b.t-=dt;b.rest-=dt;b.guard-=dt;b.tap-=dt
 if(s.practice){ // Sparring partner: stands still, heals, and throws one slow jab now and then to block.
  if(p.st==='free'&&p.cbT<-1.2&&p.hp<HP)p.hp=Math.min(HP,p.hp+60*dt)
  const q=s.p.find(q=>!q.bot&&!gone(q)),d=q?hyp(q.x-p.x,q.z-p.z):9;if(!q)return {}
  if(b.rest<-2.2&&d<reachOf(p)+.6){b.rest=.6;return {tap:true}}
  return d>3.2&&b.rest<0?{x:(q.x-p.x)/d*.5,z:(q.z-p.z)/d*.5}:{}
 }
 // In the air: finish the jump that was planned.
 if(p.st==='jump'&&b.to){const dx=b.to[0]-p.x,dz=b.to[1]-p.z,d=hyp(dx,dz)||1,k=Math.min(1,d/.5);return {x:dx/d*k,z:dz/d*k}}
 if(p.on&&p.st!=='jump')b.to=null
 const u={x:b.x,z:b.z,guard:b.guard>0};let q=s.p[b.q]
 if(b.t<=0||!q||gone(q)){
  b.t=rnd(.16,.34);let low=1e9;for(const c of s.p){if(c===p||gone(c))continue;const v=hyp(c.x-p.x,c.z-p.z)+Math.abs(c.y-p.y)*1.5+rnd(0,2.6)-(c.i===b.q?1.2:0)+(c.inv>.5?3:0)+(s.p.length>2?s.p.reduce((n,o)=>n+(o!==p&&o.bot&&o.ai&&o.ai.q===c.i?1:0),0)*2.4:0);if(v<low){low=v;q=c}}
  b.q=q?q.i:-1;b.hop=null
  const h=heroes[p.hero],far=h.far,foe=q&&!gone(q),dx=foe?q.x-p.x:0,dz=foe?q.z-p.z:0,d=foe?hyp(dx,dz)||1:99,w=reachOf(p);if(Math.random()<.2)b.strafe*=-1
  // Something worth fetching first: a heart, a bolt, or a crate that may hold one.
  let goal=null,g=1e9;for(const o of s.o){if(o.type!=='orb')continue;const e=hyp(o.x-p.x,o.z-p.z),want=o.v==='cd'?p.cds.some(c=>c>4)?6:0:(HP-p.hp)/6;if(e<want+1&&e<g&&(e<d+2||p.hp<45)){g=e;goal=o}}
  if(!goal&&p.hp<40&&d>4.5)for(const o of s.b){if(o.st!=='idle'||kinds[o.k].wall||o.k==='mesiu')continue;const e=hyp(o.x-p.x,o.z-p.z);if(e<6&&e<g){g=e;goal=o}}
  if(!foe&&!goal){b.x=b.z=0;return u}
  const level=foe&&Math.abs(q.y-p.y)<.9,tx=goal?goal.x:q.x,tz=goal?goal.z:q.z,open=clear(s.m,p.x,p.z,tx,tz)
  if(goal&&open){const e=hyp(tx-p.x,tz-p.z)||1;b.x=(tx-p.x)/e;b.z=(tz-p.z)/e;if(goal.k&&e<2.2&&b.tap<=0){u.tap=true;u.x=b.x;u.z=b.z;b.tap=.35}}
  else if(open){
   const k=b.rest>0?(d<3?-.45:d>7?.7:.15):d>w?1:far&&d<3?-.8:0,side=(b.rest>0||far)?.55*b.strafe:0
   b.x=dx/d*k-dz/d*side;b.z=dz/d*k+dx/d*side
   // Step away from a drop when a rival is near.
   for(const [ax,az] of [[1.1,0],[-1.1,0],[0,1.1],[0,-1.1]])if(ground(s.m,p.x+ax,p.z+az)===VOID){b.x-=ax*.5;b.z-=az*.5}
  }else{const r=steer(s.m,p.x,p.z,tx,tz);if(r){const e=hyp(r.x-p.x,r.z-p.z)||1;b.x=(r.x-p.x)/e;b.z=(r.z-p.z)/e;if(r.hop)b.hop=[r.x,r.z]}}
  const threat=s.p.find(c=>c!==p&&!gone(c)&&c.st==='atk'&&c.tg===p.i&&hyp(c.x-p.x,c.z-p.z)<3.2)
  if(threat&&p.st==='free'&&Math.random()<.3){b.guard=rnd(.3,.7);face(p,threat.x,threat.z)}
  else if(b.rest<=0&&foe){
   const S=[0,1].filter(i=>p.cds[p.hi*2+i]<=0)
   if(S.length&&level&&Math.random()<.2&&d<6){const i=S[Math.floor(Math.random()*S.length)],m=info(p,'s'+i);if(d<(m.all?m.r*.85:m.shot||m.blink?6.5:4.5)){u['s'+(i+1)]=true;b.rest=rnd(.5,1.1)}}
   else if(open&&d>4.2&&!far&&Math.random()<.16)u.dash=[dx/d,dz/d]
   else if(d<3.2&&d>1.8&&!far&&Math.random()<.1)u.jump=true
   if(p.swap<=0&&Math.random()<(p.hp<40?.05:.015))u.swap=true
  }
  // A crate between here and the rival makes a fine missile.
  if(foe&&d>2.6&&d<9&&b.tap<=0&&Math.random()<.45){const o=s.b.find(o=>{if(o.st!=='idle'||kinds[o.k].wall||Math.abs(o.y-p.y)>.6)return false;const ex=o.x-p.x,ez=o.z-p.z,e=hyp(ex,ez);return e<2.2&&(ex*dx+ez*dz)/(e*d)>.8&&!(o.k==='mesiu'&&d<4.4)});if(o){const e=hyp(o.x-p.x,o.z-p.z);u.x=(o.x-p.x)/e;u.z=(o.z-p.z)/e;u.tap=o.k!=='peti';u.heavy=!u.tap;b.tap=.5}}
 }
 // Stuck against something: break it, or walk around it.
 if(p.bump>=0&&p.st==='free'){const o=s.b[p.bump];b.stuck=(b.stuck||0)+dt;if(b.stuck>.1){const ex=o.x-p.x,ez=o.z-p.z,e=hyp(ex,ez)||1;if(!kinds[o.k].wall&&o.k!=='mesiu'&&b.tap<=0&&b.stuck>.3){u.tap=true;u.x=ex/e;u.z=ez/e;b.tap=.4;b.stuck=0}else if(!(b.go>0)){const c=ez*b.x-ex*b.z>0?1:-1;b.go=.4;b.gx=(ez*c-ex*.25)/e;b.gz=(-ex*c-ez*.25)/e}}}else if(!(b.go>0))b.stuck=0
 if(b.go>0){b.go-=dt;u.x=b.gx;u.z=b.gz}
 if(b.hop&&p.on&&p.st==='free'){const dx=b.hop[0]-p.x,dz=b.hop[1]-p.z,d=hyp(dx,dz)||1,h=ground(s.m,p.x+dx/d*.45,p.z+dz/d*.45);u.x=dx/d;u.z=dz/d;if(d<3.3&&(h===VOID||h>p.y+.5)){u.jump=true;b.to=b.hop;b.hop=null}}
 if(q&&!gone(q)&&b.rest<=0&&b.tap<=0){
  const d=hyp(q.x-p.x,q.z-p.z)||1,far=heroes[p.hero].far,dy=q.y-p.y
  if(d<(far?7:reachOf(p)+.75)&&(far&&d>2.4?dy<.9&&dy>-2.6&&!cover(s,p.x,p.z,q.x,q.z,p.y):Math.abs(dy)<1.8)&&q.inv<=0&&q.st!=='down'&&q.st!=='rise'){u.tap=true;u.x=(q.x-p.x)/d;u.z=(q.z-p.z)/d;b.tap=rnd(.14,.3);b.n=(b.n||0)+1;if(q.st==='air'&&dy>1&&Math.random()<.3)u.jump=true;if(b.n>rnd(2.5,6)){b.n=0;b.rest=rnd(.6,1.7);if(Math.random()<.3){u.tap=false;u.heavy=true}}}
 }
 return u
}
/* ---------- One tick ---------- */
function land(s,p){p.y=under(s,p);p.vy=0;p.on=true}
// Falls for one tick. True on touching the floor.
function sink(s,p,dt,k=1){p.vy-=G*k*dt;p.y+=p.vy*dt;const f=under(s,p);if(f===VOID||p.y>f||p.vy>0||p.y<f-1)return false;p.y=f;return true}
// On the ground: follow steps and slopes, or start falling when the floor ends.
function stand(s,p,dt){if(p.on){const f=under(s,p);if(f>=p.y-.55){p.y=f;return}p.on=false;p.vy=0}if(sink(s,p,dt))land(s,p)}
const knocked=p=>['hurt','stun','ice','down','guard'].includes(p.st)&&hyp(p.vx,p.vz)>3.4
// Walls, things and edges. Walking stops at an edge; a blow or a jump carries you over it.
function bounds(s,p,x0,z0){
 if(p.st==='out'||p.st==='drop')return
 p.bump=-1;if(!gone(p)&&p.st!=='down')push(s,p)
 const lim=p.y+(p.on?.5:.35),slide=(bad,k)=>{if(!bad(p.x,p.z))return;if(!bad(p.x,z0)){p.z=z0;p.vz*=k}else if(!bad(x0,p.z)){p.x=x0;p.vx*=k}else{p.x=x0;p.z=z0;p.vx*=k;p.vz*=k}}
 slide((x,z)=>ground(s.m,x,z)>lim,-.35)
 if(p.st==='ko')return
 if(ground(s.m,p.x,p.z)>lim){land(s,p);if(p.st==='jump')p.st='free';return}
 if(p.on&&!knocked(p))slide((x,z)=>ground(s.m,x,z)===VOID,0)
 if(ground(s.m,p.x,p.z)!==VOID)return
 if(p.on&&!knocked(p)){[p.x,p.z]=solid(s.m,p.x,p.z,0);return}
 if(p.on||p.y<-.7){p.on=false;p.st='out';p.tm=.75;p.vy=Math.min(p.vy,2);p.run=false;ev(s,'ring',p.i,{j:p.by,x:p.x,y:p.y+.5,z:p.z})}
}
export function stepBattle(s,real,inputs){
 s.slow=Math.max(0,s.slow-real);const dt=real*(s.slow>0?.28:1)
 for(const e of s.ev)e.t-=real;if(s.ev.length&&s.ev[0].t<=0)s.ev=s.ev.filter(e=>e.t>0)
 for(const p of s.p){
  const u=p.bot?brain(s,p,dt):inputs[p.id]||{},x0=p.x,z0=p.z;let x=u.x||0,z=u.z||0;const l=hyp(x,z);if(l>1){x/=l;z/=l}
  p.assist=!!u.assist
  for(let i=0;i<6;i++)if(p.cds[i]>0)p.cds[i]=Math.max(0,p.cds[i]-dt)
  p.swap=Math.max(0,p.swap-dt);p.dash-=dt;p.cwin-=dt;p.cbT-=dt;p.byT-=dt;p.inv=Math.max(0,p.inv-dt);p.flash-=dt;for(const k in p.helped)p.helped[k]-=dt
  if(p.cbT<=0)p.cb=0;if(p.byT<=0)p.by=-1
  p.hold=u.a?p.hold+dt:0
  // What the player asked for is remembered briefly so nothing pressed during a move is lost.
  const w=u.swing;if(w){const pw=.85+.35*w.power;p.buf={k:w.stroke==='lob'?'u':w.stroke==='smash'?'h':'c',t:.3,pw}}
  else if(u.tap)p.buf={k:'c',t:.24,pw:1};if(u.heavy)p.buf={k:'h',t:.24,pw:1}
  if(u.s1)p.buf={k:'s0',t:.3,pw:1};if(u.s2)p.buf={k:'s1',t:.3,pw:1};if(u.jump)p.buf={k:'jump',t:.16};if(u.swap)p.buf={k:'swap',t:.35}
  if(u.dash)p.buf={k:'dash',t:.18,d:Array.isArray(u.dash)?u.dash:hyp(x,z)>.2?[x,z]:dirOf(p)}
  if(p.buf&&(p.buf.t-=dt)<=0)p.buf=null
  if(p.hs>0){p.hs-=dt;continue}
  const b=p.buf,skill=k=>p.cds[p.hi*2+ +k[1]]<=0
  const take=()=>{p.buf=null;return true}
  if(p.st!=='guard')p.gd=Math.min(HP,p.gd+16*dt)
  p.run=false
  switch(p.st){
  case 'free':{
   stand(s,p,dt);if(!p.on){p.st='jump';p.aj=0;break}
   if(b){
    if(b.k==='swap'&&p.swap<=0&&take()){swap(s,p);break}
    if(b.k==='jump'&&take()){p.st='jump';p.vy=9;p.on=false;p.aj=0;ev(s,'jump',p.i,{x:p.x,y:p.y,z:p.z});break}
    if(b.k==='dash'){if(p.dash<=0&&take()){p.st='dash';p.tm=.24;p.dash=.55;p.angle=Math.atan2(-b.d[0],-b.d[1]);p.inv=Math.max(p.inv,.1);ev(s,'dash',p.i,{x:p.x,y:p.y,z:p.z})}break}
    if(b.k[0]==='s'&&b.k!=='swap'){if(skill(b.k)&&take())begin(s,p,b.k,1,x,z);break}
    if(b.k==='c'&&take()){if(p.cwin<=0)p.ci=0;begin(s,p,'c'+p.ci%heroes[p.hero].c.length,b.pw,x,z);break}
    if((b.k==='h'||b.k==='u')&&take()){begin(s,p,b.k,b.pw,x,z);break}
   }
   // Still holding after a quick opener: the heavy blow.
   if(!b&&u.a&&p.hold>.3&&p.cwin>0){p.hold=-.6;p.cwin=0;begin(s,p,'h',1,x,z);break}
   if(u.guard){p.st='guard';break}
   if(hyp(x,z)>.12){p.run=true;p.angle=Math.atan2(-x,-z);const v=heroes[p.hero].spd;p.x+=x*v*dt;p.z+=z*v*dt}
   break}
  case 'guard':
   stand(s,p,dt);   p.gd=Math.max(0,p.gd-5*dt);if(hyp(x,z)>.2)p.angle=Math.atan2(-x,-z)
   if(b&&(b.k==='dash'||b.k[0]==='s'&&b.k!=='swap'&&skill(b.k)))p.st='free';else if(!u.guard)p.st='free';break
  case 'dash':{
   stand(s,p,dt);p.tm-=dt;p.run=true;const [fx,fz]=dirOf(p);p.x+=fx*12.5*dt;p.z+=fz*12.5*dt
   if(b&&(b.k==='c'||b.k==='u')&&take()){begin(s,p,'u',b.pw,x,z);break}if(b&&b.k==='h'&&take()){begin(s,p,'h',b.pw,x,z);break}
   if(b&&b.k==='jump'&&take()){p.st='jump';p.vy=8.4;p.on=false;p.aj=0;p.vx=fx*4;p.vz=fz*4;break}
   if(p.tm<=0)p.st='free';break}
  case 'jump':
   if(hyp(x,z)>.12){p.x+=x*4.8*dt;p.z+=z*4.8*dt;p.angle=Math.atan2(-x,-z)}
   if(b&&['c','h','u'].includes(b.k)&&!p.aj&&take()){p.aj=1;begin(s,p,'j',b.pw,x,z);p.vy=info(p).dive?-15:Math.max(p.vy,2.5);break}
   if(b&&b.k[0]==='s'&&b.k!=='swap'&&skill(b.k)&&take()){const f=under(s,p);if(f!==VOID)p.y=Math.min(p.y,f+.6);begin(s,p,b.k,1,x,z);break}
   if(sink(s,p,dt)){land(s,p);p.st='free';ev(s,'land',p.i,{x:p.x,y:p.y,z:p.z})}break
  case 'atk':attack(s,p,dt,x,z,b,u);break
  case 'hurt':case 'stun':case 'ice':
   p.tm-=dt;stand(s,p,dt);if(p.tm<=0){if(p.st==='ice')ev(s,'thaw',p.i,{x:p.x,y:p.y+1,z:p.z});p.st='free';if(p.cb>5)p.inv=.35}break
  case 'air':
   p.tm+=dt
   if(sink(s,p,dt,.9)){if(p.vy<-7&&!p.bn){p.bn=1;p.vy=-p.vy*.38;p.vx*=.7;p.vz*=.7;ev(s,'thud',p.i,{x:p.x,y:p.y,z:p.z})}else{land(s,p);p.st='down';p.tm=.5;ev(s,'thud',p.i,{x:p.x,y:p.y,z:p.z})}}break
  case 'down':stand(s,p,dt);p.tm-=dt;p.vx*=Math.exp(-9*dt);p.vz*=Math.exp(-9*dt);if(p.tm<=0){p.st='rise';p.tm=.36}break
  case 'rise':stand(s,p,dt);p.tm-=dt;if(p.tm<=0){p.st='free';p.inv=.55;p.cb=0}break
  case 'swap':stand(s,p,dt);p.tm-=dt;if(p.tm<=0)p.st='free';break
  case 'ko':p.tm-=dt;if(sink(s,p,dt,.8)){if(!p.bn){p.bn=1;p.vy=4;ev(s,'thud',p.i,{x:p.x,y:p.y,z:p.z})}else{land(s,p);p.vx*=Math.exp(-8*dt);p.vz*=Math.exp(-8*dt)}}if(p.tm<=0)respawn(s,p,true);break
  case 'out':p.tm-=dt;p.vy-=G*dt;p.y+=p.vy*dt;if(p.tm<=0){
    p.hp-=p.by<0?SLIP:FALL;ev(s,'splash',p.i,{x:p.x,y:-3,z:p.z});const a=s.p[p.by]
    if(p.hp<=0){p.hp=0;p.out++;if(a){a.score+=3;a.ko++}ev(s,'ko',p.i,{j:p.by,x:p.x,y:-2,z:p.z,w:1});p.st='ko';p.y=-20;p.vy=0;p.tm=1.5;p.vx=p.vz=0;p.bn=1}
    else{if(a)a.score+=1;respawn(s,p,false)}}break
  case 'drop':p.tm-=dt;if(sink(s,p,dt)){land(s,p);p.st='free';ev(s,'slam',p.i,{x:p.x,y:p.y,z:p.z})}break
  }
  // Outside pushes, friction, then whatever stands in the way.
  p.x+=p.vx*dt;p.z+=p.vz*dt;const f=Math.exp(-(p.st==='air'?1.8:p.st==='ko'?1.1:p.st==='jump'?1.6:7)*dt);p.vx*=f;p.vz*=f
  bounds(s,p,x0,z0)
 }
 // Bodies do not overlap.
 for(let i=0;i<s.p.length;i++)for(let j=i+1;j<s.p.length;j++){const a=s.p[i],b=s.p[j];if(gone(a)||gone(b)||a.st==='down'||b.st==='down'||Math.abs(a.y-b.y)>1.1)continue;const ax=a.x,az=a.z,bx=b.x,bz=b.z,dx=b.x-a.x,dz=b.z-a.z,d=hyp(dx,dz)||.01;if(d<.92){const k=(.92-d)/2/d,h=a.st==='ice'||b.st==='ice'?.4:1;a.x-=dx*k*h;a.z-=dz*k*h;b.x+=dx*k*h;b.z+=dz*k*h;for(const [p,x,z] of [[a,ax,az],[b,bx,bz]]){const v=ground(s.m,p.x,p.z);if(v===VOID&&p.on||v>p.y+.5){p.x=x;p.z=z}}}}
 stepThings(s,dt)
 flying(s,dt)
}
function attack(s,p,dt,x,z,b,u){
 const m=info(p),t0=p.mt,t=p.mt+=dt,hits=m.hits||[m.on],q=s.p[p.tg],air=p.mv==='j'
 if(p.on)stand(s,p,dt);else if(sink(s,p,dt,air&&!m.dive?.8:1)){land(s,p);if(air){ev(s,'land',p.i,{x:p.x,y:p.y,z:p.z});if(m.dive){p.mask=0;sweep(s,p,m,0);ev(s,'slam',p.i,{x:p.x,y:p.y,z:p.z})}if(t>m.on+.1||m.dive){p.st=m.dive?'free':'free';p.cwin=0;return}}}
 if(m.blink&&t0<m.on-.08&&t>=m.on-.08&&q&&!gone(q)){ev(s,'poof',p.i,{x:p.x,y:p.y+1,z:p.z});const [fx,fz]=dirOf(q),h=ground(s.m,q.x,q.z);let to=null;for(const k of [1.3,-1.3,.9,-.9]){const x=q.x-fx*k,z=q.z-fz*k,g=ground(s.m,x,z);if(g!==VOID&&Math.abs(g-h)<.6){to=[x,z];break}}[p.x,p.z]=to||solid(s.m,q.x,q.z,0);p.y=ground(s.m,p.x,p.z);p.on=true;p.vy=0;face(p,q.x,q.z);ev(s,'poof',p.i,{x:p.x,y:p.y+1,z:p.z})}
 // Lunge towards the target and stop at arm's length.
 const run=m.run||m.on+.05;let go=m.go||0
 if(m.steer){p.x+=x*m.steer*dt;p.z+=z*m.steer*dt}
 else if(go&&t<run&&!p.done){
  const [fx,fz]=dirOf(p);if(p.far&&go>0)go=Math.max(go,16)
  if(q&&go>0&&!gone(q)){const d=hyp(q.x-p.x,q.z-p.z);if(d>1.28){const st=Math.min(go*dt,d-1.25);p.x+=(q.x-p.x)/d*st;p.z+=(q.z-p.z)/d*st;if(!m.hits||p.hn<1)face(p,q.x,q.z)}}
  // A blow at thin air does not carry you into the pit.
  else if(p.on||ground(s.m,p.x+fx*.9,p.z+fz*.9)!==VOID){p.x+=fx*go*.7*dt;p.z+=fz*go*.7*dt}
 }
 if(m.shot){if(t0<m.on&&t>=m.on)fire(s,p,m)}
 else if(!p.done)for(let k=0;k<hits.length;k++){if(t<hits[k]||t0>hits[k]+(m.act||.09))continue;if(k!==p.hn-1){p.hn=k+1;if(!m.one)p.mask=0;if(k)ev(s,'swing',p.i,{x:p.x,y:p.y,z:p.z,v:heroes[p.hero].k});if(m.all&&!m.steer||m.a==='bigpound')ev(s,'wave',p.i,{x:p.x,y:p.y,z:p.z,v:m.r,h:m.a})}sweep(s,p,m,k,k===hits.length-1)}
 const nx=m.nx||(hits.at(-1)+.09)
 if(t>=nx&&!air&&p.on){
  if(b&&b.k==='c'&&p.mv[0]==='c'&&+p.mv[1]<heroes[p.hero].c.length-1){p.buf=null;p.ci=+p.mv[1]+1;begin(s,p,'c'+p.ci,b.pw,x,z);return}
  if(p.mv[0]==='c'&&p.hold>.3&&u.a){p.hold=-.6;begin(s,p,'h',1,x,z);return}
  if(b&&p.mv[0]==='c'&&(b.k==='u'||b.k==='h')){p.buf=null;begin(s,p,b.k,b.pw,x,z);return}
  if(b&&(b.k==='dash'&&p.dash<=0||b.k==='jump'||b.k[0]==='s'&&b.k!=='swap'&&p.cds[p.hi*2+ +b.k[1]]<=0)){p.st='free';p.ci=0;return}
 }
 if(t>=m.d){p.st=p.on?'free':'jump';p.aj=1;p.cwin=p.mv[0]==='c'&&+p.mv[1]<heroes[p.hero].c.length-1?.42:0;p.ci=p.mv[0]==='c'?+p.mv[1]+1:0}
}
function swap(s,p){p.hi=(p.hi+1)%3;p.hero=+p.deck[p.hi];p.swap=SWAP;p.st='swap';p.tm=.26;p.inv=Math.max(p.inv,.45);p.ci=0;ev(s,'swap',p.i,{x:p.x,y:p.y+1,z:p.z,v:p.hero})}
function respawn(s,p,full){
 let best=[0,0],far=-1;for(const [x,z] of s.m.spawn){const d=Math.min(12,...s.p.map(q=>q===p||gone(q)?99:hyp(q.x-x,q.z-z)))+rnd(0,2);if(d>far){far=d;best=[x,z]}}
 const [x,z]=solid(s.m,...best);Object.assign(p,{x,z,y:ground(s.m,x,z)+9,on:false,vy:-6,vx:0,vz:0,st:'drop',tm:0,inv:1.9,cb:0,by:-1,byT:0,buf:null,hs:0});if(full){p.hp=HP;p.gd=HP;p.cds=p.cds.map(c=>c*.5)}face(p,0,0)
}
