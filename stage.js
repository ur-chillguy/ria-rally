import {pose} from './pose.js'
import {village,loadTown} from './village.js'
import {loadHeroes,dress} from './wardrobe.js'
import * as T from 'three'
import {games,colors,lane} from './game.js'
import {custom} from './wardrobe.js'
let r
function initRenderer(){
 if(r)return
 r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})
r.setPixelRatio(Math.min(1.6,devicePixelRatio))
}
const overhead=new T.OrthographicCamera(),baseline=new T.PerspectiveCamera(50,1,.12,90),mats={},geos={}
let tracked,scene,world,dynamic,actors,base,host,old='',live=false
function group(parent,x=0,y=0,z=0){let o=new T.Group;parent.add(o);o.position.set(x,y,z);return o}
function mesh(root,shape,c,x,y,z,w,h,d){
 let geo=geos[shape]??=shape==='cube'?new T.BoxGeometry():shape==='ball'?new T.SphereGeometry(.5,16,12):shape==='gem'?new T.OctahedronGeometry(.5):shape==='ring'?new T.TorusGeometry(.48,.024,8,44):shape==='cone'?new T.ConeGeometry(.5,1,10):new T.CylinderGeometry(.5,.5,1,40)
 let mat=mats[c]??=new T.MeshStandardMaterial({color:c,roughness:.77,flatShading:shape==='gem'})
 let o=new T.Mesh(geo,mat);root.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);return o
}
const box=(a,...p)=>mesh(a,'cube',...p),ball=(a,c,x,y,z,w,h=w,d=w)=>mesh(a,'ball',c,x,y,z,w,h,d),disc=(a,c,x,y,z,w,h=.04,d=w)=>mesh(a,'disc',c,x,y,z,w,h,d),ring=(a,c,x,y,z,w)=>{let o=mesh(a,'ring',c,x,y,z,w,w,w);o.rotation.x=Math.PI/2;return o}
const white='#fff9db',navy='#272445',gold='#ffbb24'
const tags=[]
function numberTag(i,team){
 const key=team?i+8:i
 if(!tags[key]){
  let el=document.createElement('canvas');el.width=el.height=96
  let ctx=el.getContext('2d');ctx.fillStyle=colors[team?i%2:i];ctx.strokeStyle='white';ctx.lineWidth=5;ctx.beginPath();ctx.arc(48,48,43,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='white';ctx.textAlign='center';ctx.font='900 62px sans-serif';ctx.fillText(i+1,48,71)
  let map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace
  tags[key]=new T.Sprite(new T.SpriteMaterial({map,depthTest:false,depthWrite:false}));tags[key].scale.setScalar(.67);tags[key].renderOrder=20
 }
 return tags[key]
}
function avatar(i,p){
 let c=colors[i],a=group(world),b=group(a),suit=[c,navy,'#faf1cb','#38a69a'][p.look%4]||c
 disc(a,'#244276',0,.038,0,1,.018,.68).material= mats.shade??=new T.MeshBasicMaterial({color:'#27194b',transparent:true,opacity:.38,depthWrite:false})
 let body=group(b)
 ball(body,suit,0,.63,0,.83,.89,.63);ball(body,c,0,.94,0,.91,.22,.78)
 ball(body,c,0,1.3,0,1.06,1.03,1.02);ball(body,navy,0,1.28,-.21,1.02,.76,.79)
 for(let k of [-1,1]){
  ball(body,white,k*.17,1.34,-.578,.085,.22,.065)
  ball(body,suit,k*.44,1.3,.04,.25,.43,.38)
  if(p.look%3===0)mesh(body,'cone',c,k*.31,1.8,0,.35,.47,.32).rotation.z=-k*.27
  if(p.look%3===1)ball(body,gold,k*.32,1.76,0,.35)
  if(p.wings)for(let l=0;l<3;l++)ball(body,l===1?gold:white,k*(.52+l*.15),.84+l*.13,.3,.29,.82,.19).rotation.z=-k*.85
 }
 if(p.look%3===2){disc(body,gold,0,1.74,0,1.16,.12);disc(body,gold,0,1.88,0,.73,.28)}
 let limbs=[-1,1].map(k=>{let foot=group(body,k*.22,.48,0);ball(foot,navy,0,-.28,-.07,.38,.3,.52);ball(foot,white,0,-.36,-.08,.39,.16,.52);let arm=group(body,k*.45,.84,0);ball(arm,suit,0,-.17,0,.26,.45,.3);ball(arm,c,0,-.33,0,.32);return [foot,arm]})
 if(p.blade){let arm=limbs[0][1];box(arm,gold,0,-.3,-.22,.39,.09,.08);box(arm,white,0,-.3,-.66,.17,.08,.85)}
 const skin=custom(p,b)
 if(skin)body.visible=false
 return {a,b,limbs,skin}
}
function surface(g,c){
 if(mats['floor'+g])return mats['floor'+g]
 let el=document.createElement('canvas');el.width=1024;el.height=704
 let ctx=el.getContext('2d');ctx.fillStyle=c;ctx.fillRect(0,0,1024,704)
 if([9,10].includes(g)){
 for(let i=0;i<32;i++)for(let j=-1;j<5;j++){
  ctx.fillStyle='hsla(33,90%,'+(50+Math.random()*26)+'%,'+(g===9?.86:.43)+')'
  ctx.fillRect(32*i,j*160+(i%3)*50,31,159)
 }
 }else if(g===8){
 ctx.fillStyle='#278bd6';ctx.fillRect(0,0,1024,704)
 ctx.fillStyle='#2377bc';ctx.fillRect(0,0,1024,90);ctx.fillRect(0,614,1024,90)
 ctx.fillStyle='white';for(let y of [90,611])ctx.fillRect(25,y,973,4);ctx.fillRect(260,351,505,4)
 }else if(g===6){
 for(let i=0;i<12;i+=2){ctx.fillStyle='#00503329';ctx.fillRect(i*85,0,85,704)}
 }else if(g===7){
 ctx.fillStyle='#c67a3d38';for(let i=0;i<2400;i++)ctx.fillRect(Math.random()*1024,Math.random()*704,Math.random()*7,2)
 }else{
 for(let i=0;i<16;i++)for(let j=0;j<11;j++){ctx.fillStyle=(i+j)%2?'#ffffff14':'#14336a0e';ctx.fillRect(i*64,j*64,63,63)}
 }
 for(let i=0;i<90000;i++){ctx.fillStyle=i%2?'#112b5b14':'#ffffff1c';ctx.fillRect(Math.random()*1024,Math.random()*704,2,2)}
 let shade=ctx.createRadialGradient(512,320,152,512,352,625);shade.addColorStop(0,'#ffffff13');shade.addColorStop(1,'#19135249');ctx.fillStyle=shade;ctx.fillRect(0,0,1024,704)
 let tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return mats['floor'+g]=new T.MeshBasicMaterial({map:tex})
}
function board(g,n){
 let c=['#7264d8','#465eb3','#7660b0','#466f98','#2aaf93','#f3b985','#36af79','#ffd282','#46b898','#ec9666','#8067c1'][g]
 const edge='#213865'
 if(g===0){disc(world,edge,0,-.48,0,11.8,.85);disc(world,c,0,-.09,0,11.6,.2).material=surface(g,c);ring(world,gold,0,.04,0,11.3);ring(world,white,0,.032,0,4)}
 else{
 box(world,edge,0,-.54,0,16.75,1,11.75);box(world,c,0,-.1,0,16.5,.24,11.5).material=surface(g,c)
 for(let k of [-1,1]){box(world,white,0,.038,k*5.42,15.9,.025,.09);box(world,white,k*7.9,.038,0,.09,.025,10.9)}
 if(g===6||g===8||g===7)box(world,white,0,.04,0,.12,.04,11)
 if(g===6){ring(world,white,0,.05,0,4);for(let k of [-1,1]){for(let j of [-1,1])box(world,colors[k>0?1:0],k*7.97,1,j*2,.2,2,.2);box(world,white,k*7.97,2,0,.18,.18,4.2);box(world,white,k*6.2,.04,0,.09,.03,5.35);for(let j of [-1,1])box(world,white,k*7,.04,j*2.65,1.65,.03,.1)}}
 if(g===7||g===8){let ht=g===7?1.65:.83;for(let k of [-1,1])disc(world,navy,0,ht/2,k*5.4,.16,ht+.22);box(world,white,0,ht,0,.11,.09,11);for(let i=-5;i<=5;i+=.5)box(world,navy,0,ht/2,i,.024,ht,.024);for(let y=.2;y<ht;y+=.3)box(world,navy,0,y,0,.02,.02,10.8);for(let k of [-1,1])box(world,white,k*4,.04,0,.08,.02,10.8)}
 if(g===1)for(let i=0;i<9;i++){box(world,i%2?white:navy,-7+i*1.75,.05,-5.08,1.75,.04,.48);box(world,i%2?navy:white,-7+i*1.75,.05,-4.6,1.75,.04,.48)}
 if(g===1||g===10)for(let i=1;i<(g===1?8:n);i++){let x=g===1?-8+i*2:lane(i,n)-2;box(world,'#d8deff',x,.045,0,.07,.025,11)}
 if(g===5){
 for(let i=0;i<3;i++){box(world,white,-6,.46,(i-1)*3,2,.86,2);food(world,i+1,-6,1.32,(i-1)*3)}
 box(world,navy,0,.44,0,2,.8,2);disc(world,'#ff6936',0,.9,0,1.5);disc(world,navy,0,1,0,1.18,.28)
 box(world,'#59bc98',6,.49,0,2,1,2.6);disc(world,white,6,1.05,0,1.45)
 }
 if(g===9){disc(world,navy,0,1.48,-5,.2,3);box(world,white,0,2.95,-4.85,2.65,1.7,.16);box(world,'#e45038',0,2.8,-4.75,1.25,.68,.08);ring(world,navy,0,2.5,-4,1.5);ring(world,white,0,.04,-3,3.7)}
 }
}
function food(par,k,x,y,z){ball(par,['', '#ff3d3d','#ffd33c','#64e54d','#fff7d0'][k],x,y,z,.79,k===4?.29:.73);if(k!==4)ball(par,'#197748',x,y+.35,z,.3,.17,.27);else ball(par,'#fa8844',x,y+.15,z,.55,.28,.54)}
let floating,cloudFx=[]
let loading,assetsReady=false
export function ready(){return loading??=Promise.all([loadHeroes(),loadTown()]).then(()=>{assetsReady=true;invalidate()})}
function init(s,parent,key,playing){
 for(let actor of actors||[])if(actor.skin)actor.b.traverse(o=>{if(o.isMesh&&o.material.map){o.geometry.dispose();o.material.map.dispose();o.material.dispose()}})
 tracked=null;old=key;host=parent;parent.append(r.domElement)
 scene=new T.Scene();scene.add(new T.HemisphereLight(0xfffbf3,0xffecff,2.12))
 let sun=new T.DirectionalLight(0xfff2d9,2.05);sun.position.set(-4,10,6);scene.add(sun)
 world=group(scene);dynamic=group(world);floating=village(world,!playing);cloudFx=[]
 if(playing)board(s.g,s.p.length)
 else for(let i=0;i<22;i++)cloudFx.push(ball(floating,'#c7faff',0,0,0,.105))
 actors=s.p.map((p,i)=>avatar(i,playing&&s.g>=6?{...p,blade:false}:p))
}
export function invalidate(){old=''}
export function draw(s,parent,playing,viewer=0){
 initRenderer()
 let key=[s.g,playing,s.p.map(p=>[p.look,p.blade,p.wings,p.id].join(':')).join('/')].join('-')
 if(old!==key){
  init(s,parent,key,playing)
  if(assetsReady)for(const p of s.p)dress(p.look)?.then(invalidate,()=>{})
 }
 let w=host.clientWidth,h=host.clientHeight;if(!w||!h)return
 if(w!==r.domElement.clientWidth||h!==r.domElement.clientHeight)r.setSize(w,h)
 let aspect=w/h,half=playing?Math.max(8.25,9.7/aspect):Math.max(10.1,15.9/aspect)
 const tennis=playing&&s.g===8,cam=tennis?baseline:overhead
 cam.left=-half*aspect;cam.right=half*aspect;cam.top=half;cam.bottom=-half
 if(tennis){
  const focus=s.p[viewer]||s.p[0],dir=focus.i%2?-1:1
  const wide=s.p.length>2,now=performance.now()
  if(!tracked||tracked.id!==focus.id){
   tracked={id:focus.id,z:focus.z,x:Math.abs(focus.x),at:now}
   for(const o of floating.children)o.visible=!(o.position.x*dir < -8.3&&Math.abs(o.position.z)<8.5)
  }
  const ease=1-Math.exp(-Math.max(0,now-tracked.at)/112)
  tracked.at=now;tracked.z+=(focus.z-tracked.z)*ease;tracked.x+=(Math.abs(focus.x)-tracked.x)*ease
  const z=tracked.z*(wide?.6:.82),depth=12.55+Math.max(-1,tracked.x-5.3)*.93
  cam.aspect=aspect;cam.fov=Math.min(81,Math.max(wide?57:51,2*Math.atan((wide?.74:.64)/aspect)*180/Math.PI))
  cam.position.set(-dir*depth,wide?5.95:5.05,z)
  const rise=s.ball.kind==='lob'?Math.max(0,s.ball.y-2)*.48:0
  cam.lookAt(0,.65+rise,z*.41+s.ball.z*(aspect<1?.29:.105))
 }else if(playing){cam.position.set(s.g===7?3.6:0,20,20);cam.lookAt(0,.3,0)}
 else{cam.position.set(Math.sin(s.t*.29)*3.5,14,29);cam.lookAt(0,.85,0)}
 cam.updateProjectionMatrix()
 dynamic.clear()
 const g=s.g,t=s.t
 if(!playing){
  world.position.y=Math.sin(t*1.05)*.2
  cloudFx.forEach((o,i)=>{let a=i*2.399,f=(t*1.2+i*.18)%1;o.position.set(Math.cos(a)*1.45*f,.86+Math.sin(f*3.14)*1.82,-3+Math.sin(a)*1.45*f)})
  for(let p of s.p){
   const {a,b,skin}=actors[p.i]
   const off=p.i-(s.p.length-1)/2
   a.position.set(s.p.length>4?(p.i%4-1.5)*1.87:off*(s.p.length>2?2.21:3.4),.4,s.p.length>4?(p.i<4?1.47:3.65):2.65)
   a.scale.setScalar(s.p.length>4?1.22:s.p.length>2?1.6:2.1)
   b.rotation.y=Math.PI+Math.sin(t*.93+p.i)*.17-off*.2
   if(skin)skin(t+p.i*.6,false)
   ring(dynamic,colors[p.i],a.position.x,.445,a.position.z,a.scale.x*1.42)
  }
  r.render(scene,cam);return
 }
 const held=new Set(),release=new Map()
 for(let p of s.p){
 let {a,b,limbs,skin}=actors[p.i],c=colors[p.i];a.position.set(p.x,0,p.z);b.rotation.y=p.angle;b.position.y=p.y+.045+(p.run?.09*Math.abs(Math.sin(t*12)):Math.sin(t*3)*.023)
 const sport=g>=6?pose(p,g):null
 b.rotation.z=p.hit>0?.4:!sport&&p.flash>0?Math.sin(p.flash*16)*.24:0;b.rotation.x=!sport&&p.flash>0?-.23:0
 if(sport){
  b.position.y+=sport.jump
  const arm=group(dynamic,p.x,b.position.y,p.z);arm.rotation.y=p.angle
  const grip=group(arm,...sport.palm.toArray())
  if(g===8){
   grip.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),sport.shaft)
   box(grip,navy,0,.17,0,.115,.65,.115)
   box(grip,white,0,.48,0,.07,.31,.07)
   mesh(grip,'ring',gold,0,.94,0,.77,.89,.95)
   for(let j=-2;j<=2;j++){
    box(grip,white,j*.11,.94,0,.018,.71-Math.abs(j)*.066,.021)
    box(grip,white,0,.94+j*.13,0,.61-Math.abs(j)*.05,.022,.021)
   }
  }
  // Keep the contact point on the animated limb, while physics responds immediately.
  if(s.ball?.striker===p.i&&s.ball.kind!=='serve'&&s.ball.lock>0&&p.action>0&&sport.t>.12&&sport.t<.47){
   const point=g===6?sport.foot.clone():sport.palm.clone()
   if(g===8)point.addScaledVector(sport.shaft,.94)
   point.z-=g===8?.1:.25
   const v=arm.localToWorld(point)
   release.set(s.ball,[v,Math.sin(Math.PI*(sport.t-.12)/.35)**2])
  }
  if(g===9||g===10){
   let shot=s.o.find(q=>q.i===p.i&&(q.type==='hoop'||q.type==='bowl'))
   if(shot&&sport.t>=.25&&sport.t<.44){
    let v=grip.localToWorld(new T.Vector3(g===9?-sport.side*.24:sport.side*.13,g===9?.085:-.14,-.1))
    release.set(shot,[v,(.44-sport.t)/.19])
   }
   if(!shot||p.action>0&&sport.t<.25){
    if(shot)held.add(shot)
    let q=ball(grip,g===9?'#fd8028':c,g===9?-sport.side*.24:sport.side*.13,g===9?.085:-.14,-.1,.64)
    if(g===9)mesh(grip,'ring',navy,q.position.x,q.position.y,q.position.z,.67,.67,.67)
   }
  }
  if(p.action>0){
   let pulse=ring(dynamic,p.power>.72?'#ff7823':p.power>.4?gold:'#b3ffff',p.x,.14,p.z,1.58+sport.t*(.67+p.power*1.4));pulse.rotation.x=1.41
   if(sport.t<.6)for(let k=0;k<5;k++)ball(arm,white,(k-2)*.23,.9+k*.1,-.51-sport.t*(2+p.power),.085)
  }
 }
 if(skin)skin(Math.max(0,t),p.run,sport)
 for(let i=0;i<2;i++){let [leg,arm]=limbs[i],k=p.run?Math.sin(t*14+i*Math.PI):0;leg.rotation.x=k*.75;arm.rotation.x=p.flash>0?1.9:-k*.85}
 let hue=g>=6&&g<=8?colors[p.i%2]:c
 ring(dynamic,hue,p.x,.071,p.z,1.45)
 if(g===8&&((s.phase==='serve'&&s.server===p.i)||s.smashFor===p.i)){
  const size=1.93+.21*Math.sin(t*8)
  ring(dynamic,s.smashFor===p.i?'#ff8938':'#f7ff46',p.x,.085,p.z,size)
 }
 mesh(dynamic,'cone',g===8?hue:c,p.x,2.34+p.y+(sport?.jump||0),p.z,.38,.37,.38).rotation.x=Math.PI
 if(s.p.length>4||g===8&&s.p.length>2){const text=numberTag(p.i,g===8);text.position.set(p.x,2.95+(sport?.jump||0),p.z);dynamic.add(text)}
 if(g===2&&s.bomb===p.i){ball(dynamic,navy,p.x,2.92,p.z,.86);ball(dynamic,'#ff502c',p.x,3.38,p.z,.29)}
 if(g===5&&p.carry)food(dynamic,p.carry,p.x,2.86,p.z)
 if(g===9||g===10){
 let x=p.x,z=p.z
 if(g===9){box(dynamic,navy,x,2.72,z,2,.21,.11);box(dynamic,'#77ff46',x,2.75,z,.58,.26,.14);ball(dynamic,white,x+p.aim,2.81,z,.22)}
 else for(let k=1;k<7;k++)disc(dynamic,white,x+p.aim*k*.19,.09,z-k*.61,.14)
 }
 }
 if(g===8){
  const b=s.ball
  if(s.phase==='rally'&&b.rally&&b.lock<.15){
   const hue=b.kind==='lob'?'#67ffff':b.kind==='smash'?'#ff5037':b.drive>.74?'#ffac24':'#d9fc74'
   for(let j=1;j<=7;j++){
    const d=j*.012
    ball(dynamic,hue,b.x-b.vx*d,Math.max(.28,b.y-b.vy*d-4.5*d*d),b.z-b.vz*d,.36-j*.042)
   }
  }
  if(s.phase==='rally'&&!b.bounce){
   const eta=(b.vy+Math.sqrt(Math.max(0,b.vy*b.vy+18*(b.y-.32))))/9
   const landX=b.x+b.vx*eta,landZ=b.z+b.vz*eta
   if(Math.abs(landX)<7.9&&Math.abs(landZ)<5.3){
    ring(dynamic,'#eeff70',landX,.078,landZ,.86+Math.min(1,eta)*.5)
    disc(dynamic,'#eeff70',landX,.078,landZ,.18)
   }
  }
 }
 if(g===1)for(let i=0;i<10;i++)for(let k of [-1,1])box(dynamic,gold,k*7.45,.05,(i*1.2+t*6)%12-6,.22,.025,.72)
 for(let o of [...s.o,...(s.ball?[s.ball]:[])]){
 if(held.has(o))continue
 let {type,x,z,y}=o,c=colors[o.i]
 if(release.has(o)){
  const [v,w]=release.get(o)
  x+=(v.x-x)*w;z+=(v.z-z)*w;y=T.MathUtils.lerp(y||.39,Math.max(.36,v.y),w)
 }
 if(type==='bar'){box(dynamic,'#fa4e61',x,.36,z,1.93,.69,.48);box(dynamic,white,x,.7,z,.68,.025,.48)}
 if(type==='gem'){let a=mesh(dynamic,'gem',gold,x,.72+Math.sin(t*4+x)*.16,z,.75,1,.75);a.rotation.y=t*3;ball(dynamic,white,x-.1,.9,z+.18,.13)}
 if(type==='mob'){ball(dynamic,'#8e4bde',x,.58,z,1.15,1.2,1.15);for(let k of [-1,1]){mesh(dynamic,'cone',gold,x+k*.32,1.12,z,.31,.45,.31);ball(dynamic,white,x+k*.22,.83,z+.45,.19)}}
 if(type==='shot')ball(dynamic,gold,x,.6,z,.4)
 if(type==='spot'){disc(dynamic,c,x,.06,z,2);ring(dynamic,white,x,.09,z,1.95)}
 if(type==='pin'){ball(dynamic,white,x,.4,z,.48,.89,.48);disc(dynamic,'#f44c68',x,.72,z,.31,.14);ball(dynamic,white,x,.91,z,.35)}
 if(['ball','bowl','hoop'].includes(type)){disc(dynamic,navy,x,.064,z,.67);ball(dynamic,g===6?white:g===8?'#f3ff29':g===10?c:gold,x,y||.39,z,g===8?.43:.81);if(type==='ball')ring(dynamic,navy,x,.08,z,1.06)}
 }
 for(let f of s.fx)ring(dynamic,f.c,f.x,.1,f.z,.4+(.36-f.t)*6)
 r.render(scene,cam)
}
