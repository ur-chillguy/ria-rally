import kits from './kits.json'
export const validLook=i=>Number.isInteger(i)&&i>=0&&i<kits.length
export const feature=[30,64,10,100,36,67,53,42,15,75,49,108,83,58,22,60,24,101]
const pick=items=>items[Math.floor(Math.random()*items.length)]
export function newLook(skip=[]){
 return pick(feature.filter(i=>!skip.includes(i)))
}
export function savedLook(){
 try{
  const s=localStorage.getItem('rally.look')
  if(s!==null&&validLook(Number(s)))return Number(s)
 }catch{}
 return newLook()
}
export function gallery(root,current){
 let category='Semua',search='',selected=current
 root.innerHTML='<div class="closetTitle"><strong id="kitTitle"></strong><button id="shuffle">Acak ↻</button></div><div class="tabs"></div><input type="search" placeholder="Cari kostum atau armor" aria-label="Cari kostum" id="searchKit"><div class="gallery" id="looks"></div>'
 const el=s=>root.querySelector(s),list=el('#looks'),tabs=el('.tabs')
 function choose(i){
  selected=i
  el('#kitTitle').textContent=kits[i][0].replace(/([a-z])(\d+)/gi,'$1 $2')+'  ·  '+kits.length+' set'
  for(const b of list.children)b.setAttribute('aria-pressed',+b.dataset.look===i)
 }
 function render(){
  list.replaceChildren()
  const all=[selected,...feature,...kits.keys()]
  for(const i of new Set(all)){
   const [name,group]=kits[i]
   if(category!=='Semua'&&group!==category||!name.toLowerCase().includes(search))continue
   const b=document.createElement('button')
   b.dataset.look=i;b.title=name
   b.innerHTML='<span></span>'+name.replace(/([a-z])(\d+)/gi,'$1 $2')
   b.firstChild.style.backgroundPosition=(i%10*100/9)+'% '+(Math.floor(i/10)*100/12)+'%'
   b.onclick=()=>choose(i)
   list.append(b)
  }
  if(!list.children.length)list.textContent='Set tidak ditemukan.'
  list.scrollTop=0
  choose(selected)
 }
 for(const title of ['Semua','Sport','Fantasi','Festival','Armor']){
  let b=document.createElement('button');b.textContent=title
  b.onclick=()=>{category=title;for(const a of tabs.children)a.classList.toggle('on',a===b);render()}
  tabs.append(b)
 }
 el('#searchKit').oninput=e=>{search=e.target.value.trim().toLowerCase();render()}
 el('#shuffle').onclick=()=>{
  const options=[...list.children].map(b=>+b.dataset.look).filter(i=>i!==selected)
  if(options.length){choose(pick(options));render()}
 }
 tabs.firstChild.click()
 return ()=>{
  try{localStorage.setItem('rally.look',String(selected))}catch{}
  return selected
 }
}
