// Draws Golf Target: the holes of holes.js, golfers, balls, aim marks and one camera per person. Never changes the match.
import * as T from 'three'
import {Kit,seeded,sea,sky,slab} from './kit.js'
import * as P from './props.js'
import {crowd} from './troupe.js'
import {themes} from './worlds.js'
import {hole,slope,SEA,CUP} from './holes.js'
import {now,trace,clubs,pinDist} from './golf.js'
import {pose} from './pose.js'
import {burst,kick,mood,confetti} from './juice.js'
import {flash} from './brawl.js'
import {play,from} from './sfx.js'
import {colors} from './game.js'
const {paint}=P,TAU=Math.PI*2,V=(x,y,z)=>new T.Vector3(x,y,z),clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp,smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)},UP=V(0,1,0)
const looks={
 teluk:{cliff:'#e2b673',rim:'#fbe3a6',rough:['#3f9d45','#4bab4c'],fair:['#79cf55','#8bdc62'],green:['#a4ea78','#b4f388'],collar:'#5dbb4c',sand:['#ffeebb','#e9c983']},
 kawah:{cliff:'#5c3b4c',rim:'#7a5160',rough:['#2f6b5e','#377868'],fair:['#4fae7c','#5fbd88'],green:['#93e6a0','#a5f0b0'],collar:'#3a9170',sand:['#ffb35e','#c96a35']},
}
/* ---------- The land ---------- */
function skin(H,L){
 const {x0,x1,z0,z1}=H.box,W=x1-x0,D=z1-z0,k=Math.min(9,2048/Math.max(W,D)),e=document.createElement('canvas');e.width=Math.round(W*k);e.height=Math.round(D*k)
 const c=e.getContext('2d'),r=seeded(H.seed),X=x=>(x-x0)*k,Z=z=>(z-z0)*k;c.lineCap='round';c.lineJoin='round'
 const cap=(a,grow,f)=>{c.strokeStyle=f;c.lineWidth=Math.max(.1,(a[4]+grow)*2*k);c.beginPath();c.moveTo(X(a[0]),Z(a[1]));c.lineTo(X(a[2])+.01,Z(a[3])+.01);c.stroke()}
 const tile=(a,b,w,rot)=>{const t=document.createElement('canvas');t.width=t.height=Math.round(w*k*2);const g=t.getContext('2d'),n=t.width/2;g.fillStyle=a;g.fillRect(0,0,n*2,n*2);g.fillStyle=b;if(rot)g.fillRect(0,0,n*2,n);else{g.fillRect(0,0,n,n);g.fillRect(n,n,n,n)}return c.createPattern(t,'repeat')}
 c.fillStyle=L.cliff;c.fillRect(0,0,e.width,e.height)
 for(let i=0;i<W*D/22;i++){c.fillStyle=i%2?'#ffffff14':'#00000014';c.fillRect(r()*e.width,r()*e.height,k*(1+r()*3),k*.35)}
 for(const a of H.lands)cap(a,1.1,L.rim)
 for(const a of H.lands)cap(a,-.6,L.rough[0])
 // Tufts and flowers only where the rough is.
 c.save();c.globalCompositeOperation='source-atop';for(let i=0;i<W*D/9;i++){const x=x0+r()*W,z=z0+r()*D;if(!H.lands.some(a=>{const dx=a[2]-a[0],dz=a[3]-a[1],l=dx*dx+dz*dz,t=l?clamp(((x-a[0])*dx+(z-a[1])*dz)/l,0,1):0;return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<a[4]-1.6}))continue;c.fillStyle=i%17===0?'#fff3c9':i%23===0?'#ff9dbb':i%2?L.rough[1]:'#0000001a';c.beginPath();c.ellipse(X(x),Z(z),k*(i%17&&i%23?.5+r()*.7:.16),k*(i%17&&i%23?.3+r()*.4:.16),r()*3,0,7);c.fill()}c.restore()
 const g=H.g;c.fillStyle=L.collar;for(const a of H.fair)cap(a,1.1,L.collar);c.beginPath();c.arc(X(g.x),Z(g.z),(g.r+2.2)*k,0,7);c.fill()
 for(const a of H.fair)cap(a,0,tile(...L.fair,5,true))
 for(const [x,z,q] of H.sand){for(const [d,f] of [[.5,L.collar],[0,L.sand[1]],[-.55,L.sand[0]]]){c.fillStyle=f;c.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU,R=(q+d)*(1+.0*Math.sin(a*3));c.lineTo(X(x+Math.cos(a)*R),Z(z+Math.sin(a)*R))}c.fill()}for(let i=0;i<5;i++){c.strokeStyle=L.sand[1]+'88';c.lineWidth=k*.12;c.beginPath();c.arc(X(x),Z(z),q*k*(.2+i*.15),0,7);c.stroke()}}
 c.fillStyle=tile(...L.green,2);c.beginPath();c.arc(X(g.x),Z(g.z),g.r*k,0,7);c.fill()
 // Tee box.
 c.fillStyle=L.green[0];c.beginPath();c.roundRect(X(-6.4),Z(-2),12.8*k,5*k,k);c.fill();c.fillStyle='#ffffff';for(let i=-4;i<4;i++)c.fillRect(X(i*1.5+.35),Z(-1.35),.8*k,.14*k)
 const m=new T.CanvasTexture(e);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;return m
}
function ground(H,map){
 const {x0,x1,z0,z1}=H.box,nx=Math.ceil((x1-x0)/1.5),nz=Math.ceil((z1-z0)/1.5),p=[],u=[],ix=[]
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=lerp(x0,x1,i/nx),z=lerp(z0,z1,j/nz);p.push(x,H.height(x,z),z);u.push(i/nx,1-j/nz)}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;if(Math.max(p[a*3+1],p[b*3+1],p[c*3+1],p[d*3+1])<-5.9)continue;ix.push(a,c,b,b,c,d)}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();const o=new T.Mesh(g,new T.MeshLambertMaterial({map}));o.receiveShadow=true;return o
}
// Tiered brick tower, the building block of the gates and temples.
const tower=(k,x,y,z,w,d,h,n,c,trim)=>{for(let i=0;i<n;i++){const t=1-i/n*.42,a=h/n;k.add('box',c[i%c.length],x,y+(i+.5)*a,z,w*t,a*.86,d*t,{shade:.25});k.add('box',trim,x,y+(i+.93)*a,z,w*t+.5,a*.14,d*t+.5,{shade:.1})}}
const build={
 pohon(k,g,r,t,map){if(map==='teluk'&&(t.x*7+t.z|0)%3)P.palm(k,r,t.x,t.z,8.2*t.s,t.y-.2);else P.tree(k,r,t.x,t.z,1.55*t.s,t.y-.2,map==='kawah'?['#b5402f','#e0683a','#ffa24a']:undefined)},
 taring(k,g,r,t){const s=t.s;for(const [x,z,w,h] of [[0,0,5.6,16],[-2.3,1,3.2,9],[2.1,-.8,3,10.5]])k.add('spike',w>4?'#6b4656':'#8a5f6b',t.x+x*s,t.y+h*s/2-2,t.z+z*s,w*s,h*s+2,w*s,{ry:x+t.x,shade:.55});k.add('rock','#5c3b4c',t.x,t.y-.6,t.z,8*s,4.4*s,7.4*s,{shade:.5});for(let i=0;i<4;i++)g.add('dia','#ffb13d',t.x+Math.cos(i*1.7)*3.1*s,t.y+.5+i*.7,t.z+Math.sin(i*1.7)*3.1*s,.5*s,1.6*s,.5*s)},
 candi(k,g,r,t){const s=t.s,c=['#7f6a86','#8d7894'],y=t.y-2;k.add('box','#6d5a75',t.x,y+1.6,t.z,13*s,3.4,9.6*s);tower(k,t.x,y+3,t.z,11.4*s,8.2*s,7.4*s,3,c,'#b7a3bd');tower(k,t.x,y+3+7.4*s,t.z,6.4*s,5*s,8.4*s,4,c,'#c9b6cf');k.add('cone','#ffc531',t.x,y+4+17*s,t.z,1.5*s,3.4*s,1.5*s);for(const d of [-1,1]){k.add('box',paint.ink,t.x,y+5.4,t.z+d*4.15*s,2.6*s,3.6*s,.2);g.add('box','#ffb13d',t.x,y+5,t.z+d*4.2*s,1.7*s,2.7*s,.2);for(const e of [-1,1])tower(k,t.x+e*4.9*s,y+3+7*s,t.z+d*3.2*s,1.6*s,1.6*s,3.2*s,3,c,'#c9b6cf')}},
 gapura(k,g,r,t){for(const d of [-1,1]){tower(k,t.x+d*11,t.y-3,t.z,2.6,2.6,11,6,['#c8553d','#d96a4c'],'#ffd98a');k.add('cone','#ffc531',t.x+d*11,t.y+9,t.z,1.1,2.4,1.1)}P.bunting(k,[t.x-10.6,t.y+7.6,t.z],[t.x+10.6,t.y+7.6,t.z],18,1.6)},
 // The giant gate: an opening at the bottom, a carved guardian above.
 raksasa(k,g,r,t){k.at(t.x,t.y,t.z,0,t.s,k=>{const c=['#c8553d','#b84a36','#d96a4c'],b='#ffd98a'
  for(const d of [-1,1]){for(let i=0;i<4;i++)k.add('box',c[i%3],d*10.6,i*2.1-1,0,5.2,1.9,5.2,{shade:.2});k.add('box',b,d*10.6,6.8,0,5.9,.7,5.9)}
  k.add('box',c[1],0,10,0,26,6,5,{shade:.2});k.add('box',b,0,7.2,0,26.6,.8,5.6);k.add('box',b,0,13.2,0,27,.7,5.7);k.add('box',c[0],0,19.6,0,22.4,12.4,4.6,{shade:.25});k.add('box',b,0,26,0,23.4,.8,5.4);k.add('box',c[2],0,29,0,16,5.4,4,{shade:.25});k.add('box',b,0,31.9,0,17,.7,4.8);k.add('gable',c[1],0,34,0,14,3.6,4.4)
  for(const d of [-1,1]){tower(k,d*11.4,13.5,0,3.4,3.4,11,5,c,b);k.add('cone','#ffc531',d*11.4,25.6,0,1.4,3,1.4);k.add('cone','#ffc531',d*7,37,0,1.1,2.6,1.1)}
  for(const f of [-1,1]){const z=f*2.5;k.add('ball','#2f8f7a',0,19.4,z,11,10.4,2.6);k.add('ball','#3fb39a',0,16.6,z+f*.5,7.6,4.4,2.4);for(const d of [-1,1]){k.add('ball','#fff6e0',d*2.5,21.2,z+f*1,2.9,2.9,1.2);g.at(t.x,t.y,t.z,0,t.s,g=>g.add('ball','#ff5a2b',d*2.4,21,z+f*1.5,1.3,1.5,.7));k.add('box',paint.ink,d*2.6,23.2,z+f*1,3.4,.7,.8,{rz:-d*.3});k.add('spike','#fff6e0',d*2.3,15.4,z+f*1.7,1,2.6,1,{rx:Math.PI});k.add('dia','#ffc531',d*6.2,20,z,2.4,6.4,1,{rz:-d*.4})}
   k.add('box','#7a2230',0,16.4,z+f*1.7,5,1.1,.5);for(let i=-2;i<=2;i++)k.add('box','#fff6e0',i*.95,16.8,z+f*1.9,.7,.6,.3);k.add('dia','#ffc531',0,25.4,z,5,3.6,1.2);k.add('ball','#f0483e',0,25,z+f*.6,1.3,1.3,.6);k.add('ball','#2f8f7a',0,19,z+f*1.4,1.9,1.5,1.2)}
  for(const d of [-1,1])g.at(t.x,t.y,t.z,0,t.s,g=>g.add('ball','#ffd87a',d*7.4,5.4,2.4,1.2))})},
 balon(){},
}
const cache=new Map
export function links(map,no){
 const key=map+no;if(cache.has(key))return cache.get(key)
 const H=hole(map,no),L=looks[map],th=themes[map],spec={...th,fog:[th.fog[0],map==='kawah'?90:120,map==='kawah'?330:380]},root=new T.Group,front=new T.Group,ticks=[],r=seeded(H.seed*31+5),k=new Kit,g=new Kit(true);root.add(front);const dome=sky(root,spec.sky)
 root.add(ground(H,skin(H,L)))
 const mid=[(H.box.x0+H.box.x1)/2,(H.box.z0+H.box.z1)/2],far=Math.max(H.box.x1-H.box.x0,H.box.z1-H.box.z0)/2
 const water=map==='kawah'?sea(root,{y:SEA,deep:'#c22d16',shallow:'#ff7a1e',foam:'#ffe27a',fog:'#d8583f',scale:.05,line:.9,far:300}):sea(root,{y:SEA,shallow:'#3fe0d4',deep:'#0f8fd0',fog:'#dcf5ff',scale:.07,line:.5,far:330});water.position.x=mid[0];water.position.z=mid[1];if(water.material.uniforms)water.scale.setScalar(1.25)
 for(const t of H.things)t.k==='balon'?ticks.push(P.balloon(root,t.x,26,t.z,2.6),P.balloon(root,t.x+90,34,t.z-60,2.2,paint.blue,paint.yellow)):build[t.k](k,g,r,t,map)
 // Tee dressing.
 const ty=H.height(0,3);for(const d of [-1,1]){k.at(d*7.6,ty,1,-d*.35,1,k=>{k.add('box',paint.wood,0,.45,0,.4,.9,2.2);k.add('box',paint.yellow,0,.95,0,.6,.14,2.5)});k.add('ball',d>0?paint.blue:paint.red,d*6.9,ty+.3,-1.3,.55);P.umbul(k,d*9.4,-1,d>0?paint.teal:paint.red,6,ty,d>0?0:Math.PI)}
 k.at(-8.8,ty,4.4,.6,1,k=>{for(const x of [-.9,.9])k.add('box',paint.woodDark,x,1,0,.16,2.2,.16);k.add('box',paint.wood,0,1.9,0,2.6,1.4,.16);k.add('box',paint.cream,0,1.9,.09,2.3,1.1,.05);for(let i=0;i<=no;i++)k.add('ball',paint.red,(i-no/2)*.55,1.9,.15,.36,.36,.08)})
 // Spectators behind the green, seats for the mood.
 const seats=[];for(let i=0;i<11;i++){const w=H.way.at(-1)||[0,0],a=Math.atan2(H.g.x-w[0],H.g.z-w[1])+(i-5)*.17,R=H.g.r+4.6+(i%2)*1.3,x=H.g.x+Math.sin(a)*R,z=H.g.z+Math.cos(a)*R;if(H.lie(x,z)==='rough'&&H.height(x,z)>0&&!H.things.some(t=>Math.hypot(t.x-x,t.z-z)<3))seats.push({x,y:H.height(x,z),z,ry:Math.atan2(x-H.px,z-H.pz)})}
 if(seats.length){const c=crowd(root,seats.map(q=>({...q,ry:q.ry-Math.PI})),H.seed,1.15);ticks.push((t,dt,s)=>c(t,s.cheer))}
 for(let i=0;i<26;i++){const a=H.lands[i%H.lands.length],u=r(),e=r()*TAU,x=lerp(a[0],a[2],u)+Math.cos(e)*(a[4]+3.2),z=lerp(a[1],a[3],u)+Math.sin(e)*(a[4]+3.2),y=H.height(x,z);if(y<-3||y>1.5||H.lie(x,z)==='fair'||Math.hypot(x,z)<14)continue;map==='kawah'?k.add('spike','#7a5160',x,y+.6,z,2+r()*2,3+r()*4,2+r()*2,{ry:e,shade:.5}):P.rocks(k,r,x,z,1+r(),y-.3)}
 // Far scenery all around.
 const f=new Kit,fg=new Kit(true),R=far+70;for(let i=0;i<16;i++){const a=i/16*TAU+r()*.2,q=R+60+r()*70,x=mid[0]+Math.cos(a)*q,z=mid[1]+Math.sin(a)*q*1.1;map==='kawah'?f.add('spike',i%2?'#5a3146':'#74405a',x,12,z,56+r()*40,70+r()*50,50+r()*30,{shade:.35,ry:a}):P.hill(f,r,x,z,50+r()*46,14+r()*17,-1.6)}
 if(map==='teluk'){for(let i=0;i<6;i++){const a=i*1.05+.5,q=far+24+r()*26,x=mid[0]+Math.cos(a)*q*.85,z=mid[1]+Math.sin(a)*q;if(H.height(x,z)>-5)continue;i%3===2?P.boat(f,r,x,z,a,2,-1.5,i%2?paint.red:paint.yellow):P.pinisi(f,r,x,z,a,1.7,-1.6)}ticks.push(P.clouds(root,r,[[-60,56,mid[1]-190,7],[20,64,mid[1]-210,8],[90,52,mid[1]-170,6],[130,60,mid[1],7],[-130,58,mid[1]+30,7]]))}
 else{f.add('spike','#5a3146',mid[0]+10,30,mid[1]-far-150,190,130,110,{shade:.25});fg.add('cyl','#ffb02e',mid[0]+10,94,mid[1]-far-150,22,2,14);const n=70,em=new Kit(true);em.add('dia','#ffc04a',0,0,0,.42);const im=new T.InstancedMesh(em.geometry(),new T.MeshBasicMaterial({vertexColors:true,fog:false}),n),d=new T.Object3D,seed=Array.from({length:n},()=>[H.box.x0-20+r()*(H.box.x1-H.box.x0+40),r()*22,H.box.z0+r()*(H.box.z1-H.box.z0),1+r()*1.8]);im.frustumCulled=false;root.add(im);ticks.push(t=>{seed.forEach(([x,o,z,v],i)=>{const y=(o+t*v)%22;d.position.set(x+Math.sin(t+o)*1.4,y-1.5,z);d.rotation.set(t+o,t*v,0);d.scale.setScalar(1-y/22);d.updateMatrix();im.setMatrixAt(i,d.matrix)});im.instanceMatrix.needsUpdate=true})}
 k.mesh(root);if(g.p.length)g.mesh(root);const fm=f.mesh(root,false);fm.receiveShadow=false;if(fg.p.length)fg.mesh(root)
 // Cup and flag.
 const py=H.height(H.px,H.pz),cup=new T.Mesh(new T.CircleGeometry(CUP,28),new T.MeshBasicMaterial({color:'#1c2340'})),n=V(-H.g.sx,1,-H.g.sz).normalize();cup.quaternion.setFromUnitVectors(V(0,0,1),n);cup.position.set(H.px,py+.03,H.pz);root.add(cup);const rim=new T.Mesh(new T.RingGeometry(CUP,CUP+.09,28),new T.MeshBasicMaterial({color:'#ffffff'}));rim.quaternion.copy(cup.quaternion);rim.position.copy(cup.position);rim.position.y+=.005;root.add(rim)
 const pk=new Kit;pk.add('cyl',paint.cream,0,2.6,0,.13,5.4);pk.add('ball',paint.yellow,0,5.4,0,.34);pk.mesh(root).position.set(H.px,py-.1,H.pz)
 const cloth=new T.Mesh(new T.PlaneGeometry(2.6,1.5,10,1),new T.MeshBasicMaterial({color:map==='kawah'?'#ffd23f':'#f0383e',side:T.DoubleSide}));cloth.geometry.translate(1.3,0,0);const base=cloth.geometry.attributes.position.array.slice();cloth.position.set(H.px,py+4.35,H.pz);root.add(cloth)
 ticks.push((t,dt,s)=>{const q=cloth.geometry.attributes.position;for(let i=0;i<q.count;i++){const x=base[i*3];q.setXYZ(i,x,base[i*3+1]*(1-x*.24),Math.sin(t*7-x*3)*.17*x)}q.needsUpdate=true;const G=s.state;if(G?.wx!=null)cloth.rotation.y=Math.atan2(-G.wz,G.wx)})
 const w={root,front,spec,dome,H,tick(t,dt,s){for(const f of ticks)f(t,dt,s)}};cache.set(key,w)
 if(cache.size>3){const [old,o]=cache.entries().next().value;cache.delete(old);o.root.traverse(x=>{if(x.userData.troupe)x.dispose();else if(x.isMesh){x.geometry.dispose();if(x.material.map&&x.material.map.isCanvasTexture&&x.geometry.index)x.material.map.dispose()}})}
 return w
}
/* ---------- Golfers and balls ---------- */
const memo=new Map,mind=p=>{let m=memo.get(p.id);if(!m){m={tail:[],key:'',path:null};memo.set(p.id,m);if(memo.size>16)memo.delete(memo.keys().next().value)}return m}
// Things only one pane may see, and name tags that keep their size.
export const only=[],labels=[]
const mine=(i,o)=>{only.push({i,o});return o}
const tails=[['#ffffff','#d9f2ff'],['#ffb02e','#fff0a8'],['#ff4a2b','#ffc531'],['#35e0cf','#c8fff4'],['#a56bff','#f0dcff']]
export function golfers(K,s,t,dt,views){
 only.length=labels.length=0;const H=now(s),{put,ring,disc,model,tag,actor,dynamic,colors}=K
 for(const p of s.p){
  const o=actor(p,p.i,true),{a,b,skin,blob}=o,c=colors[p.i],m=mind(p),dir=p.lefty?-1:1,view=views.includes(p.i)
  let q={...p,action:p.action,power:p.power||.8},g=14
  if(p.st==='bar'){const u=p.dir>0?smooth(p.q*2.4):1;q.action=p.span*(1-.119*u)}
  else if(p.st==='fly')q.action=Math.max(p.action,p.span*.46)
  if(p.st==='done'){
   // Finished golfers gather round the hole.
   const e=p.i*1.5+.6,x=H.px+Math.cos(e)*3.4,z=H.pz+Math.sin(e)*3.4,good=/HOLE|ALB|EAG|BIR|PAR/.test(p.term);a.position.set(x,H.height(x,z),z);q=pose({beat:t+p.i},good?20:24);b.rotation.set(0,Math.atan2(x-H.px,z-H.pz),0);b.position.y=q.jump
  }else{q=pose(q,g);a.position.set(p.x,p.y,p.z);b.rotation.set(0,p.h-Math.PI/2*dir,0);b.position.y=.02;
   const arm=new T.Group,grip=new T.Group;arm.position.copy(a.position);arm.rotation.y=b.rotation.y;grip.position.copy(q.palm);grip.quaternion.setFromUnitVectors(UP,q.shaft);arm.add(grip);dynamic.add(arm);model('club',0,0,0,1,grip)
   if(p.st==='swing'||p.st==='fly'&&p.action>p.span*.5)for(let i=0;i<5;i++){const n=put('ball',p.grade===2?'#ffe27a':'#ffffff',0,0,0,.24-i*.035,undefined,undefined,.5-i*.09);n.position.copy(q.palm).addScaledVector(q.shaft,1.1);n.position.x+=q.side*i*.14;arm.add(n)}}
  a.scale.setScalar(1);blob.visible=true;blob.scale.setScalar(1);skin?.(t+p.i*.4,false,q)
  const n=tag(p.bot?'CPU':(p.name||'P'+(p.i+1)),c);n.position.set(a.position.x,a.position.y+2.75,a.position.z);dynamic.add(n);labels.push({i:p.i,o:n,x:n.position.x,z:n.position.z,k:1,near:2})
  if(p.st!=='done'){const e=disc(c,a.position.x,a.position.y+.05,a.position.z,1.3,.4);e.renderOrder=1}
  /* The ball and its tail */
  const f=p.b,x=f?f.x:p.bx,y=f?f.y:p.by,z=f?f.z:p.bz
  if(p.st==='done'||p.st==='wet'){m.tail.length=0}
  else{
   const big=f?.42:.3;const e=model('golf',x,y+big/2,z,big);if(f)e.rotation.set(t*9,0,t*7);const gy=H.height(x,z);if(gy>SEA)disc('#0f1a30',x,gy+.05,z,big*(f&&f.air?1.7:1.15),.35)
   if(f&&(f.air||p.used===2)){m.tail.unshift([x,y+big/2,z]);if(m.tail.length>30)m.tail.pop()}else if(m.tail.length)m.tail.pop()
   const [c1,c2]=p.grade===2&&!p.used?['#ffd23f','#fff6c8']:tails[p.used||0];m.tail.forEach(([a,b,c],i)=>{if(i%2)return;const u=1-i/30;put('ball',i%4?c1:c2,a,b,c,(p.used?.62:.4)*u+.04,undefined,undefined,.62*u)})
   if(p.used===2&&f?.air)for(let i=0;i<3;i++)put('dia',i?'#ffb02e':'#ff4a2b',x+Math.sin(t*30+i*2)*.18,y+.7+i*.45,z+Math.cos(t*26+i)*.18,.9-i*.22,1.5,.9-i*.22,.75)
   if(!view||p.bot){const h=put('dia',c,x,y+1.15+Math.sin(t*4+p.i)*.12,z,.42,.6,.42);h.visible=!!f}
  }
  if(!view)continue
  /* Marks for the one who aims */
  const aiming=(p.st==='aim'||p.st==='bar')&&s.phase==='play'&&s.t>-.3,d=pinDist(H,p),putt=p.club===6
  if(aiming){
   const pw=p.want??1,key=[p.h.toFixed(3),p.club,p.sh,p.sx,p.sz,p.bx.toFixed(1),p.bz.toFixed(1),pw,s.no].join();if(m.key!==key){m.key=key;const trail=[];const r=trace(H,p,pw,{trail});m.path={trail,land:r.land,end:[r.x,r.y,r.z],r:r.r}}
   const {trail,land,end}=m.path,step=putt?1:2,last=putt?Math.ceil(trail.length*.62):trail.length
   trail.forEach(([a,b,c],i)=>{if(i%step||i>=last)return;const l=Math.hypot(a-p.bx,c-p.bz);if(!putt&&l<9||land&&!putt&&Math.hypot(land[0]-p.bx,land[1]-p.bz)<l)return;mine(p.i,put('ball',putt?'#ffffff':i%4?'#ffffff':'#ff7a2b',a,b+(putt?.08:.1),c,putt?.13:.17+l*.0056,undefined,undefined,.95))})
   if(land&&!putt){const wet=m.path.r==='water',[lx,lz]=land,ly=Math.max(SEA,H.height(lx,lz))+.12,w=2.4+Math.hypot(lx-p.bx,lz-p.bz)*.016;for(const [q,o] of [[w,.95],[w*.5,.8]])mine(p.i,ring(wet?'#ff5a4a':'#ffe27a',lx,ly,lz,q*(1+.06*Math.sin(t*5)),o));mine(p.i,put('ball',wet?'#ff5a4a':'#ffe27a',lx,ly+w*.8,lz,.09*w,1.6*w,.09*w,.65))
    const ex=end[0],ez=end[2];if(!wet&&Math.hypot(ex-lx,ez-lz)>2)mine(p.i,ring('#ffffff',ex,Math.max(SEA,H.height(ex,ez))+.1,ez,w*.4,.8))}
   if(putt||p.lie==='green'){
    // Dots that drift downhill: longer drift, steeper green.
    const sx=H.g.sx,sz=H.g.sz,k=(t*.55)%1;for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){const gx=H.px+i*1.9,gz=H.pz+j*1.9;if(Math.hypot(gx-H.g.x,gz-H.g.z)>H.g.r-1||Math.hypot(gx-H.px,gz-H.pz)>10.5)continue;const x=gx-sx*k*46,z=gz-sz*k*46;mine(p.i,put('box','#2c7be5',x,H.height(x,z)+.06,z,.16,.04,.16,.75*Math.sin(k*Math.PI)))}
   }
  }
  if(d>2.4&&p.st!=='done'){const n=tag(Math.round(d)+' m','#26305e');n.position.set(H.px,H.height(H.px,H.pz)+6.6,H.pz);dynamic.add(n);mine(p.i,n);labels.push({o:n,x:H.px,z:H.pz,k:1.15,near:0,i:-1})}
 }
}
/* ---------- Sounds and sparks ---------- */
let heard=0,match=''
export function golfReact(s,near,round){
 const id=round+'/'+s.p.length;if(match!==id||s.evn<heard){match=id;heard=s.evn;return}
 for(const e of s.ev){
  if(e.n<=heard)continue
  const {k,x,y,z,v}=e,p=s.p[e.i],c=colors[e.i]||'#fff',me=near.includes(e.i),m=(n,a)=>{if(!me)from(x,y,z);play(n,a);from()}
  if(k==='bar'||k==='club'){if(me)m('tap')}else if(k==='power'){if(me)m('tick',1)}else if(k==='shot'||k==='spin'){if(me)m('pick')}else if(k==='empty'){if(me)m('hurt')}
  else if(k==='pangya'){m('pangya',v);flash('star',x,y+.6,z,.8,me?5:3,.3,{c:'#ffe27a',add:true});flash('halo',x,y+.3,z,.4,me?7:4,.45,{c:'#ffd23f',add:true});burst(x,y+.4,z,['#ffe27a','#ffffff','#ff7da0','#8fe8ff'],me?26:10,{v:6,up:7,g:9,l:.7})}
  else if(k==='hit'){m(p?.club===6?'putt':'drive',e.p);if(p?.club!==6){burst(x,y+.1,z,p?.lie==='pasir'?['#ffeebb','#e9c983']:['#8bdc62','#4bab4c','#c98a50'],10,{v:3,up:4,size:.13});if(me)kick.v=Math.max(kick.v,.25)}if(v&&me)play(v===2?'rocketLaunch':'powerUp')}
  else if(k==='bounce'){m('turf');if(v==='pasir')burst(x,y+.1,z,['#ffeebb','#e9c983','#fff6dc'],18,{v:3,up:6,size:.2});else burst(x,y+.1,z,['#ffffff','#a4ea78'],4,{v:2,up:2,size:.1})}
  else if(k==='boom'){m('bomb');if(me)kick.v=Math.max(kick.v,.8);flash('halo',x,y+.2,z,.5,9,.45,{c:'#ffb02e',add:true,flat:true});burst(x,y+.3,z,['#ff4a2b','#ffc531','#ffffff'],30,{v:8,up:9,size:.26})}
  else if(k==='tree'){m('leaves');burst(x,y,z,['#4bab4c','#86d355','#a37145'],14,{v:3,up:3})}
  else if(k==='water'){m(s.map==='kawah'?'sizzle':'splash');if(me)play('aww');burst(x,y+.1,z,s.map==='kawah'?['#ffe27a','#ff8a2b','#ff5a2b']:['#ffffff','#bff4ff','#5fe0ea'],30,{v:4,up:10,size:.3})}
  else if(k==='cup'){play(me?'cupin':'coin');if(v<0||e.j===1){play('cheer',me?1:.4);mood.cheer=1}confetti(x,z,v<0?46:16,y+4,5);flash('halo',x,y+.3,z,.4,6,.5,{c,add:true})}
  else if(k==='pick')m('aww');else if(k==='hole')play('go');else if(k==='end')play('bell')
 }
 heard=s.evn
}
/* ---------- Cameras ---------- */
const cams=new Map
export function golfCam(s,p,aspect,dt,snap,calm){
 const H=now(s),tall=aspect<.85,f=[-Math.sin(p.h),-Math.cos(p.h)],r=[-f[1],f[0]],putt=p.lie==='green'||p.club===6
 let c=cams.get(p.id),E,A,rate=5,ar=6,fov=clamp(2*Math.atan(.56/Math.max(.55,Math.min(1.4,aspect))**.75)*180/Math.PI,46,72)
 const Y=(x,z)=>Math.max(SEA,H.height(x,z)),intro=s.phase==='intro'?1-s.pt/2.8:s.t<0&&s.no===0?(s.t+3)/2.9:1
 const behind=()=>{const back=putt?tall?6:5.2:tall?8.6:7,up=putt?2.8:tall?3.9:3.3,side=putt?.9:1.15;E=V(p.bx-f[0]*back+r[0]*side,p.by+up,p.bz-f[1]*back+r[1]*side);A=V(p.bx+f[0]*(putt?6:26)+r[0]*side*.4,p.by+(putt?-.9:tall?-3.4:-.6),p.bz+f[1]*(putt?6:26)+r[1]*side*.4)}
 if(p.st==='done'||s.phase==='end'){const a=s.t*.22+p.i,R=tall?12:9.5;E=V(H.px+Math.cos(a)*R,Y(H.px,H.pz)+4.2,H.pz+Math.sin(a)*R);A=V(H.px,Y(H.px,H.pz)+1.3,H.pz);rate=2.2;ar=3}
 else if(p.b||p.st==='wet'||p.st==='rest'){
  const b=p.b,x=b?b.x:c?.bx??p.bx,z=b?b.z:c?.bz??p.bz,y=b?b.y:Y(x,z);const d=b?[b.dx,b.dz]:c?.d||f,fast=b?.air?1:0,low=b&&!b.air,back=low?6.5:10+clamp(y*.12,0,6)
  E=V(x-d[0]*back+r[0]*2,Math.max(y+(low?2.9:3.4),Y(x-d[0]*back,z-d[1]*back)+2.2),z-d[1]*back+r[1]*2);A=V(x+d[0]*3,y+.4,z+d[1]*3);rate=p.b?.t<.35?1.2:low?3.4:4.4;ar=p.b?.t<.35?5:11;if(c&&b){c.bx=b.x;c.bz=b.z;c.d=d}
 }else behind()
 E.y=Math.max(E.y,Y(E.x,E.z)+1.1)
 if(!c||snap){c={e:E.clone(),a:A.clone(),h:0};cams.set(p.id,c);if(cams.size>16)cams.delete(cams.keys().next().value)}
 if(intro<1&&!calm){
  // From the flag back to the tee.
  const u=smooth(intro),pts=[[H.px,H.pz],...[...H.way].reverse(),[p.bx-f[0]*4,p.bz-f[1]*4]],len=[0];for(let i=1;i<pts.length;i++)len.push(len[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))
  // Flies backwards along the hole, always looking up it towards the flag.
  const at=d=>{d=clamp(d,0,len.at(-1));let i=1;while(i<pts.length-1&&d>len[i])i++;const w=(d-len[i-1])/(len[i]-len[i-1]||1);return [lerp(pts[i-1][0],pts[i][0],w),lerp(pts[i-1][1],pts[i][1],w)]},D=len.at(-1),d=17+u*(D-13),[x,z]=at(d),[ax,az]=at(d-34),h=6+Math.sin(Math.PI*u)*D*.07,e=V(x,Math.max(1,Y(x,z))+h,z),a=V(ax,Math.max(Y(ax,az),0)+1.5,az)
  const k=smooth((u-.82)/.18);c.e.copy(e).lerp(E,k);c.a.copy(a).lerp(A,k)
 }else{const far=c.e.distanceTo(E),jump=p.st==='aim'&&far>14;if(jump){c.e.copy(E);c.a.copy(A)}c.e.lerp(E,1-Math.exp(-dt*rate));c.a.lerp(A,1-Math.exp(-dt*ar))}
 return {eye:c.e.clone(),aim:c.a.clone(),fov}
}
export const golfCrew=s=>{const l=s.p.filter(p=>!p.bot).map(p=>p.i);return l.length?l:[s.p.reduce((a,p)=>p.score>a.score?p:a).i]}
