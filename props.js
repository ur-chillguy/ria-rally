// Prop catalogue: coastal and night-market set pieces. k is a Kit, g is the glowing Kit.
import * as T from 'three'
import {Kit,seeded} from './kit.js'
const TAU=Math.PI*2
export const paint={red:'#f0483e',yellow:'#ffc531',teal:'#14b8a6',blue:'#2c7be5',cream:'#fff3d6',ink:'#26305e',wood:'#a8693a',woodDark:'#7b4a2c',pink:'#ff7da0',purple:'#7a56d6',leaf:'#4fae3f',leaf2:'#7fcf4c',rope:'#f3e3bd'}
const pick=(r,a)=>a[Math.floor(r()*a.length)]
export function palm(k,r,x,z,h=6,y=0,lean=r()*TAU){
 k.at(x,y,z,lean,1,k=>{
  let a=[0,-.3,0];const bend=.5+r()*.7
  for(let i=1;i<=7;i++){const t=i/7,b=[bend*t*t*h*.3,h*t,0];k.beam(i%2?'#b98552':'#a37145',a,b,.42-t*.17,'taper');a=b}
  for(let i=0;i<9;i++)k.at(a[0],a[1],a[2],i/9*TAU+r()*.3,h/6.4,k=>{
   const c=i%2?paint.leaf:'#66c046',up=.18+r()*.2
   k.add('dia',c,1.05,.32,0,2.2,.14,.72,{rz:up});k.add('dia',c,2.55,.12,0,1.9,.12,.6,{rz:-.55});k.add('dia','#8ad651',3.35,-.5,0,1.2,.1,.38,{rz:-1})
  })
  for(let i=0;i<3;i++)k.add('ball','#8a5a2e',a[0]+Math.cos(i*2.1)*.3,a[1]-.18,a[2]+Math.sin(i*2.1)*.3,.36)
 })
}
export function tree(k,r,x,z,s=1,y=0,tint=['#3f9d45','#5bb84a','#86d355']){
 k.at(x,y,z,r()*TAU,s,k=>{
  k.beam('#8a5a37',[0,-.3,0],[.1,2.4,0],.62,'taper');k.beam('#8a5a37',[.1,1.7,0],[1,2.9,.2],.26,'taper');k.beam('#8a5a37',[0,1.6,0],[-.9,2.7,-.3],.24,'taper')
  for(const [a,b,c,w,i] of [[0,3.5,0,2.9,0],[1.2,3,.4,2,0],[-1.2,2.95,-.2,2.1,0],[.1,3,1.2,2,1],[-.1,3.1,-1.2,2,0],[.5,4.35,.2,2,1],[-.6,4.15,.35,1.7,1],[.2,4.85,.1,1.2,2],[1.25,3.7,.5,1.1,2],[-1.1,3.7,.4,1.1,2]])k.add('leaf',tint[i],a,b,c,w,w*.82,w,{ry:r()*6,shade:.5})
 })
}
export function bush(k,r,x,z,s=1,y=0,flower){
 k.at(x,y,z,r()*TAU,s,k=>{
  for(const [a,b,c,w,i] of [[0,.32,0,1.2,0],[.55,.25,.15,.85,1],[-.5,.24,-.1,.9,0],[.05,.6,.05,.75,1]])k.add('leaf',i?'#79c94c':'#46a044',a,b,c,w,w*.85,w,{ry:r()*6,shade:.45})
  if(flower)for(let i=0;i<7;i++){const a=r()*TAU;k.add('ball',i%3?flower:'#fff6d8',Math.cos(a)*.52,.42+r()*.42,Math.sin(a)*.5,.17)}
 })
}
export function rocks(k,r,x,z,s=1,y=0,c=['#a78b86','#c0a59a']){k.at(x,y,z,r()*TAU,s,k=>{k.add('rock',c[0],0,.35,0,1.7,1.3,1.4,{ry:r()*6});k.add('rock2',c[1],.95,.15,.3,1,.8,.9);k.add('rock',c[0],-.8,.1,.5,.7,.55,.7)})}
export function lamp(k,g,x,z,h=3.4,y=0,c='#ffd87a'){
 k.add('cyl',paint.ink,x,y+.12,z,.55,.24);k.add('cyl',paint.ink,x,y+h/2,z,.15,h);k.add('box',paint.ink,x,y+h-.25,z,1.1,.09,.09)
 for(const d of [-.5,.5]){g.add('ball',c,x+d,y+h-.55,z,.42);k.add('pyr',paint.red,x+d,y+h-.26,z,.5,.24,.5)}
}
export function lantern(k,g,x,y,z,c='#ff5a48'){k.add('cyl',paint.ink,x,y+.36,z,.03,.5);g.add('ball',c,x,y,z,.56,.5,.56);k.add('cyl',paint.yellow,x,y+.25,z,.24,.08);k.add('cyl',paint.yellow,x,y-.25,z,.24,.08);k.add('cone',paint.yellow,x,y-.42,z,.1,.28)}
export function bulbs(k,g,a,b,n=9,sag=.9,colors=['#ffe08a','#ff8f7a','#8cf0dc']){
 let last=a
 for(let i=1;i<=n;i++){const t=i/n,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t];k.beam(paint.ink,last,p,.04);if(i<n)g.add('ball',colors[i%colors.length],p[0],p[1]-.13,p[2],.24);last=p}
}
export function bunting(k,a,b,n=11,sag=.8){
 const cs=[paint.red,paint.yellow,paint.teal,paint.cream,paint.blue];let last=a
 const ry=-Math.atan2(b[2]-a[2],b[0]-a[0])
 for(let i=1;i<=n;i++){const t=i/n,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t];k.beam(paint.cream,last,p,.04);if(i<n)k.add('spike',cs[i%5],p[0],p[1]-.27,p[2],.42,.5,.05,{ry,rx:Math.PI,shade:.05});last=p}
}
// Tall bamboo pennant used at village festivals.
export function umbul(k,x,z,c=paint.red,h=5,y=0,ry=0){
 k.at(x,y,z,ry,1,k=>{
  k.beam('#d9b36a',[0,0,0],[0,h*.7,0],.12);k.beam('#d9b36a',[0,h*.7,0],[.5,h*.95,0],.09);k.beam('#d9b36a',[.5,h*.95,0],[1.2,h,0],.06)
  for(let i=0;i<6;i++){const t=i/6;k.add('box',i%2?paint.cream:c,.42+t*.16,h*(.84-t*.6),0,.78-t*.42,h*.1,.05,{rz:-.05,shade:.05})}
 })
}
export function awning(k,x,y,z,w,d,a=paint.red,b=paint.cream,tilt=.38){const n=Math.round(w/.42);for(let i=0;i<n;i++){const px=x-w/2+(i+.5)*w/n;k.add('box',i%2?b:a,px,y,z,w/n+.005,.09,d,{rx:tilt,shade:.05});k.add('ball',i%2?b:a,px,y-Math.sin(tilt)*d/2,z+Math.cos(tilt)*d/2,w/n,.3,.1,{shade:0})}}
export function stall(k,g,r,x,z,ry=0,c=paint.red,y=0,s=1){
 k.at(x,y,z,ry,s,k=>{
  for(const a of [-1.5,1.5])for(const b of [-.8,.8])k.add('box',paint.woodDark,a,1.35,b,.16,2.7,.16)
  k.add('box',paint.wood,0,.55,.75,3.3,1.1,.3);k.add('box',paint.cream,0,1.14,.7,3.6,.14,.8);k.add('box',paint.wood,0,1.2,-.85,3.2,2.3,.12)
  for(let i=0;i<4;i++)k.add('box',i%2?c:paint.yellow,-1.2+i*.8,.55,.92,.7,.75,.04)
  awning(k,0,2.62,.45,3.9,2.3,c);k.add('gable',c,0,3.02,-.4,3.7,.7,1.3)
  for(let i=0;i<9;i++)k.add('ball',pick(r,['#ff5b4a','#ffb52e','#7fcf4c','#ff8f3a']),-1.4+i*.35,1.33,.6+(i%2)*.25,.28)
 })
 const m=k.m;k.at(x,y,z,ry,s,k=>{const old=g.m;g.m=k.m;lantern(k,g,-1.6,2,1.5);lantern(k,g,1.6,2,1.5,'#ffc04a');g.m=old})
}
export function hut(k,g,r,x,z,ry=0,{wall=paint.teal,trim=paint.cream,awn=paint.red,y=0,stilts=0,s=1}={}){
 k.at(x,y,z,ry,s,k=>{
  if(stilts){for(const a of [-2.3,0,2.3])for(const b of [-1.7,1.9])k.add('cyl',paint.woodDark,a,-stilts/2,b,.26,stilts+.2);k.add('box',paint.wood,0,-.08,.35,5.9,.22,5)}
  k.add('box',wall,0,1.35,-.3,4.6,2.7,3.2)
  for(let i=0;i<6;i++)k.add('box',trim,0,.3+i*.44,-.3,4.63,.035,3.23,{shade:0})
  for(const a of [-2.3,2.3])for(const b of [-1.9,1.3])k.add('box',trim,a,1.35,b,.22,2.8,.22)
  k.add('box',paint.woodDark,-.9,1,1.34,1,1.95,.1);k.add('box',paint.yellow,-.9,1,1.38,.8,1.75,.08);k.add('ball',paint.ink,-.6,.95,1.45,.12)
  k.add('box',trim,1.05,1.45,1.33,1.45,1.15,.12);const old=g.m;g.m=k.m;g.add('box','#ffe39a',1.05,1.45,1.38,1.2,.9,.06);g.m=old
  k.add('box',trim,1.05,1.45,1.43,.08,.95,.05);k.add('box',trim,1.05,1.45,1.43,1.25,.08,.05)
  awning(k,1.05,2.25,1.75,2,1.1,awn)
  // Three thatch courses with a ragged eave.
  for(const [h,w,t,c] of [[2.95,6.1,.9,'#d9a44c'],[3.55,4.8,1,'#e5b65c'],[4.25,3.3,1.1,'#f0c872']])k.add('gable',c,0,h,-.3,w,t*1.35,w*.86,{shade:.45})
  for(let i=0;i<19;i++)for(const b of [-1,1])k.add('spike',i%2?'#d29a42':'#e3b257',-2.85+i*.315,2.35,-.3+b*2.55,.34,.55,.16,{rx:Math.PI+b*.2,shade:.1})
  k.add('cyl','#a8693a',0,4.95,-.3,.2,3.5,.2,{rz:Math.PI/2})
  if(stilts){for(let i=0;i<7;i++)k.add('box',trim,-2.7+i*.9,.42,2.7,.1,.85,.1);k.add('box',trim,0,.85,2.7,5.7,.12,.14)}
  k.add('taper','#c8553d',2.2,.3,1.85,.62,.6,.62,{rx:Math.PI});bush(k,r,2.2,1.85,.6,.55,paint.pink)
 })
}
// Swept-roof hall, a nod to rumah gadang.
export function gadang(k,g,r,x,z,ry=0,s=1,y=0){
 k.at(x,y,z,ry,s,k=>{
  for(let i=0;i<5;i++)for(const b of [-1.3,1.3])k.add('cyl',paint.woodDark,-3.2+i*1.6,.45,b,.24,1)
  k.add('box','#b5452f',0,1.95,0,7.6,2.2,3.4);k.add('box',paint.yellow,0,.95,0,7.9,.2,3.7);k.add('box',paint.yellow,0,2.95,0,7.9,.16,3.7)
  const old=g.m;g.m=k.m
  for(let i=0;i<6;i++){if(i===2||i===3)continue;k.add('box',paint.ink,-3+i*1.2,2.02,1.72,.72,1.1,.08);g.add('box','#ffdf8c',-3+i*1.2,2.02,1.76,.5,.86,.05)}
  g.m=old
  k.add('box',paint.ink,0,1.9,1.75,1.5,1.9,.1);for(let i=0;i<4;i++)k.add('box',paint.wood,0,.85-i*.22,2.1+i*.32,1.7,.2,.42)
  for(let i=-10;i<=10;i++){
   const t=i/10,rise=t*t*2.5,pinch=1-Math.abs(t)*.42
   k.add('gable',i%2?'#3b3a5c':'#47466e',t*4.5,3.95+rise,0,.5,1.9,4.5*pinch,{shade:.4});k.add('box',paint.yellow,t*4.5,4.9+rise,0,.5,.13,.26,{rz:t*.95})
  }
  for(const d of [-1,1])k.beam(paint.yellow,[d*4.65,7.35,0],[d*5.15,8.5,0],.16,'cone')
 })
}
export function candi(k,r,x,z,ry=0,s=1,c=['#8b8199','#a69bb3']){
 k.at(x,0,z,ry,s,k=>{for(const d of [-1,1])for(let i=0;i<7;i++){const w=2.5-i*.3;k.add('box',c[i%2],d*(1.35+w/2),.4+i*.78,0,w,.8,2.1-i*.2);k.add('box',c[1],d*(1.35+w/2),.78+i*.78,0,w+.26,.16,2.3-i*.2);if(i<6)k.add('spike',c[1],d*(1.35+w+.02),1.1+i*.78,0,.34,.5,.34)}})
}
export function umbrella(k,x,z,a=paint.red,y=0,s=1){
 k.at(x,y,z,0,s,k=>{k.beam(paint.cream,[0,0,0],[.12,2.6,0],.11);for(let i=0;i<10;i++){const t=(i+.5)/10*TAU;k.add('spike',i%2?paint.cream:a,.12+Math.cos(t)*.72,2.48,Math.sin(t)*.72,1.05,.72,1.05,{shade:.15})}k.add('cone',a,.12,2.78,0,1.5,.42);k.add('ball',paint.yellow,.12,3.02,0,.2)})
}
export function lounger(k,x,z,ry,c,y=0){k.at(x,y,z,ry,1,k=>{k.add('box',c,0,.36,.3,.95,.12,1.7);k.add('box',c,0,.72,-.78,.95,.12,.95,{rx:.95});k.add('box',paint.cream,0,.44,.3,.4,.02,1.7);for(const a of [-.38,.38])for(const b of [-.4,1])k.add('box',paint.woodDark,a,.16,b,.09,.36,.09)})}
export function crate(k,x,z,s=1,y=0,ry=0,fruit){k.at(x,y,z,ry,s,k=>{k.add('box',paint.wood,0,.4,0,1,.8,1);for(const b of [.12,.68])k.add('box','#c98a50',0,b,0,1.08,.15,1.08);if(fruit)for(let i=0;i<9;i++)k.add('ball',fruit,-.3+i%3*.3,.86+(i===4?.12:0),-.3+Math.floor(i/3)*.3,.36);else k.add('box','#c98a50',0,.8,0,.9,.05,.9)})}
export function barrel(k,x,z,s=1,y=0){k.at(x,y,z,0,s,k=>{k.add('cyl',paint.wood,0,.55,0,.8,1.1);k.add('cyl','#bd7c46',0,.55,0,.92,.62);for(const b of [.22,.88])k.add('cyl',paint.ink,0,b,0,.89,.09)})}
export function ropeline(k,a,b,n=6,y=0,ring){
 let last
 for(let i=0;i<=n;i++){
  const t=i/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t
  k.add('cyl',paint.wood,x,y+.42,z,.34,1.1);k.add('cyl',paint.cream,x,y+.98,z,.36,.12)
  if(last)for(let j=0;j<5;j++){const p=u=>[last[0]+(x-last[0])*u,y+.8-1.1*u*(1-u),last[1]+(z-last[1])*u];k.beam(paint.rope,p(j/5),p((j+1)/5),.1)}
  if(ring&&i%3===1){const ry=Math.atan2(b[0]-a[0],b[1]-a[1])+Math.PI/2;k.add('torus',paint.cream,x,y+.5,z+(z>0?-.24:.24),.86,.86,1,{ry});for(let j=0;j<4;j++){const q=j*TAU/4;k.add('box',paint.red,x+Math.cos(q)*.42,y+.5+Math.sin(q)*.42,z+(z>0?-.24:.24),.26,.26,.24,{rz:q})}}
  last=[x,z]
 }
}
export function boat(k,r,x,z,ry=0,s=1,y=-1.4,c=paint.blue){
 k.at(x,y,z,ry,s,k=>{
  for(const [w,h,c2] of [[1,0,c],[1.08,.32,paint.cream],[1.14,.5,c]]){k.add('box',c2,0,h+.2,0,3.6,.34,1.7*w);for(const d of [-1,1])k.add('gable',c2,d*2.35,h+.2,0,1.7*w,1.15,.34,{ry:Math.PI/2,rx:-d*Math.PI/2,shade:0})}
  k.add('box',paint.wood,0,.72,0,3.5,.1,1.5);k.add('box',paint.cream,-.5,1.35,0,1.6,1.2,1.2);k.add('box',paint.red,-.5,2.02,0,1.9,.16,1.5);k.add('box',paint.ink,.32,1.45,0,.05,.5,.9)
  k.add('cyl',paint.woodDark,1.2,2,0,.11,2.7);k.add('gable',paint.yellow,1.55,2.8,0,.05,.8,.8,{ry:0})
  for(const d of [-1,1]){k.beam(paint.wood,[-1.2,.75,0],[-1.2,.35,d*2.2],.09);k.beam(paint.wood,[1,.75,0],[1,.35,d*2.2],.09);k.beam(paint.yellow,[-2.4,.25,d*2.2],[2.4,.25,d*2.2],.2)}
 })
}
export function pinisi(k,r,x,z,ry=0,s=1,y=-1.2,tilt=0){
 k.at(x,y,z,ry,s,k=>{
  const m=k.m;k.m=m.clone().multiply(new T.Matrix4().makeRotationX(tilt))
  for(let i=0;i<13;i++){const t=(i-6)/6,w=3.1*(1-Math.abs(t)**2.6*.86),lift=t*t*1.3;k.add('box',i%2?'#8a5231':'#96603a',t*5.4,.75+lift*.6,0,.95,1.9+lift*.5,w);k.add('box',paint.yellow,t*5.4,1.75+lift,0,.96,.16,w+.16);k.add('box',paint.wood,t*5.4,1.6+lift*.8,0,.93,.1,w-.2)}
  k.add('box',paint.cream,-3,2.6,0,2.6,1.5,2);k.add('box','#b5452f',-3,3.45,0,3,.25,2.5)
  for(const [a,h,w] of [[-1.1,7.4,3],[2.2,8.2,3.4]]){k.add('cyl',paint.woodDark,a,h/2+1,0,.24,h);for(let i=0;i<18;i++){const t=i/18;k.add('box',Math.floor(i/3)%3===1?paint.red:paint.cream,a+.2+w*(1-t)*.5,2.8+t*(h-2.7),.12+Math.sin(t*3.1)*.5,w*(1-t*.86),(h-2.7)/18+.02,.07,{shade:0})}}
  k.beam(paint.woodDark,[5,2.9,0],[8.3,4.3,0],.17);for(let i=0;i<4;i++)k.add('box',paint.cream,5.5+i*.55,4.6-i*.12,0,.5,2.6-i*.62,.06,{rz:-.5,shade:.05})
  k.m=m
 })
}
export function lighthouse(k,g,x,z,s=1,y=0){
 k.at(x,y,z,0,s,k=>{for(let i=0;i<6;i++)k.add('cyl',i%2?paint.red:paint.cream,0,.9+i*1.45,0,2.7-i*.24,1.46,2.7-i*.24,{shade:.12});k.add('cyl',paint.ink,0,9.55,0,2.1,.2);k.add('cone',paint.red,0,11.6,0,2,1.2);k.add('ball',paint.yellow,0,12.3,0,.3);const o=g.m;g.m=k.m;g.add('cyl','#fff0a8',0,10.35,0,1.15,1.4);g.m=o;for(let i=0;i<8;i++)k.add('cyl',paint.ink,Math.cos(i*TAU/8)*.95,10,Math.sin(i*TAU/8)*.95,.06,.9)})
}
export function building(k,g,r,x,z,w,h,d,c,y=0,ry=0){
 k.at(x,y,z,ry,1,k=>{
  k.add('box',c,0,h/2,0,w,h,d,{shade:.45});k.add('box',paint.cream,0,h+.1,0,w+.3,.3,d+.3)
  const o=g.m;g.m=k.m
  for(let i=0;i<Math.floor(w/1.25);i++)for(let j=0;j<Math.floor(h/1.55);j++)if(r()>.28)(r()>.45?g:k).add('box',r()>.45?'#ffdc8a':'#5a5f94',-w/2+.8+i*1.25,h-1-j*1.55,d/2+.02,.7,.9,.06)
  g.m=o;if(r()>.45){k.add('cyl','#c98a50',w*.2,h+1.2,0,1.3,1.4);k.add('cone',paint.red,w*.2,h+2.2,0,1.6,.6);for(const a of [-.4,.4])k.add('box',paint.ink,w*.2+a,h+.3,.3,.1,.8,.1)}
 })
}
export function mushroom(k,g,r,x,z,s=1,c='#c25bff'){
 k.at(x,0,z,r()*TAU,s,k=>{k.beam('#e9dcff',[0,-.1,0],[.14,1.5,0],.55,'taper');k.add('dome',c,.14,1.35,0,2.1,1.7,2.1,{shade:.1});k.add('disc','#f6e4ff',.14,1.34,0,1.95,.09,1.95,{shade:0});const o=g.m;g.m=k.m;for(let i=0;i<6;i++){const a=i*1.05;g.add('ball','#d9fff0',.14+Math.cos(a)*(i?.68:0),1.78+(i?0:.42),Math.sin(a)*(i?.68:0),.27,.16,.27)}g.m=o})
}
export function torch(k,g,x,z,y=0,h=1.7){k.beam(paint.woodDark,[x,y,z],[x,y+h,z],.17);k.add('taper',paint.ink,x,y+h+.1,z,.5,.35,.5,{rx:Math.PI});g.add('leaf','#ff8a2b',x,y+h+.5,z,.45,.75,.45);g.add('ball','#ffe27a',x,y+h+.4,z,.26,.42,.26)}
export function cloud(k,r,x,y,z,s=1){k.at(x,y,z,r()*.8,s,k=>{for(const [a,b,c,w] of [[0,0,0,3.6],[2.1,-.3,.2,2.6],[-2.2,-.35,0,2.8],[.9,.95,-.2,2.4],[-1,.75,.2,2.2],[3.6,-.62,0,1.7],[-3.8,-.66,.1,1.8]])k.add('puff','#ffffff',a,b,c,w,w*.72,w*.85,{shade:.16})})}
export function hill(k,r,x,z,w,h,y=-1.6,c=['#5aa869','#74bd6e']){k.add('rock',c[0],x,y,z,w,h*2,w*.8,{ry:r()*6,shade:.3});k.add('rock2',c[1],x+w*.42,y,z+2,w*.62,h*1.2,w*.6,{ry:r()*6});k.add('disc','#f3d59a',x+w*.1,y+.05,z+1,w*1.5,.3,w*1.1)}
export function goalStand(k,x,z,ry,w,rows=5,c=paint.blue,roof=true){k.at(x,0,z,ry,1,k=>{for(let i=0;i<rows;i++){k.add('box',i%2?'#e9ecf7':'#d3d9ee',0,.35+i*.4,-i*1.15,w,.75+i*.8,1.15);for(let j=0;j<w/1.3;j++)k.add('box',(j+i)%4===0?paint.yellow:c,-w/2+.65+j*1.3,.98+i*.8,-i*1.15-.2,.8,.42,.12)}if(!roof)return;for(const a of [-w/2,0,w/2])k.add('box',paint.ink,a,rows*.9+1.6,-rows*1.15+.2,.25,rows*1.8+2.6,.25);k.add('box',paint.red,0,rows*1.8+1.9,-rows*.62,w+1,.2,rows*1.25,{rx:.1});k.add('box',paint.cream,0,rows*1.8+1.75,.1,w+1,.45,.15)})}
export function floodlight(k,g,x,z,ry=0,h=9){k.at(x,0,z,ry,1,k=>{k.beam(paint.ink,[0,0,0],[0,h,0],.34,'taper');k.add('box',paint.ink,0,h+.5,0,2.8,1.7,.25,{rx:.25});const o=g.m;g.m=k.m;for(let i=0;i<8;i++)g.add('cyl','#fffbe0',-1+i%4*.67,h+.15+Math.floor(i/4)*.72,.2,.52,.1,.52,{rx:Math.PI/2+.25});g.m=o})}
export function stage(k,g,r,x,z,ry=0,s=1){
 k.at(x,0,z,ry,s,k=>{
  const o=g.m;g.m=k.m
  k.add('box',paint.ink,0,.55,0,10,1.1,4.6);k.add('box','#9a5fe0',0,1.12,0,9.8,.08,4.4);for(let i=0;i<12;i++)g.add('ball',i%2?'#ffe27a':'#ff7a9c',-4.7+i*.855,.85,2.35,.26)
  k.add('box','#3b2470',0,3.9,-2,10,5.6,.3);for(const d of [-1,1]){k.add('box',paint.ink,d*4.9,3.8,1.6,.35,6.2,.35);k.add('box','#1a1d42',d*4.1,2.1,1.4,1.2,2,1);k.add('cyl','#565f9c',d*4.1,1.75,1.92,.8,.1,.8,{rx:Math.PI/2});k.add('cyl','#565f9c',d*4.1,2.6,1.92,.45,.1,.45,{rx:Math.PI/2})}
  k.add('gable',paint.red,0,7.3,-.1,11.4,1.7,5.4);awning(k,0,6.35,2.5,11,1.1,paint.yellow,paint.red,.6)
  for(let i=0;i<5;i++){const a=i*TAU/5+Math.PI/2;g.add('spike','#ffd23f',Math.cos(a)*.75,4.2+Math.sin(a)*.75,-1.8,.8,1.1,.12,{rz:a-Math.PI/2})}
  g.add('ball','#ffd23f',0,4.2,-1.8,1.1,1.1,.15);for(let i=0;i<20;i++)g.add('ball',i%2?'#7af0dc':'#ffe27a',Math.cos(i*TAU/20)*2,4.2+Math.sin(i*TAU/20)*1.75,-1.8,.17)
  g.m=o
 })
}
export function fountain(k,x,z,s=1){k.at(x,0,z,0,s,k=>{k.add('disc',paint.cream,0,.25,0,5.4,.5);k.add('disc','#38c5dd',0,.52,0,4.7,.05);k.add('cyl',paint.cream,0,1,0,.7,1.5);k.add('disc',paint.cream,0,1.75,0,2.4,.22);k.add('disc','#7fe5ee',0,1.87,0,2.1,.05);k.add('cyl',paint.cream,0,2.3,0,.35,.9);k.add('ball','#aef4f7',0,2.95,0,.7)})}
// Animated pieces return an update callback.
export function wheel(parent,x,y,z,ry=0,s=1){
 const root=new T.Group,spin=new T.Group;parent.add(root);root.add(spin);root.position.set(x,y,z);root.rotation.y=ry;root.scale.setScalar(s)
 const base=new Kit,k=new Kit,g=new Kit(true),R=5
 for(const d of [-1,1]){base.beam(paint.cream,[-2.9,-6.4,d*1.5],[0,0,d*.95],.36);base.beam(paint.cream,[2.9,-6.4,d*1.5],[0,0,d*.95],.36)}
 base.add('box',paint.red,0,-6.2,0,7.4,.5,4)
 for(const d of [-.75,.75]){k.add('thin',paint.pink,0,0,d,R*2,R*2,3);k.add('thin',paint.cream,0,0,d,R*1.25,R*1.25,3);for(let i=0;i<10;i++){const a=i*TAU/10;k.beam(paint.cream,[0,0,d],[Math.cos(a)*R,Math.sin(a)*R,d],.11);for(let j=0;j<3;j++)g.add('ball',['#ffe27a','#7af0dc','#ff9bb3'][j],Math.cos(a+j*.21)*R,Math.sin(a+j*.21)*R,d*1.15,.24)}}
 k.add('cyl',paint.yellow,0,0,0,1.5,2.1,1.5,{rx:Math.PI/2});g.add('ball','#ffe27a',0,0,1.05,.9,.9,.2)
 base.mesh(root);k.mesh(spin);g.mesh(spin)
 const cars=[]
 for(let i=0;i<10;i++){const c=new Kit,h=[paint.red,paint.yellow,paint.teal,paint.blue,paint.purple][i%5];c.add('dome',h,0,-.25,0,1.3,.9,1.3);c.add('taper',paint.cream,0,-1,0,1.25,.65,1.25,{rx:Math.PI});c.add('cyl',h,0,-.72,0,1.34,.13);c.add('cyl',paint.ink,0,-.3,0,.08,1);const o=c.mesh(root);cars.push(o)}
 return t=>{spin.rotation.z=t*.16;cars.forEach((c,i)=>{const a=i*TAU/10+t*.16;c.position.set(Math.cos(a)*R,Math.sin(a)*R,0);c.rotation.z=Math.sin(t*1.3+i)*.07})}
}
export function carousel(parent,x,y,z,s=1){
 const root=new T.Group,spin=new T.Group;parent.add(root);root.add(spin);root.position.set(x,y,z);root.scale.setScalar(s)
 const b=new Kit,k=new Kit,g=new Kit(true)
 b.add('disc',paint.red,0,.2,0,6.6,.4);b.add('disc',paint.cream,0,.42,0,6.2,.06)
 for(let i=0;i<16;i++){const a=(i+.5)*TAU/16;k.add('spike',i%2?paint.cream:paint.red,Math.cos(a)*1.75,4.35,Math.sin(a)*1.75,2.6,1.5,2.6,{shade:.15});g.add('ball',i%2?'#ffe27a':'#ffffff',Math.cos(a)*3.02,3.72,Math.sin(a)*3.02,.22)}
 k.add('cone',paint.red,0,5,0,3,1.3);k.add('ball',paint.yellow,0,5.75,0,.45);k.add('cyl',paint.yellow,0,2.1,0,1.2,3.4);k.add('disc',paint.yellow,0,3.75,0,6,.25)
 for(let i=0;i<7;i++){const a=i*TAU/7,c=[paint.pink,paint.cream,paint.teal,paint.yellow][i%4];k.at(Math.cos(a)*2.25,1+(i%2)*.4,Math.sin(a)*2.25,-a-Math.PI/2,1,k=>{k.add('cyl',paint.yellow,0,1.1,0,.08,3.1);k.add('ball',c,0,.4,0,1.1,.55,.45);k.add('box',c,.48,.85,0,.26,.75,.26,{rz:-.4});k.add('ball',c,.72,1.15,0,.5,.3,.27);for(const u of [-.32,.32])for(const v of [-.12,.12])k.add('box',c,u,.02,v,.12,.55,.12);k.add('box',paint.red,0,.68,0,.4,.1,.48)})}
 b.mesh(root);k.mesh(spin);g.mesh(spin)
 return t=>{spin.rotation.y=t*.45}
}
export function balloon(parent,x,y,z,s=1,a=paint.red,c=paint.cream){
 const k=new Kit;for(let i=0;i<14;i++){const q=(i+.5)*TAU/14;k.add('ball',i%2?a:c,Math.cos(q)*.85,0,Math.sin(q)*.85,1.5,3.9,1.5,{shade:.25})}
 k.add('taper',a,0,-2,0,1.5,.7,1.5,{rx:Math.PI});k.add('box',paint.wood,0,-3.5,0,.9,.65,.9);for(const i of [-.4,.4])for(const j of [-.4,.4])k.beam(paint.rope,[i,-3.2,j],[i*1.5,-2.1,j*1.5],.05)
 const o=k.mesh(parent);o.scale.setScalar(s);return t=>o.position.set(x+Math.sin(t*.12)*2,y+Math.sin(t*.5+x)*.5,z)
}
export function clouds(parent,r,list,speed=.35){
 const all=list.map(([x,y,z,s])=>{const k=new Kit;cloud(k,r,0,0,0,s);const o=k.mesh(parent,false);o.receiveShadow=false;o.material=puffy;o.position.set(x,y,z);return o})
 return (t,dt)=>{for(const o of all){o.position.x+=dt*speed;if(o.position.x>95)o.position.x=-95}}
}
const puffy=new T.MeshLambertMaterial({vertexColors:true,emissive:'#ffffff',emissiveIntensity:.35,fog:false})
