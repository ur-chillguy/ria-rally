// Draws Bomb Party, Mini Futsal, Hoop Shot and Buru Monster. Reads the match, never changes it.
import * as T from 'three'
import {pose} from './pose.js'
import {play,from} from './sfx.js'
import {burst,kick,mood,confetti} from './juice.js'
import {tiles,arenas} from './bomb.js'
import {jurus,kinds} from './futsal.js'
import {roles,RIM,ARC,range} from './ring.js'
import {beasts,boosts,waveInfo,weak,SX,Y0,Y1} from './buru.js'
import {thing} from './models.js'
import {Kit} from './kit.js'
import {paint} from './props.js'
const V=(x,y,z)=>new T.Vector3(x,y,z),clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp,TAU=Math.PI*2
// Objects that stay in the scene between frames. The stage hides them all, then each game shows its own.
export const persist=[]
export const keep=(scene,o)=>{scene.add(o);persist.push(o);o.visible=true;return o}
// Every new event once, however often the same state arrives.
const ears={}
export function listen(key,s,round,fn){
 const e=ears[key]??={};if(e.id!==round+'/'+s.p.length||s.evn<e.n){e.id=round+'/'+s.p.length;e.n=s.evn;return}
 for(const q of s.ev)if(q.n>e.n){if(Number.isFinite(q.x)&&s.g!==16)from(q.x,s.g===3||s.g===12?q.y:q.y||0,s.g===3||s.g===12?0:q.z);fn(q);from()}e.n=s.evn
}
const shake=v=>{kick.v=Math.max(kick.v,v)}
// Frames a flat area: centre, half width and half depth, camera height in degrees.
export function frameShot(cx,cz,hw,hd,el,aspect,y=.6){
 const e=el*Math.PI/180,tan=Math.tan(20*Math.PI/180),d=Math.min(60,Math.max(hw/(tan*aspect),(hd*Math.sin(e)+1.4)/tan)+hd*Math.cos(e)*.75);return [V(cx,y+d*Math.sin(e),cz+d*Math.cos(e)),V(cx,y,cz),40]
}
// One character with its ground ring and name.
export function stand(K,p,{x=p.x,y=p.y||0,z=p.z,s=1,ry=p.angle||0,rx=0,rz=0,run=false,pose:po,c=K.colors[p.i],t=0,mine=false,name=true,ground=true,lift=0,clock=t+p.i*.3}={}){
 const {a,b,skin,blob}=K.actor(p,p.i,true);a.position.set(x,y,z);a.scale.setScalar(s);b.rotation.set(rx,ry,rz);b.position.y=.03+lift+(po?.jump||0);blob.visible=ground&&y>-.1&&y<3;blob.position.y=.03-Math.max(0,y)/s
 skin?.(clock,run,po)
 if(ground&&y>-.2){K.disc(c,x,.045,z,1.4*s,.34);K.ring(c,x,.055,z,1.5*s);if(mine)K.ring('#fff6e0',x,.05,z,(1.72+.06*Math.sin(t*5))*s)}
 if(name){const l=K.tag(p.bot?'CPU':p.name||'P'+(p.i+1),c),k=clamp(K.eye.distanceTo(a.position)*.1,1.1,3);l.scale.set(k,k*.35,1);l.position.set(x,y+2.45*s+(po?.jump||0)+k*.13,z);K.dynamic.add(l)}
 return {a,b}
}
export function hold(K,name,p,po,{x=p.x,y=p.y||0,z=p.z,ry=p.angle||0,s=1,at=[0,0,0],size=1,aim}={}){
 const arm=new T.Group,grip=new T.Group;arm.position.set(x,y+(po.jump||0)*s,z);arm.rotation.y=ry;arm.scale.setScalar(s);grip.position.copy(po.palm);arm.add(grip);K.dynamic.add(arm);if(aim)grip.quaternion.setFromUnitVectors(V(0,1,0),aim);return K.model(name,...at,size,grip)
}
/* ---------- Bomb Party ---------- */
const tones=[['#ff5d8a','#ff86a8','#ffb1c5'],['#e8a13c','#ffc25a','#ffe08f'],['#4a37b8','#6a52e0','#9a7dff'],['#14a58f','#30c9ae','#86ead2']]
let floor,fallen=[],was=''
export function bombShot(s,aspect,me){
 const on=s.p.filter(p=>!p.out&&p.y>-1.5&&p.y<4),tall=aspect<1.05
 if(tall){const p=me&&!me.out?me:on[0]||{x:0,z:0};return frameShot(clamp(p.x,-6,6)*.82,clamp(p.z,-3.5,3.5)*.7+.4,4.7,5.4,52,aspect)}
 return frameShot(0,.35,9.4,6.4,49,aspect)
}
export function bombs(K,scene,s,t,dt,viewer){
 if(!floor){const g=new T.CylinderGeometry(.93,.8,.55,6);floor=keep(scene,new T.InstancedMesh(g,new T.MeshLambertMaterial(),tiles.length));floor.frustumCulled=false;floor.receiveShadow=true;floor.castShadow=true}
 floor.visible=true;const d=new T.Object3D,c=new T.Color,set=tones[s.am]||tones[0]
 if(was.length!==s.tiles.length)fallen=tiles.map(()=>0)
 tiles.forEach(([x,z],i)=>{const v=s.tiles[i];if(v==='2')fallen[i]=Math.min(9,fallen[i]+dt*(4+fallen[i]*6));else fallen[i]=Math.max(0,fallen[i]-dt*14)
  const f=fallen[i],q=v==='1'?1:0;d.position.set(x+(q?Math.sin(t*46+i)*.05:0),-.275-f-(q?.06:0),z);d.rotation.set(f*.09,0,f*.13);d.scale.setScalar(f>7.5?0:1);d.updateMatrix();floor.setMatrixAt(i,d.matrix);floor.setColorAt(i,c.set(q?(Math.sin(t*24)>0?'#ff5037':'#ffd0a0'):set[(i*7+Math.floor(i/3))%3]))})
 was=s.tiles;floor.instanceMatrix.needsUpdate=true;floor.instanceColor.needsUpdate=true
 for(const [x,z] of arenas[s.am].pads)if(!tiles.some(([a,b],i)=>Math.hypot(a-x,b-z)<.95&&s.tiles[i]==='2'))K.model('per',x,0,z,1)
 if(s.am===0){const m=K.model('kincir',0,0,0);m.rotation.y=-s.arm}
 for(const o of s.o){
  if(o.type==='laser'){const h=.34;for(const [w,c,a] of [[.5,'#ff2d6f',.22],[.2,'#ff6fa0',.55],[.09,'#ffffff',1]]){o.ax?K.put('box',c,0,h,o.p,19,w,w,a):K.put('box',c,o.p,h,0,w,w,13.4,a)}for(const e of [-1,1]){const x=o.ax?e*9.5:o.p,z=o.ax?o.p:e*6.7;K.put('box','#26305e',x,h,z,.6,.8,.6);K.put('ball','#ff2d6f',x,h+.5,z,.4)}}
  if(o.type==='bola'){if(o.w>0){const f=Math.sin(t*20)>0?.55:.25;K.put('box','#ff3b30',0,.03,o.z,19,.02,1.9,f);for(let i=0;i<5;i++){const m=K.put('box','#ffffff',-Math.sign(o.vx)*(7-i*3.4),.06,o.z,.7,.03,.7,.8);m.rotation.y=Math.PI/4}}else{const m=K.model('batubulat',o.x,1.1,o.z,1);m.rotation.z=-o.x*.9;K.disc('#1a1440',o.x,.05,o.z,2.2,.3)}}
 }
 for(const p of s.p){
  if(p.out&&p.y<-9)continue
  const mine=p.i===viewer&&!p.bot,dive=p.st==='dive',flat=p.st==='flat',po=p.joy>0?pose({beat:t+p.i},20):!p.gr&&!p.st&&!p.out?pose({beat:t},22):undefined
  stand(K,p,{t,mine,run:p.run,pose:po,rx:dive?-1.2:flat?-1.45:0,rz:p.st==='hurt'||p.out?t*9%TAU:0,ry:p.angle,lift:dive?.45:flat?.22:p.st==='hurt'?.5:0,ground:!p.out&&tileUnder(s,p)})
 }
 for(const b of s.bombs){const p=s.p[b.i],hot=b.t<2.2,k=1+.13*Math.sin(t*(hot?32:12)),y=p.y+3.15;K.model('bomb',p.x,y,p.z,k*(hot?1.3:1.08));K.put('ball',Math.sin(t*50)>0?'#fff3b8':'#ff8a2b',p.x+.22,y+.95,p.z,.34*k);if(p.y>-.5){K.ring('#ff5a3a',p.x,.08,p.z,2.2*k);K.disc('#ff5a3a',p.x,.06,p.z,2*b.t/b.T,.35)}for(let i=0;i<Math.ceil(b.t);i++)if(i<10)K.put('box',hot?'#ff3b30':'#ffc531',p.x-Math.ceil(Math.min(10,b.t))*.11+i*.22+.11,y+1.45,p.z,.17,.17,.05)}
}
const tileUnder=(s,p)=>tiles.some(([a,b],i)=>s.tiles[i]!=='2'&&Math.hypot(a-p.x,b-p.z)<1)
let beep={}
export function bombReact(s,ui,round,hue){
 // Each bomb ticks faster as it runs out, from wherever its holder stands.
 const clock=performance.now()/1000;for(const b of s.bombs){const p=s.p[b.i];if(!p||clock<(beep[b.i]||0))continue;beep[b.i]=clock+Math.max(.09,Math.min(.62,b.t/9));from(p.x,p.y+3,p.z);play('bombTick',b.t<2.2?1:0);from()}
 listen('bomb',s,round,e=>{const {x,z,k}=e,at=(txt,c,y=2.9)=>ui.pop(txt,x,y,z,c)
  if(k==='start'){play('go');ui.banner('MULAI!','#ffe27a')}
  if(k==='boom'){play('kaboom');shake(1);burst(x,1.4,z,['#ff7a2b','#ffe27a','#ffffff','#443a6a'],46,{v:10,up:8,size:.32});ui.banner('DUAR!','#ff7a2b')}
  if(k==='win'){play('win');mood.cheer=1;confetti(x,z,80,7,8);if(e.i>=0)ui.banner((s.p[e.i].bot?'CPU':s.p[e.i].name)+' BERTAHAN!',hue(e.i))}
  if(k==='arm'){play('fuse');at('Dapat bom!','#ff8a5a')}
  if(k==='jump')play('hopCute');if(k==='land')play('shove')
  if(k==='spring'){play('boing');burst(x,.4,z,['#ff7da0','#ffffff'],10,{v:3,up:6})}
  if(k==='fall')play('fallWhistle');if(k==='fetch'){play('hurt');at('Jatuh! Bomnya ikut kamu','#ff9a8a',4)}
  if(k==='whack'){play('bonk');shake(.4);burst(x,.8,z,['#ffffff','#ffc531'],14,{v:7})}
  if(k==='zap'){play('laserHit');shake(.25);burst(x,.6,z,['#ff2d6f','#ffffff'],14,{v:6})}
  if(k==='dive')play('whee');if(k==='pass'){play('slap');burst(x,2,z,['#ffc531','#ff8a2b'],12,{v:4});at('Nih, bom!','#ffe27a')}
  if(k==='shove'){play('shove');burst(x,1,z,['#ffffff'],8,{v:5})}if(k==='roll')play('rollBarrel')
  if(k==='drop')play('tileDrop')
 })
}
/* ---------- Mini Futsal ---------- */
const paints={raksasa:'#ff8a2b',kecil:'#8c57ec',pisang:'#ffd83a',api:'#ff3b30',pagar:'#d29a5e',es:'#8fe8ff',kilat:'#ffe27a',magnet:'#f0483e',angin:'#c9f0ff'}
const keeper=[0,1].map(i=>({id:'kiper'+i,look:i?31:18,bot:true,i:-1}))
export function futsal(K,s,t){
 const b=s.ball
 for(const o of s.o){
  if(o.type==='kotak'){const y=.95+Math.sin(t*3+o.x)*.13;K.model('kado',o.x,y,o.z,1.05).rotation.set(.2,t*1.6,.1);K.disc('#ff7ac8',o.x,.05,o.z,1.3,.4);K.ring('#ffffff',o.x,.06,o.z,1.3+.15*Math.sin(t*5))}
  if(o.type==='pisang'){K.model('pisang',o.x,.02+Math.max(0,o.t||0)*2,o.z,1.25).rotation.y=o.x*3;K.disc('#1a1440',o.x,.04,o.z,.8,.25)}
 }
 s.fence.forEach((v,k)=>{if(v>0&&(v>2.5||Math.sin(t*16)>0)){const up=clamp((13-v)*4,0,1);K.model('pagar',k?7.3:-7.3,-.9*(1-up),0)}})
 s.kp.forEach((q,k)=>{const p=keeper[k],down=q.t>.9,dive=q.t>0&&q.t<=.5,po=pose({beat:t*.8+k},down?20:29),c=K.colors[k];po.bones[5]=po.bones[6]=po.bones[10]=po.bones[11]=po.bones[17]=po.bones[18]=po.bones[25]=po.bones[26]=undefined
  stand(K,p,{x:k?7.45:-7.45,y:0,z:q.z,s:.92*q.s,ry:k?Math.PI/2:-Math.PI/2,rx:down?1.3:0,rz:dive?Math.sign(b.z-q.z||1)*(k?-1:1)*.8:0,lift:dive?.2:0,pose:po,c,t,name:false})
  if(q.t>.9)for(let i=0;i<3;i++)K.put('ball','#ffe27a',(k?7.2:-7.2)+Math.cos(t*6+i*2.1)*.5,1.1,q.z+Math.sin(t*6+i*2.1)*.5,.16)})
 for(const p of s.p){
  const y=2.15*p.sz+.6
  if(p.jr){const c=paints[p.jr];K.put('ball',c,p.x+.62*p.sz,y-.3,p.z,.42);K.put('dia','#ffffff',p.x+.62*p.sz,y-.3,p.z+.2,.2)}
  if(p.hot)for(let i=0;i<5;i++){const u=(t*2+i*.2)%1;K.put('dia',i%2?'#ff8a2b':'#ffe27a',p.x+Math.sin(i*2.3+t*5)*.35,.2+u*1.1,p.z+Math.cos(i*2.9+t*4)*.35,.34*(1-u))}
  if(p.ice>0)K.model('esbatu',p.x,0,p.z,p.sz).children?.[0]
  if(p.mag>0){for(let i=0;i<3;i++)K.ring('#f0483e',p.x,.1+((t*1.5+i/3)%1)*.8,p.z,1.2+i*.2,.7)}
  if(p.fast>0&&p.run)for(let i=1;i<4;i++)K.put('box','#ffe27a',p.x+Math.sin(p.angle)*i*.42,.55,p.z+Math.cos(p.angle)*i*.42,.06,.7,.06,.7-i*.18)
  if(p.slip>0)for(let i=0;i<3;i++)K.put('dia','#ffe27a',p.x+Math.cos(t*7+i*2.1)*.6,1.5,p.z+Math.sin(t*7+i*2.1)*.6,.22)
 }
 if(s.phase==='ready'){const c=K.colors[s.own];if(c)K.ring(c,0,.06,0,2.2+.2*Math.sin(t*8))}
 // Ball, with fire or a shadow that tells how high it flies.
 const m=K.model('football',b.x,b.y,b.z,.84);m.rotation.set(b.x*2,0,b.z*2);K.disc('#1a1440',b.x,.04,b.z,.9/(1+b.y*.25),.38)
 if(b.fire>0)for(let i=0;i<9;i++)K.put('ball',i%2?'#ff5a2b':'#ffc531',b.x-b.vx*i*.012,b.y+Math.sin(t*40+i)*.08,b.z-b.vz*i*.012,.95-i*.09,undefined,undefined,.75-i*.07)
 else if(Math.hypot(b.vx,b.vz)>9||b.y>1)for(let i=1;i<6;i++)K.put('ball','#ffffff',b.x-b.vx*i*.013,Math.max(.2,b.y-b.vy*i*.013),b.z-b.vz*i*.013,.55-i*.08,undefined,undefined,.5-i*.08)
 if(b.y>.9)K.put('box','#ffffff',b.x,b.y/2,b.z,.03,b.y,.03,.35)
}
export function futsalReact(s,ui,round,hue){
 listen('futsal',s,round,e=>{const {x,z,k,i,v}=e,p=s.p[i],at=(txt,c,y=2.8)=>ui.pop(txt,x,y,z,c)
  if(k==='kick'||k==='chip'){play(k==='chip'?'chipBall':'kickBall',v);shake(v*.18);burst(x,.5,z,['#ffffff','#ffe27a'],7,{v:4})}
  if(k==='fire'){play('kickBall',1);play('ignite');shake(.5);burst(x,.6,z,['#ff5a2b','#ffc531','#fff'],24,{v:7});at('BOLA API!','#ff8a3a')}
  if(k==='goal'){play('netRip');play('whistleLong');play('cheer',1);mood.cheer=1;shake(.4);confetti(v?-4:4,0,90,7,7);ui.banner(p?'GOOOL! '+(p.bot?'CPU':p.name):'GOL BUNUH DIRI!',hue(v))}
  if(k==='save'){play('gloveSave');burst(x,.8,z,['#ffffff','#ffe27a'],10,{v:4});at('DITEPIS!','#ffffff')}
  if(k==='slipby')at('Lolos dari kiper!','#ffe27a');if(k==='roast'){play('ignite');burst(x,1,z,['#443a6a','#ff8a2b'],16,{v:4});at('Kiper gosong!','#ff8a3a')}
  if(k==='box')play('boxDrop');if(k==='pick'){play('coin');burst(x,1,z,['#ff7ac8','#ffc531','#fff'],14,{v:4,up:5});at(jurus[kinds[v]][0],paints[kinds[v]])}
  if(k==='jurus'){play({raksasa:'grow',kecil:'shrink',pisang:'splat',api:'ignite',pagar:'fenceUp',es:'freeze',kilat:'zoom',magnet:'magnet',angin:'gust'}[kinds[v]]);shake(.2);burst(x,1,z,[paints[kinds[v]],'#ffffff'],20,{v:6,up:5});ui.banner(jurus[kinds[v]][0].toUpperCase()+'!',paints[kinds[v]])}
  if(k==='slip'){play('slipUp');at('KEPLESET!','#ffe27a')}if(k==='ice'){play('freeze');at('Beku!','#8fe8ff')}
  if(k==='bump'){play('boing');shake(.45);at('MENTAL!','#ff8a3a')}if(k==='burn'){play('hurt');at('Kebakar!','#ff8a3a')}
  if(k==='block'){play('bodyBlock');burst(x,.7,z,['#fff'],6,{v:3})}if(k==='bounce')play('ballBounce')
  if(k==='bar'){play('postHit');at('KENA TIANG!','#ffffff')}if(k==='fence'){play('woodHit');at('Kena pagar, tendang melayang!','#ffd98a')}if(k==='melt'){play('crateBreak');play('sizzle');at('Pagar jebol!','#ff8a3a')}
  if(k==='gold')ui.banner('GOL EMAS!','#ffe27a');if(k==='start')play('whistle')
 })
}
/* ---------- Hoop Shot ---------- */
export function ringShot(s,aspect,me){
 const tall=aspect<1.05,b=s.ball,f=me||s.p[0];if(tall)return frameShot(clamp((f.x+b.x)/2,-3,3)*.9,.4,5.1,5.3,37,aspect,1.1)
 const [p,l,v]=frameShot(b.x*.14,.35,7.7,4.9,31,aspect,1.2);return [p,l,v]
}
export function hoops(K,s,t,viewer){
 const b=s.ball,h=b.st==='held'?s.p[b.i]:null;let grip=null
 for(const p of s.p){
  const c=K.colors[p.i%2],o=roles[p.cl],mine=p.i===viewer&&!p.bot,up=p.st==='shot',air=p.y>0
  let po
  if(p.joy>0&&!p.y)po=pose({beat:t+p.i},20)
  else if(up){const u=clamp(p.q/.86,0,1);po=pose({action:1-(.1+u*.34),span:1,power:.8,lefty:p.lefty},9);po.jump=0}
  else if(p.rel>0){po=pose({action:p.rel*2.1,span:1,power:.8,lefty:p.lefty},9);po.jump=0}
  else if(p.st==='dunk'||p.st==='hang'){po=pose({action:p.st==='hang'?.5:.72,span:1,power:1},7);po.jump=0}
  else if(p.st==='jump')po=pose({beat:0},20),po.jump=0
  else if(p.action>0){po=pose({action:p.action,span:p.span||.3,power:.5},9);po.jump=0}
  else if(!p.run&&h&&h.i%2!==p.i%2&&p.st!=='stun'){po=pose({beat:t*.5+p.i},21);po.jump=0}
  const lean=p.st==='drive'?-.45:p.st==='steal'?-.6:0
  stand(K,p,{s:o.z,c,t,mine,run:p.run,pose:po,ry:p.angle,rx:lean,rz:p.st==='stun'?Math.sin(t*14)*.28:0,lift:p.st==='stun'?-.06:0})
  if(h===p&&(up||p.st==='dunk'))grip=[p.x-Math.sin(p.angle)*.22,p.y+2.15*o.z,p.z-Math.cos(p.angle)*.22]
  const y=p.y+3.1*o.z
  if(up){const w=1.9;K.put('box','#26305e',p.x,y,p.z,w+.12,.34,.08);K.put('box','#ffc531',p.x,y,p.z+.05,w*.56,.22,.04);K.put('box','#4be36a',p.x+w*(.48/.86-.5),y,p.z+.08,w*.2/.86,.24,.04);K.put('box','#fff6e0',p.x-w/2+w*Math.min(1,p.q/.86),y,p.z+.12,.1,.46,.04)}
  if(p.st==='stun')for(let i=0;i<3;i++)K.put('dia','#ffe27a',p.x+Math.cos(t*7+i*2.1)*.55,2.2,p.z+Math.sin(t*7+i*2.1)*.55,.2)
  if(p.run3>=3)for(let i=0;i<4;i++){const u=(t*1.8+i*.25)%1;K.put('dia',i%2?'#ff8a2b':'#ffe27a',p.x+Math.sin(i*2.3+t*4)*.4,.15+u*1.2,p.z+Math.cos(i*2.9+t*3)*.4,.3*(1-u))}
  if(p.ask>0)K.put('ball','#ffffff',p.x,y+.2,p.z,.34)
  // The ring under the ball handler shows how good the spot is.
  if(h===p&&!s.clear&&s.phase==='play'){const r=range(p.x,p.z);K.ring(r>ARC?'#ffe27a':r<2.35&&o.d?'#ff5a3a':'#7dffb0',p.x,.07,p.z,2.05*o.z)}
 }
 if(s.clear&&h)for(let i=0;i<26;i++){const a=i/25*Math.PI,u=(i/25+t*.4)%1;K.disc(u<.5?'#ffe27a':'#ff8a2b',Math.cos(a)*ARC,.05,RIM[2]+Math.sin(a)*ARC,.34,.95)}
 let {x,y,z}=b;if(grip)[x,y,z]=grip
 const m=K.model('basket',x,y,z,.62);m.rotation.set(-t*6*(b.st==='held'?.4:1),0,t*3);K.disc('#1a1440',x,.04,z,.66,.35)
 if(b.fire||b.st==='shot'&&b.g===2)for(let i=1;i<8;i++){const u=Math.max(0,b.t-i*.018)/b.T,hh=1.5+Math.hypot(b.ox,b.oz+4)*.16;if(b.st==='shot')K.put('ball',b.fire?'#ff8a2b':'#ffe27a',b.ox+(RIM[0]+b.mx-b.ox)*u,b.oy+(RIM[1]+.1-b.oy)*u+4*hh*u*(1-u),b.oz+(RIM[2]+b.mz-b.oz)*u,.55-i*.06,undefined,undefined,.6-i*.07)}
}
export function ringReact(s,ui,round,hue){
 listen('ring',s,round,e=>{const {x,z,k,i,v}=e,p=s.p[i],n=p?p.bot?'CPU':p.name:'',at=(txt,c,y=3)=>ui.pop(txt,x,y,z,c)
  if(k==='shoot'){play('flick');if(e.g===2)at('PAS!','#7dffb0',3.4);else if(!e.g)at('Meleset waktunya','#ffffff',3.4)}
  if(k==='score'||k==='dunk'){play('netSwish');play('cheer',k==='dunk'?1:.6);mood.cheer=1;burst(0,2.7,-4,['#ffc531','#ff8232','#fff'],24,{v:5});ui.pop('+'+v,0,4.2,-4,'#ffe27a');if(k==='dunk'){play('rimSlam');shake(.8);ui.banner('SLAM DUNK!',hue(i))}else if(v===3)ui.banner('TIGA ANGKA!',hue(i))}
  if(k==='fire'){play('ignite');ui.banner(n+' LAGI PANAS!','#ff8a3a')}
  if(k==='fly')play('whee');if(k==='jump')play('sneaker')
  if(k==='rim'){play('rimClank');shake(.12);burst(0,2.9,-4,['#ffffff'],6,{v:3})}
  if(k==='block'){play('bigBlock');shake(.5);burst(x,2.2,z,['#fff','#ffc531'],16,{v:7});ui.pop('DIBLOK '+n+'!',x,3.6,z,hue(i))}
  if(k==='reb'){play('palmCatch');at('Rebound!','#8fe8ff')}if(k==='grab'||k==='catch')play('palmCatch')
  if(k==='steal'){play('snatch');at('CURI!','#ffe27a')}if(k==='whiff')play('throw')
  if(k==='cross'){play('sneaker');burst(x,.2,z,['#ffffff','#ffd9a0'],8,{v:3})}if(k==='ankle'){play('slipUp');play('aww');at('Ketipu!','#ff9a8a')}
  if(k==='pass')play('passBall');if(k==='dash')play('sneaker');if(k==='clear')at('Bola bebas, serang!','#7dffb0');if(k==='must')at('Bawa keluar garis 3 angka dulu','#ffe27a')
  if(k==='late'){play('buzzer');ui.banner('14 DETIK HABIS','#ffffff')}if(k==='check')play('whistle');if(k==='bounce')play('dribble');if(k==='role'){play('pick');at(roles[v].n,'#ffffff')}
 })
}
/* ---------- Buru Monster ---------- */
export const PLANE=0
let view={x:0,w:SX},night
export function buruShot(s,aspect,me){
 const tan=Math.tan(20*Math.PI/180),half=aspect<1?5.6:SX+.5,px=aspect<1&&me?clamp(me.px,-SX+half-1,SX-half+1):0;view.x=px;view.w=half
 const d=Math.max(5.15/tan,half/(tan*aspect));return [V(px,4.35,d),V(px,4.35,0),40]
}
const sights={}
function sight(c,mine){return sights[c+mine]??=(()=>{const e=document.createElement('canvas');e.width=e.height=128;const g=e.getContext('2d');for(const [w,f] of [[15,'#1a1440'],[8,c]]){g.lineWidth=w;g.strokeStyle=f;g.beginPath();g.arc(64,64,40,0,7);g.stroke();for(let i=0;i<4;i++){const a=i*Math.PI/2;g.beginPath();g.moveTo(64+Math.cos(a)*26,64+Math.sin(a)*26);g.lineTo(64+Math.cos(a)*58,64+Math.sin(a)*58);g.stroke()}}g.fillStyle=mine?'#ffffff':c;g.beginPath();g.arc(64,64,7,0,7);g.fill();const m=new T.CanvasTexture(e);m.colorSpace=T.SRGBColorSpace;return new T.SpriteMaterial({map:m,depthTest:false,depthWrite:false,fog:false})})()}
const above=(K,c,x,y,w,h,o=1)=>{const m=K.put('box',c,x,y,1.2,w,h,.04,o);m.renderOrder=28;return m}
export function hunt(K,scene,s,t,dt,viewer,aspect){
 if(!night){
  const g=new T.Group,k=new Kit,l=new Kit(true);
  for(let i=0;i<26;i++){const x=-13+i*1.04,h=1+(i*7%5)*.13;k.add('leaf',['#1f5f63','#2c7f74','#3a9a80'][i%3],x,.05,-.75-(i%2)*.4,1.7,1.5*h,1);if(i%3===0)for(let j=0;j<3;j++)l.add('ball','#ffe27a',x-.3+j*.3,.4+(j%2)*.2,-.2,.1)}
  for(let i=0;i<16;i++)k.add('leaf',i%2?'#17494f':'#1f5f63',-13+i*1.75,-.7,1.1,2.2,1.5,1.1);k.mesh(g,false);l.mesh(g);night=keep(scene,g)
 }
 night.visible=true
 for(const m of s.o){
  if(m.type!=='mon')continue
  const flap=Math.sin(m.f*(m.k==='api'?20:15)),hit=m.hit>0
  if(m.k==='batu'){const q=K.model('batumon',m.x,m.y,.2,m.r*.75);q.rotation.set(t*5,t*3,0);if(m.age>.35)K.put('ball','#ff3b30',m.x,m.y,-.1,m.r*2.6,undefined,.05,.25+.2*Math.sin(t*24));continue}
  const k=m.k==='jamu'?'jamumon':m.k,o=K.model(k,m.x,m.y,0,m.r*(m.k==='buto'?1:1.25)*(hit?1.15:1));o.rotation.set(0,clamp((m.vx||0)*.12,-.8,.8),m.k==='lawa'?flap*.1:Math.sin(m.f*3)*.12)
  if(m.k==='lawa')for(const d of [-1,1]){const w=thing('sayap');w.scale.set(d*1.1,1.1,1.1);w.position.set(d*.3,.05,-.05);w.rotation.z=d*(flap*.65);o.add(w)}
  if(m.k==='hantu'&&m.a<1){o.scale.multiplyScalar(.6+m.a*.4);if(m.a<.25)o.visible=false}
  if(m.k==='api')for(let i=1;i<6;i++)K.put('dia',i%2?'#ff5a2b':'#ffc531',m.x-m.vx*i*.028,m.y-m.vy*i*.028+Math.sin(t*20+i)*.05,-.1,.6-i*.09)
  if(m.k==='emas')for(let i=0;i<3;i++)K.put('dia','#fff3b8',m.x+Math.cos(t*4+i*2.1)*.7,m.y+Math.sin(t*4+i*2.1)*.7,.1,.16)
  if(m.k==='jamu')K.put('ball','#7dffb0',m.x,m.y,-.3,1.7+.2*Math.sin(t*6),undefined,.05,.35)
  if(m.k==='buto')for(let i=0;i<3;i++)above(K,i<m.hp?'#ff516b':'#26305e',m.x-.34+i*.34,m.y+1.5,.28,.16)
 }
 const b=s.boss;if(b){
  const o=K.model('raksasa',b.x,b.y+.2,-1.2,1.08);if(b.hp<=0)o.rotation.z=Math.sin(t*30)*.08;else o.rotation.z=Math.sin(b.t*1.1)*.05;if(b.hit>0)o.position.x+=Math.sin(t*90)*.09
  for(const d of [-1,1])K.model('mataraksasa',b.x+d*.72,b.y+1.15,.35,b.open>0||b.eye===(d>0?1:0)?1:.45)
  if(b.open>0)K.model('mulut',b.x,b.y-.35,.55,clamp(b.open*4,.2,1));else above(K,'#1c4f22',b.x,b.y-.35,1.5,.12)
  const w=weak(b);if(b.hp>0){const m=K.put('ring','#ffe27a',w.x,w.y,1,w.r*2.3+.18*Math.sin(t*10));m.renderOrder=27}
 }
 if(s.laugh){const u=s.phase==='done'?clamp((3-s.wait)*2,0,1)*clamp(s.wait*2,0,1):0;const m=K.model('kancil',view.x,lerp(-1.6,1.15,u)+Math.abs(Math.sin(t*13))*.1*u,1.2,1.55);m.rotation.z=Math.sin(t*13)*.07}
 // The hunters peek in from below and point at what they aim at.
 const cam=K.eye,n=s.p.length,tan=Math.tan(20*Math.PI/180),z=5.4,dist=Math.max(4,cam.z-z),low=4.35-dist*tan,wide=dist*tan*aspect
 s.p.forEach((p,i)=>{
  const mine=i===viewer&&!p.bot,x=cam.x+(n>1?(i/(n-1)-.5)*Math.min(wide*1.5,n*2.1):0),sz=clamp(wide*.16,.62,.95),y=low-1.02*sz,to=Math.atan2(p.px-x,z+2),c=K.colors[i],po=pose({guard:false,action:0,power:.5,stun:0},13),dir=V(0,(p.py-(y+1.5*sz)),-(z+1)).setLength(1),re=p.re>0;if(re)dir.set(0,.9,-.3).normalize()
  stand(K,p,{x,y,z,s:sz,ry:-to,pose:po,t,ground:false,name:false});const g=hold(K,'senapan',p,po,{x,y,z,ry:-to,s:sz,size:1.35,aim:dir})
  if(p.flash>.06){const q=V(p.px-x,p.py-(y+1.4*sz),-z).setLength(1.1);K.put('ball','#fff3b8',x+q.x,y+1.4*sz+q.y,z+q.z,.42)}
  const l=new T.Sprite(sight(c,mine)),k=(p.jar>0?1.9:1)*(mine?1.45:1.15)*(1+Math.max(0,p.flash)*2.4);l.scale.set(k,k,1);l.position.set(p.px,p.py,1.2);l.renderOrder=30;K.dynamic.add(l)
  if(p.flash>0){const u=1-p.flash/.14;for(let j=1;j<4;j++)K.put('ball',c,lerp(x,p.px,.3+j*.16+u*.2),lerp(y+1.4*sz,p.py,.3+j*.16+u*.2),lerp(z,0,.3+j*.16+u*.2),.16)}
  for(let j=0;j<3;j++)above(K,p.ram>0?'#7dffb0':j<p.am?'#ffe27a':'#26305e',p.px-.26+j*.26,p.py-.95*(mine?1.1:.9),.16,.26)
  if(p.re>0)above(K,'#ffffff',p.px,p.py-1.2,.9*(1-clamp(p.re/.8,0,1)),.1)
 })
}
export function huntReact(s,ui,round,hue,viewer){
 listen('buru',s,round,e=>{const {x,y,k,i,v}=e,p=s.p[i],at=(txt,c)=>ui.pop(txt,x,y+.6,.5,c),who=p?.bot?'CPU':p?.name
  if(['down','tak','boss','ting','miss','ayam','boost'].includes(k)&&(!p.bot||Math.random()<.35))play('blaster')
  if(k==='down'){play('popMonster');burst(x,y,.4,v>30?['#ffc531','#fff3b8','#fff']:['#ffffff',hue(i),'#c08bff'],v>30?22:13,{v:5,up:4,g:7});at('+'+v+(e.b>3?' ×'+e.b:''),e.c?'#ffe27a':'#ffffff');if(e.q==='emas'){play('coin');ui.banner('TUYUL EMAS! '+who,'#ffe27a')}}
  if(k==='tak'){play('shellTap');burst(x,y,.6,['#ffc531','#fff'],6,{v:3,g:7})}if(k==='ting'){play('metalTing');at('Kebal!','#c9d0ea')}
  if(k==='boss'){play('thump');shake(.15);burst(x,y,.8,['#ff5a3a','#ffc531','#fff'],10,{v:5,g:7});at('+'+v,'#ffe27a')}
  if(k==='ayam'){play('cluck');play('aww');burst(x,y,.4,['#ffffff'],18,{v:3,up:3,g:3});at('Ayam Pak RT! -15','#ff8a7a')}
  if(k==='boost'){play('powerUp');at(boosts[v]+'!','#7dffb0');burst(x,y,.4,['#7dffb0','#fff'],16,{v:5,g:6})}
  if(k==='wave'){play('gongSpooky');ui.banner(waveInfo(e.w).n.toUpperCase(),'#ffe27a')}if(k==='boss!'){play('roar');play('gongSpooky');shake(.6);ui.banner(waveInfo(e.w).n,'#7dff8a')}
  if(k==='roar'){play('roar');shake(.3)}if(k==='crack'){play('shatter');shake(.6);burst(x,y,2,['#8d97b8','#fff'],20,{v:6,g:8})}
  if(k==='perfect'||k==='clear'){play(k==='perfect'?'win':'cheer',.7);mood.cheer=1;ui.banner(k==='perfect'?'SAPU BERSIH! +25':'LOLOS! +10','#7dffb0');if(k==='perfect')confetti(0,2,70,8,14)}
  if(k==='fail'){play('aww');ui.banner('Diketawain kancil…','#ffffff')}if(k==='slain'){play('ko');play('win');shake(1);ui.banner('BUTO IJO TUMBANG!','#ffe27a');confetti(0,2,110,9,14)}if(k==='flee')ui.banner('Buto Ijo kabur','#ffffff')
  if(k==='dry'&&i===viewer)play('dryClick');if((k==='load'||k==='mag')&&!p.bot)play('reload')
 })
}
