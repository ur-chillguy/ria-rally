// Turns changes in match state into particles, sound, camera kicks and callouts. It never changes the match.
import * as T from 'three'
import {play,from} from './sfx.js'
import {colors,isTeam} from './game.js'
import {names} from './tennis.js'
import {fishes,fishAt} from './fishing.js'
const N=420,bits=[],dummy=new T.Object3D,tint=new T.Color
let mesh,cursor=0
export const kick={v:0},mood={cheer:0}
export function particles(scene){
 if(!mesh){mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),N);mesh.frustumCulled=false;for(let i=0;i<N;i++){bits.push({l:0});dummy.scale.setScalar(0);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,tint.set('#fff'))}}
 scene.add(mesh)
}
export function burst(x,y,z,cs,n=14,{v=5,up=4,g=12,l=.7,size=.17,flat=false,spread=.2}={}){
 for(let i=0;i<n;i++){const a=Math.random()*7,s=v*(.35+Math.random()*.65),b=bits[cursor];Object.assign(b,{x:x+(Math.random()-.5)*spread,y,z:z+(Math.random()-.5)*spread,vx:Math.cos(a)*s,vy:up*(.4+Math.random()*.8),vz:Math.sin(a)*s,l,m:l,g,size:size*(.6+Math.random()*.8),flat,r:Math.random()*7});mesh?.setColorAt(cursor,tint.set(cs[i%cs.length]));cursor=(cursor+1)%N}
 if(mesh?.instanceColor)mesh.instanceColor.needsUpdate=true
}
const party=['#f0483e','#ffc531','#14b8a6','#2c7be5','#ff7da0','#ffffff']
export function confetti(x=0,z=0,n=90,h=8,w=13){for(let i=0;i<n;i++)burst(x+(Math.random()-.5)*w,h+Math.random()*4,z+(Math.random()-.5)*6,[party[i%6]],1,{v:1.4,up:1,g:2.6,l:2.8+Math.random(),size:.26,flat:true})}
let busy=false
export function animate(dt){
 kick.v*=Math.exp(-6*dt);mood.cheer=Math.max(0,mood.cheer-dt*.55)
 if(!mesh)return
 let any=false
 for(let i=0;i<N;i++){const b=bits[i];if(b.l<=0&&!b.live)continue
  any=true;b.l-=dt;b.live=b.l>0
  if(b.live){b.vy-=b.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.y<.05&&b.g>5){b.y=.05;b.vy*=-.35;b.vx*=.6;b.vz*=.6}if(b.flat)b.vy=Math.max(b.vy,-2.6)
   const s=b.size*Math.min(1,b.l/b.m*2.4);dummy.position.set(b.x+(b.flat?Math.sin(b.l*5+b.r)*.3:0),b.y,b.z);dummy.rotation.set(b.l*6+b.r,b.l*4,b.r);dummy.scale.set(s,b.flat?s*.12:s,b.flat?s*.6:s)}
  else dummy.scale.setScalar(0)
  dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)
 }
 if(any||busy)mesh.instanceMatrix.needsUpdate=true
 busy=any
}
let m=null
const snap=s=>({g:s.g,t:s.t,n:s.p.length,left:s.left,order:s.order,team:[...s.team],lock:s.ball?.lock||0,bounce:s.ball?.bounce||0,hitAt:s.lastHit?.time,phase:s.phase,
 p:s.p.map(p=>({score:p.score,hit:p.hit,flash:p.flash,cd:p.cd,carry:p.carry,fall:p.fall||0,action:p.action,x:p.x,z:p.z,hp:p.hp,leap:p.leap||0,duck:p.duck||0,clean:p.clean||0,done:p.done||0,rank:p.rank,y:p.y,n:p.n,reel:Math.floor((p.d||0)*26),step:Math.floor((p.d||0)/1.7)})),clash:s.clash?.t,touch:s.touch?.t,splash:s.splash?.n||0,pins:s.g===10?s.p.map(p=>s.o.filter(o=>o.type==='pin'&&o.i===p.i).length):null,rolls:s.o.filter(o=>o.type==='bowl').length})
