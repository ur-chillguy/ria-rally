// The restaurant of Kitchen Chaos: the room, the guests and what they want, the food, and how it all reacts.
import * as T from 'three'
import {paint} from './props.js'
import {pose} from './pose.js'
import {Gait} from './langkah.js'
import {play,from} from './sfx.js'
import {burst,confetti,kick,mood} from './juice.js'
import {Troupe,stand} from './troupe.js'
import {HEARTS,hues,kinds,menu,spot,slots,queueAt,tablesFor,verbs,burners,COOK} from './kitchen.js'
const TAU=Math.PI*2,white=paint.cream,ink=paint.ink,V=(x,y,z)=>new T.Vector3(x,y,z),clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
/* ---------- Things to carry ---------- */
const bowl=(k,c)=>{k.add('taper',c,0,.12,0,.62,.26,.62,{rx:Math.PI});k.add('cyl',white,0,.25,0,.6,.04,.6)}
export const dishes={
 menu0:k=>{k.add('cyl',white,0,.03,0,.78,.06,.78);k.add('dome','#d98232',0,.05,0,.56,.32,.56);k.add('ball',white,.08,.34,.06,.34,.07,.3);k.add('ball','#ffb91e',.09,.38,.07,.14,.09,.14);for(let i=0;i<3;i++)k.add('cyl','#7fcf57',-.24+i*.07,.08,.24,.13,.05,.13);k.add('ball','#f0483e',.27,.1,.16,.13)},
 menu1:k=>{k.add('cyl',white,0,.03,0,.78,.06,.78);for(let i=0;i<4;i++){const x=-.21+i*.14;k.beam('#e9c98a',[x,.12,.38],[x,.12,-.34],.03);for(let j=0;j<4;j++)k.add('ball',j%2?'#8a4a22':'#a65c2a',x,.13,-.26+j*.13,.13,.12,.14)}k.add('ball','#c9702a',.02,.17,0,.42,.05,.2)},
 menu2:k=>{bowl(k,'#e8453c');k.add('ball','#ffd257',0,.25,0,.5,.16,.5);for(let i=0;i<5;i++)k.add('ball','#8a4a22',Math.cos(i*1.3)*.12,.33,Math.sin(i*1.3)*.12,.11);k.add('leaf','#58b947',-.14,.33,.1,.2,.12,.2);k.beam('#c98a50',[.05,.28,0],[.36,.62,-.1],.03);k.beam('#c98a50',[.1,.28,.04],[.42,.6,-.04],.03)},
 menu3:k=>{bowl(k,'#2c8cf0');k.add('cyl','#ffd23c',0,.265,0,.52,.03,.52);k.add('ball',white,-.1,.28,.06,.2,.1,.15);k.add('ball','#ffb91e',-.1,.32,.06,.09,.06,.09);k.add('leaf','#6cc957',.12,.29,-.06,.2,.1,.2);k.add('ball','#f0483e',.1,.29,.12,.09)},
 esteh:k=>{k.add('cyl','#c96a22',0,.2,0,.26,.4,.26);k.add('cyl','#e89a4c',0,.38,0,.265,.06,.265);k.add('box','#fff3d6',.04,.42,.03,.09,.09,.09,{ry:.5});k.add('box','#fff3d6',-.05,.42,-.03,.08,.08,.08,{ry:.2});k.beam('#f0483e',[-.02,.2,0],[.1,.62,-.04],.03)},
 kotor:k=>{k.add('cyl','#e6dcc6',0,.03,0,.68,.06,.68);k.add('cyl','#e6dcc6',.03,.1,.02,.6,.05,.6);k.add('ball','#a9713a',.05,.14,0,.26,.05,.2);k.add('ball','#8a4a22',-.13,.14,.08,.1,.05,.1)},
 nota:k=>{k.add('box','#ffffff',0,0,0,.34,.46,.025,{shade:0});for(let i=0;i<3;i++)k.add('box','#9aa3c7',i===2?-.05:0,.1-i*.1,.016,i===2?.14:.24,.035,.01,{shade:0})},
 daftar:k=>{k.add('box','#a8442f',0,.02,0,.34,.03,.44,{shade:0});k.add('box','#fff3d6',0,.04,0,.27,.02,.36,{shade:0})},
 bon:k=>{k.add('cyl',ink,0,.02,0,.5,.03,.5);k.add('box','#ffffff',0,.05,0,.22,.02,.34,{ry:.2,shade:0});for(let i=0;i<4;i++)k.add('cyl','#ffc531',.13,.06+i*.035,.06,.13,.035,.13)},
 topi:k=>{k.add('cyl','#ffffff',0,.09,0,.42,.2,.42,{shade:.1});for(let i=0;i<5;i++)k.add('ball','#ffffff',Math.cos(i*1.257)*.14,.26,Math.sin(i*1.257)*.14,.28,.24,.28,{shade:.12});k.add('ball','#ffffff',0,.32,0,.32,.26,.32,{shade:.1})}
}
/* ---------- The room: everything that never moves ---------- */
export function room(k,gl,n){
 // Back wall of tiles with a striped awning, and the long counter in front of the cook.
 k.add('box','#ffe9c4',0,.9,-6.75,17.6,1.8,.3,{shade:.15});for(let i=0;i<22;i++)for(let j=0;j<2;j++)if((i+j)%2)k.add('box','#ffb58a',-8.4+i*.8,.55+j*.8,-6.59,.78,.78,.02,{shade:0})
 for(const x of [-8.5,-2.9,2.9,8.5])k.add('box',paint.wood,x,1.7,-6.75,.3,3.4,.36);for(let i=0;i<22;i++)k.add('box',i%2?'#fff6e0':'#e8453c',-8.4+i*.8,3.28,-6.2,.8,.12,1.5,{rx:.34,shade:.05})
 k.add('box',paint.woodDark,0,3.95,-6.6,7.2,1,.18);k.add('box',paint.yellow,0,3.95,-6.52,6.9,.78,.08,{shade:0})
 for(let i=0;i<9;i++)gl.add('ball',i%2?'#ffe27a':'#ff9f6a',-3.3+i*.825,4.5,-6.45,.2)
 k.add('box','#b8683a',0,.46,-4.95,14.6,.92,1);for(let i=0;i<18;i++)k.add('box',i%2?'#c9784a':'#a95a30',-6.88+i*.81,.44,-4.44,.78,.82,.04,{shade:.12});k.add('box','#fff3d6',0,.96,-4.95,14.8,.1,1.16,{shade:.05})
 // Iced tea, the order rail, the stove, and the pass where finished plates wait.
 const t=spot.teh,o=spot.rail,s=spot.stove
 k.add('cyl','#8fe0ef',t.x-.3,1.42,t.z,.56,.8,.56);k.add('cyl','#c96a22',t.x-.3,1.32,t.z,.58,.56,.58);k.add('cyl',paint.teal,t.x-.3,1.86,t.z,.62,.12,.62);k.add('box',ink,t.x-.3,1.14,t.z+.32,.1,.1,.14);for(let i=0;i<3;i++)k.at(t.x+.22+i%2*.24,1.01,t.z-.12+i*.18,0,.9,dishes.esteh)
 for(const d of [-1,1])k.beam(paint.wood,[o.x+d*1.05,1,o.z],[o.x+d*1.05,2.3,o.z],.09);k.beam('#d8dff2',[o.x-1.05,2.24,o.z],[o.x+1.05,2.24,o.z],.07);k.add('box',paint.teal,o.x,1.05,o.z,1.7,.08,.8)
 k.add('box','#39406e',s.x,1.03,s.z,2.7,.12,1.08);for(let i=0;i<3;i++){const x=s.x-.84+i*.84;k.add('cyl',ink,x,1.1,s.z,.66,.05,.66);k.add('cyl','#7f8bc0',x,.72,-4.42,.13,.08,.13,{rx:Math.PI/2})}
 for(const p of slots){k.add('cyl',paint.teal,p.x,1.02,p.z,.86,.03,.86,{shade:0});k.add('cyl','#fff3d6',p.x,1.03,p.z,.74,.03,.74,{shade:0})}
 for(const x of [2.55,7.65])k.beam('#d8dff2',[x,1,-5.1],[x,2.15,-5.1],.07);k.beam('#d8dff2',[2.55,2.12,-5.1],[7.65,2.12,-5.1],.09);for(const p of slots)gl.add('spike','#ffcf6a',p.x,2.02,-5.1,.4,.24,.4)
 // Sink on the right.
 const w=spot.sink;k.add('box','#4aa7c9',w.x+.35,.46,w.z,1.1,.92,2.3);k.add('box','#e8f2fa',w.x+.3,.96,w.z,1.26,.1,2.5,{shade:.05});k.add('box','#6fd3ea',w.x+.22,1,w.z+.45,.76,.05,1.05,{shade:0});for(let i=0;i<7;i++)k.add('ball','#ffffff',w.x+.05+i%3*.16,1.05,w.z+.1+i*.11,.2,.14,.2);k.beam('#aeb8dc',[w.x+.7,1,w.z+.45],[w.x+.7,1.62,w.z+.45],.09);k.beam('#aeb8dc',[w.x+.7,1.62,w.z+.45],[w.x+.3,1.52,w.z+.45],.09);for(let i=0;i<4;i++)k.add('cyl',white,w.x+.3,1.04+i*.06,w.z-.65,.62,.05,.62)
 // The gate on the left and the waiting line.
 const d=spot.door;for(const z of [-1.05,1.05])k.add('box',paint.red,d.x+.4,1.35,d.z+z,.28,2.7,.28);k.add('box',paint.yellow,d.x+.4,2.74,d.z,.34,.16,2.7);for(let i=0;i<7;i++)k.add('pyr',[paint.teal,paint.yellow,paint.red][i%3],d.x+.4,2.52,d.z-.8+i*.27,.2,.3,.2,{rx:Math.PI});k.add('box','#e8453c',d.x+.7,.02,d.z-.2,1.5,.05,1.7,{shade:0})
 for(let i=0;i<5;i++){const p=queueAt(i);k.add('cyl',i%2?'#ffd98a':'#ffbf6a',p.x,.02,p.z,.86,.04,.86,{shade:0})}
 for(let i=0;i<4;i++){k.add('cyl',paint.woodDark,-8.25,.45,3.4-i*2.1,.12,.9);k.add('ball',paint.yellow,-8.25,.94,3.4-i*2.1,.2)}for(let i=0;i<3;i++)k.beam('#e8453c',[-8.25,.8,3.4-i*2.1],[-8.25,.8,1.3-i*2.1],.06)
 // Tables with a cloth in one of three colours and stools to match.
 for(const t of tablesFor(n)){const c=hues[t.c][1];k.add('cyl',paint.woodDark,t.x,.36,t.z,.2,.72);k.add('cyl',paint.woodDark,t.x,.05,t.z,.8,.08);k.add('cyl',c,t.x,.74,t.z,1.62,.14);k.add('cyl','#fff6e0',t.x,.82,t.z,1.4,.04,1.4,{shade:0});k.add('cyl',c,t.x,.835,t.z,1.24,.04,1.24,{shade:0})
  for(const d of [-1,1]){k.add('cyl',paint.wood,t.x+d*1.02,.2,t.z,.3,.4);k.add('cyl',c,t.x+d*1.02,.43,t.z,.6,.12)}}
 // Plants in the corners.
 for(const [x,z] of [[8.1,5.3],[8.1,-5.3],[-8.1,-5.3]]){k.add('taper','#d86a3a',x,.3,z,.8,.6,.8,{rx:Math.PI});for(let i=0;i<7;i++){const a=i/7*TAU;k.beam(i%2?'#4fae3f':'#6cc957',[x,.55,z],[x+Math.cos(a)*.6,1.35+i%3*.2,z+Math.sin(a)*.6],.13)}}
}
function signboard(){
 const e=document.createElement('canvas');e.width=1024;e.height=116;const x=e.getContext('2d');x.fillStyle='#ffc531';x.fillRect(0,0,1024,116);x.font='400 84px Titan, sans-serif';x.textAlign='center';x.lineWidth=16;x.strokeStyle='#fff6e0';x.lineJoin='round';x.strokeText('WARUNG RAMEIN!',512,88);x.fillStyle='#e8453c';x.fillText('WARUNG RAMEIN!',512,88)
 const map=new T.CanvasTexture(e);map.colorSpace=T.SRGBColorSpace;const o=new T.Mesh(new T.PlaneGeometry(6.9,.78),new T.MeshBasicMaterial({map}));o.position.set(0,3.95,-6.46);return o
}
/* ---------- Guests ---------- */
const few=matchMedia('(pointer:coarse)').matches,outfits=[[114,115,8,9,16,39].slice(0,few?2:6),[12,13],[99,20],[121,120],[60,61],[21,72]],CHEF=93,EACH=7
let hall=null
export function guests(scene){
 if(hall)return hall.root
 const root=new T.Group,ids=[...new Set(outfits.flat())],rows=ids.length*EACH+1,troupe=new Troupe(root,rows),wear={},slots=[]
 ids.forEach((id,i)=>{const members=Array.from({length:EACH},(_,j)=>({row:i*EACH+j,who:null}));wear[id]={members,kit:null,n:0};troupe.wear(id,members,k=>wear[id].kit=k);slots.push(...members)})
 const cook={row:rows-1,who:null,kit:null};troupe.wear(CHEF,[cook],k=>cook.kit=k);root.add(signboard());scene.add(root);hall={root,troupe,wear,slots,cook};return root
}
const nobody=stand(0,-60,0,0,.0001).clone()
function cast(id,row,dt=0){const w=hall.wear[id];if(w.n>=EACH)return;const m=w.members[w.n++];m.who=row;if(w.kit){row.gait?.go(dt,row.v,row.v>.25,w.kit.clips,w.kit.nb);hall.troupe.row(m.row,w.kit,row.time,row.gait,row.pose)}}
/* ---------- Speech bubbles, drawn once per look ---------- */
const bubbles=new Map
function heart(x,cx,cy,r,part,c){
 const path=()=>{x.beginPath();x.moveTo(cx,cy+r);x.bezierCurveTo(cx-r*1.9,cy-r*.3,cx-r*.9,cy-r*1.5,cx,cy-r*.45);x.bezierCurveTo(cx+r*.9,cy-r*1.5,cx+r*1.9,cy-r*.3,cx,cy+r)}
 path();x.fillStyle='#d9d3c4';x.fill();if(part>0){x.save();x.beginPath();x.rect(cx-r*1.6,cy-r*2,r*3.2*part,r*4);x.clip();path();x.fillStyle=c;x.fill();x.restore()}
}
function bubble(kind,c,hp,f){
 const h=Math.ceil(hp*2)/2,key=[kind,c,h,f].join();let m=bubbles.get(key)
 if(!m){
  const e=document.createElement('canvas');e.width=256;e.height=176;const x=e.getContext('2d'),low=h<=1.5
  x.fillStyle=low?'#ffe1dc':'#fffdf6';x.strokeStyle=c;x.lineWidth=10;x.beginPath();x.roundRect(10,10,236,128,34);x.fill();x.stroke();x.beginPath();x.moveTo(106,136);x.lineTo(150,136);x.lineTo(128,166);x.closePath();x.fillStyle=c;x.fill()
  for(let i=0;i<HEARTS;i++)heart(x,46+i*41,112,14,clamp(h-i,0,1),low?'#e0281e':'#ff4d5e')
  x.textAlign='center';x.fillStyle='#26305e';x.font='800 46px Baloo, sans-serif'
  const say={order:'Pesan!',bill:'Bayar!',wait:menu[f]}[kind]||kind;x.font='800 '+(say.length>9?34:44)+'px Baloo, sans-serif';x.fillText(say,128,70,216)
  const map=new T.CanvasTexture(e);map.colorSpace=T.SRGBColorSpace;m=new T.SpriteMaterial({map,depthTest:false,depthWrite:false,fog:false});bubbles.set(key,m)
  if(bubbles.size>110){const [k,o]=bubbles.entries().next().value;o.map.dispose();o.dispose();bubbles.delete(k)}
 }else{bubbles.delete(key);bubbles.set(key,m)}
 const s=new T.Sprite(m);s.renderOrder=18;return s
}
const digits={}
// Where each guest was drawn last, by guest number.
const seen={}
function number(n,c='#26305e'){
 const m=digits[n+c]??=(()=>{const e=document.createElement('canvas');e.width=e.height=96;const x=e.getContext('2d');x.fillStyle=c;x.beginPath();x.arc(48,48,44,0,7);x.fill();x.lineWidth=6;x.strokeStyle='#fff6e0';x.stroke();x.fillStyle='#fff';x.font='400 58px Titan, sans-serif';x.textAlign='center';x.fillText(n,48,69);const map=new T.CanvasTexture(e);map.colorSpace=T.SRGBColorSpace;return new T.SpriteMaterial({map,depthTest:false,depthWrite:false,fog:false})})()
 const s=new T.Sprite(m);s.renderOrder=17;return s
}
const face={order:29,bill:29,read:24,wait:30,eat:23}
export function service(K,s,t,dt,mine){
 guests();for(const w of Object.values(hall.wear)){w.n=0;for(const m of w.members)m.who=null}
 const far=K.eye.distanceTo(V(0,0,0)),k=clamp(far*.085,1.2,2.6),float=(o,x,y,z,w,h=w)=>{o.scale.set(w,h,1);o.position.set(x,y,z);K.dynamic.add(o);return o},R=seen
 for(const g of s.q){
  const c=hues[g.c][1],kind=kinds[g.ty],ids=outfits[g.ty],at=s.tb[g.t],e=R[g.id]??={x:g.x,z:g.z,h:g.a||0,v:0,steps:[]};e.on=t;const ox=e.x,oz=e.z
  // Phones receive thirty states a second; the walk between them is smoothed here.
  const u=1-Math.exp(-18*dt);e.x+=(g.x-e.x)*u;e.z+=(g.z-e.z)*u;if(g.mv||g.st==='bye'){let d=(g.a||0)-e.h;d=Math.atan2(Math.sin(d),Math.cos(d));e.h+=d*(1-Math.exp(-10*dt))}else if(g.st==='line')e.h+=(Math.atan2(Math.sin(-Math.PI/2-e.h),Math.cos(-Math.PI/2-e.h)))*u
  const gone=Math.hypot(e.x-ox,e.z-oz);if(dt>0&&gone/dt<30)e.v+=(gone/dt-e.v)*(1-Math.exp(-16*dt))
  for(let i=0;i<g.n;i++){
   const id=ids[(i+g.id*g.n)%ids.length],o=t*(.9+i*.13)+g.id*1.7+i*2.3
   if(at){const d=g.n>1?i?1:-1:g.id%2?1:-1,p=face[g.st]||24,mad=g.hp<2&&g.st!=='eat'&&g.st!=='read',q=pose({beat:o,lefty:d>0},i&&p===29?24:p);cast(id,{x:at.x+d*1.02,y:-.36+(mad?Math.abs(Math.sin(t*9))*.05:0),z:at.z,ry:d*Math.PI/2,s:.98,time:o,run:false,pose:q})
    if(g.st==='eat')K.model('menu'+g.f,at.x+d*.36,.86,at.z,.74);else if(g.st==='read')K.model('daftar',at.x+d*.42,.86,at.z,1).rotation.y=d*Math.PI/2;else if(g.st==='bill'&&!i)K.model('bon',at.x,.86,at.z+.1,1.1)}
   else{const back=V(Math.sin(e.h),0,Math.cos(e.h)),x=e.x+back.x*i*.85,z=e.z+back.z*i*.85,run=!!g.mv||g.st==='bye',mad=g.mad;cast(id,{x:g.st==='line'?e.x-i*.72:x,y:g.st==='line'&&g.hp<2?Math.abs(Math.sin(t*10+i))*.07:0,z:g.st==='line'?e.z:z,ry:e.h,s:1,time:o,v:e.v,gait:e.steps[i]??=new Gait,pose:run||e.v>.4?null:pose({beat:o},24)},dt)
    K.disc(c,g.st==='line'?e.x-i*.72:x,.05,g.st==='line'?e.z:z,.95,.8);if(mad)K.put('ball','#ff5a3a',x+Math.sin(t*9+i)*.2,2.5+t*2%.5,z,.16)}
  }
  if(g.st==='line'||g.st==='lead')float(bubble(kind.n,c,g.hp,0),e.x-(g.st==='line'?(g.n-1)*.36:0),2.5+k*.3,e.z,k*.86,k*.59)
  else if(at&&(g.st==='order'||g.st==='bill'||g.st==='wait')){const hot=g.st!=='wait'?1+.07*Math.sin(t*9):g.hp<2?1+.06*Math.sin(t*14):1;float(bubble(g.st,c,g.hp,g.f),at.x,1.95+k*.36,at.z-.1,k*hot,k*.69*hot)}
 }
 for(const id in R)if(R[id].on!==t)delete R[id]
 s.tb.forEach((a,i)=>{float(number(i+1,hues[a.c][1]),a.x,.95,a.z+.86,.5);for(let j=0;j<a.d;j++)K.model('kotor',a.x+(a.d>1?j?.36:-.36:0),.86,a.z,.95)})
 // The cook, the pans and the plates on the pass.
 const st=spot.stove,n=burners(s),hot=s.k.slice(0,n),busy=hot.length>0&&s.ps.includes(null)
 hall.cook.who={x:st.x-.42+(busy?Math.sin(t*1.4)*.4:0),y:0,z:-5.82,ry:Math.PI,s:1.02};if(hall.cook.kit)hall.troupe.row(hall.cook.row,hall.cook.kit,t,false,pose({beat:t},hot.length?25:24))
 hot.forEach((c,i)=>{const x=st.x-.84+i*.84,u=clamp(c.c/COOK,0,1);K.put('disc','#ff8a2b',x,1.14,st.z,.7,.7,.7,.9).rotation.x=-Math.PI/2;for(let j=0;j<5;j++){const a=j*1.26+t*5;K.put('dia','#ffb02e',x+Math.cos(a)*.3,1.18,st.z+Math.sin(a)*.3,.12,.24+.08*Math.sin(t*17+j),.12)}
  K.put('ball','#39406e',x,1.27,st.z,.66,.26,.66);K.model('menu'+c.f,x,1.27+Math.abs(Math.sin(t*6+i))*.1,st.z,.62);K.put('box','#26305e',x,2.02,st.z+.2,.72,.17,.05);K.put('box',u>=1?'#ffc531':'#5fe08a',x-.33+u*.33,2.02,st.z+.24,Math.max(.01,.66*u),.11,.05);float(number(c.t+1,hues[s.tb[c.t].c][1]),x,2.36,st.z+.2,.42)
  for(let j=0;j<2;j++){const u=(t*.7+j*.5+i*.3)%1;K.put('ball','#ffffff',x+Math.sin(t*2+j*3)*.12,1.5+u*.9,st.z,.16+u*.2,undefined,undefined,.4*(1-u))}})
 s.k.slice(n).forEach((c,i)=>{const x=spot.rail.x-.75+i%5*.38;K.model('nota',x,1.94-Math.floor(i/5)*.3,spot.rail.z+.05,.8).rotation.z=Math.sin(t*2+i)*.06;float(number(c.t+1,hues[s.tb[c.t].c][1]),x,1.9-Math.floor(i/5)*.3,spot.rail.z+.12,.3)})
 s.ps.forEach((d,i)=>{if(!d)return;const p=slots[i],y=1.06+Math.abs(Math.sin(t*4+i))*.05;K.model('menu'+d.f,p.x,y,p.z,1.02);float(number(d.t+1,hues[s.tb[d.t].c][1]),p.x,1.86,p.z,.62)})
 // What each person here can do right now, and where their things have to go.
 for(const p of s.p){
  if(p.bot||mine!=null&&p.i!==mine)continue
  const c=K.colors[p.i],glow=(x,z,w=2)=>{const u=1+.07*Math.sin(t*7);K.ring(c,x,.07,z,w*u);K.ring('#fff6e0',x,.065,z,w*u*1.06)},cue=(x,z,y=1.5)=>{const b=Math.abs(Math.sin(t*4))*.18;K.put('spike',c,x,y+b,z,.34,.4,.34).rotation.x=Math.PI}
  for(const h of p.h)if(h.k==='dish')glow(s.tb[h.t].x,s.tb[h.t].z,2.9);if(p.h.some(h=>h.k==='dirty'))glow(spot.sink.x-.7,spot.sink.z,1.3);if(p.tix.length)glow(spot.rail.x,spot.rail.z+1.15,1.5)
  if(p.lead){const g=s.q.find(g=>g.id===p.lead);s.tb.forEach((a,i)=>{if(!a.d&&!s.q.some(g=>g.t===i)){K.ring(hues[a.c][1],a.x,.06,a.z,2.9+(g?.c===a.c?.14*Math.sin(t*7):0),g?.c===a.c?1:.4);if(g?.c===a.c)cue(a.x,a.z)}})}
  const o=p.near;if(o){const tag=K.tag(verbs[o.k],c),q=k*1.12;float(tag,o.x,(o.z<-4?1.35:o.k==='grab'||o.k==='give'&&o.x<-7?1:.75)+q*.1,o.z+(o.z<-4?.62:.95),q,q*.35).renderOrder=21}
 }
 hall.troupe.flush(m=>{const w=m.who;return w?stand(w.x,w.y,w.z,w.ry,w.s):nobody})
 if(hall.cook.kit)K.model('topi',hall.cook.who.x,2.02+Math.sin(t*3)*.02,-5.82,1)
}
// Things in the hands of a player; hold is the group that turns with them.
export function carried(K,p,t,hold){
 const l=p.h;l.forEach((h,i)=>{const x=l.length>1?i?.3:-.3:0,m=K.model(h.k==='dish'?'menu'+h.f:h.k==='teh'?'esteh':'kotor',x,1.08,-.62,h.k==='teh'?1.1:.86,hold);m.rotation.y=.2})
 p.tix.slice(0,4).forEach((a,i)=>{const m=K.model('nota',-.42+i*.1,1.25+i*.05,-.5,.9,hold);m.rotation.set(-.3,0,.1-i*.12)})
}
/* ---------- What the room answers ---------- */
let heard=0,round=-1
const money=['#ffc531','#ffe27a','#fff1b0']
export function serviceReact(s,ui,id){
 if(id!==round||s.evn<heard){round=id;heard=s.evn;return}
 for(const e of s.ev){
  if(e.n<=heard)continue
  from(e.x,1,e.z);const p=s.p[e.i],pay=(y=2.2)=>ui.pop('+'+e.v+(e.c>1?'  ×'+e.c:''),e.x,y,e.z,e.c>2?'#ffe27a':'#ffffff'),mine=p&&!p.bot
  if(e.k==='come')play('doorBell');else if(e.k==='grab')play('hopCute');else if(e.k==='hand')play('tick',1)
  else if(e.k==='seat'){play('chair');if(e.m)play('coin');pay();burst(e.x,1,e.z,e.m?money:['#ffffff'],e.m?16:7,{v:3,up:4});if(e.m)ui.pop('Warna cocok!',e.x,3,e.z,'#8fe8ff')}
  else if(e.k==='order'){play('pencil');pay(2.9)}else if(e.k==='hang'){play('ticketBell');pay(2.6)}else if(e.k==='ready'){play('serviceBell');burst(e.x,1.4,e.z,['#ffffff'],8,{v:1.5,up:3,g:2,l:.8})}
  else if(e.k==='pick'||e.k==='teh')play(e.k==='teh'?'pour':'plate');else if(e.k==='serve'){play('plateDown');pay(2.7);burst(e.x,1.2,e.z,['#ffffff','#ffe9c4'],10,{v:2,up:4,g:3,l:.9})}
  else if(e.k==='bill'){play('register');pay(2.7);burst(e.x,1.1,e.z,money,22,{v:4,up:7});if(e.m>9){mood.cheer=.6;play('cheer',.35)}}
  else if(e.k==='clear'){play('dishes');pay()}else if(e.k==='wash'){play('pour');play('dishes');pay();burst(e.x-.2,1.1,e.z,['#ffffff','#8fe6f2'],12,{v:2,up:4})}
  else if(e.k==='give'){play('slurp');ui.pop('Segerrr!',e.x,2.8,e.z,'#8fe8ff');burst(e.x,1.6,e.z,['#ff4d5e','#ff9aa5'],12,{v:2,up:5,g:4})}
  else if(e.k==='stir'){if(mine){play('wokToss');burst(e.x,1.4,e.z,['#ffb02e','#ffffff'],5,{v:1.6,up:4,g:6})}}
  else if(e.k==='angry'){play('grumble');play('aww');kick.v=Math.max(kick.v,.25);ui.pop(kinds[e.v].n+' kabur!',e.x,2.8,e.z,'#ff8a7a')}
  else if(e.k==='rush'){play('whistle');play('cheer',.6);ui.banner('JAM RAMAI!','#ff7a2b');confetti(0,-2,40,6,12)}
 }
 from();heard=s.evn
}
// Framing: the whole room on a wide screen, or close around one waiter on an upright phone.
export function warungShot(s,aspect,me){
 const e=50*Math.PI/180,tan=Math.tan(20*Math.PI/180)
 // On a phone held sideways the stick sits in the lower left corner, so the queue moves in from the edge.
 if(aspect>1.15){const phone=few&&aspect>1.7,w=phone?11.4:9.7,d=Math.max(w/(tan*aspect),6.3*Math.sin(e)/tan)+1.9;const x=phone?-1.5:-.65;return [V(x,d*Math.sin(e),d*Math.cos(e)-.75),V(x,.6,-.6),40]}
 const w=Math.max(4.3,Math.min(8.6,4.1*Math.max(1,aspect/.56))),d=w/(tan*aspect),x=clamp(me?.x||0,-8.4+w,8.4-w),z=clamp((me?.z||0)*.45,-1.6,1.4);return [V(x,d*Math.sin(e),z+d*Math.cos(e)),V(x,.4,z),40]
}
