import * as T from 'three'
import {games,colors,lane} from './game.js'
import {custom} from './wardrobe.js'
const r=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'})
r.setPixelRatio(Math.min(1.6,devicePixelRatio))
const cam=new T.OrthographicCamera(),mats={},geos={}
let scene,world,dynamic,actors,base,host,old='',live=false
function group(parent,x=0,y=0,z=0){let o=new T.Group;parent.add(o);o.position.set(x,y,z);return o}
function mesh(root,shape,c,x,y,z,w,h,d){
 let geo=geos[shape]??=shape==='cube'?new T.BoxGeometry():shape==='ball'?new T.SphereGeometry(.5,16,12):shape==='gem'?new T.OctahedronGeometry(.5):shape==='ring'?new T.TorusGeometry(.48,.024,8,44):shape==='cone'?new T.ConeGeometry(.5,1,10):new T.CylinderGeometry(.5,.5,1,40)
 let mat=mats[c]??=new T.MeshStandardMaterial({color:c,roughness:.77,flatShading:shape==='gem'})
 let o=new T.Mesh(geo,mat);root.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);return o
}
const box=(a,...p)=>mesh(a,'cube',...p),ball=(a,c,x,y,z,w,h=w,d=w)=>mesh(a,'ball',c,x,y,z,w,h,d),disc=(a,c,x,y,z,w,h=.04,d=w)=>mesh(a,'disc',c,x,y,z,w,h,d),ring=(a,c,x,y,z,w)=>{let o=mesh(a,'ring',c,x,y,z,w,w,w);o.rotation.x=Math.PI/2;return o}
const white='#fff9db',navy='#272445',gold='#ffbb24'
function avatar(i,p){
 let c=colors[i],a=group(world),b=group(a),suit=[c,navy,'#faf1cb','#38a69a'][p.look%4]||c
 disc(a,'#244276',0,.038,0,1,.018,.68)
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
function board(g,n){
 let c=['#7264d8','#465eb3','#7660b0','#466f98','#2aaf93','#f3b985','#36af79','#ffd282','#46b898','#ec9666','#8067c1'][g]
 const edge='#213865'
 if(g===0){disc(world,edge,0,-.48,0,11.8,.85);disc(world,c,0,-.09,0,11.6,.2);ring(world,gold,0,.04,0,11.3);ring(world,white,0,.032,0,4)}
 else{
 box(world,edge,0,-.54,0,16.75,1,11.75);box(world,c,0,-.1,0,16.5,.24,11.5)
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
 for(let k of [-1,1])for(let j=-3;j<=3;j++){
  let x=j*2.7,z=k*7.4
  box(world,'#eef6ff',x,-.56,z,2.56,1.2,1.7)
  for(let l=-1;l<=1;l++){let y=.42+Math.random()*.22;ball(world,[gold,'#f86877','#4c6dd8','#25cda0'][Math.floor(Math.random()*4)],x+l*.71,y,z,.64,.8,.62);if(k<0)for(let a of [-1,1])ball(world,navy,x+l*.71+a*.105,y+.06,z+.29,.065,.13,.06)}
 }
 for(let x of [-10,10])for(let z of [-6,-2,2,6]){
  disc(world,'#157a8a',x,-.55,z,2.1,1.4);disc(world,'#69d9aa',x,.18,z,2.1,.18);disc(world,'#986351',x,1.18,z,.27,2)
  for(let i=0;i<7;i++){let a=i*6.283/7;let leaf=ball(world,i%2?'#1eb081':'#8edb69',x+.66*Math.sin(a),2.2,z+.66*Math.cos(a),.66,.36,1.89);leaf.rotation.y=a}
 }
}
function food(par,k,x,y,z){ball(par,['', '#ff3d3d','#ffd33c','#64e54d','#fff7d0'][k],x,y,z,.79,k===4?.29:.73);if(k!==4)ball(par,'#197748',x,y+.35,z,.3,.17,.27);else ball(par,'#fa8844',x,y+.15,z,.55,.28,.54)}
function init(s,parent,key){
 for(let actor of actors||[])if(actor.skin)actor.b.traverse(o=>{if(o.isMesh&&o.material.map){o.geometry.dispose();o.material.map.dispose();o.material.dispose()}})
 old=key;host=parent;parent.append(r.domElement)
 scene=new T.Scene();scene.background=new T.Color('#75dafa');scene.add(new T.HemisphereLight(0xfffbf3,0xffecff,2.12))
 let sun=new T.DirectionalLight(0xfff2d9,2.05);sun.position.set(-4,10,6);scene.add(sun)
 world=group(scene);dynamic=group(world);board(s.g,s.p.length)
 actors=s.p.map((p,i)=>avatar(i,p))
}
export function invalidate(){old=''}
export function draw(s,parent,playing){
 let key=[s.g,playing,s.p.map(p=>[p.look,p.blade,p.wings,p.id].join(':')).join('/')].join('-')
 if(old!==key)init(s,parent,key)
 let w=host.clientWidth,h=host.clientHeight;if(!w||!h)return
 if(w!==r.domElement.clientWidth||h!==r.domElement.clientHeight)r.setSize(w,h)
 let aspect=w/h,half=playing?Math.max(7.45,9.15/aspect):Math.max(5.65,8/aspect)
 cam.left=-half*aspect;cam.right=half*aspect;cam.top=half;cam.bottom=-half
 cam.position.set(playing?0:Math.sin(s.t*.43)*4,playing?21:17,playing?18:19);cam.lookAt(0,.28,0);cam.updateProjectionMatrix()
 dynamic.clear()
 const g=s.g,t=s.t
 for(let p of s.p){
 let {a,b,limbs,skin}=actors[p.i],c=colors[p.i];a.position.set(p.x,0,p.z);b.rotation.y=p.angle;b.position.y=p.y+.045+(p.run?.09*Math.abs(Math.sin(t*12)):Math.sin(t*3)*.023)
 b.rotation.z=p.hit>0?.4:0
 if(skin)skin(Math.max(0,t),p.run)
 for(let i=0;i<2;i++){let [leg,arm]=limbs[i],k=p.run?Math.sin(t*14+i*Math.PI):0;leg.rotation.x=k*.75;arm.rotation.x=p.flash>0?1.9:-k*.85}
 let hue=g>=6&&g<=8?colors[p.i%2]:c
 ring(dynamic,hue,p.x,.071,p.z,1.45)
 mesh(dynamic,'cone',hue,p.x,2.34+p.y,p.z,.38,.37,.38).rotation.x=Math.PI
 if(g===2&&s.bomb===p.i){ball(dynamic,navy,p.x,2.92,p.z,.86);ball(dynamic,'#ff502c',p.x,3.38,p.z,.29)}
 if(g===5&&p.carry)food(dynamic,p.carry,p.x,2.86,p.z)
 if(g===9||g===10){
 let x=p.x,z=p.z
 if(g===9){box(dynamic,navy,x,2.72,z,2,.21,.11);box(dynamic,'#77ff46',x,2.75,z,.58,.26,.14);ball(dynamic,white,x+p.aim,2.81,z,.22)}
 else for(let k=1;k<7;k++)disc(dynamic,white,x+p.aim*k*.19,.09,z-k*.61,.14)
 }
 }
 if(g===1)for(let i=0;i<10;i++)for(let k of [-1,1])box(dynamic,gold,k*7.45,.05,(i*1.2+t*6)%12-6,.22,.025,.72)
 for(let o of [...s.o,...(s.ball?[s.ball]:[])]){
 let {type,x,z,y}=o,c=colors[o.i]
 if(type==='bar'){box(dynamic,'#fa4e61',x,.36,z,1.93,.69,.48);box(dynamic,white,x,.7,z,.68,.025,.48)}
 if(type==='gem'){let a=mesh(dynamic,'gem',gold,x,.72+Math.sin(t*4+x)*.16,z,.75,1,.75);a.rotation.y=t*3;ball(dynamic,white,x-.1,.9,z+.18,.13)}
 if(type==='mob'){ball(dynamic,'#8e4bde',x,.58,z,1.15,1.2,1.15);for(let k of [-1,1]){mesh(dynamic,'cone',gold,x+k*.32,1.12,z,.31,.45,.31);ball(dynamic,white,x+k*.22,.83,z+.45,.19)}}
 if(type==='shot')ball(dynamic,gold,x,.6,z,.4)
 if(type==='spot'){disc(dynamic,c,x,.06,z,2);ring(dynamic,white,x,.09,z,1.95)}
 if(type==='pin'){ball(dynamic,white,x,.4,z,.48,.89,.48);disc(dynamic,'#f44c68',x,.72,z,.31,.14);ball(dynamic,white,x,.91,z,.35)}
 if(['ball','bowl','hoop'].includes(type)){disc(dynamic,navy,x,.064,z,.67);ball(dynamic,g===6?white:g===8?'#f3ff29':g===10?c:gold,x,y||.39,z,g===8?.6:.81);if(type==='ball')ring(dynamic,navy,x,.08,z,1.06)}
 }
 for(let f of s.fx)ring(dynamic,f.c,f.x,.1,f.z,.4+(.36-f.t)*6)
 r.render(scene,cam)
}
