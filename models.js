// Boards, match objects and menu icons.
import * as T from 'three'
import {Kit,prefab} from './kit.js'
import {paint} from './props.js'
import {colors,lane} from './game.js'
import {strip} from './runner.js'
import {buildLand,pillars} from './land.js'
import {items} from './race.js'
import {room,dishes} from './warung.js'
import {toys,toyIcons} from './mainan.js'
// Size of the small round stage in the lobby of Battle Arena.
const R=6.6
const TAU=Math.PI*2,white=paint.cream,ink=paint.ink
const floors={}
function floor(g,n){
 const key=g+'-'+(g===10?n:0);if(floors[key])return floors[key]
 const el=document.createElement('canvas');el.width=1024;el.height=704
 const c=el.getContext('2d'),W=1024,H=704,r=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
 const sx=x=>(x/16.5+.5)*W,sy=z=>(z/11.5+.5)*H
 const line=(x0,z0,x1,z1,w=6,f='#fff6dd')=>{c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(sx(x0),sy(z0));c.lineTo(sx(x1),sy(z1));c.stroke()}
 const grain=(k,a,b)=>{for(let i=0;i<k;i++){c.fillStyle=i%2?a:b;c.fillRect(Math.random()*W,Math.random()*H,2,2)}}
 if(g===0){
  // Kawung batik medallion.
  r(0,0,W,H,'#6a3fc4');c.save();c.translate(512,352);c.scale(1,704/1024)
  for(const [R,f] of [[512,'#ffbe33'],[470,'#4b2a9c'],[340,'#7a4ddc'],[190,'#ffbe33'],[172,'#4b2a9c']]){c.fillStyle=f;c.beginPath();c.arc(0,0,R,0,7);c.fill()}
  const petal=(a,d,w,h,f)=>{c.save();c.rotate(a);c.translate(d,0);c.fillStyle=f;c.beginPath();c.ellipse(0,0,w,h,0,0,7);c.fill();c.restore()}
  for(let i=0;i<24;i++)petal(i/24*TAU,406,46,20,i%2?'#ff7aa8':'#ffd76a');for(let i=0;i<12;i++){petal(i/12*TAU,265,58,24,'#a688f5');petal(i/12*TAU,265,30,9,'#4b2a9c')}
  for(let i=0;i<8;i++)petal(i/8*TAU,92,64,24,i%2?'#ff7aa8':'#fff0c8');c.restore();grain(16000,'#0000000d','#ffffff12')
 }else if(g===2){for(let i=0;i<12;i++)for(let j=0;j<8;j++)r(i*86,j*88,84,86,['#ff5d8a','#7a56d6','#14b8a6','#ffb52e'][(i*3+j*5)%4]);r(0,0,W,H,'#2b165533');grain(12000,'#0000000d','#ffffff14')}
 else if(g===3){r(0,0,W,H,'#3c7f73');for(let i=0;i<150;i++){c.fillStyle=i%2?'#5aa58c40':'#22595c50';c.beginPath();c.ellipse(Math.random()*W,Math.random()*H,20+Math.random()*50,14+Math.random()*30,Math.random()*3,0,7);c.fill()}c.strokeStyle='#8fe0b955';c.lineWidth=12;c.beginPath();c.ellipse(512,352,300,220,0,0,7);c.stroke();grain(20000,'#d9ffe020','#06323c22')}
 else if(g===4||g===7){r(0,0,W,H,g===4?'#ffdf9e':'#ffe3a8');for(let i=0;i<26;i++){c.strokeStyle='#d9a55f38';c.lineWidth=5;c.beginPath();for(let x=0;x<=W;x+=16)c.lineTo(x,i*28+Math.sin(x/70+i)*8);c.stroke()}grain(26000,'#ffffff30','#b87d3a26')}
 else if(g===5){for(let i=0;i<16;i++)for(let j=0;j<11;j++)r(i*64,j*64,64,64,(i+j)%2?'#fff0d0':'#f7b98a');for(let i=0;i<17;i++){r(i*64-1,0,2,H,'#b8765a44');r(0,i*64-1,W,2,'#b8765a44')}grain(9000,'#0000000a','#ffffff20')}
 else if(g===6){for(let i=0;i<12;i++)r(i*86,0,86,H,i%2?'#4fb84f':'#5fca58');grain(26000,'#c9ff8a26','#1e6e3a26')}
 else if(g===8){r(0,0,W,H,'#e0664c');r(sx(-7.95),sy(-5.42),sx(7.95)-sx(-7.95),sy(5.42)-sy(-5.42),'#1f9a8a');r(sx(-7.95),sy(-3.95),sx(7.95)-sx(-7.95),sy(3.95)-sy(-3.95),'#23a896');for(const z of [-3.95,3.95])line(-7.95,z,7.95,z);line(-4,0,4,0);for(const x of [-4,4])line(x,-3.95,x,3.95);grain(24000,'#ffffff1c','#0a3f4a1c')}
 else if(g===9){
  for(let i=0;i<26;i++)r(i*40,0,39,H,`hsl(${26+i%3*3},72%,${61+i*7%9}%)`);r(sx(-2.3),0,sx(2.3)-sx(-2.3),sy(-.4),'#7a56d6');c.strokeStyle='#fff6dd';c.lineWidth=8
  const arc=(x,z,rad,a,b)=>{c.beginPath();c.ellipse(sx(x),sy(z),rad/16.5*W,rad/11.5*H,0,a,b);c.stroke()}
  arc(0,-4,5.9,0,Math.PI);line(-5.9,-4,-5.9,-5.75,8);line(5.9,-4,5.9,-5.75,8);arc(0,-.4,1.6,0,7);c.strokeRect(sx(-2.3),-9,sx(2.3)-sx(-2.3),sy(-.4)+9);arc(0,-4,1.25,0,Math.PI);line(-8.1,5.6,8.1,5.6,8);arc(0,5.6,1.8,Math.PI,TAU);grain(16000,'#ffffff18','#5a2a1018')
 }
 else if(g===10){r(0,0,W,H,'#2b1d63');for(let l=0;l<n;l++){const x=lane(l,n),a=sx(x-1.6),w=sx(x+1.6)-a;for(let i=0;i<8;i++)r(a+i*w/8,0,w/8-1,H,`hsl(${28+i%3*4},78%,${64+i*5%8}%)`);r(a-14,0,10,H,'#ff5d8a');r(a+w+4,0,10,H,'#35e0cf');c.fillStyle='#7a56d6';for(let i=-2;i<=2;i++){c.beginPath();const px=sx(x+i*.5),py=sy(.4+Math.abs(i)*.35);c.moveTo(px,py-24);c.lineTo(px-9,py+8);c.lineTo(px+9,py+8);c.fill()}}grain(9000,'#ffffff1a','#0000000d')}
 const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return floors[key]=new T.MeshLambertMaterial({map,...(g===10||g===2?{emissive:'#ffffff',emissiveMap:map,emissiveIntensity:.32}:{})})
}
const boards={}
let lanes
function running(root,k,n){
 if(!lanes){const el=document.createElement('canvas');el.width=256;el.height=512;const c=el.getContext('2d');for(let i=0;i<8;i++){c.fillStyle=i%2?'#ffffff':'#f0ece8';c.fillRect(0,i*64,256,64)}c.fillStyle='#ffffff';c.globalAlpha=.95;for(const x of [87,169])for(let i=0;i<4;i++)c.fillRect(x-3,i*128+20,6,78);lanes=new T.CanvasTexture(el);lanes.colorSpace=T.SRGBColorSpace;lanes.wrapT=T.RepeatWrapping;lanes.anisotropy=8}
 root.userData.strips=[]
 for(let i=0;i<n;i++){
  const map=lanes.clone();map.repeat.set(1,64/8);map.needsUpdate=true
  const top=new T.Mesh(new T.PlaneGeometry(3.8,64),new T.MeshLambertMaterial({map,color:new T.Color(colors[i]).lerp(new T.Color('#ffffff'),.42)}));top.rotation.x=-Math.PI/2;top.position.set(strip(i,n),.02,-20);top.receiveShadow=true;root.add(top);root.userData.strips.push(map)
  for(const d of [-1,1])k.add('box',colors[i],strip(i,n)+d*1.95,.07,-20,.12,.14,64,{shade:0})
 }
}
export function board(g,n){
 // n is the name of the stage when Battle Arena is being played.
 const key=g+'-'+(g===2&&n===0?'open':g===10||g===11||g===15||g===0&&typeof n==='string'?n:g===5?+(n>4):0);if(boards[key])return boards[key]
 const root=new T.Group,k=new Kit,gl=new Kit(true);boards[key]=root
 if(g===1||g===3||g===12||g===16||g===2&&n===0)return root
 if(g===0&&typeof n==='string'){buildLand(root,k,gl,n);k.mesh(root);gl.mesh(root);return root}
 if(g===11){running(root,k,n);k.mesh(root);return root}
 if(g===13){platform(k,gl);k.mesh(root);gl.mesh(root);return root}
 if(g===15){deck(k,gl,n);k.mesh(root);gl.mesh(root);return root}
 if(g===14){deck(k,gl);k.mesh(root);gl.mesh(root);return root}
 const top=new T.Mesh(g===0?new T.CircleGeometry(.5,72):new T.PlaneGeometry(),floor(g,n));top.rotation.x=-Math.PI/2;top.receiveShadow=true;root.add(top)
 if(g===0){
  // A raised round stage, tall enough that falling off means something.
  const d=2*R;top.scale.set(d-.5,d-.5,1);top.position.y=.012;k.add('disc',paint.yellow,0,-.06,0,d-.1,.13,d-.1,{shade:0});k.add('disc','#3c2360',0,-.32,0,d+.25,.44);k.add('disc','#5b3a86',0,-1.3,0,d-.7,1.6,d-.7,{shade:.6});k.add('disc','#2b1a48',0,-2.2,0,d+.5,.4)
  for(let i=0;i<24;i++){const a=i/24*TAU;k.add('ball',i%2?paint.red:'#ffe27a',Math.cos(a)*(d/2+.02),-.3,Math.sin(a)*(d/2+.02),.24)}
 }
 else{
  top.scale.set(...g===5?[17.6,13.2,1]:[16.5,11.5,1]);top.position.set(0,.012,g===5?-.6:0)
  const rim={2:'#ffd23f',3:'#2a5b66',4:'#a8693a',5:'#a8693a',6:white,7:'#a8693a',8:'#c4503f',9:'#4a2f8f',10:'#1a1244'}[g]
  k.add('box',rim,0,-.09,g===5?-.6:0,g===5?18.2:17,.18,g===5?13.8:12,{shade:0})
  const l=(x,z,w,d)=>k.add('box',white,x,.018,z,w,.02,d,{shade:0})
  if([6,7,8].includes(g)){for(const d of [-1,1]){l(0,d*5.42,15.9,.1);l(d*7.9,0,.1,10.9)}l(0,0,.1,10.9)}
  if(g===6){
   k.add('thin',white,0,.02,0,4,4,1.4,{rx:Math.PI/2});k.add('disc',white,0,.02,0,.35,.02)
   for(const d of [-1,1]){l(d*6.2,0,.1,5.35);for(const j of [-1,1]){l(d*7,j*2.65,1.65,.1);k.add('cyl',white,d*7.97,1,j*2,.18,2)}
    k.add('cyl',white,d*7.97,2,0,.18,4.18,.18,{rx:Math.PI/2});for(const j of [-1,1])k.beam(white,[d*7.97,2,j*2],[d*9.2,0,j*2],.08)
    for(let i=0;i<=8;i++){k.beam('#e6ecff',[d*8,2,-2+i*.5],[d*9.2,0,-2+i*.5],.028,'box')}for(let i=1;i<6;i++)k.add('box','#e6ecff',d*(8+i*.2),2-i*.333,0,.028,.028,4)
    k.add('box',colors[d>0?1:0],d*8,.05,0,.3,.06,4)}
  }
  if(g===7||g===8){
   const h=g===7?1.65:.83,c=g===7?paint.teal:ink
   for(const d of [-1,1]){k.add('cyl',paint.wood,0,(h+.2)/2,d*5.6,.24,h+.25);k.add('ball',paint.yellow,0,h+.26,d*5.6,.3)}
   k.add('box',white,0,h,0,.09,.13,11.1,{shade:0});for(let i=-5.5;i<=5.5;i+=.26)k.add('box',c,0,h/2+(g===7?.35:.02),i,.022,h-(g===7?.75:.05),.022);for(let y=g===7?.75:.12;y<h;y+=.2)k.add('box',c,0,y,0,.022,.022,11)
  }
  if(g===2)for(let i=0;i<34;i++){const a=i/34*TAU,x=Math.max(-8.3,Math.min(8.3,Math.cos(a)*11.5)),z=Math.max(-5.8,Math.min(5.8,Math.sin(a)*8.2));gl.add('ball',i%2?'#ffe27a':'#7af0dc',x,.1,z,.26)}
  if(g===5)room(k,gl,n)
  if(g===9){k.add('cyl',ink,0,1.75,-5.35,.26,3.6);k.beam(ink,[0,3,-5.35],[0,3,-4.85],.2);k.add('box',white,0,3.5,-4.8,2.9,1.9,.14);k.add('box',paint.red,0,3.25,-4.71,1.2,.09,.04);k.add('box',paint.red,0,3.95,-4.71,1.2,.09,.04);for(const d of [-1,1])k.add('box',paint.red,d*.56,3.6,-4.71,.09,.78,.04);k.add('torus','#ff6a2b',0,2.9,-4,1.35,1.35,.8,{rx:Math.PI/2});for(let i=0;i<14;i++){const a=i/14*TAU,b=a+.35;k.beam(white,[Math.cos(a)*.64,2.88,-4+Math.sin(a)*.64],[Math.cos(b)*.4,2,-4+Math.sin(b)*.4],.035,'box');k.beam(white,[Math.cos(b)*.64,2.88,-4+Math.sin(b)*.64],[Math.cos(a)*.4,2,-4+Math.sin(a)*.4],.035,'box')}}
  if(g===10)for(let i=0;i<n;i++){const x=lane(i,n);k.add('box','#1a1244',x,1.5,-5.7,3.5,3,.4);gl.add('box',colors[i],x,2.75,-5.45,3.2,.18,.06);gl.add('box',colors[i],x,.1,-5.4,3.2,.1,.06);for(let j=0;j<3;j++)gl.add('ball','#ffe27a',x-.9+j*.9,2.2,-5.47,.34,.34,.08)}
 }
 k.mesh(root);if(gl.p.length)gl.mesh(root);return root
}
export function food(i,k,x=0,y=0,z=0,s=1){
 if(i===1){k.add('ball','#f0483e',x,y,z,.62*s,.54*s,.62*s);k.add('spike','#2f8f46',x,y+.27*s,z,.3*s,.14*s,.3*s)}
 if(i===2){k.add('ball','#ffc531',x,y,z,.36*s,.9*s,.36*s,{rz:.7});for(const d of [-1,1])k.add('dia','#5bb84a',x-.16*s,y-.14*s,z+d*.12*s,.3*s,.75*s,.12*s,{rz:.7+d*.25})}
 if(i===3){k.add('leaf','#8ad651',x,y,z,.68*s,.6*s,.68*s);k.add('leaf','#c9f08a',x,y+.1*s,z,.48*s,.46*s,.48*s)}
 if(i===4){k.add('taper','#d64b3c',x,y,z,.95*s,.42*s,.95*s,{rx:Math.PI});k.add('cyl',white,x,y+.2*s,z,.9*s,.07*s);k.add('ball','#ffb64a',x,y+.2*s,z,.72*s,.3*s,.72*s);k.add('ball','#8ad651',x+.12*s,y+.36*s,z,.2*s);k.add('ball','#f0483e',x-.14*s,y+.35*s,z+.08*s,.2*s);k.beam('#a8693a',[x+.1*s,y+.2*s,z],[x+.5*s,y+.8*s,z-.1*s],.05*s)}
}
function platform(k,gl){
 // Bamboo raft over the water, edge at x = 4.3.
 for(let i=0;i<20;i++)k.add('cyl',i%2?'#c9c25a':'#b5b04a',0,-.14,-2.55+i*.268,.27,9.3,.27,{rz:Math.PI/2})
 for(const x of [-3.9,-1.3,1.3,3.9])k.add('box',paint.rope,x,.015,0,.16,.05,5.4,{shade:0})
 for(const d of [-1,1]){k.add('box',d>0?colors[1]:colors[0],d*4.1,.02,0,.42,.06,5.4,{shade:0});for(const z of [-2.6,2.6]){k.add('cyl','#8f9a3c',d*4.2,-1,z,.4,3.2);k.add('ball',paint.yellow,d*4.2,.7,z,.44)}}
 k.add('box',white,0,.02,0,.1,.05,5.4,{shade:0})
 for(const x of [-3,0,3])for(const z of [-2,2])k.add('cyl',paint.woodDark,x,-1.7,z,.34,2.8)
 for(const d of [-1,1]){k.beam('#8f9a3c',[d*7,-1.6,-4.6],[d*7,4.2,-4.6],.26);for(let i=0;i<7;i++)k.add('box',i%2?white:paint.red,d*7,3.7-i*.42,-4.4,1.3,.42,.07,{shade:.05});gl.add('ball','#ffd87a',d*7,4.5,-4.6,.6)}
}
function deck(k,gl,anglers=0){
 for(let i=0;i<34;i++)k.add('box',i%2?'#c48a55':'#b87d49',-16.5+i,-.12,4.7,.96,.2,18.6,{shade:0})
 k.add('box',paint.woodDark,0,-.45,-4.4,34,.5,.4);for(let i=0;i<9;i++)k.add('cyl',paint.woodDark,-16+i*4,-1.2,-4.2,.5,2.8)
 k.add('box',paint.woodDark,0,-.3,4.7,34,.1,18.4,{shade:0})
 for(let i=0;i<anglers;i++){const x=(i-(anglers-1)/2)*3.5;k.add('box',colors[i],x,.0,-3.1,2.3,.08,2.3,{shade:0});k.add('box','#fff3d6',x,.02,-3.1,1.9,.08,1.9,{shade:0})
  k.add('taper',['#2c7be5','#f0483e'][i%2],x+1.35,.34,-2.2,.7,.62,.7,{rx:Math.PI});k.add('cyl','#8fe6f2',x+1.35,.6,-2.2,.6,.06);k.add('box',paint.teal,x-1.35,.2,-1.9,.8,.4,.5);k.add('box',paint.yellow,x-1.35,.43,-1.9,.84,.08,.54);k.add('box',ink,x-1.35,.5,-1.9,.26,.08,.1)}
 if(anglers)for(const d of [-1,1]){k.add('cyl',paint.wood,d*7.4,.5,-1,1,1);k.add('box',paint.wood,d*7.6,.35,.6,1,.7,1);k.add('ball','#8fe6f2',d*7.6,.75,.6,.8,.3,.8)}
 if(!anglers)for(let i=0;i<4;i++){const x=(i-1.5)*3.5;k.add('box','#4fae3f',x,.02,2.9,2.5,.1,2.6,{shade:0});k.add('box','#6cc957',x,.05,2.9,2.1,.1,2.2,{shade:0});k.add('cyl',white,x,.14,2.3,.12,.16)}
 for(const d of [-1,1]){k.add('cyl',paint.woodDark,d*9,.8,-3.6,.22,1.9);gl.add('ball','#ffd87a',d*9,1.9,-3.6,.5)}
}
function patches(k,c,n,s=1){for(let i=0;i<n;i++){const y=1-(i+.5)/n*2,a=i*2.4,r=Math.sqrt(1-y*y),d=new T.Vector3(Math.cos(a)*r,y,Math.sin(a)*r);k.beam(c,d.clone().multiplyScalar(.4*s).toArray(),d.clone().multiplyScalar(.5*s).toArray(),.3*s)}}
export const make={
 football:k=>{k.add('ball','#ffffff',0,0,0,1,1,1,{shade:.2});patches(k,ink,12)},
 volley:k=>{k.add('ball','#ffffff',0,0,0,1,1,1,{shade:.2});for(const [c,o] of [[paint.blue,{}],[paint.yellow,{rx:Math.PI/2}],[paint.red,{ry:Math.PI/2}]])k.add('torus',c,0,0,0,.86,.86,1.6,o)},
 tennis:k=>{k.add('ball','#e4ff3d',0,0,0,1,1,1,{shade:.2});k.add('thin','#fff',0,0,0,1,1,1.6,{rx:.6,ry:.6})},
 basket:k=>{k.add('ball','#ff8232',0,0,0,1);for(const o of [{},{rx:Math.PI/2},{ry:Math.PI/2}])k.add('thin',ink,0,0,0,1,1,1.3,o)},
 bomb:k=>{k.add('ball','#2b2a55',0,0,0,1);k.add('ball','#5a5a9c',-.2,.22,.34,.24);k.add('cyl','#5a5a9c',0,.5,0,.34,.18);k.beam(paint.rope,[0,.56,0],[.2,.86,0],.09)},
 pin:k=>{k.add('ball',white,0,.4,0,.5,.9,.5);k.add('cyl',paint.red,0,.74,0,.31,.07);k.add('cyl',paint.red,0,.86,0,.27,.05);k.add('ball',white,0,1.02,0,.35,.42,.35)},
 gem:k=>{k.add('dia','#ffc531',0,0,0,.8,1.05,.8);k.add('dia','#fff1b0',0,.05,0,.42,1.1,.42)},
 bar:k=>{for(const d of [-1,1]){k.add('box',ink,d*.75,.35,0,.14,.7,.14);k.add('box',ink,d*.75,.05,0,.2,.1,.62)}for(let i=0;i<6;i++)k.add('box',i%2?white:paint.red,-.8+i*.32,.56,0,.33,.38,.13,{shade:.05});k.add('box',paint.yellow,0,.2,0,1.6,.12,.09)},
 crown:k=>{k.add('cyl',paint.yellow,0,0,0,.72,.2);for(let i=0;i<6;i++){const a=i/6*TAU;k.add('spike',paint.yellow,Math.cos(a)*.31,.26,Math.sin(a)*.31,.24,.42,.24);k.add('ball',i%2?paint.red:paint.teal,Math.cos(a)*.33,.5,Math.sin(a)*.33,.12)}},
 racket:k=>{k.add('cyl',ink,0,.17,0,.13,.65);k.add('cyl',white,0,.48,0,.08,.31);k.add('torus',paint.red,0,.94,0,.74,.88,.5);for(let j=-2;j<=2;j++){k.add('box',white,j*.11,.94,0,.018,.71-Math.abs(j)*.066,.021);k.add('box',white,0,.94+j*.13,0,.61-Math.abs(j)*.05,.022,.021)}},
 hurdle:k=>{for(const d of [-1,1]){k.add('box',ink,d*1.7,.3,0,.14,.6,.14);k.add('box',ink,d*1.7,.05,.1,.2,.1,.7)}for(let i=0;i<9;i++)k.add('box',i%2?white:paint.red,-1.52+i*.38,.56,0,.385,.26,.14,{shade:.05})},
 gate:k=>{for(const d of [-1,1]){k.add('cyl',ink,d*1.75,1.35,0,.2,2.7);k.add('ball',paint.yellow,d*1.75,2.75,0,.32)}for(let i=0;i<9;i++)k.add('box',i%2?ink:paint.yellow,-1.52+i*.38,1.98,0,.385,.95,.2,{shade:.05});for(let i=0;i<8;i++)k.add('spike',paint.teal,-1.4+i*.4,1.42,0,.3,.24,.1,{rx:Math.PI})},
 block:k=>{k.add('box',paint.wood,0,.62,0,1.08,1.24,1);for(const y of [.12,1.1])k.add('box','#d29a5e',0,y,0,1.14,.18,1.06);k.add('box','#d29a5e',0,.6,.5,.18,1.1,.08,{rz:.7});for(let i=0;i<5;i++)k.add('ball',i%2?'#ffa62e':'#ffc531',-.3+i*.15,1.34,(i%2)*.3-.15,.4)},
 finish:k=>{for(const d of [-1,1])k.add('cyl',white,d*1.9,1.9,0,.24,3.8);for(let i=0;i<10;i++)for(let j=0;j<2;j++)k.add('box',(i+j)%2?ink:white,-1.71+i*.38,3.3+j*.38,0,.38,.38,.12,{shade:0})},
 bambu0:k=>bamboo(k,colors[0]),bambu1:k=>bamboo(k,colors[1]),
 club:k=>{k.add('cyl',ink,0,.12,0,.1,.5);k.add('cyl','#cfd6ea',0,.68,0,.055,.8);k.add('box',ink,.1,1.1,0,.36,.17,.16);k.add('box',paint.red,.1,1.1,.09,.3,.1,.03)},
 joran:k=>{k.add('cyl',ink,0,.05,0,.11,.7);k.add('cyl',paint.red,0,.42,0,.13,.08);k.add('cyl',paint.yellow,0,.2,.13,.24,.16,.24,{rz:Math.PI/2});k.add('cyl',ink,.13,.2,.13,.1,.12,.1,{rz:Math.PI/2});k.beam(ink,[.18,.2,.13],[.18,.34,.13],.05);k.add('ball',white,.22,.35,.13,.1)},
 pancing:k=>{make.joran(k);k.beam(paint.yellow,[0,.4,0],[0,1.5,0],.06);k.beam('#ffffff',[0,1.5,0],[0,2.7,0],.035)},
 pelampung:k=>{k.add('ball',paint.red,0,.1,0,.42,.4,.42,{shade:.1});k.add('ball','#ffffff',0,-.02,0,.44,.3,.44);k.add('cyl',ink,0,.36,0,.05,.26);k.add('ball',paint.yellow,0,.5,0,.13)},
 ...Object.fromEntries(['sandal','kembung','kakap','kerapu','tongkol','barakuda','tuna','marlin'].map((_,i)=>['ikan'+i,k=>fish(k,i)])),
 // Fighters' gear, gripped at the origin and pointing up.
 tinju:k=>{k.add('ball',paint.red,0,.0,0,.27,.29,.27);k.add('ball',paint.red,.09,.02,.07,.13,.17,.13);k.add('cyl',white,0,.0,.12,.2,.07,.2,{rx:Math.PI/2})},
 pedang:k=>{k.add('cyl',paint.woodDark,0,0,0,.055,.2);k.add('ball',paint.yellow,0,-.12,0,.1);k.add('box',paint.yellow,0,.11,0,.09,.06,.3);k.add('ball',paint.red,0,.11,0,.1);k.add('box','#e9f3ff',0,.44,0,.035,.62,.13,{shade:.1});k.add('box','#9fc4ea',0,.44,0,.045,.6,.04,{shade:.1});k.add('pyr','#e9f3ff',0,.81,0,.035,.14,.13)},
 palu:k=>{k.add('cyl',paint.woodDark,0,.2,0,.065,.98);k.add('cyl',paint.yellow,0,-.29,0,.09,.06);k.add('box','#5d6796',0,.72,0,.26,.3,.5);for(const d of [-1,1]){k.add('box',paint.yellow,0,.72,d*.27,.31,.35,.08);k.add('box','#8b97c9',0,.72,d*.33,.24,.28,.07)}k.add('dia',paint.red,.14,.72,0,.06,.18,.18);k.add('dia',paint.red,-.14,.72,0,.06,.18,.18);k.add('spike',paint.yellow,0,.93,0,.13,.14,.13)},
 belati:k=>{k.add('cyl',ink,0,0,0,.055,.17);k.add('box',paint.teal,0,.1,0,.07,.04,.17);k.add('box','#eafcff',0,.24,0,.03,.26,.09,{shade:.1});k.add('pyr','#eafcff',0,.41,0,.03,.1,.09);k.add('ball',paint.teal,0,-.1,0,.08)},
 pistol:k=>{k.add('box',paint.woodDark,0,0,.0,.07,.1,.2);k.add('box','#d8dff2',0,.14,-.06,.085,.3,.11);k.add('cyl','#d8dff2',0,.34,-.07,.07,.2);k.add('cyl',ink,0,.44,-.07,.09,.04);k.add('box',paint.yellow,0,.08,-.06,.095,.07,.13);k.add('box','#aab4d6',0,.0,-.13,.04,.07,.05)},
 tongkat:k=>{k.add('cyl',paint.woodDark,0,.12,0,.055,1.15);k.add('cyl',paint.yellow,0,.66,0,.1,.06);k.add('cyl',paint.yellow,0,-.44,0,.08,.07);k.add('torus',paint.yellow,0,.84,0,.32,.32,.6);k.add('ball','#c77dff',0,.84,0,.2);k.add('dia','#f0d9ff',0,.84,0,.13,.3,.13);k.add('spike',paint.yellow,0,1.04,0,.08,.14,.08)},
 shuriken:k=>{for(let i=0;i<4;i++){const a=i*TAU/4;k.add('dia','#dfeaff',Math.cos(a)*.3,0,Math.sin(a)*.3,.62,.09,.24,{ry:-a});}k.add('cyl',ink,0,0,0,.2,.11)},
 nyawa:k=>{for(const d of [-1,1])k.add('ball','#3fe08a',d*.16,.1,0,.42,.42,.3);k.add('dia','#3fe08a',0,-.08,0,.62,.66,.3);k.add('box',white,0,.02,.0,.1,.36,.4,{shade:0});k.add('box',white,0,.02,.0,.36,.1,.4,{shade:0})},
 ...pillars,
 peti:k=>{k.add('box','#c07f45',0,.55,0,.98,1.02,.98);for(const y of [.1,1])k.add('box','#e8b06c',0,y,0,1.1,.19,1.1);for(const a of [-1,1])for(const b of [-1,1])k.add('box','#e8b06c',a*.47,.55,b*.47,.17,.8,.17);for(const d of [-1,1]){k.add('box','#e8b06c',0,.55,d*.5,.15,1.02,.06,{rz:.75*d});k.add('box','#e8b06c',d*.5,.55,0,.06,1.02,.15,{rx:.75*d})}k.add('dia','#fff3d6',0,1.11,0,.42,.04,.42,{shade:0})},
 tong:k=>{k.add('cyl','#b87340',0,.57,0,.78,1.14);k.add('cyl','#cf8b52',0,.57,0,.93,.66);for(const y of [.2,.94])k.add('cyl','#4a5488',0,y,0,.9,.1);k.add('cyl','#e8b06c',0,1.15,0,.66,.03);k.add('cyl',ink,.12,1.17,0,.13,.03)},
 mesiu:k=>{k.add('cyl','#e23b34',0,.55,0,.78,1.1);k.add('cyl','#f4564a',0,.55,0,.92,.62);for(const y of [.2,.9])k.add('cyl','#ffc531',0,y,0,.9,.1);k.add('cyl',ink,0,1.12,0,.5,.05);k.beam('#f3e3bd',[0,1.1,0],[.16,1.36,.04],.07);k.add('dia','#ffe27a',.18,1.44,.05,.2,.3,.2,{shade:0});for(const d of [0,1,2]){const a=d*2.09+.5;k.add('dia','#ffe27a',Math.sin(a)*.47,.56,Math.cos(a)*.47,.36,.46,.07,{ry:a,shade:0})}},
 guci:k=>{k.add('ball','#2fb5a4',0,.42,0,.84,.8,.84);k.add('cyl','#ffe9c4',0,.45,0,.85,.1);k.add('cyl','#2fb5a4',0,.82,0,.4,.2);k.add('torus','#ffc531',0,.92,0,.46,.46,.6,{rx:Math.PI/2});k.add('cyl','#1d8c80',0,.05,0,.44,.1);for(let i=0;i<6;i++){const a=i/6*TAU;k.add('dia',i%2?'#ff7aa8':'#ffe27a',Math.cos(a)*.42,.45,Math.sin(a)*.42,.1,.2,.1,{ry:-a,shade:0})}},
 kilat:k=>{k.add('ball','#2c7be5',0,0,0,.72,.72,.34,{shade:.2});k.add('ball','#8fd8ff',0,0,0,.62,.62,.38,{shade:.1});for(const d of [-1,1]){k.add('dia','#ffe27a',.07,.13,d*.17,.2,.42,.1,{rz:-.5,shade:0});k.add('dia','#ffe27a',-.07,-.13,d*.17,.2,.42,.1,{rz:-.5,shade:0})}},
 batu:k=>{k.add('rock','#5a3146',0,0,0,1);k.add('rock2','#ff7a2b',.05,-.05,.05,.9)},
 taring:k=>{k.add('spike','#8a5f6b',0,.75,0,.72,1.6,.72);k.add('spike','#ffb13d',0,.5,0,.86,.9,.86)},
 // Crazy Race: karts, what lies on the road, and what you throw.
 ...Object.fromEntries(colors.map((c,i)=>['kart'+i,k=>kart(k,c)])),
 roda:k=>{k.add('cyl','#2b2d52',0,0,0,.6,.26,.6,{rz:Math.PI/2,shade:.1});k.add('cyl','#ffe9c4',0,0,0,.34,.28,.34,{rz:Math.PI/2,shade:.05});for(let i=0;i<4;i++)k.add('box','#5d6796',0,0,0,.29,.07,.3,{rx:i*Math.PI/4,shade:0})},
 setir:k=>{k.add('torus',ink,0,0,0,.4,.4,.55);k.add('box',ink,0,0,0,.36,.05,.04);k.add('cyl',paint.yellow,0,0,0,.12,.06,.12,{rx:Math.PI/2})},
 kotak:k=>{k.add('box','#7a5cff',0,0,0,1.06,1.06,1.06,{shade:.25});for(const a of [-1,1])for(const b of [-1,1]){k.add('box','#ffe27a',a*.5,b*.5,0,.14,.14,1.16,{shade:.05});k.add('box','#ffe27a',a*.5,0,b*.5,.14,1.16,.14,{shade:.05});k.add('box','#ffe27a',0,a*.5,b*.5,1.16,.14,.14,{shade:.05})}for(const d of [0,1,2,3])k.at(0,0,0,d*Math.PI/2,1,k=>{for(const [x,y,w,h] of [[0,.27,.34,.1],[.14,.17,.1,.24],[.04,.05,.24,.1],[-.02,-.06,.1,.18],[-.02,-.25,.12,.12],[-.14,.2,.1,.14]])k.add('box',white,x,y,.55,w,h,.05,{shade:0})})},
 mangga:k=>{k.add('ball','#ffb21f',0,0,0,.52,.66,.5,{rz:.35,shade:.2});k.add('ball','#ff7a3a',.1,.06,0,.36,.46,.42,{rz:.35,shade:.1});k.add('dia','#3f9d45',.02,.42,0,.4,.07,.18,{rz:.4});k.beam('#8a5a37',[-.08,.3,0],[-.12,.46,0],.06)},
 keranjang:k=>{k.add('taper','#c98a50',0,.36,0,1.25,.72,1.25,{rx:Math.PI});for(const y of [.14,.38,.66])k.add('cyl','#e8b06c',0,y,0,.92+y*.45,.1);for(let i=0;i<6;i++){const a=i/6*TAU;k.at(Math.cos(a)*.3,.86,Math.sin(a)*.3,a,.72,make.mangga)}k.at(0,1.12,0,.4,.8,make.mangga)},
 kelapa:k=>{k.add('ball','#7a4a2a',0,0,0,1,1,1,{shade:.35});for(let i=0;i<9;i++){const a=i*2.4,y=-.36+i*.09;k.add('dia','#a9713f',Math.cos(a)*.44,y,Math.sin(a)*.44,.12,.34,.12,{ry:-a})}for(const [x,y] of [[-.13,.1],[.13,.1],[0,-.1]])k.add('ball','#3b2116',x,y,.46,.15)},
 roket:k=>{k.add('cyl','#e23b34',0,0,.05,.42,1,.42,{rx:Math.PI/2});for(const z of [-.3,.1,.42])k.add('cyl','#ffc531',0,0,z,.45,.1,.45,{rx:Math.PI/2});k.add('cone','#ffe9c4',0,0,-.68,.46,.46,.46,{rx:-Math.PI/2});for(let i=0;i<4;i++){const a=i*TAU/4;k.add('box','#2c7be5',Math.cos(a)*.28,Math.sin(a)*.28,.46,.1+.24*Math.abs(Math.cos(a)),.1+.24*Math.abs(Math.sin(a)),.3)}k.beam('#d9b36a',[.0,-.24,.1],[0,-.24,1.3],.06)},
 dus:k=>{k.add('box','#d94a3d',0,.5,0,1,1,1,{shade:.35});for(const y of [.06,.94])k.add('box','#ffd45a',0,y,0,1.06,.12,1.06);for(let i=0;i<4;i++)k.at(0,.5,0,i*Math.PI/2,1,k=>{k.add('dia','#fff3d6',0,0,.5,.62,.62,.06,{shade:0});k.add('box','#26305e',0,.06,.53,.11,.28,.05,{shade:0});k.add('box','#26305e',0,-.17,.53,.11,.1,.05,{shade:0})});k.beam('#fff3d6',[0,1,0],[.18,1.26,0],.07);k.add('dia','#ffe27a',.2,1.33,0,.22,.3,.22,{shade:0})},
 sambal:k=>{k.add('cyl','#e2382c',0,.4,0,.5,.72);k.add('cyl','#fff3d6',0,.42,0,.52,.32);k.add('dia','#e2382c',0,.42,.25,.2,.26,.05,{shade:0});k.add('taper','#e2382c',0,.86,0,.44,.24,.44);k.add('cone','#3f9d45',0,1.1,0,.24,.34);k.add('cyl','#c42a20',0,.03,0,.62,.08)},
 jamu:k=>{k.add('ball','#35c46a',0,.32,0,.66,.66,.66);k.add('cyl','#35c46a',0,.72,0,.24,.36);k.add('cyl','#c98a50',0,.95,0,.2,.16);k.add('box','#fff3d6',0,.32,.3,.4,.3,.1);k.add('dia','#2c9bff',0,.33,.37,.18,.24,.05,{shade:0});k.add('cyl','#e8b06c',0,.02,0,.42,.06)},
 topeng:k=>{k.add('ball','#e23b34',0,0,0,.96,1.04,.5);k.add('dia','#ffc531',0,.56,0,1.2,.6,.2);for(const d of [-1,1]){k.add('ball',white,d*.2,.12,.22,.3,.32,.14);k.add('ball',ink,d*.2,.1,.28,.13,.16,.08);k.add('box',ink,d*.2,.33,.22,.3,.08,.1,{rz:d*.35});k.add('dia','#ffc531',d*.52,0,0,.28,.6,.14,{rz:-d*.3});k.add('spike',white,d*.16,-.32,.24,.1,.22,.08,{rx:Math.PI})}k.add('ball','#ff8a2b',0,-.04,.28,.2,.18,.16);k.add('box',ink,0,-.24,.24,.5,.12,.08);k.add('box',white,0,-.21,.26,.42,.06,.08)},
 kentongan:k=>{k.add('cyl','#c9a94a',0,.5,0,.5,1.1);for(const y of [0,.5,1.02])k.add('cyl','#a5852f',0,y,0,.54,.08);k.add('box','#3b2116',0,.52,.23,.1,.66,.08,{shade:0});k.beam('#8a5a37',[.45,.1,.2],[.3,.95,.3],.08);k.add('ball','#e23b34',.29,1,.3,.18)},
 tawon:k=>{k.add('ball','#ffc531',0,0,0,.42,.4,.62);for(const z of [-.06,.14])k.add('cyl',ink,0,0,z,.43,.08,.41,{rx:Math.PI/2,shade:0});k.add('ball',ink,0,.03,-.3,.3,.3,.28);k.add('spike',ink,0,0,.36,.1,.2,.1,{rx:Math.PI/2});for(const d of [-1,1]){k.add('ball','#e8f6ff',d*.26,.22,0,.4,.04,.26,{rz:d*.4,shade:0});k.add('ball',white,d*.08,.08,-.42,.1,.12,.06)}},
 tameng:k=>{k.add('ball','#2c9bff',0,0,0,1.1,1.2,.3);k.add('ball','#8fd8ff',0,0,.03,.9,1,.3,{shade:.1});k.add('dia','#ffe27a',0,0,.16,.4,.5,.12,{shade:0})},
 kepiting:k=>{k.add('ball','#f0563e',0,.5,0,1.5,.72,1.1);k.add('ball','#ff8a6a',0,.4,.1,1.2,.5,.96);for(const d of [-1,1]){k.beam('#f0563e',[d*.25,.8,.3],[d*.28,1.1,.36],.09);k.add('ball',white,d*.28,1.16,.38,.26,.28,.24);k.add('ball',ink,d*.28,1.17,.5,.13,.16,.08);for(let i=0;i<3;i++)k.beam('#d8402c',[d*.6,.4,-.3+i*.28],[d*1.02,.04,-.42+i*.4],.12);k.beam('#d8402c',[d*.6,.5,.35],[d*1.05,.72,.62],.16);k.add('ball','#f0563e',d*1.12,.9,.7,.5,.56,.34);k.add('dia',white,d*1.12,1.12,.72,.16,.3,.2)}},
 kereta:k=>{k.add('box','#ff5d8a',0,1.35,0,2.6,1.9,3,{shade:.3});k.add('box','#fff3d6',0,1.05,0,2.68,.34,3.02);k.add('box','#ffc531',0,2.36,0,2.3,.2,2.9);for(const d of [-1,1]){for(let i=0;i<3;i++)k.add('box','#26305e',d*1.31,1.72,-.9+i*.9,.05,.6,.66,{shade:0});k.add('box','#26305e',0,1.72,d*1.51,1.7,.6,.05,{shade:0});k.add('box','#ffe27a',d*.85,.9,1.52,.36,.24,.06,{shade:0});for(const z of [-.95,.95])k.add('cyl',ink,d*1.1,.36,z,.72,.24,.72,{rz:Math.PI/2})}},
 golf:k=>k.add('ball','#ffffff',0,0,0,1,1,1,{shade:.2}),
 green:k=>{k.add('disc',paint.wood,0,-.62,0,8.9,.35);k.add('disc',white,0,-.44,0,8.7,.14,8.7,{shade:0});k.add('disc','#4fb84f',0,-.4,0,8,.14,8,{shade:0});k.add('disc',paint.yellow,0,-.385,0,4.6,.14,4.6,{shade:0});k.add('disc','#5fca58',0,-.38,0,4.2,.15,4.2,{shade:0});k.add('disc',white,0,-.375,0,2,.15,2,{shade:0});k.add('disc',paint.red,0,-.37,0,1.75,.15,1.75,{shade:0});k.add('cyl',white,0,1.3,0,.12,3.4);for(let i=0;i<5;i++)k.add('box',paint.red,.28+i*.3,2.6,Math.sin(i)*.08,.31,.95-i*.14,.06,{shade:0})},
 bowl0:k=>bowling(k,0),bowl1:k=>bowling(k,1),bowl2:k=>bowling(k,2),bowl3:k=>bowling(k,3),
 ...dishes,food4:k=>food(4,k),
}
// Fish point along +x, one unit is roughly a metre of cartoon fish.
const breeds=[,{l:.8,h:.3,c:'#4fa3d8',b:'#e8f6ff'},{l:1,h:.52,c:'#f0483e',b:'#ffd3c4'},{l:1.15,h:.56,c:'#8a6a4a',b:'#e6cfa6',spots:1},{l:1.25,h:.44,c:'#33508f',b:'#dfe9f7'},{l:1.75,h:.3,c:'#7d95a8',b:'#eef5f8',bars:1},{l:1.7,h:.66,c:'#27407c',b:'#e9eff9',fin:'#ffc531'},{l:2.1,h:.56,c:'#2456b8',b:'#e3efff',bill:1}]
function fish(k,i){
 if(!i){k.add('box','#ff7da0',0,0,0,.95,.12,.4);k.add('ball','#ff7da0',.42,0,0,.42,.13,.42);k.add('ball','#ff7da0',-.42,0,0,.38,.13,.38);k.beam(paint.blue,[.3,.05,0],[.02,.2,.17],.06);k.beam(paint.blue,[.3,.05,0],[.02,.2,-.17],.06);return}
 const {l,h,c,b,fin=c,spots,bars,bill}=breeds[i],w=h*.62
 k.add('ball',c,0,0,0,l,h,w);k.add('ball',b,.02,-h*.13,0,l*.9,h*.78,w*.96)
 for(const d of [-1,1]){k.add('dia',fin,-l*.56,d*h*.38,0,l*.17,h*1.05,.07,{rz:d*.75});k.add('ball','#ffffff',l*.33,h*.1,d*w*.33,h*.24,h*.24,.09);k.add('ball',ink,l*.35,h*.1,d*w*.4,h*.13,h*.13,.06);k.add('dia',fin,l*.06,-h*.08,d*w*.5,l*.2,h*.22,.06,{rz:.9})}
 k.add('dia',fin,-l*.02,h*.52,0,l*.34,h*(bill?.95:.5),.07,{rz:.35});k.add('dia',fin,-l*.12,-h*.5,0,l*.18,h*.4,.06,{rz:-.4})
 if(spots)for(let j=0;j<7;j++)k.add('ball','#5c4330',-l*.25+j*l*.09,h*(.12+.2*Math.sin(j*2.3)),(j%2?1:-1)*w*.38,.1,.1,.06)
 if(bars)for(let j=0;j<5;j++)for(const d of [-1,1])k.add('box','#4d6274',-l*.28+j*l*.12,h*.16,d*w*.4,.05,h*.36,.04)
 if(bill)k.beam('#2456b8',[l*.45,0,0],[l*.86,.04,0],.07)
}
function bowling(k,i){k.add('ball',colors[i],0,0,0,1);for(const [x,y] of [[-.12,.2],[.12,.2],[0,-.02]])k.add('ball',ink,x,y,.45,.14)}
function bamboo(k,c){k.add('cyl',c,0,.05,0,.17,.62);k.add('disc',paint.yellow,0,.38,0,.42,.07);for(let i=0;i<5;i++){k.add('cyl',i%2?'#bfca55':'#d3d86a',0,.58+i*.36,0,.155-i*.008,.36);k.add('cyl','#8f9a3c',0,.76+i*.36,0,.175-i*.008,.04)}}
// A small racer with its nose towards -z. Wheels and steering wheel are separate, so they can turn.
function kart(k,c){
 k.add('box',ink,0,.2,.02,1.02,.24,2,{shade:.1});k.add('box',c,0,.36,-.86,.72,.2,.8);k.add('ball',c,0,.36,-1.18,.92,.34,.66);k.add('box',white,0,.475,-.92,.2,.03,.86,{shade:0});k.add('disc',white,0,.49,-.78,.4,.03,.4,{shade:0})
 for(const d of [-1,1]){k.add('box',c,d*.6,.4,.12,.3,.28,1.02);k.add('ball',c,d*.6,.42,-.38,.3,.3,.34);k.add('box',white,d*.755,.42,.12,.02,.09,.9,{shade:0});k.beam('#dfe6f5',[d*.3,.5,.72],[d*.36,.74,1.24],.17);k.add('cyl',ink,d*.365,.76,1.28,.2,.08,.2,{rx:1.12});k.beam('#dfe6f5',[d*.48,.3,-.72],[d*.62,.3,-.72],.09);k.beam('#dfe6f5',[d*.48,.36,.72],[d*.66,.36,.72],.11);k.add('ball','#fff3a8',d*.26,.44,-1.38,.17,.17,.12,{shade:0})}
 k.add('box',ink,0,.62,.52,.7,.66,.14,{rx:.16});k.add('box',c,0,.93,.565,.72,.12,.17,{rx:.16});k.add('box',ink,0,.36,.2,.66,.12,.62)
 k.add('box','#aab4d6',0,.5,.86,.62,.36,.42);k.add('box',ink,0,.7,.86,.42,.08,.32);k.beam('#dfe6f5',[-.5,.3,-1.46],[.5,.3,-1.46],.11);k.beam('#dfe6f5',[-.56,.36,1.18],[.56,.36,1.18],.11);k.beam(ink,[0,.5,-.62],[0,.8,-.4],.07)
}
Object.assign(make,toys)
export const thing=name=>prefab(name,make[name])
// Menu icons are photographed from the same models used in play.
const poses=[
 k=>{k.add('ball',paint.red,0,.15,0,1.25,1.15,1.1);k.add('ball',paint.red,-.5,-.12,.3,.6,.72,.6,{rz:.5});k.add('cyl',white,.32,-.62,0,.85,.5,.8,{rz:.45});k.add('cyl',paint.yellow,.24,-.42,0,.92,.14,.86,{rz:.45});k.add('dia',paint.yellow,-.75,.72,.1,.4,.6,.2,{rz:.6});k.add('dia',paint.yellow,-.2,1.02,.1,.3,.5,.2)},
 k=>{k.at(0,-.62,0,2.45,1.12,k=>{kart(k,paint.red);for(const d of [-1,1]){k.at(d*.62,.3,-.72,0,1,make.roda);k.at(d*.68,.36,.72,0,1.22,make.roda)}});k.beam(paint.wood,[.62,-.3,-.5],[.86,1.15,-.5],.09);for(let i=0;i<4;i++)for(let j=0;j<3;j++)k.add('box',(i+j)%2?ink:white,.7-i*.24,1-j*.22+i*.04,-.5,.245,.225,.05,{shade:0})},
 k=>{k.at(0,-.15,0,0,1.45,make.bomb);k.add('dia','#ff8a2b',.34,1.16,0,.34,.62,.2);k.add('dia','#ffe27a',.34,1.14,.1,.18,.36,.1)},
 toyIcons.meriam,
 k=>{k.add('box',paint.wood,0,-.45,0,1.7,.8,1.05);k.add('box',paint.yellow,0,-.08,0,1.78,.13,1.12);for(const x of [-.6,.6])k.add('box',paint.yellow,x,-.45,0,.16,.84,1.1);k.add('cyl',paint.wood,0,.62,-.5,1.05,1.7,.75,{rz:Math.PI/2,rx:.5});for(let i=0;i<6;i++)k.at(-.55+i*.22,.14+(i%2)*.2,.1,i,.42,make.gem)},
 k=>{k.at(0,-.25,0,.3,1.75,k=>food(4,k))},
 k=>k.at(0,0,0,.4,1.75,make.football),k=>k.at(0,0,0,.5,1.7,make.volley),
 k=>{const m=k.m;k.m=m.clone().multiply(new T.Matrix4().makeRotationZ(-.55));k.at(0,-.95,0,.2,1.35,make.racket);k.m=m;k.at(-.68,-.5,.4,0,.62,make.tennis)},
 k=>k.at(0,0,0,.5,1.7,make.basket),
 k=>{k.at(-.42,-.85,-.3,0,1.35,make.pin);k.at(.42,-.85,-.3,0,1.35,make.pin);k.at(.2,-.4,.55,.4,1,make.bowl2)},
 k=>{k.at(0,-.9,.1,.35,.72,make.hurdle);k.add('ball',paint.red,-.1,.15,0,1.5,.5,.6,{rz:.35});k.add('ball',paint.red,.42,.55,0,.62,.8,.58,{rz:.35});k.add('box',white,-.16,-.1,0,1.5,.16,.66,{rz:.35});for(let i=0;i<3;i++)k.add('box',white,.1-i*.2,.42-i*.07,.24,.08,.3,.2,{rz:-.5});for(let i=0;i<3;i++)k.add('box',paint.yellow,-1.15,.35-i*.3,0,.5-i*.08,.09,.09)},
 toyIcons.buru,
 k=>{const m=k.m;for(const d of [-1,1]){k.m=m.clone().multiply(new T.Matrix4().makeRotationZ(d*.75));k.at(0,-1.15,d*.12,0,1.02,d>0?make.bambu0:make.bambu1)}k.m=m;for(let i=0;i<6;i++){const a=i/6*TAU;k.add('dia',paint.yellow,Math.cos(a)*.42,.2+Math.sin(a)*.42,.4,.16,.4,.1,{rz:a-Math.PI/2})}},
 k=>{k.add('disc','#5fca58',0,-.85,0,2.1,.3,1.6);k.add('disc',ink,.2,-.69,.1,.4,.03,.3);k.add('cyl',white,.2,.15,.1,.09,1.75);k.add('gable',paint.red,.62,.72,.1,.8,.6,.08,{shade:0});k.add('ball','#ffffff',-.5,-.42,.45,.62,.62,.62,{shade:.25})},
 k=>{const m=k.m;k.beam(ink,[-1,-1,0],[-.62,-.35,0],.15);k.beam(paint.yellow,[-.62,-.35,0],[.1,1.02,0],.09);k.beam('#ffffff',[.1,1.02,0],[.52,.55,0],.035);k.m=m.clone().multiply(new T.Matrix4().makeRotationZ(1.05));k.at(-.12,-.68,.3,0,1.2,k=>fish(k,2));k.m=m},
 toyIcons.irama
]
const frames={kelapa:[0,1.75],roket:[0,1.35],topeng:[-.05,1.6],tameng:[0,1.6],tawon:[-.05,2.7],dus:[-.85,1.35],kentongan:[-.8,1.5]}
let shots
export function icons(){
 if(shots)return shots
 const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(176,176,false)
 const s=new T.Scene,c=new T.PerspectiveCamera(30,1,.1,20);c.position.set(0,.7,5);c.lookAt(0,.02,0);s.add(new T.HemisphereLight('#ffffff','#ffc9a0',2.1));const l=new T.DirectionalLight('#fff4dc',2.4);l.position.set(-3,5,5);s.add(l)
 const snap=f=>{const k=new Kit;f(k);const o=k.mesh(s);r.render(s,c);s.remove(o);o.geometry.dispose();return r.domElement.toDataURL()}
 shots=poses.map(snap);shots.items=items.map(({k:name})=>snap(k=>{const [y,z]=frames[name]||[-.75,1.5];k.at(0,y,0,name==='roket'?.9:name==='tawon'?2.6:.35,z,make[name])}));shots.mango=snap(k=>k.at(0,-.08,0,.2,2.3,make.mangga));shots.box=snap(k=>k.at(0,0,0,.5,1.35,make.kotak))
 r.dispose();r.forceContextLoss();return shots
}
