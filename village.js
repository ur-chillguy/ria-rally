import * as T from 'three'
let town={},materials={},cache={},land={}
const unpack=(s,C=Float32Array)=>new C(Uint8Array.from(atob(s),x=>x.charCodeAt(0)).buffer)
export async function loadTown(){
 let [props,textures]=await fetch('village.json').then(r=>r.json())
 town=props
 const loader=new T.TextureLoader()
 for(let [key,src] of Object.entries(textures)){
  let map=loader.load('data:image/webp;base64,'+src)
  map.colorSpace=T.SRGBColorSpace;map.flipY=false;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
  materials[key]=new T.MeshBasicMaterial({map,alphaTest:.42,side:T.DoubleSide})
 }
}
function prop(id){
 if(cache[id])return cache[id]
 const group=new T.Group()
 if(!town[id])return group
 const [raw,ps]=town[id],data=new T.InterleavedBuffer(unpack(raw),5)
 for(let [ix,tex] of ps){
  let g=new T.BufferGeometry();g.setAttribute('position',new T.InterleavedBufferAttribute(data,3,0));g.setAttribute('uv',new T.InterleavedBufferAttribute(data,2,3))
  g.setIndex(new T.BufferAttribute(unpack(ix,Uint16Array),1));group.add(new T.Mesh(g,materials[tex]))
 }
 let bounds=new T.Box3().setFromObject(group),c=bounds.getCenter(new T.Vector3())
 group.position.set(-c.x,-bounds.min.y,-c.z)
 let handle=new T.Group();handle.add(group);handle.scale.setScalar(1/Math.max(.01,bounds.max.y-bounds.min.y));return cache[id]=handle
}
function place(parent,id,x,z,h,angle=0,y=0){
 let obj=prop(id).clone();obj.position.set(x,y,z);obj.scale.multiplyScalar(h);obj.rotation.y=angle;parent.add(obj)
}
function material(kind){
 if(land[kind])return land[kind]
 let el=document.createElement('canvas');el.width=el.height=512
 let ctx=el.getContext('2d'),rnd=Math.random
 if(kind==='grass'){
 ctx.fillStyle='#7ec760';ctx.fillRect(0,0,512,512)
 for(let i=0;i<11000;i++){ctx.fillStyle=i%2?'#f3ff753a':'#206e492a';let x=rnd()*512,y=rnd()*512;ctx.fillRect(x,y,1+rnd()*4,1+rnd()*6)}
 }else{
 ctx.fillStyle='#a8927b';ctx.fillRect(0,0,512,512)
 for(let i=0;i<12;i++)for(let j=-1;j<8;j++){ctx.fillStyle='hsl(39,45%,'+(71+rnd()*16)+'%)';ctx.beginPath();ctx.roundRect(j*64+i%2*32,i*512/12,62,41,5);ctx.fill()}
 }
 let map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(4,4)
 return land[kind]=new T.MeshBasicMaterial({map})
}
const cylinder=new T.CylinderGeometry(.5,.5,1,80),crag=new T.DodecahedronGeometry(1),paints={}
function solid(root,geo,c,x,y,z,w,h,d){
 let a=new T.Mesh(geo,typeof c==='string'?paints[c]??=new T.MeshStandardMaterial({color:c,flatShading:true}):c)
 a.position.set(x,y,z);a.scale.set(w,h,d);root.add(a);return a
}
export function village(parent,lobby){
 const island=new T.Group();parent.add(island)
 const pad=lobby?0:-.45
 island.position.y=pad
 solid(island,cylinder,material('grass'),0,-.52,0,28,1,24)
 solid(island,cylinder,material('stone'),0,-.07,0,19,.16,15)
 solid(island,cylinder,'#99785b',0,-1,0,27,1.4,23)
 for(let i=0;i<52;i++){
 let a=i*Math.PI/26,x=13*Math.sin(a),z=11*Math.cos(a)
 solid(island,crag,i%2?'#9b7867':'#b2886d',x,-1.55,z,1.63,1.5+Math.sin(i*2)*.6,1.6)
 solid(island,crag,i%3?'#86c74a':'#a6d64d',x,-.21,z,1.6,.56,1.5)
 if(z<7||Math.abs(x)>9)solid(island,crag,i%2?'#388951':'#50af59',x,.19,z,.85,.38+.28*Math.cos(i),.88)
 }
 for(let i=0;i<16;i++){
 let a=i*2.4,rr=10-5*i/16
 solid(island,crag,i%2?'#7a6567':'#a07f6b',Math.sin(a)*rr,-2.35-i*.16,Math.cos(a)*rr,3,2.4,3)
 }
 const row=[[8,-8,-6,6.3,.2],[87,-4.5,-8,7.7,0],[126,0,-9,5,0],[40,5.6,-7.4,5.2,-.42],[93,9.2,-5,4.4,-.85],[10,-11,-1,4.3,1.3],[68,11,-.5,3.7,-1.1]]
 for(let [id,x,z,h,a] of row)place(island,id,lobby?x:x*1.22,lobby?z:z-2.7,h,a)
 for(let [x,z,h] of [[-11,-5,4],[-6,-6.6,3.9],[3.5,-7.5,4],[7.8,-5.7,4.4],[11,-4,4.7],[-11.4,2,3.6],[11.4,3.1,4],[-10,5.6,3.4],[10,5.6,3.4],[-8,8,2.3],[8,8,2.3]])place(island,79,lobby?x:x*1.17,lobby?z:z-1.25,h,x)
 for(let k of [-1,1]){
  for(let j=0;j<3;j++)place(island,66,k*(8+j*.65),7-j*1.6,1.7,j)
  for(let j=0;j<3;j++)place(island,54,k*(lobby?8.8-j*.8:9.85),j*4-4,2.15,j)
 }
 if(lobby){
  place(island,109,0,-3,2.85)
  solid(island,cylinder,'#5fbfdb',0,.32,-3,4.55,.16,4.55)
  for(let k of [-1,1]){
   place(island,65,k*6.9,-1,3.1,-k*.84)
   place(island,48,k*5.6,3.55,2.5,-k*.68)
   place(island,66,k*4.4,5,1.65,k)
  }
  solid(island,cylinder,'#b4844a',0,.13,2.6,9.3,.25,6.6)
  solid(island,cylinder,'#fff2c6',0,.27,2.6,9.2,.08,6.5)
  solid(island,cylinder,'#52c4c8',0,.32,2.6,8.7,.025,6)
  solid(island,cylinder,material('stone'),0,.35,2.6,8.3,.06,5.6)
 }
 return island
}
