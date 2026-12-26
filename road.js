// Builds the circuits of tracks.js: tarmac, kerbs, rails, ramps, and the island, volcano or city around them.
import * as T from 'three'
import {Kit,seeded,sea,sky,slab,lit} from './kit.js'
import * as P from './props.js'
import {crowd} from './troupe.js'
import {themes} from './worlds.js'
import {track,at,place,ahead} from './tracks.js'
import {thing} from './models.js'
const {paint}=P,TAU=Math.PI*2,V=(x,y,z)=>new T.Vector3(x,y,z)
const looks={
 pantai:{road:'#5a648f',dot:'#8a94bd',kerb:['#f0483e','#fff6e0'],rail:'#ffc531',post:'#fff6e0',skirt:'#d9a866',under:'#c98f63'},
 kawah:{road:'#54405f',dot:'#8a6a86',kerb:['#ffb02e','#fff0d0'],rail:'#ff7a2b',post:'#ffd98a',skirt:'#6b3f58',under:'#4a2b46'},
 kota:{road:'#454a80',dot:'#7a80bd',kerb:['#ff5d8a','#fff6e0'],rail:'#35e0cf',post:'#fff6e0',skirt:'#8a6f9c',under:'#5b4880'},
}
const a=new T.Vector3,b=new T.Vector3,n=new T.Vector3,col=new T.Color
// Four corners in order around the face; it is turned towards `to`.
function quad(k,p,q,r,s,c,to,shade=1){
 n.crossVectors(a.subVectors(q,p),b.subVectors(s,p)).normalize();if(n.dot(to)<0){[q,s]=[s,q];n.negate()}
 col.set(c).multiplyScalar(shade);for(const v of [p,q,r,p,r,s]){k.p.push(v.x,v.y,v.z);k.n.push(n.x,n.y,n.z);k.c.push(col.r,col.g,col.b)}
}
const UP=V(0,1,0),DOWN=V(0,-1,0)
function tarmac(L){
 const e=document.createElement('canvas');e.width=256;e.height=256;const c=e.getContext('2d'),r=seeded(5);c.fillStyle=L.road;c.fillRect(0,0,256,256)
 for(let i=0;i<2600;i++){c.fillStyle=i%2?L.dot+'55':'#0000001c';c.fillRect(r()*256,r()*256,1+r()*3,1+r()*3)}
 for(const x of [70,110,146,186]){c.fillStyle='#00000012';c.fillRect(x-9,0,18,256)}
 c.fillStyle='#fff6e0';c.fillRect(8,0,7,256);c.fillRect(241,0,7,256);c.fillRect(125,24,6,104)
 const m=new T.CanvasTexture(e);m.colorSpace=T.SRGBColorSpace;m.wrapT=T.RepeatWrapping;m.anisotropy=8;return new T.MeshLambertMaterial({map:m})
}
export const top=(m,s)=>{let y=at(m,s).y;for(const r of m.ramps){const e=ahead(m,s,r.s);if(e<=.001&&e>-r.len)y+=r.h*(1+Math.min(0,e)/r.len)**1.35}return y}
const cache=new Map
export function circuit(name){
 if(cache.has(name))return cache.get(name)
 const m=track(name),L=looks[name],spec={...themes[name],fog:[themes[name].fog[0],70,260]},root=new T.Group,front=new T.Group,ticks=[],r=seeded(name.length*17+4)
 root.add(front);const dome=sky(root,spec.sky),PARTS=9,kits=Array.from({length:PARTS},()=>new Kit),glows=Array.from({length:PARTS},()=>new Kit(true)),part=s=>Math.min(PARTS-1,Math.floor(((s%m.n)+m.n)%m.n/m.n*PARTS))
 const P3=(s,d,up=0)=>{const q=place(m,s,d);return V(q.x,top(m,s)+up,q.z)},gap=i=>m.ramps.some(q=>{const e=ahead(m,i,q.s);return e>=0&&e<q.gap})
 /* The road itself */
 const roads=Array.from({length:PARTS},()=>({p:[],u:[]}))
 for(let i=0;i<m.n;i++){
  if(gap(i))continue
  const k=kits[part(i)],g=glows[part(i)],R=roads[part(i)],j=i+1,w0=at(m,i).w/2,w1=at(m,j).w/2,q=at(m,i),out=V(-q.tz,0,q.tx)
  const A=P3(i,-w0,.02),B=P3(i,w0,.02),C=P3(j,w1,.02),D=P3(j,-w1,.02);for(const [v,x,y] of [[A,0,i],[B,1,i],[C,1,j],[A,0,i],[C,1,j],[D,0,j]]){R.p.push(v.x,v.y,v.z);R.u.push(x,y/8)}
  const lift=m.ramps.find(q=>{const e=ahead(m,i,q.s);return e<0&&e>=-q.len});if(lift)for(let z=0;z<4;z++){const f=(z+.5)/4*2-1,d=f*w0,h=w0/4*.55,b=.55;quad(k,P3(i,d-h,.05),P3(i,d+h,.05),P3(i+b,d+h,.05),P3(i+b,d-h,.05),z%2?'#ffc531':'#ff7a2b',UP)}
  for(const s of [-1,1]){
   const kind=s<0?m.L[i]:m.R[i],c=L.kerb[(i>>1)%2],e0=s*w0,e1=s*w1,o0=s*(w0+.7),o1=s*(w1+.7),to=out.clone().multiplyScalar(s),deep=name==='pantai'?0:1.15
   quad(k,P3(i,e0,.12),P3(i,o0,.12),P3(j,o1,.12),P3(j,e1,.12),c,UP);quad(k,P3(i,e0,0),P3(i,e0,.12),P3(j,e1,.12),P3(j,e1,0),c,to.clone().negate(),.8)
   if(deep){quad(k,P3(i,o0,.12),P3(j,o1,.12),P3(j,o1,-deep),P3(i,o0,-deep),L.skirt,to);quad(k,P3(i,o0,-.35),P3(j,o1,-.35),P3(j,s*(w1+.72),-.55),P3(i,s*(w0+.72),-.55),L.kerb[0],to)}
   else{const y=q.y,b0=P3(i,s*(w0+.9+y*1.1)),b1=P3(j,s*(w1+.9+y*1.1));b0.y=b1.y=-.16;quad(k,P3(i,o0,.12),P3(j,o1,.12),b1,b0,y>.2?L.under:L.skirt,to.clone().setY(.4),y>.2?.96+.08*(i%3):1)}
   if(kind==='rail'){
    if(i%3===0)k.beam(L.post,P3(i,s*(w0+.45),0).toArray(),P3(i,s*(w0+.45),1).toArray(),.17)
    for(const [y,h] of [[.42,.2],[.82,.24]])for(const f of [-1,1]){const d=.45+f*.05;quad(k,P3(i,s*(w0+d),y),P3(j,s*(w1+d),y),P3(j,s*(w1+d),y+h),P3(i,s*(w0+d),y+h),y>.5?L.rail:L.kerb[1],to.clone().multiplyScalar(f))}
    quad(k,P3(i,s*(w0+.39),1.06),P3(i,s*(w0+.51),1.06),P3(j,s*(w1+.51),1.06),P3(j,s*(w1+.39),1.06),L.rail,UP)
   }else if(kind==='drop'&&i%2)quad(g,P3(i,s*(w0+.12),.13),P3(i,s*(w0+.58),.13),P3(j,s*(w1+.58),.13),P3(j,s*(w1+.12),.13),'#ff5a3a',UP)
  }
  if(name!=='pantai')quad(k,P3(i,-w0-.7,-1.15),P3(i,w0+.7,-1.15),P3(j,w1+.7,-1.15),P3(j,-w1-.7,-1.15),L.under,DOWN,.8)
  // Arrow boards on the outside of tight bends.
  if(i%7===0&&Math.abs(m.K[i])>.045){const s=m.K[i]>0?1:-1,kind=s<0?m.L[i]:m.R[i];if(kind!=='drop'){const d=s*(w0+(kind==='open'?7.6:1.5)),o=place(m,i,d),y=kind==='open'?-.1:q.y-.2;k.at(o.x,y,o.z,Math.atan2(-q.tx,-q.tz),1,k=>{for(const x of [-.7,.7])k.add('box',paint.ink,x,.8,0,.12,1.8,.12);k.add('box','#ffc531',0,1.7,0,2.2,1.1,.12);for(const x of [-.45,.25])for(const f of [-1,1])k.add('box',paint.ink,x+.1,1.7+f*.2,.08,.62,.17,.04,{rz:f*s*.7,shade:0})})}}
 }
 for(const q of m.ramps){
  // Faces of the lip and of the landing.
  for(const [s,f] of [[q.s,1],[q.s+q.gap,-1]]){const c=at(m,s),w=c.w/2+.7,k=kits[part(s)],y0=f>0?q.h:0,p=(d,h)=>{const o=place(m,s,d);return V(o.x,c.y+y0*(h>=0?1:0)+h,o.z)};quad(k,p(-w,.12),p(w,.12),p(w,-1.6),p(-w,-1.6),L.skirt,V(c.tx*f,0,c.tz*f),.8);quad(glows[part(s)],p(-w,.1),p(w,.1),p(w,-.02).setY(c.y+y0-.12),p(-w,-.02).setY(c.y+y0-.12),f>0?'#ffe27a':'#7dffb0',V(c.tx*f,0,c.tz*f))}
  for(const s of [-1,1]){const w=at(m,q.s).w/2+1.1,o=place(m,q.s-q.len*.6,s*w);P.umbul(kits[part(q.s)],o.x,o.z,s<0?paint.red:paint.teal,4.6,o.y-.2,Math.atan2(-o.tx,-o.tz))}
 }
 for(const q of m.kicks){const k=kits[part(q.s)],N=5,Y=i=>q.h*(i/N)**1.35+.03,p=(i,d,y)=>{const o=place(m,q.s-q.len+i*q.len/N,q.d+d*q.w/2);return V(o.x,at(m,q.s-q.len+i).y+y,o.z)},c=at(m,q.s)
  for(let i=0;i<N;i++){quad(k,p(i,-1,Y(i)),p(i,1,Y(i)),p(i+1,1,Y(i+1)),p(i+1,-1,Y(i+1)),i%2?'#ffc531':'#ff7a2b',UP);for(const d of [-1,1])quad(k,p(i,d,0),p(i,d,Y(i)),p(i+1,d,Y(i+1)),p(i+1,d,0),'#fff3d6',V(-c.tz*d,0,c.tx*d))}
  quad(k,p(N,-1,0),p(N,1,0),p(N,1,Y(N)),p(N,-1,Y(N)),'#b9553a',V(c.tx,0,c.tz))}
 // Start line, gate and grid.
 {const k=kits[0],g=glows[0],w=at(m,0).w/2;for(let x=0;x<14;x++)for(let z=0;z<3;z++){const d=-w+.4+x*(w*2-.8)/14,e=(w*2-.8)/14;quad(k,P3(z*.7,d,.04),P3(z*.7,d+e,.04),P3(z*.7+.7,d+e,.04),P3(z*.7+.7,d,.04),(x+z)%2?'#26305e':'#fff6e0',UP)}
  for(let j=0;j<8;j++){const s=-3.6-Math.floor(j/2)*4.4-(j%2)*1.6,d=j%2?2.7:-2.7;quad(k,P3(s,d-1.1,.04),P3(s,d+1.1,.04),P3(s+.18,d+1.1,.04),P3(s+.18,d-1.1,.04),'#fff6e0',UP);for(const f of [-1,1])quad(k,P3(s-1.3,d+f*1.1-.08,.04),P3(s-1.3,d+f*1.1+.08,.04),P3(s,d+f*1.1+.08,.04),P3(s,d+f*1.1-.08,.04),'#fff6e0',UP)}
  const q=at(m,1);k.at(q.x,q.y,q.z,Math.atan2(-q.tx,-q.tz),1,k=>{for(const d of [-1,1]){k.add('cyl',paint.cream,d*(w+1.5),3.2,0,.5,6.6);for(let i=0;i<5;i++)k.add('cyl',paint.red,d*(w+1.5),.6+i*1.4,0,.54,.6);k.add('ball',paint.yellow,d*(w+1.5),6.7,0,.9)}
   k.add('box',paint.red,0,5.7,0,w*2+3,1.5,.4);for(const y of [4.86,6.54])k.add('box',paint.yellow,0,y,0,w*2+3.2,.16,.5);for(let i=0;i<22;i++)for(let j=0;j<3;j++)for(const f of [-1,1])if((i+j)%2&&Math.abs(i-10.5)>5)k.add('box',paint.cream,(i-10.5)*.7,5.26+j*.44,f*.21,.7,.44,.03,{shade:0})
   for(const x of [-2.4,-.8,.8,2.4])for(const f of [-1,1]){k.add('dia',paint.yellow,x,5.7,f*.22,1.1,1.1,.12,{shade:0});k.add('ball',paint.cream,x,5.7,f*.24,.44,.44,.1,{shade:0})}})}
 // Boost pads glow and pulse together.
 const pulse=new Kit(true),lane=new T.MeshBasicMaterial({vertexColors:true});for(const p of m.pads){const k=kits[part(p.s)];quad(k,P3(p.s-p.len/2,p.d-p.w/2,.045),P3(p.s-p.len/2,p.d+p.w/2,.045),P3(p.s+p.len/2,p.d+p.w/2,.045),P3(p.s+p.len/2,p.d-p.w/2,.045),'#1c2a55',UP);for(let i=0;i<3;i++)for(const f of [-1,1]){const s=p.s-p.len/2+.5+i*1.3;quad(pulse,P3(s,p.d+f*(p.w/2-.25),.07),P3(s+.75,p.d+f*(p.w/2-.25),.07),P3(s+1.45,p.d,.07),P3(s+.7,p.d,.07),'#4dffa6',UP)}}
 const pm=new T.Mesh(pulse.geometry(),lane);root.add(pm);ticks.push(t=>lane.color.setScalar(.8+.35*Math.sin(t*9)))
 const tar=tarmac(L);for(const R of roads){const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(R.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(R.u,2));g.setAttribute('normal',new T.Float32BufferAttribute(R.p.map((_,i)=>i%3===1?1:0),3));const o=new T.Mesh(g,tar);o.material.side=T.DoubleSide;o.receiveShadow=true;root.add(o)}
 /* Everything else, sorted into nine squares so far ones are skipped. */
 const box=[Math.min(...m.X),Math.max(...m.X),Math.min(...m.Z),Math.max(...m.Z)],cells=Array.from({length:9},()=>[new Kit,new Kit(true)]),cell=(x,z)=>cells[Math.min(2,Math.max(0,Math.floor((x-box[0])/(box[1]-box[0])*3)))*3+Math.min(2,Math.max(0,Math.floor((z-box[2])/(box[3]-box[2])*3)))]
 const lines=[];for(let i=0;i<m.n;i+=2)lines.push([m.X[i],m.Z[i],m.Y[i]]);for(const c of m.cuts)for(let i=0;i<c.X.length;i+=2)lines.push([c.X[i],c.Z[i],0])
 for(const h of m.hazards)if(h.k==='kereta')for(let d=-60;d<=60;d+=2){const q=place(m,h.s,d);lines.push([q.x,q.z,at(m,h.s).y])}
 const near=(x,z)=>{let d=1e9,y=0;for(const l of lines){const q=(l[0]-x)**2+(l[1]-z)**2;if(q<d){d=q;y=l[2]}}return [Math.sqrt(d),y]}
 const low=(x,z,R)=>{let y=1e9;for(const l of lines)if((l[0]-x)**2+(l[1]-z)**2<R*R)y=Math.min(y,l[2]);return y}
 const scatter=(count,room,reach,f,pad=14)=>{let done=0;for(let t=0;t<count*12&&done<count;t++){const x=box[0]-pad+r()*(box[1]-box[0]+pad*2),z=box[2]-pad+r()*(box[3]-box[2]+pad*2),[d]=near(x,z);if(d<room||d>reach||taken.some(o=>(o[0]-x)**2+(o[1]-z)**2<o[2]))continue;done++;f(...cell(x,z),x,z,done)}},taken=[]
 const beside=(p,d,f)=>{const q=place(m,m.spot(p),d);taken.push([q.x,q.z,49]);f(...cell(q.x,q.z),q.x,q.z,Math.atan2(q.tz*Math.sign(d),-q.tx*Math.sign(d)),q)}
 const stand=(p0,p1,d,rows,seed)=>{const spots=[],a=m.spot(p0),b=m.spot(p1);for(let j=0;j<rows;j++)for(let s=a;s<b;s+=1.7){const q=place(m,s,Math.sign(d)*(Math.abs(d)+j*1.5));const ry=Math.atan2(q.tz*Math.sign(d),-q.tx*Math.sign(d));spots.push({x:q.x,y:q.y+.35+j*.7,z:q.z,ry:ry+Math.PI});cell(q.x,q.z)[0].at(q.x,q.y+j*.7,q.z,ry,1,k=>{k.add('box',j%2?paint.teal:paint.yellow,0,.1,0,1.75,.5,1.5);k.add('box',paint.woodDark,0,-1,0,1.7,1.8,1.4)})}for(let s=a;s<b;s+=5)taken.push([place(m,s,d).x,place(m,s,d).z,70]);const c=crowd(root,spots,seed,1.15);ticks.push((t,dt,s)=>c(t,s.cheer))}
 ;({pantai:beach,kawah:lava,kota:city})[name]({m,root,ticks,r,scatter,beside,stand,cell,near,low,box,cells,taken,P3})
 for(const k of kits)if(k.p.length)k.mesh(root);for(const g of glows)if(g.p.length)g.mesh(root);for(const [k,g] of cells){if(k.p.length)k.mesh(root);if(g.p.length)g.mesh(root)}
 /* Things to drive into: three instanced sets. */
 const sets=['kotak','peti','mangga'].map(kind=>{const list=m.things.map((o,i)=>({o,i})).filter(a=>a.o.k===kind),src=thing(kind==='peti'?'keranjang':kind),im=new T.InstancedMesh(src.geometry,lit,Math.max(1,list.length));im.castShadow=true;im.frustumCulled=false;root.add(im);return {kind,list,im}}),dummy=new T.Object3D
 const w={root,front,spec,dome,tick(t,dt,s){for(const f of ticks)f(t,dt,s);const got=s.state?.got;for(const {kind,list,im} of sets){list.forEach(({o,i},j)=>{const g=got?.[i]||0,s=g>.35?0:(kind==='mangga'?1.35:kind==='kotak'?1.25:1.1)*(1-g/.35);dummy.position.set(o.x,o.y+(kind==='peti'?.1:kind==='kotak'?1.15:.95)+(kind==='peti'?0:Math.sin(t*3+i)*.12),o.z);dummy.rotation.set(0,kind==='peti'?i:t*(kind==='kotak'?1.3:2.4)+i*.7,0);dummy.scale.setScalar(s);dummy.updateMatrix();im.setMatrixAt(j,dummy.matrix)});im.instanceMatrix.needsUpdate=true}}}
 cache.set(name,w);return w
}
/* ---------- Pantai Ria ---------- */
function beach({m,root,ticks,r,scatter,beside,stand,cell,near,taken}){
 sea(root,{y:-.95,radius:1,rx:98,rz:98,cx:-3,cz:9,shallow:'#4be3d4',deep:'#0c93d6',fog:'#e8f6ff',far:240,scale:.05,line:.45})
 const k0=new Kit;slab(root,'sand',-3,-.13,9,196,196,11,true);k0.add('disc','#eec98b',-3,-.62,9,199,.9,199,{shade:.1})
 // Green heart of the island with a lagoon.
 const o=slab(root,'grass',-14,-.095,-6,64,30,9,true);o.position.x=-14;slab(root,'grass',34,-.095,10,34,62,9,true);k0.add('disc','#fff0c9',37,-.1,12,24,.06,36,{shade:0});k0.add('disc','#36cfd6',37,-.08,12,20,.07,32,{shade:0});k0.add('disc','#7fe9e2',35,-.05,9,10,.06,18,{shade:0});k0.mesh(root)
 taken.push([37,12,260],[37,2,150],[37,22,150]);P.boat(cell(37,14)[0],r,36,15,.6,1,-.1,paint.red)
 // The creek under the jump.
 for(const q of m.ramps){const k=cell(at(m,q.s).x,at(m,q.s).z)[0],p=(e,d,y=-.07)=>{const o=place(m,q.s,d);return V(o.x+o.tx*e+Math.sin(d*.35)*.0,y,o.z+o.tz*e)};for(let d=-26;d<26;d+=2){const f=d=>Math.sin(d*.3)*.5*Math.min(1,Math.max(0,Math.abs(d)-7)/5);quad(k,p(.1+f(d),d),p(q.gap-.1+f(d),d),p(q.gap-.1+f(d+2),d+2),p(.1+f(d+2),d+2),'#2fbfd6',UP);quad(k,p(1.6+f(d),d,-.05),p(2.4+f(d),d,-.05),p(2.4+f(d+2),d+1.2,-.05),p(1.6+f(d+2),d+1.2,-.05),'#a5f0ee',UP)}for(let d=-26;d<=26;d+=4)if(Math.abs(d)>8)taken.push([p(3,d).x,p(3,d).z,30])}
 // Soft walls beyond the shoulder, and rope along the short cut.
 for(let i=0;i<m.n;i+=2)for(const s of [-1,1]){if((s<0?m.L[i]:m.R[i])!=='open'||m.ramps.some(q=>{const e=ahead(m,i,q.s);return e>-1&&e<q.gap+1}))continue;const q=place(m,i,s*(at(m,i).w/2+5.65));if(m.cuts.some(c=>c.X.some((x,j)=>Math.hypot(x-q.x,c.Z[j]-q.z)<c.W[0]/2+.6)))continue;const c=cell(q.x,q.z)[0];for(const y of [.12,.5])c.add('cyl',(i>>1)%3?(y>.3?'#fff6e0':'#2b2d52'):paint.red,q.x,y,q.z,1.25,.38,1.25,{shade:.1})}
 for(const c of m.cuts){const k=cell(c.X[10],c.Z[10])[0],q=(i,d,y)=>V(c.X[i]-c.TZ[i]*d,y,c.Z[i]+c.TX[i]*d);for(let i=0;i<c.X.length-1;i++){const w=c.W[i]/2,mid=near2(m,c.X[i],c.Z[i])>7.2;if(!mid)continue;quad(k,q(i,-w,-.09),q(i,w,-.09),q(i+1,w,-.09),q(i+1,-w,-.09),i%2?'#d9aa66':'#e2b673',UP);if(i%3===1)for(const f of [-1,1]){const a=q(i,f*.9,-.06),b=q(i+1,0,-.06);quad(k,a,q(i,f*1.5,-.06),q(i+1,f*.3,-.06),b,'#fff3d6',UP)}if(i%2===0)for(const f of [-1,1]){const a=q(i,f*(w-.1),.35);k.add('rock',i%4?'#c0a59a':'#a78b86',a.x,.15,a.z,1.1,.9,1,{ry:i})}}}
 stand(.12,.75,14.6,3,5);stand(17.9,18.7,14.6,2,8)
 beside(2.6,-16,(k,g,x,z,a)=>P.hut(k,g,r,x,z,a,{wall:paint.teal,awn:paint.red,s:1.5}));beside(5.2,16,(k,g,x,z,a)=>P.hut(k,g,r,x,z,a,{wall:'#ffce4f',awn:paint.teal,s:1.5}));beside(8.2,-17,(k,g,x,z,a)=>P.hut(k,g,r,x,z,a,{wall:paint.pink,awn:paint.yellow,s:1.6}))
 beside(9.6,16,(k,g,x,z,a)=>P.stall(k,g,r,x,z,a,paint.yellow));beside(11,-16,(k,g,x,z,a)=>P.hut(k,g,r,x,z,a,{wall:'#ff8a5c',awn:paint.teal,s:1.5}));beside(13.6,15,(k,g,x,z,a)=>P.stall(k,g,r,x,z,a,paint.red));beside(16.8,-17,(k,g,x,z,a)=>P.hut(k,g,r,x,z,a,{wall:paint.blue,awn:paint.yellow,s:1.5}))
 for(let p=.1;p<19;p+=.62)for(const s of [-1,1]){const q=place(m,m.spot(p),s*13.4);if(near2(m,q.x,q.z)<12.6||taken.some(o=>(o[0]-q.x)**2+(o[1]-q.z)**2<o[2]*.6))continue;const k=cell(q.x,q.z)[0];if((p*10|0)%3===0)P.umbul(k,q.x,q.z,[paint.red,paint.teal,paint.yellow,paint.blue][(p*3|0)%4],6.4,-.1,p*3);else P.palm(k,r,q.x,q.z,6.5+r()*2.4,-.1);taken.push([q.x,q.z,9])}
 scatter(46,14.5,60,(k,g,x,z)=>P.palm(k,r,x,z,6+r()*3.6,-.1),16);scatter(50,13.4,50,(k,g,x,z,i)=>P.bush(k,r,x,z,1.2+r(),-.1,i%3?paint.pink:paint.yellow),12);scatter(18,14,60,(k,g,x,z)=>P.rocks(k,r,x,z,1+r()*1.2,-.1));scatter(12,15,40,(k,g,x,z)=>P.tree(k,r,x,z,1.3+r()*.5,-.1),0)
 const f=new Kit,fg=new Kit(true);P.pinisi(f,r,-60,-128,.3,2.4,-1);P.pinisi(f,r,120,-60,-1,2.2,-1);P.pinisi(f,r,118,70,-1.4,2,-1);P.boat(f,r,102,14,.5,1.8,-1,paint.red);P.boat(f,r,-106,30,1.5,1.8,-1,paint.yellow);P.lighthouse(f,fg,92,-52,2,-1);P.hill(f,r,92,-52,18,2,-1.2);for(const [x,z,w,h] of [[-140,-120,60,24],[10,-190,90,30],[160,-130,60,22],[190,40,60,24],[-190,20,70,26],[-90,170,80,26],[90,180,70,24]])P.hill(f,r,x,z,w,h,-1.2);f.mesh(root,false);fg.mesh(root)
 ticks.push(P.clouds(root,r,[[-90,46,-150,7],[20,56,-170,8],[120,48,-120,6],[170,60,20,7],[60,52,170,7],[-120,58,130,7],[-180,50,0,7]]),P.balloon(root,-30,30,-20,2.4),P.balloon(root,36,38,30,2.2,paint.blue,paint.yellow))
}
const near2=(m,x,z)=>{let d=1e9;for(let i=0;i<m.n;i+=2)d=Math.min(d,(m.X[i]-x)**2+(m.Z[i]-z)**2);return Math.sqrt(d)}
/* ---------- Kawah Naga ---------- */
function lava({m,root,ticks,r,scatter,beside,stand,cell,near,low}){
 const Y=-6.2;sea(root,{y:Y,deep:'#c22d16',shallow:'#ff7a1e',foam:'#ffe27a',fog:'#d8583f',scale:.034,line:.95,far:260})
 const rockC=['#6b4656','#7f5663','#5c3b4c']
 // The road rests on a ridge of rock.
 for(let i=0;i<m.n;i+=4){if(m.ramps.some(q=>{const e=ahead(m,i,q.s);return e>-1&&e<q.gap+1}))continue;const q=at(m,i),h=q.y-1.2-Y+1.5,k=cell(q.x,q.z)[0];if(low(q.x,q.z,9)<q.y-3)continue
  for(const s of [-1,0,1]){const o=place(m,i+r()*2,s*4.6),d=5.4+r()*2;k.add(r()>.5?'rock':'rock2',rockC[(i/4+s+3)%3|0],o.x,Y-1+h*.36,o.z,d,h*1.22,d,{ry:r()*6,shade:.6})}
  if(i%12===0)for(const s of [-1,1]){const o=place(m,i,s*(q.w/2+3.4+r()));if(near(o.x,o.z)[0]>q.w/2+2.4)k.add('spike',rockC[i%3],o.x,(q.y+Y)/2-.6,o.z,3.4,(q.y-Y)*1.1+r()*1.6,3.2,{ry:r()*6,shade:.5})}
  if(i%20===0)for(const s of [-1,1])if((s<0?m.L[i]:m.R[i])==='rail'){const o=place(m,i,s*(q.w/2+1.25));P.torch(k,cell(q.x,q.z)[1],o.x,o.z,q.y-.6,2.2)}}
 stand(.1,.62,-10.2,3,5);beside(22.2,-13,(k,g,x,z,a,q)=>{P.hut(k,g,r,x,z,a,{wall:'#ff8a5c',awn:paint.yellow,y:q.y-.3,s:1.4});k.add('rock','#6b4656',x,Y+1.6,z,11,8.4,11,{shade:.6})})
 // Temple islands and spires in the lava.
 const isle=(k,g,x,z,s)=>{k.add('rock','#5c3b4c',x,Y,z,s*9,s*5,s*8,{shade:.5});k.add('rock2','#7a5160',x+s*2,Y+.6,z-s,s*6,s*4,s*6);g.add('dia','#ffb13d',x-s*3,Y+.8,z+s*3,.8,2,.8)}
 for(const [x,z,s] of [[-36,-4,1.5],[40,-22,1.6],[34,48,1.7],[-30,50,1.3],[96,20,1.8],[-92,10,1.8],[0,96,2]]){if(near(x,z)[0]<14)continue;const [k,g]=cell(x,z);isle(k,g,x,z,s);k.at(0,Y+s*2,0,0,1,k=>P.candi(k,r,x,z,0,s*1.15,['#6b4656','#8a5f6b']))}
 scatter(46,15,90,(k,g,x,z,i)=>{const s=1+r()*1.6;k.add('rock','#5c3b4c',x,Y,z,s*3.4,s*2.6,s*3.2);k.add('spike',rockC[i%3],x+.4,Y+s*2,z,s*1.8,s*5.4,s*1.8,{ry:x,shade:.5});k.add('spike','#8a5f6b',x-s*1.1,Y+s,z+.7,s*1.1,s*3.2,s);if(i%2)g.add('dia','#ff9a2b',x-.4,Y+s*1.3,z+s*1.4,.5,1.6,.5)},34)
 const f=new Kit,g=new Kit(true);f.add('spike','#5a3146',-10,26,-165,170,76,100,{shade:.25});f.add('spike','#74405a',88,12,-150,110,48,80,{shade:.2});f.add('spike','#74405a',-150,10,-60,90,46,90,{shade:.2});f.add('spike','#5a3146',170,10,50,90,44,90,{shade:.2});f.add('spike','#74405a',20,6,190,130,36,80,{shade:.2});g.add('cyl','#ffb02e',-10,60,-164,16,1.4,10);for(const [x,h] of [[-14,30],[-5,40],[-20,22]])g.add('dia','#ff7a1e',x,55-h/2,-133+(x+12)*.2,3,h,2);f.mesh(root,false);g.mesh(root)
 ticks.push(P.clouds(root,r,[[-20,74,-160,6],[10,84,-165,8],[40,92,-170,9]],.8),embers(root,r))
}
function embers(root,r){
 const f=new Kit(true);f.add('dia','#ffc04a',0,0,0,.3);const n=110,im=new T.InstancedMesh(f.geometry(),new T.MeshBasicMaterial({vertexColors:true,fog:false}),n),d=new T.Object3D,seed=Array.from({length:n},()=>[r()*170-85,r()*16,r()*150-60,.8+r()*1.4]);im.frustumCulled=false;root.add(im)
 return t=>{seed.forEach(([x,o,z,v],i)=>{const y=(o+t*v)%16;d.position.set(x+Math.sin(t+o)*1.2,y-6,z);d.rotation.set(t+o,t*v,0);d.scale.setScalar(1-y/16);d.updateMatrix();im.setMatrixAt(i,d.matrix)});im.instanceMatrix.needsUpdate=true}
}
/* ---------- Langit Kota ---------- */
function city({m,root,ticks,r,cell,near,low,box,stand}){
 const Y=-22,walls=['#c65f7c','#7a5cb8','#d88f7f','#8a6f9c','#4f6fb8','#b8578f'],k0=new Kit;k0.add('box','#3f2f66',0,Y-.5,0,520,1,520,{shade:0});k0.mesh(root,false)
 const S=13
 for(let x=box[0]-46;x<box[1]+48;x+=S)for(let z=box[2]-46;z<box[3]+48;z+=S){
  const px=x+(r()-.5)*2,pz=z+(r()-.5)*2,w=9+r()*2.4,d=9+r()*2.4,[far]=near(px,pz),floor=low(px,pz,15.5),[k,g]=cell(px,pz),under=floor<1e8
  const T0=under?floor-1.9-r()*1.6:far<26?-6+r()*10:2+r()*26
  k.add('box',walls[Math.floor(r()*6)],px,(T0+Y)/2,pz,w,T0-Y,d,{shade:.55});k.add('box',paint.cream,px,T0+.1,pz,w+.4,.34,d+.4,{shade:.1});k.add('box','#9b8fa6',px,T0+.22,pz,w-.4,.16,d-.4,{shade:0})
  for(let y=T0-2;y>Math.max(Y+3,T0-20);y-=2.3)for(const [ax,az,L] of [[1,0,d],[-1,0,d],[0,1,w],[0,-1,w]])for(let u=-L/2+1.5;u<L/2-1;u+=2.3)if(r()>.42)(r()>.35?g:k).add('box',r()>.3?'#ffdc8a':'#ff9f7a',px+(ax?ax*(w/2+.02):u),y,pz+(az?az*(d/2+.02):u),ax?.05:1.1,1.2,az?.05:1.1,{shade:0})
  if(!under&&far>14){if(r()>.55){k.add('cyl','#ffb13d',px+w*.2,T0+2,pz,2.6,2.2);k.add('cone',paint.red,px+w*.2,T0+3.6,pz,3,1.1)}else if(r()>.5){g.add('box',['#ff4f7d','#35e0cf','#ffc531'][Math.floor(r()*3)],px,T0+2.4,pz,w*.8,2.6,.3);for(const s of [-1,1])k.add('box',paint.ink,px+s*w*.3,T0+.8,pz,.2,1.6,.2)}else P.bush(k,r,px,pz,2,T0+.3,paint.pink)}
 }
 // Pillars where the road runs high, never through the road below.
 for(let i=4;i<m.n;i+=16){const q=at(m,i);if(low(q.x,q.z,9)<q.y-3||m.ramps.some(o=>Math.abs(ahead(m,i,o.s+o.gap/2))<o.gap/2+2))continue;const [k]=cell(q.x,q.z);k.add('box','#5b4880',q.x,(q.y-1.1+Y)/2,q.z,3,q.y-1.1-Y,3,{shade:.5,ry:Math.atan2(-q.tx,-q.tz)});k.add('box','#ff5d8a',q.x,q.y-1.5,q.z,5.5,.7,3.6,{ry:Math.atan2(-q.tx,-q.tz)})}
 // Lamps, and strings of bulbs across the straights.
 for(let i=0;i<m.n;i+=17)for(const s of [-1,1]){const q=at(m,i);if((s<0?m.L[i]:m.R[i])!=='rail'||low(q.x,q.z,12)<q.y-3||(i/17+(s>0))%2)continue;const o=place(m,i,s*(q.w/2+1));if(near(o.x,o.z)[0]>q.w/2-1.5)P.lamp(...cell(o.x,o.z),o.x,o.z,4.4,q.y-.3)}
 for(const p of [.4,1.1,4.6,11.2,14.4,21.4]){const s=m.spot(p),a=place(m,s,-8.2),b=place(m,s+6,8.2),[k,g]=cell(a.x,a.z);for(const o of [a,b])k.add('cyl',paint.ink,o.x,o.y+2.6,o.z,.2,6.4);P.bulbs(k,g,[a.x,a.y+5.7,a.z],[b.x,b.y+5.7,b.z],14,.7)}
 stand(22.1,22.9,-10.4,3,5)
 // The night train crosses the road on its own viaduct.
 for(const h of m.hazards)if(h.k==='kereta'){const q=at(m,h.s),ry=Math.atan2(-q.tx,-q.tz);for(let d=-58;d<=58;d+=2){const o=place(m,h.s,d),on=Math.abs(d)<q.w/2+.8,[k]=cell(o.x,o.z);if(!on)k.add('box','#5b4880',o.x,q.y-.5,o.z,2.02,.9,3.6,{ry});for(const s of [-1,1])k.add('box','#dfe6f5',o.x+q.tx*s*1.1,q.y+(on?.06:.02),o.z+q.tz*s*1.1,2.02,.1,.14,{ry,shade:0});k.add('box',on?'#fff6e0':'#8a5a37',o.x,q.y+.045,o.z,.5,.03,3,{ry,shade:0});if(!on&&d%12===0)k.add('box','#7a5cb8',o.x,(q.y-1+Y)/2,o.z,1.6,q.y-1-Y,1.6,{ry})}
  for(const s of [-1,1]){const o=place(m,h.s,s*52.5),[k,g]=cell(o.x,o.z);k.at(o.x,q.y,o.z,ry,1,k=>{k.add('box','#c65f7c',0,2.4,0,12,6.4,6.4,{shade:.4});k.add('box',paint.cream,0,5.7,0,12.6,.4,7);k.add('box','#1d1546',-s*6.02,1.5,0,.1,3.4,3.7,{shade:0})})}}
 ticks.push(P.clouds(root,r,[[-120,40,-150,6],[60,46,-170,7],[160,50,-60,6],[-170,44,40,6],[100,52,150,6]]),P.balloon(root,0,34,38,2.4),P.balloon(root,-44,30,8,2,paint.yellow,paint.red))
}