export const forget=()=>{m=null}
// ui: pop(text,x,y,z,color) and banner(text,color)
export function watch(s,ui){
 const o=m;m=snap(s)
 if(!o||o.g!==s.g||o.n!==s.p.length||s.t<o.t-.5)return
 const g=s.g,sport=g>=6&&g!==12&&g!==16,own=[2,3,6,9,12,16].includes(g),hue=i=>colors[isTeam(g)?i%2:i]
 if(s.t<0&&Math.ceil(-s.t)!==Math.ceil(-o.t))play('count')
 if(o.t<0&&s.t>=0){play(sport?'whistle':'go');play('go')}
 if(s.t>0&&!s.practice&&s.left<=5&&s.left>0&&![1,2,3,12,14,16].includes(g)&&Math.ceil(s.left)!==Math.ceil(o.left))play('tick',1)
 if(s.t<0||own)return
 s.p.forEach((p,i)=>{
  const lane=g===11?p.show??2:p.z;from(p.x,1,lane)
  const q=o.p[i],up=Math.floor(p.score)-Math.floor(q.score)
  if(p.hit>0&&!(q.hit>0)){play('hurt');kick.v=Math.max(kick.v,.35);burst(p.x,1.1+(p.y||0),p.z,['#ffffff',hue(i),'#ffc531'],14,{v:6})}
  const acted=p.flash>q.flash+.08
  if(g===11){const z=p.show??2
   if((p.leap||0)>q.leap){play('hopCute');burst(p.x,.1,z,['#ffe9c4','#ffffff'],6,{v:2,up:2})}
   if(p.duck>0&&!(q.duck>0))play('slideLow')
   if(p.run&&!p.y&&!(p.duck>0)&&Math.floor((p.d||0)/1.7)>q.step)play('step')
   if((p.clean||0)>q.clean&&!p.bot&&p.clean%5===0)ui.pop(p.clean+' lolos!',p.x,2.9,z,'#d4ff7a')
   if(p.done&&!q.done){play('bell');play('cheer',.7);mood.cheer=1;confetti(p.x,-2,40,5,4);ui.pop('#'+p.rank,p.x,3,z,'#ffe27a')}}
  if(g===13&&p.fall>0&&!(q.fall>0)){play('fallWhistle');play('bigSplash');burst(p.x,-.4,p.z,['#ffffff','#bff4ff','#5fe0ea'],34,{v:4,up:9,size:.26})}
  if(g===13&&p.action>q.action+.1)play('bambooSwing')
  if(g===15){
   const wet=(z,n,v=3,up=6)=>burst(p.bx*(p.st==='land'||p.st==='got'?.5:1),-.8,z,['#ffffff','#bff4ff','#5fe0ea'],n,{v,up,size:.2}),over=(text,c)=>ui.pop(text,p.x,3.6,p.z,c)
   if(p.st==='fight'&&m.p[i].reel<q.reel)play('reel')
   if(p.n!==q.n){const k=p.k,z=p.st==='fight'||p.st==='land'?fishAt(p):p.bz,[name,pts]=fishes[p.f]
    if(k==='cast')play('reelCast');if(k==='plop'){play('plop');wet(z,9,2,4)}if(k==='nibble'){play('nibble');wet(z,4,1,2)}
    if(k==='bite'){play('bite');wet(z,16)}if(k==='early')over('Kecepetan!','#ffffff')
    if(k==='hook'||k==='perfect'){play('hookSet');wet(z,20);over(k==='perfect'?'Pas banget!':'Kena!','#7af0b0')}
    if(k==='run'){play('lineRun');wet(z,16,3,7)}if(k==='land'){play('splash');play('bell');wet(z,14)}if(k==='jump'){play('splash');wet(z,30,4,9);over('Berontak!','#ff8a5a')}
    if(k==='snap'){play('snap');over('Senar putus!','#ff6a5a')}if(k==='off'||k==='late'||k==='slip'){play('aww');over(k==='late'?'Telat!':'Lepas!','#ffffff')}
    if(k==='got'){play('splash');play('coin');wet(-6,26,3,9);over('+'+pts+' '+name,'#ffe27a');if(pts>=50){ui.banner(name.toUpperCase()+'!',hue(i));play('cheer',.9);mood.cheer=1;kick.v=Math.max(kick.v,.3);confetti(p.x,p.z,40,5,4)}}}}
  if(g===4){if(acted)play('dash');if(up>0){play('gem');burst(q.x,1,q.z,['#ffc531','#fff1b0'],12,{v:4,up:5});ui.pop('+'+up,p.x,2.7,p.z,'#ffe27a')}}
  if(g===10&&m.pins[i]!==o.pins[i]){if(up>0){play(m.pins[i]?'pinCrash':'strike');kick.v=Math.max(kick.v,.16);if(!m.pins[i]){ui.banner('STRIKE!',hue(i));play('cheer',.7);mood.cheer=1;confetti((i-(s.p.length-1)/2)*4,-3,30,5,3)}}}
 })
 from();if(g===10&&m.rolls>o.rolls)play('laneRoll')
 if(g===13){
  if(s.clash&&s.clash.t!==o.clash){play('bambooClack');kick.v=Math.max(kick.v,.4);burst(s.clash.x,1.5,.3,['#ffffff','#ffe27a','#d3d86a'],20,{v:6,up:3});ui.pop('TANGKIS!',s.clash.x,2.9,0,'#ffe27a')}
  if(s.touch&&s.touch.t!==o.touch){play('bambooHit');kick.v=Math.max(kick.v,.5)}
  s.p.forEach((p,i)=>{if(p.score>o.p[i].score){ui.banner('POIN!',hue(i));play('cheer',.9);mood.cheer=1}})
 }
 const b=s.ball;if(b)from(b.x,b.y,b.z)
 if(g===7&&b&&b.lock>o.lock+.08&&s.team[0]+s.team[1]===o.team[0]+o.team[1]){const p=s.p[b.striker],f=p?.power||.5;play('volleyHit',f);kick.v=Math.max(kick.v,f*.22);burst(b.x,b.y||.4,b.z,['#ffffff','#ffe27a'],8,{v:4})}
 if(g===7&&b&&b.bounce>o.bounce)play('turf'),burst(b.x,.1,b.z,['#ffe3a8','#e8bd78'],12,{v:3,up:4})
 if(g===8){
  if(s.lastHit&&s.lastHit.time!==o.hitAt){const h=s.lastHit,hard=h.kind==='smash';play(hard?'racketSmash':'racket',h.power);kick.v=Math.max(kick.v,hard?.55:h.power*.16);burst(b.x,b.y,b.z,hard?['#ff5a3a','#ffc531','#fff']:['#ffffff','#e4ff3d'],hard?22:8,{v:hard?8:4});if(h.kind!=='serve')ui.pop(names[h.kind]+(h.power>.74?'!':''),b.x,b.y+1.3,b.z,hard?'#ff8a5a':'#ffffff')}
  else if(b.bounce>o.bounce&&s.phase==='rally'){play('courtBounce');burst(b.x,.1,b.z,['#ffffff'],5,{v:2,up:2})}
 }
 from();if(g===7||g===8)for(const k of [0,1])if(s.team[k]>o.team[k]){
  ui.banner('POIN!',colors[k]);play('cheer',1);mood.cheer=1;kick.v=Math.max(kick.v,.3);confetti(k?-4:4,0,36,7,7)
 }
}
