// Draws Battle Arena: fighters, weapons, swing trails, impacts and skills. Reads the match, never changes it.
import * as T from 'three'
import {Gait} from './langkah.js'
import {Rig,N,attackPose,statePose,overlay,weaponAt,handBone,joint} from './moves.js'
import {heroes,shots,info,tie,under} from './battle.js'
import {VOID,ground} from './maps.js'
import {kinds} from './barang.js'
import {thing} from './models.js'
import {dress} from './wardrobe.js'
import {burst,kick,mood,confetti} from './juice.js'
import {play,from} from './sfx.js'
import {colors} from './game.js'
const V=(x,y,z)=>new T.Vector3(x,y,z),clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp,TAU=Math.PI*2
export const glow={fist:'#ffd45a',blade:'#a8f0ff',blunt:'#ff9a4a',shot:'#ffe27a',magic:'#d59bff'}
/* ---------- Painted flashes ---------- */
const paintings={
 star(c){const spikes=(n,r,q,f,o=0)=>{c.fillStyle=f;c.beginPath();for(let i=0;i<n*2;i++){const a=i/(n*2)*TAU+o,k=i%2?q:r*(i%4?.68:1);c.lineTo(64+Math.cos(a)*k,64+Math.sin(a)*k)}c.closePath();c.fill()};spikes(8,63,20,'#ff8a2b');spikes(8,55,18,'#ffd84a',.05);spikes(8,40,15,'#ffffff',.1)},
 cold(c){const spikes=(n,r,q,f)=>{c.fillStyle=f;c.beginPath();for(let i=0;i<n*2;i++){const a=i/(n*2)*TAU,k=i%2?q:r*(i%4?.6:1);c.lineTo(64+Math.cos(a)*k,64+Math.sin(a)*k)}c.closePath();c.fill()};spikes(6,63,13,'#3aa7ff');spikes(6,54,11,'#b4f1ff');spikes(6,36,9,'#ffffff')},
 puff(c){for(const [x,y,r,f] of [[64,70,44,'#d9cfe6'],[40,62,28,'#ece4f4'],[88,58,30,'#ece4f4'],[62,44,30,'#ffffff'],[66,72,30,'#ffffff']]){c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()}},
 halo(c){const g=c.createRadialGradient(64,64,34,64,64,63);g.addColorStop(0,'#ffffff00');g.addColorStop(.72,'#ffffffee');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)},
 soft(c){const g=c.createRadialGradient(64,64,2,64,64,63);g.addColorStop(0,'#ffffff');g.addColorStop(.3,'#ffffffcc');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)},
 streak(c){c.fillStyle='#ffffff';c.beginPath();c.moveTo(0,64);c.quadraticCurveTo(64,52,128,64);c.quadraticCurveTo(64,76,0,64);c.fill()},
 shield(c){c.lineWidth=7;c.strokeStyle='#26305e';for(const d of [-1,1]){c.save();c.translate(64+d*9,64);c.rotate(d*.2);c.fillStyle=d<0?'#6fb7ff':'#4a95ea';c.beginPath();c.moveTo(0,-46);c.lineTo(d*38,-34);c.lineTo(d*36,8);c.lineTo(0,48);c.lineTo(d*9,20);c.lineTo(-d*3,2);c.lineTo(d*8,-18);c.closePath();c.fill();c.stroke();c.restore()}},
}
const tex={},paint=k=>tex[k]??=(()=>{const e=document.createElement('canvas');e.width=e.height=128;paintings[k](e.getContext('2d'));const m=new T.CanvasTexture(e);m.colorSpace=T.SRGBColorSpace;return m})()
const pool=[],root=new T.Group;root.renderOrder=12
// x,y,z, start size, end size, seconds. add: glowing. flat: lies on the ground.
export function flash(k,x,y,z,a,b,l,{c='#ffffff',add=false,flat=false,rot=Math.random()*TAU,vx=0,vy=0,o=1,wait=0,wide=1}={}){
 let f=pool.find(f=>f.t<=0&&f.flat===flat);if(!f){if(pool.length>90)return;const m=flat?new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,fog:false})):new T.Sprite(new T.SpriteMaterial({transparent:true,depthWrite:false,depthTest:false,fog:false}));if(flat)m.rotation.x=-Math.PI/2;m.renderOrder=flat?6:14;f={m,flat};pool.push(f);root.add(m)}
 const u=f.m.material;u.map=paint(k);u.color.set(c);u.blending=add?T.AdditiveBlending:T.NormalBlending;u.needsUpdate=true;if(flat)f.m.rotation.z=rot;else u.rotation=rot
 Object.assign(f,{t:l+wait,l,a,b,x,y,z,vx,vy,o,wide});f.m.visible=false
}
const spikes=[]
export const spike=(x,z,a,y=0)=>{if(spikes.length<40)spikes.push({x,y,z,a,t:.75,r:Math.random()*TAU})}
export function tickFx(scene,dt,on){
 if(root.parent!==scene)scene.add(root);root.visible=on
 if(!on){for(const f of pool)f.t=0;spikes.length=0;return}
 for(const f of pool){if(f.t<=0){f.m.visible=false;continue}f.t-=dt;const u=1-clamp(f.t/f.l,0,1);f.m.visible=f.t>0&&f.t<=f.l;if(!f.m.visible)continue
  const e=1-(1-u)**3,s=lerp(f.a,f.b,e);f.m.position.set(f.x+f.vx*u,f.y+f.vy*u,f.z);f.m.scale.set(s*f.wide,s,1);f.m.material.opacity=f.o*Math.min(1,(1-u)*2.2)}
}
/* ---------- Impacts ---------- */
let heard=0,heardMatch=null
const chips={fist:['#ffffff','#ffd84a','#ff8a2b'],blade:['#ffffff','#a8f0ff','#5fc8ff'],blunt:['#ffffff','#ffb03a','#ff5a2b'],shot:['#ffffff','#ffe27a','#ff9a2b'],magic:['#ffffff','#e3b8ff','#9a5bff']},blow={fist:'punch',blade:'slash',blunt:'smack',shot:'bulletHit',magic:'arcane'},swings=['sFist','sBlade','sBlunt','sDagger','gunCock','sStaff'],calls=['castTinju','castPedang','castPalu','castNinja','castPistol','castSihir']
const shake=v=>{kick.v=Math.max(kick.v,v)}
// Splinters, by what broke.
const dust={peti:['#e8b06c','#a8693a','#ffe2a8'],tong:['#cf8b52','#8a5630','#4a5488'],mesiu:['#f4564a','#ffc531','#443a6a'],guci:['#2fb5a4','#ffe9c4','#ff7aa8'],batu:['#8d97b8','#6b7796','#d9cfe6']}
// Every new event in the match becomes light, dust, sound and numbers, once.
export function react(s,ui,round){
 const id=round+'/'+s.p.length;if(heardMatch!==id||s.evn<heard){heardMatch=id;heard=s.evn;return}
 const crowd=s.p.length>4
 for(const e of s.ev){
  if(e.n<=heard)continue
  const {x,y,z,v}=e,c=colors[e.i],me=s.p[e.i];from(x,y,z)
  if(e.k==='swing')play(swings[me?.hero]||'sFist')
  else if(e.k==='hit'){
   const p=clamp(v/16,.15,1),cold=e.h==='blade'||e.h==='magic',size=1.2+p*1.5+(e.b?.7:0);play(e.h==='blade'&&s.p[e.j]?.hero===3?'stab':blow[e.h],p);if(e.b)play('crack');shake(e.b?.3+p*.35:.06+p*.12)
   flash(cold?'cold':'star',x,y,z,size*.5,size,.16+p*.08);if(e.b)flash('halo',x,y,z,.8,size*1.15,.17,{c:cold?'#a8f0ff':'#ffe27a',add:true,o:.55});if(e.h==='blade')flash('streak',x,y,z,1.4,2.3,.15,{rot:e.c%2?.7:-.7,wide:1.5})
   burst(x,y,z,chips[e.h],e.b?16:7,{v:e.b?8:5,up:e.b?6:3,l:e.b?.6:.4,size:e.b?.17:.12});if(e.b)flash('puff',x,y-.85,z,.6,2,.45,{o:.6,vy:.4})
   if(v>2||e.c%3===0)ui.pop(String(v),x+(Math.random()-.5)*.7,y+1+Math.random()*.4,z,e.b?'#ff8a3a':v>7?'#ffe27a':'#ffffff')
   const by=s.p[e.j];if(e.c>=3&&by&&!by.bot)ui.combo?.(e.c,by.i)
  }
  else if(e.k==='block'){play('block');flash('shield',x,y,z,1.2,1.5,.22,{rot:0});burst(x,y,z,['#8fd0ff','#ffffff'],7,{v:5,up:3,l:.35,size:.1});shake(.1)}
  else if(e.k==='break'){play('guardBreak');burst(x,y,z,['#8fd0ff','#ffffff','#4a95ea'],24,{v:7,up:6});flash('halo',x,y,z,.6,4,.35,{c:'#8fd0ff',add:true});ui.pop('Tangkisan jebol!',x,y+1.6,z,'#8fd0ff');shake(.35)}
  else if(e.k==='cast'){play(calls[me.hero]);flash('halo',x,1.1+y,z,3.2,.5,.26,{c:glow[heroes[me.hero].k],add:true});flash('soft',x,1.1+y,z,2.6,1,.3,{c:glow[heroes[me.hero].k],add:true,o:.7});ui.pop(v+'!',x,3.2+y,z,c)}
  else if(e.k==='fire'){if(v==='bullet'||v==='slug'||v==='shell'){play({bullet:'pistol',slug:'magnum',shell:'cannon'}[v]);flash('star',x,y,z,.5,v==='bullet'?1:2.2,.1);if(v!=='bullet'){shake(.35);flash('puff',x,y,z,.5,1.8,.4,{o:.7})}}else play({mine:'mineSet',star:'shuriken',wind:'windCut',bolt:'spark',orb:'orbCast',meteor:'meteorCall'}[v])}
  else if(e.k==='boom'){const cold=e.h==='orb';play(cold?'orbBurst':'bomb');shake(cold?.3:.75);flash('star',x,y+.9,z,v*.7,v*2,.24);flash('soft',x,y+1,z,v*2.4,v*.8,.3,{c:cold?'#c77dff':'#ff9a2b',add:true});flash('halo',x,y+.09,z,.5,v*2.5,.42,{c:cold?'#e3b8ff':'#ffd27a',flat:true,add:true});burst(x,y+.6,z,cold?chips.magic:['#ff7a2b','#ffe27a','#ffffff','#443a6a'],crowd?18:30,{v:8,up:8,size:.24});for(let i=0;i<5;i++)flash('puff',x+Math.cos(i*1.3)*v*.4,y+.5,z+Math.sin(i*1.3)*v*.4,.8,2.2,.7,{o:.65,vy:1.2,wait:i*.02})}
  else if(e.k==='spike'){spike(x,z,e.a,y);play('rockHit');burst(x,y+.2,z,['#8a5f6b','#ffb13d','#5a3146'],7,{v:3,up:7,size:.2});shake(.22);flash('puff',x,y+.3,z,.5,1.7,.5,{o:.6})}
  else if(e.k==='wave'){const ice=e.h==='frost',mad=e.h==='roar',big=v*2.1;play(ice?'freeze':mad?'roar':'quake');shake(mad?.4:ice?.15:.5);for(let i=0;i<(mad?3:1);i++)flash('halo',x,y+.09,z,.6,big*(1+i*.12),.42,{c:ice?'#a9ecff':mad?'#ff8a3a':'#ffe9c4',flat:true,add:true,wait:i*.12});if(ice)burst(x,y+.3,z,['#ffffff','#a9ecff','#5fc8ff'],30,{v:9,up:3,l:.6});else for(let i=0;i<8;i++)flash('puff',x+Math.cos(i*.785)*v*.55,y+.25,z+Math.sin(i*.785)*v*.55,.5,1.4,.5,{o:.55})}
  else if(e.k==='dash'){play('dash');for(let i=0;i<3;i++)flash('puff',x,y+.25,z,.4,1.1,.35,{o:.55,wait:i*.03,vx:(i-1)*.5})}
  else if(e.k==='jump'){play('jump');flash('puff',x,y+.15,z,.4,1.2,.3,{o:.5})}
  else if(e.k==='land')flash('puff',x,y+.15,z,.5,1.3,.3,{o:.45})
  else if(e.k==='thud'){play('thud');shake(.16);flash('puff',x-.4,y+.2,z,.5,1.4,.4,{o:.6});flash('puff',x+.4,y+.2,z,.5,1.4,.4,{o:.6})}
  else if(e.k==='slam'){play('quake');shake(.35);flash('halo',x,y+.09,z,.5,4.4,.38,{c,flat:true,add:true});burst(x,y+.2,z,['#ffe9c4','#ffffff',c],14,{v:6,up:4})}
  else if(e.k==='bump'){play({batu:'rockHit',guci:'potBreak',tong:'barrel'}[v]||'woodHit',.4);burst(x,y,z,dust[v],5,{v:4,up:3,l:.4,size:.12});flash('star',x,y,z,.5,1.2,.13)}
  else if(e.k==='launch'){play('throw');shake(.14);flash('puff',x,y+.3,z,.6,1.7,.35,{o:.6})}
  else if(e.k==='crash'){play({batu:'rockHit',guci:'potBreak',tong:'barrel'}[v]||'crateBreak');shake(v==='batu'?.35:.18);burst(x,y+.2,z,dust[v],v==='batu'?26:18,{v:6,up:6,size:.22,l:.8});flash('puff',x,y,z,.8,2.1,.45,{o:.7})}
  else if(e.k==='chip'){flash('star',x,y,z,.3,.8,.1);burst(x,y,z,['#ffffff','#cbb8d8'],4,{v:3,up:2,l:.3,size:.09})}
  else if(e.k==='poof'){play('poof');for(let i=0;i<4;i++)flash('puff',x+(Math.random()-.5)*.8,y+(Math.random()-.4)*1.2,z,.7,1.7,.42,{o:.85,c:'#b9a8ff',vy:.4})}
  else if(e.k==='swap'){play('swapHero');for(let i=0;i<6;i++)flash('puff',x+Math.cos(i)*.5,y-.5+i*.28,z+Math.sin(i)*.3,.7,1.8,.42,{o:.95,vy:.5});flash('halo',x,y+.1,z,.5,3.2,.35,{c,add:true});ui.pop(heroes[v].name+'!',x,y+2.1,z,c)}
  else if(e.k==='thaw'){play('shatter');burst(x,y,z,['#ffffff','#a9ecff','#5fc8ff'],18,{v:5,up:5})}
  else if(e.k==='orb'){const cd=v==='cd';play(cd?'powerUp':'heal');burst(x,y,z,cd?['#8fd8ff','#ffe27a','#ffffff']:['#7dffb0','#ffffff'],18,{v:3,up:6});flash('halo',x,y,z,.6,2.8,.35,{c:cd?'#8fd8ff':'#7dffb0',add:true});ui.pop(cd?'Jurus siap!':'+30 HP',x,y+1.8,z,cd?'#8fd8ff':'#7dffb0')}
  else if(e.k==='ring'){play('fall');play('cheer',.35);mood.cheer=.7;ui.pop('JATUH!',x,y+1.3,z,'#ffffff')}
  else if(e.k==='splash'){const c4={kawah:['#ffffff','#ffe27a','#ff8a2b'],kota:['#ffffff','#d9cfe6']}[s.map]||['#ffffff','#bff4ff','#5fd0e8'];if(s.map==='kawah')play('sizzle');play(s.map==='kota'?'poof':'bigSplash');burst(x,-2.4,z,c4,24,{v:3,up:10,size:.26})}
  else if(e.k==='ko'){play('ko');play('cheer',.6);mood.cheer=1;shake(.9);const by=s.p[e.j];if(!e.w){flash('star',x,y,z,2,5.2,.3);flash('halo',x,y,z,1,8,.45,{c:'#ffffff',add:true});burst(x,y,z,[c,'#ffffff','#ffc531'],36,{v:9,up:8,size:.24})}if(!crowd||by&&!by.bot||!me.bot)ui.banner('K.O.!',by?colors[by.i]:c);if(by)ui.pop('+3',by.x,3.1+Math.max(0,by.y),by.z,'#ffe27a')}
 }
 from();heard=s.evn
}
/* ---------- Fighters ---------- */
const memo=new Map(),hand=new T.Matrix4,world=new T.Matrix4,big=new T.Matrix4().makeScale(1.36,1.36,1.36),wm=new T.Matrix4,wb=new T.Matrix4,tmp=new Float32Array(N),aim=new Float32Array(N),ghost=new Rig
const mind=id=>{let o=memo.get(id);if(!o){o={v:null,rig:new Rig,gait:new Gait,ang:0,w:1,sp:0,st:'',since:0,land:0,seed:Math.random()*9,flash:0,hp:100,side:1,hits:0};memo.set(id,o);if(memo.size>40)memo.delete(memo.keys().next().value)}return o}
export const lookOf=p=>p.hi?heroes[p.hero].look:p.look
const tint=(o,r,g=r,b=r)=>{const k=r+g*7+b*31;if(o.tint===k)return;o.tint=k;o.mats??=(()=>{const l=[];o.b.traverse(x=>{if(x.isMesh)l.push(x.material)});return l})();for(const m of o.mats)m.color.setRGB(r,g,b)}
export const untint=o=>{o.b.scale.set(1,1,1);o.b.visible=true;o.blob.scale.setScalar(1);if(o.tint!=null&&o.tint!==39)tint(o,1)}
const spinJoint=(a,b,k)=>{let d=(b-a)%360;if(d>180)d-=360;if(d<-180)d+=360;return a+d*k}
const steel=new T.MeshBasicMaterial({vertexColors:true})
// Moves the costume and hangs the weapon on its hands.
function wear(K,o,q,hero,v,weight,ground,time,dt,speed,moving,dir){
 q.rig.solve(v,ground);let buf
 const m=o.skin?.(time,false,{overlay:(clips,nb,out)=>{q.gait.go(dt,speed,moving,clips,nb,dir,!moving);return buf=overlay(clips,nb,time,q.gait,q.rig,weight,out)}});buf=m||buf;o.b.updateWorldMatrix(true,false);world.multiplyMatrices(o.b.matrixWorld,big)
 const h=heroes[hero];if(!buf||!o.b.visible)return
 for(const d of h.gear==='tinju'||h.gear==='belati'||h.gear==='pistol'?[1,-1]:[1]){handBone(buf,d,hand);const g=thing(h.gear);g.traverse(x=>{if(x.isMesh)x.material=steel});g.matrixAutoUpdate=false;g.matrix.multiplyMatrices(world,weaponAt(wm,hand,v,d));K.dynamic.add(g)}
}
const limbs={jab:'l',cross:'r',upper:'r',haymaker:'r',rocket:'r',round:'f',jumpkick:'f',spinkick:'k',somersault:'f',stabL:'l'},length={pedang:.86,palu:.82,belati:.42,tongkat:.72,tinju:.1,pistol:.2}
const SEG=32
function ribbon(K,q,p,c){
 const m=info(p);if(m.shot||!m.r||m.a==='flurry'||m.a==='roar'||m.a==='frost')return
 const from=m.a==='whirl'?m.on*.6:m.on*(m.a==='haymaker'||m.a==='homerun'||m.a==='thrust'?.82:.58),to=m.a==='whirl'?m.d-.15:m.on+(m.d-m.on)*.38+.03,now=p.mt;if(now<from||now>to+.09)return
 if(!q.trail){const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(SEG*6),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(SEG*8),4));const ix=[];for(let i=0;i<SEG-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setIndex(ix);q.trail=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false}));q.trail.frustumCulled=false;q.trail.renderOrder=11}
 const limb=limbs[m.a]||'w',h=heroes[p.hero],len=length[h.gear],P=q.trail.geometry.attributes.position,C=q.trail.geometry.attributes.color,col=new T.Color(c),st=h.st,step=Math.min(now-from,m.a==='whirl'?.2:.12)/(SEG-1)
 for(let i=0;i<SEG;i++){
  const t=clamp(now-i*step,from,Math.min(now,to));attackPose(tmp,st,m,t);const kick=limb==='f'||limb==='k';if(kick)ghost.solve(tmp,p.on===false?0:1);else{ghost.lift=q.rig.lift;ghost.arms(tmp)}
  const a=V(0,0,0),b=V(0,0,0)
  if(kick){const f=ghost.m[limb==='f'?'rf':'lf'],d=limb==='f'?1:-1;a.set(d*.08,.22,0).applyMatrix4(f);b.set(d*.11,-.06,-.2).applyMatrix4(f)}
  else if(limb==='w'){weaponAt(wm,ghost.m.rh,tmp,1);a.set(0,len*.3,0).applyMatrix4(wm);b.set(0,len*1.06,0).applyMatrix4(wm)}
  else{const f=ghost.m[limb==='r'?'rh':'lh'],d=limb==='r'?1:-1;a.set(d*.1,.52,.02).applyMatrix4(f);b.set(d*.32,.44,.02).applyMatrix4(f)}
  // A crescent: widest at the weapon, closing to a point behind it, always on the outer part of the swing.
  a.lerp(b,limb==='w'?lerp(.5,1,(i/(SEG-1))**.8):.8*i/(SEG-1));a.applyMatrix4(world);b.applyMatrix4(world);P.setXYZ(i*2,a.x,a.y,a.z);P.setXYZ(i*2+1,b.x,b.y,b.z)
  const f=(1-i/(SEG-1))**1.4*clamp((to+.09-now)/.09,0,1),e=Math.min(1,f*1.15);C.setXYZW(i*2,col.r,col.g,col.b,e*.05);C.setXYZW(i*2+1,lerp(col.r,1,f*.6),lerp(col.g,1,f*.6),lerp(col.b,1,f*.6),e*.8)
 }
 P.needsUpdate=C.needsUpdate=true;K.dynamic.add(q.trail)
}
export function fighter(K,s,p,t,dt,viewer){
 tie(s);const q=mind(p.id),h=heroes[p.hero],look=lookOf(p),floor=under(s,p),pit=floor===VOID,f=pit?Math.min(0,p.y):floor,up=p.y-f
 // Costumes of the other two heroes are fetched and built during the countdown, one per frame.
 if(!(q.deck===p.deck)){q.deck=p.deck;q.jobs=[...p.deck].slice(1).map(i=>heroes[i].look);for(const l of q.jobs)dress(l)?.catch(()=>{})}
 if(q.jobs?.length&&K.frame%4===p.i%4&&K.ready(q.jobs[0]))K.hide(K.actor({...p,look:q.jobs.shift()},p.i,true))
 const o=K.actor({...p,look},p.i,true),key=p.st+(p.st==='atk'?p.mv:'');o.a.scale.setScalar(1)
 if(q.st!==key){if(p.st==='free'&&(q.st==='jump'||q.st==='drop'||q.st.startsWith('atkj')))q.land=.14;if(['hurt','air','ko'].includes(p.st)){q.hits++;q.side*=-1}if(p.st==='air'||p.st==='ko')q.spin=p.st==='ko'||hypot(p.vx,p.vz)>7;q.st=key;q.since=0}
 else if(p.st==='hurt'&&p.hp<q.hp){q.hits++;q.side*=-1}
 if(p.hp<q.hp-.01)q.flash=.09;q.hp=p.hp;if(p.hs<=0)q.since+=dt;q.land=Math.max(0,q.land-dt);q.flash-=dt
 const moving=p.run&&p.st==='free'&&p.on!==false,air=p.on===false,atk=p.st==='atk'
 if(atk)attackPose(aim,h.st,info(p),p.mt);else statePose(aim,h.st,p.st,p.st==='ko'?2.4-p.tm:p.st==='air'?p.tm:p.st==='out'?.75-p.tm:q.since+q.seed*(p.st==='free'?1:0),{seed:q.hits+(p.st==='free'?q.seed:0),side:q.side,tm:p.tm,vy:p.vy,spin:q.spin,land:q.land})
 const rate=atk?1-Math.exp(-dt*70):1-Math.exp(-dt*(p.st==='hurt'||p.st==='air'?42:18));if(!q.v||q.swapAt!==p.hero){q.v=Float32Array.from(aim);q.swapAt=p.hero}
 for(let i=0;i<N;i++)q.v[i]=i===joint.spin||i===joint.pitch?spinJoint(q.v[i],aim[i],rate):q.v[i]+(aim[i]-q.v[i])*rate
 q.w+=((moving?0:1)-q.w)*(1-Math.exp(-dt*(atk?60:16)))
 let d=(p.angle-q.ang)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;q.ang+=d*(1-Math.exp(-dt*(atk?34:18)))
 const shake=p.hs>0&&['hurt','air','ko','stun'].includes(p.st)?Math.sin(t*160)*.07:0,sq=p.hs>0&&shake?1.1:1
 // Real speed over the ground sets the pace of the feet.
 const gx=p.x-(q.px??p.x),gz=p.z-(q.pz??p.z),far2=hypot(gx,gz);q.px=p.x;q.pz=p.z;if(dt>0)q.sp=far2/dt<30?far2/dt:q.sp;const way=far2>.002?Math.atan2(-gx,-gz)-q.ang:0
 o.a.position.set(p.x+shake,f,p.z);o.b.position.y=up+.03;o.b.rotation.set(0,q.ang,0);o.b.scale.set(sq,2-sq,sq);o.blob.visible=!pit&&up>-.1&&up<8;o.blob.scale.setScalar(clamp(1.35-up*.12,.5,1.35))
 const lost=p.st==='ko'&&p.tm<.55||p.y<-9;o.b.visible=!lost&&!(p.inv>.3&&p.st==='free'&&Math.sin(t*42)>.35)
 if(q.flash>0)tint(o,2.7,2.5,2.3);else if(p.st==='ice')tint(o,.62,.95,1.7);else if(p.st==='ko')tint(o,.62,.55,.68);else tint(o,1)
 if(!lost)wear(K,o,q,p.hero,q.v,q.w,air||p.st==='out'?0:1,t+q.seed,dt,q.sp,moving,way)
 if(atk&&p.y>-1)ribbon(K,q,p,glow[h.k])
 const c=K.colors[p.i];if(p.st==='out'||lost)return
 const mine=p.i===viewer&&!p.bot;if(!pit){K.disc(c,p.x,f+.045,p.z,1.5,.34);K.ring(c,p.x,f+.055,p.z,1.55);if(mine)K.ring('#fff6e0',p.x,f+.05,p.z,1.78+.06*Math.sin(t*5))}
 if(p.st==='ko')return
 // Name and health above the head.
 const far=K.eye.distanceTo(o.a.position),k=clamp(far*.092,.95,2.9),y=2.5+p.y+k*.1,label=K.tag(p.bot?'CPU':p.name||'P'+(p.i+1),c);label.scale.set(k*.86,k*.3,1);label.position.set(p.x,y+k*.24,p.z);K.dynamic.add(label)
 bar(K,p.x,y,p.z,k*.86,p.hp/100,p.hp>50?'#4ddb7c':p.hp>25?'#ffc531':'#ff4a3d',q)
 if(p.st==='guard'){const g=clamp(p.gd/100,.1,1),m=K.put('ball',g>.4?'#8fd0ff':'#ff9a6a',p.x-Math.sin(q.ang)*.35,p.y+1.05,p.z-Math.cos(q.ang)*.35,2.1*(.75+g*.25),2.2,2.1*(.75+g*.25),.2);m.renderOrder=9}
 if(p.st==='stun')for(let i=0;i<3;i++)K.put('dia','#ffe27a',p.x+Math.cos(t*6+i*2.1)*.55,p.y+2.25,p.z+Math.sin(t*6+i*2.1)*.55,.24)
 if(p.st==='ice'){const m=K.put('dia','#a9ecff',p.x,p.y+1.05,p.z,2.1,2.9,2.1,.42);m.rotation.y=.4}
 if(p.st==='drop'){K.ring(c,p.x,f+.07,p.z,2.4-Math.min(1,up/9)*.9);K.put('box',c,p.x,p.y+5,p.z,.5,8,.5,.25)}
}
const hypot=Math.hypot
const bars={}
function bar(K,x,y,z,w,f,c,q){
 const key=Math.round(f*40)+c;let m=bars[key];if(!m){const e=document.createElement('canvas');e.width=160;e.height=28;const g=e.getContext('2d');g.fillStyle='#1b2450';g.beginPath();g.roundRect(0,0,160,28,12);g.fill();g.fillStyle='#ffffff30';g.beginPath();g.roundRect(5,5,150,18,8);g.fill();if(f>0){g.fillStyle=c;g.beginPath();g.roundRect(5,5,Math.max(12,150*f),18,8);g.fill();g.fillStyle='#ffffff55';g.fillRect(10,8,Math.max(2,150*f-10),4)}const t=new T.CanvasTexture(e);t.colorSpace=T.SRGBColorSpace;m=bars[key]=new T.SpriteMaterial({map:t,depthTest:false,depthWrite:false,fog:false})}
 const s=new T.Sprite(m);s.scale.set(w*.98,w*.17,1);s.position.set(x,y,z);s.renderOrder=20;K.dynamic.add(s)
}
/* ---------- Flying things ---------- */
// Crates, barrels, kegs, jars and the pillars to hide behind.
function things(K,s,t){
 for(const b of s.b){if(b.st==='gone')continue
  const k=kinds[b.k],m=K.model(k.wall?'batu_'+s.map:b.k,b.x,b.y,b.z),w=b.w>0?Math.sin(b.w*70)*b.w*.35:0,air=b.st==='fly'||b.st==='roll';m.rotation.set(0,k.wall?Math.round(b.a)*Math.PI/2:b.a,w)
  if(b.st==='fly'){m.position.y+=k.h/2;m.rotation.set(b.a*.8,b.a*.3,0);m.geometry&&m.translateY(-k.h/2)}
  else if(b.st==='roll'){const a=Math.atan2(b.vx||0,b.vz||1);m.position.y+=.46;m.rotation.set(0,0,0);m.rotateY(a);m.rotateX(b.a);m.rotateZ(Math.PI/2);m.translateY(-k.h/2)}
  if(air){const l=hypot(b.vx||0,b.vz||0)||1;for(let i=1;i<4;i++)K.put('ball',b.k==='mesiu'?'#ff9a2b':'#ffffff',b.x-(b.vx||0)/l*i*.42,b.y+k.h/2,b.z-(b.vz||0)/l*i*.42,.8-i*.16,undefined,undefined,.34-i*.08)}
  const g=ground(s.m,b.x,b.z);if(g!==VOID&&(air||b.st==='drop'))K.disc('#1a1440',b.x,g+.05,b.z,k.r*2.3,.35);else if(g!==VOID)K.disc('#1a1440',b.x,g+.025,b.z,k.r*2.5,.2)
  if(b.k==='mesiu'&&Math.sin(t*6+b.x)>.2)K.put('dia','#fff3b0',b.x+(air?0:.18),b.y+(air?.5:1.5),b.z,.26)
 }
}
let crescent
export function objects(K,s,t){
 tie(s);things(K,s,t)
 for(const o of s.o){
  const fx=-Math.sin(o.a||0),fz=-Math.cos(o.a||0)
  if(o.type==='orb'){const cd=o.v==='cd',c=cd?'#6cc4ff':'#7dffb0',u=clamp((11-o.t)/.4,0,1),y=o.y+.8+Math.sin(t*3+o.x)*.12+Math.sin(u*Math.PI)*1.3,m=K.model(cd?'kilat':'nyawa',o.x,y,o.z,(o.t<2&&Math.sin(t*20)>0?.65:.95)*(.4+.6*u));m.rotation.y=t*2;K.disc(c,o.x,o.y+.05,o.z,1.4,.4);K.ring(c,o.x,o.y+.06,o.z,1.4+.2*Math.sin(t*5));K.put('box',c,o.x,o.y+1.9,o.z,.18,3.8,.18,.28);continue}
  if(o.k==='crack')continue
  if(o.k==='bullet'||o.k==='slug'){const w=o.k==='slug'?.34:.17,m=K.put('ball','#fff3b0',o.x,o.y,o.z,w,w,w*5);m.rotation.y=o.a;const n=K.put('ball','#ff9a2b',o.x-fx*.4,o.y,o.z-fz*.4,w*1.3,w*1.3,w*7,.45);n.rotation.y=o.a}
  if(o.k==='bolt'||o.k==='orb'){const r=o.k==='orb'?.72:.42;K.put('ball','#ffffff',o.x,o.y,o.z,r*.55);K.put('ball','#c77dff',o.x,o.y,o.z,r*(1+.12*Math.sin(t*30)),undefined,undefined,.6);for(let i=1;i<6;i++)K.put('dia',i%2?'#e3b8ff':'#8f5bff',o.x-fx*i*.24,o.y+Math.sin(t*20+i)*.07,o.z-fz*i*.24,r*(.7-i*.1),undefined,undefined,.75-i*.1)}
  if(o.k==='star'){const m=K.model('shuriken',o.x,o.y,o.z,.62);m.rotation.set(0,t*26,0);const n=K.put('ball','#a8f0ff',o.x-fx*.35,o.y,o.z-fz*.35,.1,.06,1,.5);n.rotation.y=o.a}
  if(o.k==='wind'){crescent??=(()=>{const g=new T.RingGeometry(.62,1,28,1,-1.25,2.5),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),r=Math.hypot(x,y),a=Math.atan2(y,x),k=Math.cos(a*1.2);p.setXY(i,Math.cos(a)*(1-(1-r)*k),Math.sin(a)*(1-(1-r)*k))}return g})()
   for(let i=0;i<4;i++){const m=new T.Mesh(crescent,K.flat(i?'#8fe9ff':'#ffffff',i?.5-i*.11:.95));m.material.side=T.DoubleSide;m.position.set(o.x-fx*i*.3,o.y+.05,o.z-fz*i*.3);m.rotation.set(-Math.PI/2,0,o.a+Math.PI/2,'YXZ');m.rotation.set(-Math.PI/2+.35,0,o.a+Math.PI/2);m.scale.setScalar(1.55-i*.1);K.dynamic.add(m)}}
  if(o.k==='shell'){K.put('ball','#2b2a55',o.x,o.y,o.z,.62);K.put('ball','#ffb03a',o.x-fx*.3,o.y,o.z-fz*.3,.55,undefined,undefined,.7);for(let i=1;i<6;i++)K.put('ball',i<3?'#ff7a2b':'#d8cfe6',o.x-fx*i*.4,o.y+i*.03,o.z-fz*i*.4,.5-i*.05,undefined,undefined,.6-i*.09)}
  if(o.k==='mine'){const hot=o.t<.5&&Math.sin(t*50)>0;K.model('bomb',o.x,o.y+.45,o.z,hot?1:.85);K.ring('#ff5a3a',o.x,o.y+.07,o.z,shots.mine.blast*2*clamp(1.2-o.t,.3,1))}
  if(o.k==='meteor'){const u=1-o.t/shots.meteor.l,r=shots.meteor.blast;K.disc('#ff5a3a',o.x,o.y+.05,o.z,r*2,.16+.2*u);K.disc('#ffb03a',o.x,o.y+.055,o.z,r*2*u,.35);K.ring('#ffe27a',o.x,o.y+.07,o.z,r*2.05);const y=o.y+13*(1-u*u)+.4,x=o.x+(1-u)*4.5;K.model('batu',x,y,o.z-(1-u)*2,1.5).rotation.set(t*5,t*3,0);for(let i=1;i<9;i++)K.put('ball',['#fff3b0','#ffb03a','#ff6a2b'][i%3],x+i*.27*(1-u*.5),y+i*.62,o.z-(1-u)*2-i*.1,1.35-i*.12,undefined,undefined,.75-i*.07)}
 }
 for(let i=spikes.length;i--;){const p=spikes[i];p.t-=K.dt;if(p.t<=0){spikes.splice(i,1);continue}const u=1-p.t/.75,h=(u<.14?u/.14:u>.6?1-(u-.6)/.4:1);for(let j=0;j<4;j++){const m=K.model('taring',p.x+Math.cos(p.r+j*1.9)*.45*(j?1:0),p.y-1.5+1.5*h,p.z+Math.sin(p.r+j*1.9)*.45*(j?1:0),j?.62:1);m.rotation.set(-Math.cos(p.a)*.3,p.r+j,Math.sin(p.a)*.3)}}
}
/* ---------- The lobby and the winners ---------- */
// A looping show of the hero's own moves.
export function show(K,o,p,i,t,{cheer=false}={}){
 const deck=p.deck||'012',hero=+deck[0],h=heroes[hero],q=mind('show'+p.id+(cheer?'!':'')),span=5.2,u=(t+i*1.3)%span,list=[...h.c,h.h];let c=u-1.2,m=null
 if(cheer)statePose(aim,h.st,'cheer',t+i)
 else{for(const x of list){if(c>=0&&c<x.d){m=x;break}c-=x.d*.96;if(c<0)break}if(m)attackPose(aim,h.st,m,c);else statePose(aim,h.st,'free',t+i,{seed:i})}
 if(!q.v||q.hero!==hero){q.v=Float32Array.from(aim);q.hero=hero}for(let n=0;n<N;n++)q.v[n]=n===joint.spin||n===joint.pitch?spinJoint(q.v[n],aim[n],m?.9:.25):q.v[n]+(aim[n]-q.v[n])*(m?.9:.25)
 untint(o);wear(K,o,q,hero,q.v,1,0,1,t+i*.6)
}
