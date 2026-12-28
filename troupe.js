// Many dressed characters at once. Bones live in a texture and the GPU does the skinning,
// so each costume is a single draw call however many people wear it.
import * as T from 'three'
import {dress,kit,loadHeroes} from './wardrobe.js'
import {pose} from './pose.js'
import {Gait,dressBones} from './langkah.js'
import {seeded} from './kit.js'
import {isFace,paintFace} from './wajah.js'
const coarse=matchMedia('(pointer:coarse)').matches
export const wardrobe=[0,1,2,3,10,67,83,22,42,64,53,15,75,49,24,108,58,101].slice(0,coarse?9:18)
const WIDE=48*3,looks=new Map()
let line=Promise.resolve()
const picture=src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src='data:image/webp;base64,'+src})
// Packs the pieces of a costume into one geometry and one texture.
async function tailor(id){
 await loadHeroes();await dress(id)
 const [nb,clips,set]=kit(id),pics=[...new Set(set.flatMap(a=>a.pr.map(p=>p[1])))]
 const imgs=(await Promise.all(pics.map(async p=>{const i=await picture(p);return [p,isFace(p)?paintFace(i,p,id):i]}))).sort((a,b)=>b[1].height-a[1].height||b[1].width-a[1].width)
 const spot=new Map;let x=0,y=0,row=0;for(const [p,i] of imgs){if(x+i.width>1024){x=0;y+=row;row=0}spot.set(p,[x,y,i.width,i.height]);x+=i.width;row=Math.max(row,i.height)}
 const c=document.createElement('canvas');c.width=1024;c.height=2**Math.ceil(Math.log2(y+row));const g=c.getContext('2d');for(const [p,i] of imgs)g.drawImage(i,...spot.get(p).slice(0,2))
 const pos=[],uv=[],joint=[],weight=[],index=[],unit=v=>Math.min(1,Math.max(0,v))
 for(const {pos:P,uv:U,j,w,anchor,pr} of set)for(const [ix,pic] of pr){
  const [ox,oy,sw,sh]=spot.get(pic),seen=new Map
  for(const i of ix){
   let n=seen.get(i)
   if(n==null){
    n=pos.length/3;seen.set(i,n);pos.push(P[i*3],P[i*3+1],P[i*3+2]);uv.push((ox+.5+unit(U[i*2])*(sw-1))/c.width,(oy+.5+unit(U[i*2+1])*(sh-1))/c.height)
    for(let k=0;k<4;k++){joint.push(j?j[i*4+k]<nb?j[i*4+k]:anchor:anchor);weight.push(j?w?w[i*4+k]:k?0:1:k?0:1)}
   }
   index.push(n)
  }
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.flipY=false
 return {nb,clips,map,index:new T.BufferAttribute(new Uint16Array(index),1),attrs:{position:new T.Float32BufferAttribute(pos,3),uv:new T.Float32BufferAttribute(uv,2),joint:new T.Float32BufferAttribute(joint,4),weight:new T.Float32BufferAttribute(weight,4)}}
}
// One costume at a time, so loading never blocks a frame for long.
const look=id=>{if(!looks.has(id)){const p=line.then(()=>tailor(id));line=p.catch(()=>{}).then(()=>new Promise(r=>setTimeout(r,8)));looks.set(id,p)}return looks.get(id)}
const bend=bones=>s=>{
 s.uniforms.bones={value:bones}
 s.vertexShader='attribute vec4 joint;\nattribute vec4 weight;\nattribute float row;\nuniform highp sampler2D bones;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=vec3(0.);
 for(int i=0;i<4;i++){float w=weight[i];if(w==0.)continue;int b=int(joint[i]+.5)*3,r=int(row+.5);vec4 p=vec4(position,1.);
  transformed+=w*vec3(dot(texelFetch(bones,ivec2(b,r),0),p),dot(texelFetch(bones,ivec2(b+1,r),0),p),dot(texelFetch(bones,ivec2(b+2,r),0),p));}
 transformed*=1.36;`)
}
const buffer=new Float32Array(48*16),calm=new Gait(0)
export class Troupe{
 constructor(parent,rows,shadow=true){
  this.parent=parent;this.shadow=shadow;this.data=new Float32Array(WIDE*4*rows);this.sets=[]
  this.bones=new T.DataTexture(this.data,WIDE,rows,T.RGBAFormat,T.FloatType);this.bones.needsUpdate=true
 }
 // members carry a row number. matrix(member, target) is asked for every frame.
 wear(id,members,ready){
  look(id).then(k=>{
   const g=new T.BufferGeometry;for(const n in k.attrs)g.setAttribute(n,k.attrs[n]);g.setIndex(k.index);ready?.(k)
   g.setAttribute('row',new T.InstancedBufferAttribute(new Float32Array(members.map(m=>m.row)),1))
   const mat=new T.MeshBasicMaterial({map:k.map,side:T.DoubleSide,alphaTest:.38});mat.onBeforeCompile=bend(this.bones)
   const o=new T.InstancedMesh(g,mat,members.length);o.frustumCulled=false;o.castShadow=this.shadow;o.userData.troupe=true
   if(this.shadow){const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:k.map,alphaTest:.38});d.onBeforeCompile=bend(this.bones);o.customDepthMaterial=d}
   this.parent.add(o);this.sets.push([o,members])
  }).catch(()=>{})
 }
 row(i,{nb,clips},time,gait,p){
  dressBones(clips,nb,time,gait||calm,p,buffer)
  for(let b=0,o=i*WIDE*4;b<nb;b++,o+=12)for(let j=0;j<12;j++)this.data[o+j]=buffer[b*16+j]
 }
 flush(matrix){
  this.bones.needsUpdate=true
  for(const [o,members] of this.sets){members.forEach((m,i)=>o.setMatrixAt(i,matrix(m)));o.instanceMatrix.needsUpdate=true}
 }
}
const d=new T.Object3D
export const stand=(x,y,z,ry,s,rx=0)=>{d.position.set(x,y,z);d.rotation.set(rx,ry,0,'YXZ');d.scale.setScalar(s);d.updateMatrix();return d.matrix}
// Spectators in the arenas. A few shared performances are enough for hundreds of seats.
const PHASES=4,moods=[20,21,24,22]
export function crowd(parent,spots,seed=3,scale=1){
 const r=seeded(seed),all=coarse&&spots.length>40?spots.filter((_,i)=>i%2):spots,rows=PHASES*(moods.length+1),t2=new Troupe(parent,rows*2,all.length<40),rigs=[],ids=wardrobe.slice(0,coarse?5:12),groups=ids.map(()=>[])
 all.forEach((p,i)=>{
  const m={...p,s:(.76+r()*.12)*scale,f:2+r()*2.4,o:r()*7,mood:p.walk?moods.length:[0,1,2,2,3][Math.floor(r()*5)],phase:Math.floor(r()*PHASES)}
  m.row=m.mood*PHASES+m.phase;groups[Math.floor(r()*ids.length)].push(m)
 })
 groups.forEach((g,i)=>{if(g.length)t2.wear(ids[i],g,k=>{const n=k.nb===43?0:1;rigs[n]=k;for(const m of g)m.row+=n*rows})})
 // The strollers share a few steps, at the pace most of them keep.
 const strolls=rigs.concat([0,1]).map(()=>Array.from({length:PHASES},(_,i)=>new Gait(i/PHASES)));let last=0
 return (t,excite=0)=>{
  const dt=Math.min(.05,Math.max(0,t-last));last=t
  rigs.forEach((k,n)=>{for(let m=0;m<=moods.length;m++)for(let i=0;i<PHASES;i++){const beat=t+i*1.7+m,walk=m===moods.length;if(walk)strolls[n][i].go(dt,.62,true,k.clips,k.nb);t2.row(n*rows+m*PHASES+i,k,beat,walk?strolls[n][i]:null,walk?null:pose({beat},excite>.45?20:moods[m]))}})
  t2.flush(m=>{
   if(m.walk){const a=m.o+t*m.walk;return stand(m.x+Math.cos(a)*m.rad,m.y||0,m.z+Math.sin(a)*m.rad,m.walk>0?Math.PI-a:-a,m.s)}
   return stand(m.x,(m.y||0)+Math.abs(Math.sin(t*m.f*(1+excite)+m.o))*(.03+excite*.6),m.z,Math.PI+(m.ry||0)+Math.sin(t+m.o)*.2,m.s)
  })
 }
}
