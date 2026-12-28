import {Watcher,dressBones} from './langkah.js'
import * as T from 'three'
import {learn,isFace,faceMap} from './wajah.js'
const unpack=(s,C=Float32Array)=>new C(Uint8Array.from(atob(s),x=>x.charCodeAt(0)).buffer)
let catalog,rig,files={},selection={},sex=0,version=0,parts=[]
export let active=false
const slots={body:'Armor',leg:'Celana',foot:'Sepatu',head:'Helm',hair:'Rambut',face:'Wajah',weapon:'Senjata',left:'Perisai',back:'Sayap',suit:'Kostum'}
function choices(){
 let root=document.getElementById('choices');root.replaceChildren()
 for(let [key,name] of Object.entries(slots)){
  let label=document.createElement('label'),s=document.createElement('select');label.textContent=name
  if(!['body','leg','foot','face'].includes(key))s.add(new Option('—',''))
  for(let [id,n,k] of catalog)if(k===key&&!n.toLowerCase().startsWith(sex?'m_':'w_'))s.add(new Option(n,id))
  if(selection[key]!=null)s.value=selection[key]
  selection[key]=s.value;s.onchange=()=>selection[key]=s.value;label.append(s);root.append(label)
 }
}
function defaults(){
 selection={};for(let key of ['body','leg','foot','hair','face'])selection[key]=catalog.find(a=>a[1].toLowerCase()===(sex?'w_':'m_')+key+(key==='face'?'_big_base':'_aa'))?.[0]
 choices()
}
export function mount(){
 let field=document.getElementById('local')
 field.innerHTML='<details><summary>Model lokal • opsional</summary><p class="hint">Pilih folder data dari backup viewer yang sudah diekstrak. Hanya tampil di layar host. File tetap di perangkat.</p><input type="file" webkitdirectory multiple id="folder"><p id="note"></p><div id="opts" hidden><select id="sex"><option>Cowok</option><option>Cewek</option></select><div id="choices"></div><label><input id="use" type="checkbox"> Pakai model lokal</label></div></details>'
 let $=id=>document.getElementById(id)
 function show(){ $('opts').hidden=false;$('sex').selectedIndex=sex;$('use').checked=active;choices() }
 if(catalog)show()
 $('sex').onchange=()=>{sex=$('sex').selectedIndex;defaults()}
 $('folder').onchange=async e=>{
  try{
   let list=Array.from(e.target.files),raw=await list.find(f=>f.name==='catalog.js').text()
   let [a,b]=raw.split(';const rigs=')
   let items=JSON.parse(a.slice(a.indexOf('['))),skeletons=JSON.parse(b.slice(0,b.lastIndexOf(']')+1))
   if(!Array.isArray(items)||skeletons.length!==2)throw Error()
   files=Object.fromEntries(list.filter(f=>/gear\/\d+\.js$/.test(f.webkitRelativePath)).map(f=>[f.name.split('.')[0],f]))
   if(!Object.keys(files).length)throw Error()
   catalog=items;rig=skeletons;defaults();show();$('use').checked=true;$('note').textContent=items.length+' model terbaca'
  }catch{$('note').textContent='Pilih folder data berisi catalog.js dan gear.'}
 }
}
export async function apply(){
 active=false
 if(!document.getElementById('use').checked)return
 let [nb,clips]=rig[sex],set=[]
 for(let [k,id] of Object.entries(selection)){
  if(!id||selection.suit&&['body','leg','foot'].includes(k)||selection.head&&k==='hair')continue
  const raw=await files[id].text(),[pics,meshes]=JSON.parse(raw.slice(raw.indexOf('['),raw.lastIndexOf(']')+1))
  append(set,k,pics,meshes)
 }
 parts=[nb,clips.map(a=>unpack(a)),set];active=true
}
function append(set,k,pics,meshes){
  for(let [v,j,w,m,pr] of meshes){
   let data=unpack(v),n=data.length/5,pos=new Float32Array(n*3),uv=new Float32Array(n*2),matrix=new T.Matrix4().fromArray(m).transpose()
   for(let i=0;i<n;i++){new T.Vector3().fromArray(data,i*5).applyMatrix4(matrix).toArray(pos,i*3);uv.set(data.subarray(i*5+3,i*5+5),i*2)}
   set.push({pos,uv,j:j&&unpack(j,Uint8Array),w:w&&unpack(w),anchor:({weapon:30,left:29,head:12,hair:12,face:12})[k]||4,pr:pr.filter(a=>a[1]>=0).map(([ix,t])=>[unpack(ix,Uint16Array),pics[t]])})
  }
}
let defaults3d=[],assets,skeletons
export const dressed=id=>!!defaults3d[Math.floor(id)]
const pending=new Map()
export function dress(id){
 if(!skeletons||id<4||defaults3d[id])return
 if(!pending.has(id))pending.set(id,fetch(`kits/${id}.json`).then(r=>r.json()).then(([gender,items])=>{
  const set=[];for(const item of items)append(set,"head",...item)
  defaults3d[id]=[...skeletons[gender],set]
 }).finally(()=>pending.delete(id)))
 return pending.get(id)
}
export const kit=id=>defaults3d[id]
let heroes
export const loadHeroes=()=>heroes??=heroesFile()
async function heroesFile(){
 let [clothes,rigs]=await fetch('heroes.json').then(r=>r.json())
 learn(clothes)
 skeletons=rigs.map(([n,c])=>[n,c.map(a=>unpack(a))])
 for(let i=0;i<4;i++){
  let [gender,names]=clothes[i],set=[]
  for(let name of names)append(set,'head',...clothes[name])
  defaults3d.push([...skeletons[gender],set])
 }
 assets={wing:[],blade:[]}
 append(assets.wing,'back',...clothes.A_RainbowWing)
 append(assets.blade,'weapon',...clothes.R_8bitsword1)
}
export function custom(p,parent){
 let local=active&&p.id==='host'
 if(!local&&!defaults3d.length)return
 let [nb,clips,set]=local?parts:defaults3d[Math.floor(p.look)]||defaults3d[0]
 if(!local)set=[...set,...(p.wings?assets.wing:[]),...(p.blade?assets.blade:[])]
 const faces=[]
 let items=set.map(a=>{
  let dest=new T.BufferAttribute(new Float32Array(a.pos.length),3)
  for(let [ix,pic] of a.pr){
   const own=!local&&isFace(pic)
   let map=own?faceMap(pic,p.look):new T.TextureLoader().load('data:image/webp;base64,'+pic);if(!own){map.colorSpace=T.SRGBColorSpace;map.flipY=false;map.wrapS=map.wrapT=T.RepeatWrapping}
   let geo=new T.BufferGeometry();geo.setAttribute('position',dest);geo.setAttribute('uv',new T.BufferAttribute(a.uv,2));geo.setIndex(new T.BufferAttribute(ix,1))
   let obj=new T.Mesh(geo,new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.38}));obj.scale.setScalar(1.36);obj.frustumCulled=false;obj.castShadow=true;parent.add(obj);if(own){obj.material.userData.shared=true;faces.push([obj.material,pic])}
  }
  return {...a,dest}
 })
 const buf=new Float32Array(nb*16),gait=new Watcher
 const wear=(time,move,sportPose,pace)=>{
 let m,offset=0
 if(sportPose?.overlay)m=sportPose.overlay(clips,nb,buf);else{gait.see(parent,time,move,sportPose,clips,nb,pace);m=dressBones(clips,nb,time,gait,sportPose,buf)}
 for(let {pos,j,w,anchor,dest} of items){
  for(let i=0;i<pos.length/3;i++){
   let x=0,y=0,z=0,a=pos[3*i],b=pos[3*i+1],c=pos[3*i+2]
   for(let l=0;l<(j?4:1);l++){
    let k=i*4+l,f=w?w[k]:1;if(!f)continue
    let r=offset+16*(j&&j[k]<nb?j[k]:anchor)
    x+=f*(m[r]*a+m[r+1]*b+m[r+2]*c+m[r+3]);y+=f*(m[r+4]*a+m[r+5]*b+m[r+6]*c+m[r+7]);z+=f*(m[r+8]*a+m[r+9]*b+m[r+10]*c+m[r+11])
   }
   dest.setXYZ(i,x,y,z)
  }
  dest.needsUpdate=true
 }
 return buf
 }
 // Changes the expression. Cheap to call every frame.
 let shown='biasa'
 if(faces.length)wear.face=mood=>{if(mood===shown)return;shown=mood;for(const [m,pic] of faces)m.map=faceMap(pic,p.look,mood)}
 return wear
}
