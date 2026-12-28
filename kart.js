// Draws Crazy Race: karts, drivers, items, dangers, effects and the chasing camera. Reads the match, never changes it.
import * as T from 'three'
import {Rig,vec,overlay} from './moves.js'
import {tie,items,itemAt,GOOD,PERFECT} from './race.js'
import {at,place,hazard,ahead,VOID,height} from './tracks.js'
import {burst,kick,mood,confetti} from './juice.js'
import {flash} from './brawl.js'
import {play,from} from './sfx.js'
import {colors} from './game.js'
import {thing} from './models.js'
const V=(x,y,z)=>new T.Vector3(x,y,z),clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp,TAU=Math.PI*2,turnTo=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d}
const sit={lean:4,rt:92,rk:58,ro:12,lt:92,lk:58,lo:12,ra:74,rx:12,re:22,la:74,lx:12,le:22,nod:-2}
const mix=(a,b,k)=>{for(let i=0;i<a.length;i++)a[i]+=(b[i]-a[i])*k;return a}
const memo=new Map,flames={1:['#ff8a2b','#ffe27a'],2:['#ff5a2b','#fff1a0'],3:['#2c9bff','#c8f4ff']}
const mind=id=>{let o=memo.get(id);if(!o){o={v:vec(sit),rig:new Rig,pitch:0,roll:0,smoke:0,blink:0};memo.set(id,o);if(memo.size>24)memo.delete(memo.keys().next().value)}return o}
function machine(q,i){
 if(q.kart===i)return q;q.kart=i;const g=q.g=new T.Group;g.rotation.order='YXZ';g.add(thing('kart'+i));q.wheels=[[-.64,.3,-.72,1],[.64,.3,-.72,1],[-.7,.37,.72,1.24],[.7,.37,.72,1.24]].map(([x,y,z,s])=>{const o=new T.Group;o.position.set(x,y,z);o.scale.setScalar(s);o.add(thing('roda'));g.add(o);return o})
 q.helm=thing('setir');q.helm.position.set(0,.84,-.38);q.helm.rotation.order='YXZ';g.add(q.helm);return q
}
// Seats a character. what: steer -1..1, plus the mood of the moment.
function driver(q,o,t,{steer=0,st='ok',happy=false,air=false,throwing=0}={},dt=.016){
 const v=vec({...sit,look:-steer*26,tilt:steer*9,turn:-steer*8,ra:74+steer*13,la:74-steer*13,re:22-steer*10,le:22+steer*10})
 if(st==='spin'||st==='blast'){const w=Math.sin(t*24);Object.assign(v,vec({...sit,lean:-16,nod:-18,ra:150+w*22,la:150-w*22,rs:36,ls:36,re:30,le:30,look:w*26}))}
 else if(happy){const w=Math.sin(t*7);Object.assign(v,vec({...sit,lean:-6,nod:-10,ra:176+w*12,rs:16,re:14,la:176-w*12,ls:16,le:14}))}
 else if(air)Object.assign(v,vec({...sit,lean:-8,nod:4,ra:86,la:86,re:12,le:12,look:-steer*26,tilt:steer*9}))
 else if(throwing>0)Object.assign(v,vec({...sit,lean:14,turn:26,ra:120,re:10,rs:10}))
 mix(q.v,v,1-Math.exp(-dt*(st!=='ok'?18:12)));q.rig.solve(q.v,0);o.skin?.(t,false,{overlay:(clips,nb,out)=>overlay(clips,nb,t,null,q.rig,1,out)})
}
const SEAT=[-.29,.3],SIZE=1.08
// In the lobby everybody waits in their kart.
export function park(K,o,p,i,t,face,pos,s){
 const q=machine(mind(p.id),i%8);K.dynamic.add(q.g);q.g.position.copy(pos);q.g.scale.setScalar(s*.8);q.g.rotation.set(0,face,Math.sin(t*31+i)*.004)
 q.wheels.forEach((w,j)=>{w.rotation.set(0,j<2?-Math.sin(t*.9+i)*.4:0,0)});q.helm.rotation.set(-.5,0,-Math.sin(t*.9+i)*.8)
 o.a.position.copy(pos);o.a.scale.setScalar(s*.8*SIZE);o.a.rotation.set(0,face,0);o.b.rotation.set(0,0,0);o.b.position.set(0,SEAT[0],SEAT[1]);o.blob.visible=false;driver(q,o,t+i,{steer:Math.sin(t*.9+i),happy:(t*.35+i*.37)%1<.22})
}
const tags=[]
export const racers={list:tags}
export function racer(K,s,p,t,dt){
 const m=tie(s),q=machine(mind(p.id),p.i),o=K.actor(p,p.i,true),g=q.g,done=p.done>0
 let yaw=p.h-p.sl,pitch=0,roll=0,lift=0
 const line=p.cut>=0?m.cuts[p.cut]:null,H=e=>line?at(line,(p.cs||0)+e).y:height(m,p.s+e,p.lat||0)
 if(p.gr){const a=H(.9),b=H(-.9);if(a!==VOID&&b!==VOID)pitch=Math.atan2(a-b,1.8)}else pitch=clamp(p.vy*.045,-.35,.4)
 roll=-p.sl*.16-(p.sx||0)*.045
 if(p.st==='spin')yaw+=(p.tm/1.05)**1.4*TAU*2
 if(p.st==='blast'){pitch+=Math.min(1,p.tm/1.05)*TAU*(p.gr?0:1);yaw+=p.tm*5}
 q.pitch+=((p.st==='blast'?pitch:clamp(pitch,-.5,.6))-q.pitch)*(1-Math.exp(-dt*(p.st==='blast'?40:12)));q.roll+=(roll-q.roll)*(1-Math.exp(-dt*10))
 const shake=p.lv>0||p.off?Math.sin(t*61+p.i)*(p.off?.035:.014):0,rev=s.t<0?Math.sin(t*70)*.012*(1+p.rev*3):0
 g.position.set(p.x,p.y+.02+Math.abs(shake)+Math.abs(rev),p.z);g.scale.setScalar(1);g.rotation.set(q.pitch,yaw,q.roll+shake*.5+rev)
 const blink=p.inv>0&&p.st==='ok'&&Math.sin(t*34)>.2&&!(p.mk>0)||p.st==='fall'
 g.visible=!blink;K.dynamic.add(g)
 q.spin=(q.spin||0)-p.v*dt/.3;q.wheels.forEach((w,j)=>{w.rotation.set(0,j<2?-(p.sx||0)*.42+p.sl*.5:0,0);w.children[0].rotation.x=q.spin});q.helm.rotation.set(-.5,0,-(p.sx||0)*1.1)
 o.a.position.copy(g.position);o.a.rotation.copy(g.rotation);o.a.scale.setScalar(SIZE);o.b.rotation.set(0,0,0);o.b.position.set(0,SEAT[0],SEAT[1]);o.b.visible=!blink;o.blob.visible=false
 driver(q,o,t+p.i,{steer:p.sx||0,st:p.st,happy:done||s.t>1&&p.lv===3,air:!p.gr&&p.air>.35,throwing:q.throw>t?1:0},dt)
 // Shadow on the road below, so jumps read.
 const floor=line?p.y:height(m,p.s,p.lat||0);if(floor!==VOID&&p.st!=='fall'){const d=K.disc('#1a1440',p.x,floor+.05,p.z,2.2-clamp(p.y-floor,0,3)*.3,.34);d.scale.x*=.72;d.rotation.z=yaw}
 // Exhaust.
 const f=V(0,0,0),pt=(x,y,z)=>{f.set(x,y,z).applyEuler(g.rotation).add(g.position);return f}
 if(!blink&&(p.lv>0&&p.st==='ok'||p.mk>0)){const lv=p.lv||2,[c,w]=flames[lv];for(const d of [-.365,.365]){const L=(.5+lv*.28)*(1+.35*Math.sin(t*50+d*9));pt(d,.78,1.36+L*.45);const a=K.put('dia',c,f.x,f.y,f.z,.34+lv*.05,.34+lv*.05,L*1.5);a.rotation.copy(g.rotation);pt(d,.78,1.34+L*.25);const b=K.put('dia',w,f.x,f.y,f.z,.2,.2,L*.8);b.rotation.copy(g.rotation)}}
 q.smoke-=dt
 if(q.smoke<0&&s.t>0){
  if(p.sd&&p.gr&&p.v>5){q.smoke=.035;const hot=p.c>=3?['#cfd3ea']:p.m>=PERFECT?['#ff5a2b','#ffb02e','#3a2f45']:p.m>=GOOD?['#ffd45a','#ffe9a8']:['#ffffff','#dfe3f5'];for(const d of [-.7,.7]){pt(d,.12,.95);burst(f.x,f.y,f.z,hot,1,{v:1.6,up:1.6,g:3,l:.34,size:p.m>=GOOD?.24:.18})}}
  else if(p.off&&p.v>4){q.smoke=.05;pt((Math.random()-.5)*1.3,.1,.9);burst(f.x,f.y,f.z,['#f3d59a','#e2b673'],1,{v:2,up:4,g:12,l:.45,size:.2})}
  else if(p.lv===3){q.smoke=.03;pt((Math.random()-.5)*.8,.7,1.6);burst(f.x,f.y,f.z,['#8fd8ff','#ffffff'],1,{v:1,up:1,g:0,l:.3,size:.16})}
  else if(p.st==='stall'){q.smoke=.07;pt(0,.8,1.3);burst(f.x,f.y,f.z,['#4a4468','#6b648a'],1,{v:1,up:3,g:-1,l:.6,size:.3})}
 }
 // Conditions you can see from afar.
 if(p.sh>0){const k=p.sh>50?1:Math.min(1,p.sh/1.5);const a=K.put('ball',p.sh>50?'#7dffb0':'#6fc4ff',p.x,p.y+.95,p.z,2.9,2.7,3.1,.16+.14*k+.05*Math.sin(t*6));a.renderOrder=4;K.ring(p.sh>50?'#d8ffe6':'#e0f4ff',p.x,p.y+.95,p.z,2.95,.6)}
 if(p.mk>0&&(p.mk>1.2||Math.sin(t*22)>0)){const a=K.model('topeng',p.x+Math.cos(p.h)*(1.25+Math.sin(t*3)*.12),p.y+2.05+Math.sin(t*5)*.1,p.z-Math.sin(p.h)*1.25,.62);a.rotation.set(0,p.h+Math.PI+Math.sin(t*4)*.3,0);for(let i=0;i<3;i++){const u=t*5+i*TAU/3;K.put('dia',['#ffc531','#ff5a3a','#7dffb0'][i],p.x+Math.cos(u)*1.35,p.y+.9+Math.sin(t*4+i)*.5,p.z+Math.sin(u)*1.35,.3)}}
 if(p.tnt>0){const k=1+.12*Math.sin(t*(p.tnt<1?44:18));K.model('dus',p.x,p.y+1.95,p.z,.86*k).rotation.y=p.h;const n=K.tag(String(Math.ceil(p.tnt)),p.tnt<1?'#f0483e':'#26305e');n.scale.set(2,.7,1);n.position.set(p.x,p.y+3.5,p.z);K.dynamic.add(n)}
 if(p.slow>0){const a=K.model('kentongan',p.x+.9,p.y+2+Math.sin(t*5)*.08,p.z,.5);a.rotation.set(0,p.h,Math.sin(t*9)*.4);K.ring('#c9a94a',p.x,p.y+.3+(t*1.2%1)*1.5,p.z,2.2,.6*(1-(t*1.2%1)))}
 if(p.st==='spin'||p.st==='blast')for(let i=0;i<3;i++)K.put('dia','#ffe27a',p.x+Math.cos(t*7+i*2.1)*.75,p.y+2.3,p.z+Math.sin(t*7+i*2.1)*.75,.26)
 const n=K.tag(p.bot?'CPU':(p.name||'P'+(p.i+1)),colors[p.i]);n.scale.set(2.3,.8,1);n.position.set(p.x,p.y+(p.tnt>0?4.2:2.75),p.z);n.visible=false;K.dynamic.add(n);if(p.i===0)tags.length=0;if(p.st!=='fall')tags.push({i:p.i,o:n,x:p.x,y:p.y,z:p.z})
}
/* ---------- What flies, rolls and lies around ---------- */
export function things(K,s,t){
 const m=tie(s)
 for(const o of s.o){
  const big=o.big?1.3:1,aura=()=>o.big&&K.ring('#7dffb0',o.x,o.y+.12,o.z,2.4+.2*Math.sin(t*8),.8)
  if(o.k==='kelapa'){const a=K.model('kelapa',o.x,o.y+.55*big,o.z,1.1*big);a.rotation.order='YXZ';a.rotation.set(-t*15,o.h,0);aura();burst(o.x,o.y+.15,o.z,['#d9c2a0'],1,{v:1,up:1.4,g:4,l:.3,size:.15})}
  else if(o.k==='roket'){const a=K.model('roket',o.x,o.y+.85,o.z,1.15);a.rotation.order='YXZ';a.rotation.set(0,o.h,t*6);const b=K.put('dia','#ffe27a',o.x+Math.sin(o.h)*1,o.y+.85,o.z+Math.cos(o.h)*1,.36,.36,1+.4*Math.sin(t*50));b.rotation.y=o.h;burst(o.x+Math.sin(o.h),o.y+.85,o.z+Math.cos(o.h),['#ffffff','#ffb02e'],1,{v:.6,up:.6,g:0,l:.45,size:.22});if(o.to>=0&&s.p[o.to]&&!(s.p[o.to].st==='fall')){const q=s.p[o.to],d=Math.hypot(q.x-o.x,q.z-o.z);if(d<34)K.ring('#ff5a3a',q.x,q.y+.12,q.z,2.2+d*.05+.3*Math.sin(t*20),.95)}}
  else if(o.k==='dus'||o.k==='sambal'){let {x,y,z}=o;if(o.fly>0){const u=1-o.fly/.55;x=lerp(o.ox,o.x,u);z=lerp(o.oz,o.z,u);y+=.6+4*u*(1-u)*2.2}else if(o.k==='sambal'){K.disc(o.big?'#ff8a2b':'#e2382c',x,y+.06,z,2.5*big,.9);K.disc('#ff6a4a',x+.2,y+.07,z-.15,1.2*big,.8)}const a=K.model(o.k,x,y,z,(o.k==='dus'?1.15:1.05)*big);a.rotation.y=o.h+(o.fly>0?t*9:0);if(!(o.fly>0))aura()}
  else if(o.k==='tawon'){for(let i=0;i<6;i++){const u=t*7+i*1.05,a=K.model('tawon',o.x+Math.cos(u)*(.5+i%3*.35),o.y+1.3+Math.sin(t*9+i*2)*.45,o.z+Math.sin(u*1.1)*(.5+i%2*.5),1);a.rotation.y=-u}K.disc('#1a1440',o.x,o.y+.05,o.z,2,.25)}
 }
 for(const h of m.hazards){
  const q=hazard(m,h,s.t)
  if(h.k==='kepiting'){const a=K.model('kepiting',q.x,q.y+Math.abs(Math.sin(t*11))*.07,q.z,1.25);a.rotation.set(0,Math.atan2(q.tx,q.tz)+Math.PI,Math.sin(t*11)*.06);K.disc('#1a1440',q.x,q.y+.045,q.z,2.4,.3)}
  else if(h.k==='batu'){if(!q.on)continue;const a=K.model('batu',q.x,q.y+1.25,q.z,2.9);a.rotation.order='YXZ';a.rotation.set(q.roll,Math.atan2(-q.tx,-q.tz),0);K.disc('#1a1440',q.x,q.y+.05,q.z,2.8,.36);for(let i=1;i<4;i++)K.disc('#ff7a2b',q.x-q.tx*i*1.3,q.y+.045,q.z-q.tz*i*1.3,.9-i*.2,.5)}
  else if(h.k==='semburan'){
   const fire=s.map==='kawah';K.disc('#2a1a3a',q.x,q.y+.05,q.z,3,1);K.ring(q.on?'#ffffff':q.warn?'#ffe27a':fire?'#ff7a2b':'#35e0cf',q.x,q.y+.08,q.z,3.1+(q.warn?.25*Math.sin(t*26):0),1);for(let i=-1;i<2;i++)K.put('box',fire?'#ff8a2b':'#aab4d6',q.x+q.tx*i*.7,q.y+.07,q.z+q.tz*i*.7,2-Math.abs(i)*.7,.05,.16).rotation.y=Math.atan2(-q.tx,-q.tz)
   if(q.warn)burst(q.x,q.y+.2,q.z,fire?['#ffb02e','#6b4656']:['#ffffff'],1,{v:1.4,up:4,g:3,l:.5,size:.24})
   if(q.on){const k=Math.min(1,q.u/.12)*Math.min(1,(1.25-q.u)/.25);for(let i=0;i<5;i++)K.put('dia',fire?['#ff5a2b','#ff8a2b','#ffc531','#ffe27a','#fff6d0'][i]:['#cfd6ea','#dfe6f5','#eef2fb','#ffffff','#ffffff'][i],q.x+Math.sin(t*20+i)*.12,q.y+k*(1.2+i*.75),q.z+Math.cos(t*17+i)*.12,2.6-i*.4,k*(4.4-i*.4),2.6-i*.4,fire?1:.75)}
  }else if(h.k==='kereta'){
   const ry=Math.atan2(-q.tx,-q.tz)+Math.PI/2;if(q.on)for(let i=0;i<3;i++){const c=place(m,h.s,q.d-1.6-i*3.15);if(Math.abs(q.d-1.6-i*3.15)<47)K.model('kereta',c.x,q.y,c.z,1).rotation.y=ry}
   for(const d of [-1,1]){const w=at(m,h.s).w/2+1.1,o=place(m,h.s-3.4,d*w);K.put('box','#fff6e0',o.x,o.y+1.4,o.z,.18,2.8,.18);const hot=q.warn||q.on;for(const e of [-1,1])K.put('ball',hot&&Math.sin(t*14)*e>0?'#ff3b30':'#4a2b46',o.x-q.tz*e*.36,o.y+2.8,o.z+q.tx*e*.36,.5);K.put('box','#26305e',o.x,o.y+2.8,o.z,.2,.2,.2);const a=K.put('box',hot?'#ff5a3a':'#fff6e0',0,0,0,2.6,.16,.12);const r=hot?0:1.25;a.position.set(o.x+q.tz*d*1.2*Math.cos(r),o.y+1.2+1.2*Math.sin(r),o.z-q.tx*d*1.2*Math.cos(r));a.rotation.order='YXZ';a.rotation.set(0,Math.atan2(-q.tx,-q.tz),d*r)}
  }
 }
}
/* ---------- Every event once: light, dust and sound ---------- */
let heard=0,heardMatch=null
const shake=v=>{kick.v=Math.max(kick.v,v)}
export function raceReact(s,near,round){
 const id=round+'/'+s.p.length;if(heardMatch!==id||s.evn<heard){heardMatch=id;heard=s.evn;return}
 for(const e of s.ev){
  if(e.n<=heard)continue
  const {k,x,y,z,v}=e,p=s.p[e.i],c=colors[e.i]||'#ffffff',me=near.includes(e.i),loud=me||near.some(i=>s.p[i]&&Math.hypot(s.p[i].x-x,s.p[i].z-z)<48),say=(n,a)=>{if(loud)play(n,a)},mine=(n,a)=>{if(me)play(n,a)}
  if(me)from();else from(x,y,z)
  if(p&&k==='use')mind(p.id).throw=mind(p.id).throw=performance.now()/1000+.3
  if(!loud&&k!=='finish'&&k!=='use')continue
  if(k==='hop'){mine('kartHop')}
  else if(k==='slide')mine('sneaker')
  else if(k==='turbo'||k==='start'){say('turbo',v);const q=s.p[e.i];burst(x+Math.sin(q.h)*1.4,y+.7,z+Math.cos(q.h)*1.4,v>1?['#ff5a2b','#ffe27a','#ffffff']:['#ffb02e','#ffffff'],v>1?14:8,{v:4,up:2,g:4,l:.35,size:.2});flash('halo',x+Math.sin(q.h)*1.2,y+.8,z+Math.cos(q.h)*1.2,.4,v>1?3.2:2,.24,{c:v>1?'#ffb02e':'#ffe9a8',add:true})}
  else if(k==='triple'){mine('bell')}
  else if(k==='burn'||k==='stall'){mine('sputter');burst(x,y+.8,z,['#4a4468','#6b648a','#2b2d52'],14,{v:2.4,up:4,g:0,l:.7,size:.32})}
  else if(k==='early')mine('tick')
  else if(k==='land'){if(me)play('turbo',v);say('kartLand');flash('puff',x,y+.2,z,.8,2.6,.35,{o:.6});burst(x,y+.2,z,['#ffffff','#ffe27a'],10+v*4,{v:5,up:3,l:.4})}
  else if(k==='thud'){mine('kartLand');flash('puff',x,y+.15,z,.5,1.5,.28,{o:.45})}
  else if(k==='pad'){say(v>1?'boostPad':'turbo',2);burst(x,y+.4,z,v>1?['#8fd8ff','#ffffff']:['#4dffa6','#ffffff'],12,{v:4,up:3,g:4,l:.4})}
  else if(k==='mango')mine('mango')
  else if(k==='crate'){say('crateBreak');mine('coin');burst(x,y+.7,z,['#e8b06c','#c98a50','#ffb21f'],20,{v:5,up:6,size:.24});flash('star',x,y+.9,z,.8,2.2,.16)}
  else if(k==='full'){mine('powerUp');flash('halo',x,y+1,z,.5,4,.35,{c:'#7dffb0',add:true})}
  else if(k==='box'){say('boxBreak');burst(x,y+1.1,z,['#7a5cff','#ffe27a','#ffffff','#ff7da0'],16,{v:5,up:5,size:.2})}
  else if(k==='item')mine('pick')
  else if(k==='use'){const n=items[v].k;if(n==='kentongan'){play('gong');for(const q of s.p)if(q.i!==e.i)flash('halo',q.x,q.y+1,q.z,3,.6,.4,{c:'#e8d27a',add:true})}else if(loud)play({kelapa:'throw',roket:'rocketLaunch',dus:'boxDrop',sambal:'splat',tameng:'shieldUp',jamu:'turbo',topeng:'maskChant',tawon:'beeSwarm'}[n],n==='jamu'?3:undefined);if(loud)flash('halo',x,y+1,z,.6,2.6,.25,{c,add:true})}
  else if(k==='boom'){say('bomb');if(loud)shake(me?.7:.35);flash('star',x,y+.9,z,v*.6,v*1.7,.24);flash('halo',x,y+.1,z,.5,v*2.2,.4,{c:'#ffd27a',flat:true,add:true});burst(x,y+.5,z,['#ff7a2b','#ffe27a','#ffffff','#443a6a'],22,{v:8,up:7,size:.24});for(let i=0;i<4;i++)flash('puff',x+Math.cos(i*1.6)*v*.35,y+.6,z+Math.sin(i*1.6)*v*.35,.8,2.4,.6,{o:.65,vy:1})}
  else if(k==='blast'||k==='spin'){say('hurt');if(me){shake(.8);play('aww')}else if(near.includes(e.j))play('cheer',.3);burst(x,y+1,z,[c,'#ffffff','#ffc531'],16,{v:6,up:6});if(v)burst(x,y+1.2,z,['#ffb21f'],v*2,{v:4,up:8,size:.3,l:1})}
  else if(k==='guard'){say('block');flash('halo',x,y+1,z,1,3.4,.3,{c:'#8fd8ff',add:true})}
  else if(k==='head'){say('bonk')}
  else if(k==='shed'){say('boxBreak');flash('puff',x,y+2,z,.6,2,.35)}
  else if(k==='wall'){say('wallScrape',v);if(me)shake(Math.min(.5,v*.5));burst(x,y+.5,z,['#ffe27a','#ffffff'],7,{v:5,up:3,l:.3,size:.12})}
  else if(k==='bump'){say('bumper');burst(x,y+.6,z,['#ffffff'],5,{v:4,up:2,l:.25,size:.12})}
  else if(k==='fall'){say('fallWhistle');if(s.map==='pantai')say('bigSplash');else if(s.map==='kawah')say('sizzle');burst(x,y+1,z,s.map==='pantai'?['#ffffff','#bff4ff','#5fe0ea']:s.map==='kawah'?['#ffe27a','#ff8a2b']:['#ffffff','#d9cfe6'],26,{v:4,up:10,size:.28})}
  else if(k==='back'){mine('poof');flash('puff',x,y+.6,z,1,2.8,.4,{o:.8})}
  else if(k==='lap'){if(me){play('bell');if(v===s.laps)play('count')}}
  else if(k==='finish'){if(me||v===1){play('cheer',v===1?1:.5);mood.cheer=1;play('bell')}confetti(x,z,30,y+5,5)}
 }
 from();heard=s.evn
}
/* ---------- Chase cameras: one per person on this screen ---------- */
const cams=new Map
export function chase(s,p,aspect,dt,snap,calm){
 let c=cams.get(p.id);const far=c&&Math.hypot(c.x-p.x,c.z-p.z)>12
 if(!c||snap||far){c={yaw:p.h,y:p.y,x:p.x,z:p.z,b:0,o:0};cams.set(p.id,c);if(cams.size>24)cams.delete(cams.keys().next().value)}
 const fall=p.st==='fall'||!p.gr&&p.y<at(tie(s),p.s).y-1.5,k=r=>1-Math.exp(-dt*r)
 c.yaw+=turnTo(c.yaw,p.h-p.sl*.32)*k(p.st==='ok'?7.5:2);if(!fall){c.x=p.x;c.z=p.z;c.y+=(p.y-c.y)*k(p.gr?11:6)}
 c.b+=((p.lv||0)/3-c.b)*k(5);c.o=p.done?c.o+dt*.45:0
 let yaw=c.yaw+(p.done?Math.min(c.o,1)*2.5+c.o*.3:0),back=(aspect<.8?6.1:5.3)+c.b*.7,up=aspect<.8?3:2.55,ahead0=4.4*(p.done?0:1)
 if(s.t<0&&!calm){const u=clamp((s.t+3)/2.5,0,1),e=1-u*u*(3-2*u);yaw+=e*2.7;back+=e*4.5;up+=e*2.2;ahead0*=1-e}
 const fov=clamp(2*Math.atan(.6/Math.max(.62,Math.min(1.35,aspect))**.8)*180/Math.PI,52,84)+(calm?0:c.b*11)
 return {eye:V(c.x+Math.sin(yaw)*back,c.y+up,c.z+Math.cos(yaw)*back),aim:V(c.x-Math.sin(yaw)*ahead0,c.y+1.05,c.z-Math.cos(yaw)*ahead0),fov}
}
// How the screen is shared: columns and rows for n people.
export function panes(n,W,H){
 const wide=W>=H,[c,r]=n<2?[1,1]:n<3?(wide?[2,1]:[1,2]):n<5?[2,2]:n<7?(wide?[3,2]:[2,3]):wide?[4,2]:[2,4]
 return Array.from({length:n},(_,i)=>({x:i%c*W/c,y:Math.floor(i/c)*H/r,w:W/c,h:H/r}))
}
export const crew=s=>{const l=s.p.filter(p=>!p.bot).map(p=>p.i);return l.length?l:[s.p.reduce((a,p)=>p.pos<a.pos?p:a).i]}
