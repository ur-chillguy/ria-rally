import * as T from 'three'
import {loadHeroes,dress,custom} from './wardrobe.js'
import kits from './kits.json'
async function make(){
 await loadHeroes()
 const r=new T.WebGLRenderer({antialias:true,alpha:true}),cam=new T.OrthographicCamera(-1,1,2.16,-.18,.1,20)
 cam.position.set(0,.39,5);cam.lookAt(0,0,0)
 r.setSize(120,140)
 const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d')
 sheet.width=1200;sheet.height=140*Math.ceil(kits.length/10)
 for(let i=0;i<kits.length;i++){
  const scene=new T.Scene(),g=new T.Group()
  scene.add(g);g.rotation.y=Math.PI-.26
  await dress(i)
  custom({look:i},g)(.5,false)
  let loaded=[];g.traverse(o=>{if(o.isMesh)loaded.push(new Promise(done=>{if(o.material.map.image)done();else o.material.map.onUpdate=done;setTimeout(done,80)}))})
  await Promise.all(loaded)
  r.render(scene,cam);ctx.drawImage(r.domElement,i%10*120,Math.floor(i/10)*140)
  g.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(!o.material.userData.shared)o.material.map.dispose();o.material.dispose()}})
 }
 window.out=sheet.toDataURL('image/webp',.91)
 sheet.style.background='#849fc3';document.body.style='margin:0';document.body.append(sheet)
 for(let i=0;i<kits.length;i++){ctx.fillStyle='white';ctx.font='bold 15px Arial';ctx.fillText(i,i%10*120+2,Math.floor(i/10)*140+19)}
}
make()
