// Builds the stages of maps.js: rock over lava, piers and ships, a mossy temple, rooftops.
import * as T from 'three'
import {seeded,slab} from './kit.js'
import {paint} from './props.js'
import {maps} from './maps.js'
const looks={
 kawah:{low:'paving',high:'pavingNight',trim:['#ffc24a','#ff8f5a'],wall:['#6b3f58','#4a2b46'],rail:'#ffb02e',step:['#d9a878','#c08c66'],base:-5},
 dermaga:{low:'planks',high:'planks',trim:['#ffe2a8','#fff3d6'],wall:['#a8693a','#7b4a2c'],rail:'#f3e3bd',step:['#e2ad6c','#c98a50'],base:-3.6},
 hutan:{low:'grassNight',high:'pavingNight',trim:['#9fd6b4','#c7b8f0'],wall:['#5d6f8c','#46587a'],rail:'#8fe0b9',step:['#93a6c6','#7a8db0'],base:-3.6},
 kota:{low:'concrete',high:'clay',trim:['#ffd9a8','#fff0d0'],wall:['#c65f7c','#7a5cb8'],rail:'#ffc531',step:['#c9b4d8','#ae98c4'],base:-13.5},
}
const span=p=>({x:(p.x0+p.x1)/2,z:(p.z0+p.z1)/2,w:p.x1-p.x0,d:p.z1-p.z0})
export function buildLand(root,k,g,name){
 const m=maps[name],L=looks[name],r=seeded(name.length*13+3);let n=0
 for(const p of m.land){
  const {x,z,w,d}=span(p)
  if(p.k==='stairs'){steps(k,p,L);continue}
  if(p.k==='bridge'){deck(k,p,L,name);continue}
  const up=p.h>.5?1:0,y=p.h
  slab(root,up?L.high:L.low,x,y+.004,z,w,d,name==='kota'?5:6)
  k.add('box',L.trim[up],x,y-.1,z,w+.2,.19,d+.2,{shade:.15});k.add('box',L.wall[1],x,y-.3,z,w+.04,.24,d+.04,{shade:.1})
  ;({kawah:cliff,dermaga:up&&Math.abs(x)>7?ship:pier,hutan:temple,kota:tower})[name](k,g,p,L,r,n++)
 }
 marks[name](k,g,r)
}
function steps(k,p,L){
 const {x,z,w,d}=span(p),lo=Math.min(p.h,p.h2),hi=Math.max(p.h,p.h2),n=Math.ceil((hi-lo)/.2),down=p.h>p.h2
 for(let i=0;i<n;i++){const u=(i+.5)/n,zz=p.z0+d*u,top=lo+(hi-lo)*(down?1-i/n:(i+1)/n);k.add('box',L.step[i%2],x,(top+lo-.3)/2,zz,w,top-lo+.3,d/n+.01,{shade:.25});k.add('box',L.trim[0],x,top+.005,zz+d/n*.42,w,.03,.07,{shade:0})}
 for(const s of [-1,1]){const a=[x+s*(w/2+.09),(p.h)+.02,p.z0],b=[x+s*(w/2+.09),(p.h2)+.02,p.z1];k.beam(L.trim[1],a,b,.2,'box')}
}
function deck(k,p,L,name){
 const {x,z,w,d}=span(p),long=w>d&&!(p.z0>=1&&w<2.6),l=long?w:d,b=long?d:w,n=Math.round(l/.4),y=p.h
 for(let i=0;i<n;i++){const u=-l/2+(i+.5)*l/n,c=name==='kawah'?(i%2?'#6f7aa6':'#8a96c4'):(i%2?'#c98a50':'#e0a868');k.add('box',c,long?x+u:x,y-.07+(name==='kawah'?0:(i%3-1)*.008),long?z:z+u,long?l/n-.05:b,.13,long?b:l/n-.05,{shade:.15})}
 for(const s of [-1,1]){
  const at=(u,h)=>long?[x+u,y+h,z+s*(b/2-.04)]:[x+s*(b/2-.04),y+h,z+u]
  k.beam(name==='kawah'?'#3b3560':paint.woodDark,at(-l/2,-.2),at(l/2,-.2),.16,'box')
  for(const u of [-l/2,l/2]){k.beam(name==='kawah'?'#ffc24a':paint.woodDark,at(u,-.2),at(u,.62),.15);k.add('ball',L.rail,...at(u,.68),.2)}
  let q=at(-l/2,.55);for(let i=1;i<=6;i++){const u=i/6,c=at(-l/2+l*u,.55-.22*Math.sin(Math.PI*u));k.beam(L.rail,q,c,.055);q=c}
 }
}
const edge=(p,step,f)=>{const {x,z,w,d}=span(p);for(const s of [-1,1]){const a=Math.max(2,Math.round(w/step)),b=Math.max(2,Math.round(d/step));for(let i=0;i<a;i++)f(x-w/2+(i+.5)*w/a,z+s*d/2,0,s);for(let i=0;i<b;i++)f(x+s*w/2,z-d/2+(i+.5)*d/b,s,0)}}
function cliff(k,g,p,L,r){
 const {x,z,w,d}=span(p),y=p.h
 k.add('box',L.wall[0],x,(y-.4+L.base)/2,z,w-.5,y-.4-L.base,d-.5,{shade:.6})
 edge(p,1.5,(a,b,sx,sz)=>{const h=1.5+r()*1.7;k.add(r()>.5?'rock':'rock2',r()>.5?'#7a4a62':'#8f5a6b',a-sx*.4,y-.5-h*.45,b-sz*.4,1.9,h,1.5,{ry:r()*6,shade:.55});if(r()>.45)g.add('dia','#ff8a2b',a-sx*.02,y-1.6-r(),b-sz*.02,.16,1+r()*.8,.16,{rz:(r()-.5)*.8})})
}
function pier(k,g,p,L,r){
 const {x,z,w,d}=span(p),y=p.h
 k.add('box',paint.woodDark,x,y-.45,z,w-.3,.3,d-.3,{shade:.3});k.add('box','#4d3148',x,y-1.05,z,w-1.1,1,d-1.1,{shade:.5})
 edge(p,2.3,(a,b,sx,sz)=>{k.add('cyl',paint.wood,a-sx*.25,(y+L.base)/2-.2,b-sz*.25,.42,y-L.base,.42,{shade:.5});if(p.h<.5){k.add('cyl',paint.woodDark,a-sx*.02,y-.05,b-sz*.02,.3,.34);k.add('cyl',paint.rope,a-sx*.02,y-.02,b-sz*.02,.34,.08)}})
}
function ship(k,g,p,L,r){
 const {x,z,w,d}=span(p),y=p.h,c=x<0?paint.red:paint.blue,s=x<0?-1:1
 for(const [h,q,f,t] of [[-.7,.1,c,.8],[-1.45,-.35,'#ffe9c4',.35],[-2.4,-.7,x<0?'#a82f3a':'#1c55a8',1.6]])k.add('box',f,x,y+h,z,w+q,t,d+q,{shade:.35})
 // Bow, mast and sail stand clear of the deck, behind and outside it.
 k.add('gable',c,x,y-1,z-d/2-.7,1.9,w,1.5,{rx:-Math.PI/2,rz:Math.PI/2,shade:.3});for(let i=0;i<4;i++)k.add('ball',paint.yellow,x+(i-1.5)*1.3,y-.72,z+d/2+.08,.42,.42,.12)
 const mx=x+s*(w/2-.2),mz=z-d/2+.25;k.beam(paint.woodDark,[mx,y,mz],[mx,y+7.4,mz],.26);k.beam(paint.wood,[mx-2.6,y+6.4,mz],[mx+2.6,y+6.4,mz],.16);for(let i=0;i<7;i++)k.add('box',i%2?paint.cream:c,mx-2.1+i*.7,y+4.7+.12*Math.sin(i),mz-.12+Math.sin(i/6*Math.PI)*.35,.71,3.1,.07,{shade:.12});k.add('gable',paint.yellow,mx+.6,y+7.2,mz,1.1,.55,.06,{rz:-Math.PI/2,shade:0})
}
function temple(k,g,p,L,r){
 const {x,z,w,d}=span(p),y=p.h;let t=y-.42,i=0
 while(t>L.base){const h=.55;k.add('box',i%2?'#6d80a3':'#566a8c',x,t-h/2,z,w-.1-i%2*.14,h-.04,d-.1-i%2*.14,{shade:.3});t-=h;i++}
 edge(p,1.7,(a,b,sx,sz)=>{if(r()>.4)k.add('leaf',r()>.5?'#3f9d7c':'#5cc08a',a,y-.2-r()*.3,b,.8,.5+r()*.6,.5,{ry:r()*6});if(r()>.72)g.add('ball',r()>.5?'#8cf0dc':'#ffe08a',a+sx*.06,y-1-r()*.6,b+sz*.06,.17)})
}
function tower(k,g,p,L,r,n){
 const {x,z,w,d}=span(p),y=p.h,c=['#c65f7c','#7a5cb8','#e2855a','#4d5ba8','#d6a05a'][n%5];k.add('box',c,x,(y-.4+L.base)/2,z,w-.24,y-.4-L.base,d-.24,{shade:.55});k.add('box','#ffe9c4',x,y-.75,z,w-.1,.2,d-.1,{shade:0})
 edge(p,1.25,(a,b,sx,sz)=>{for(let i=0;i<6;i++){const f=r()>.45?g:k;f.add('box',f===g?(r()>.3?'#ffe08a':'#ffb36b'):'#3a3566',a-sx*.09,y-1.7-i*1.7,b-sz*.09,sx?.06:.72,1.05,sx?.72:.06,{shade:0})}})
}
const star=(k,x,y,z,s,c)=>{for(let i=0;i<8;i++){const a=i/8*Math.PI*2;k.add('dia',c[i%2],x+Math.cos(a)*s*.55,y,z+Math.sin(a)*s*.55,s*.62,.02,s*.26,{ry:-a,shade:0})}k.add('disc',c[0],x,y,z,s*.36,.03,undefined,{shade:0})}
const hoop=(k,c,x,y,z,s,w)=>{for(let i=0;i<48;i++){const a=i/48*Math.PI*2;k.add('box',c,x+Math.cos(a)*s,y,z+Math.sin(a)*s,w,.018,s*.134,{ry:-a,shade:0})}}
const marks={
 kawah(k,g){hoop(k,'#ffc24a',0,.018,1,2.1,.14);hoop(k,'#d8583f',0,.018,1,1.75,.09);star(k,0,.02,1,2,['#ffc24a','#ff7a6b']);for(const d of [-1,1]){star(k,d*10.4,.02,3.9,1.1,['#ffc24a','#ff7a6b']);star(k,d*10.4,1.22,-6.2,1,['#ffc24a','#c77dff'])}},
 dermaga(k,g){for(const d of [-1,1])for(let i=0;i<13;i++)k.add('box',i%2?paint.ink:paint.yellow,-12.4+i*2.07,.016,5+d*1.86,2.07,.02,.14,{shade:0});hoop(k,paint.cream,0,.016,5,1.25,.12);star(k,0,.018,5,1.2,[paint.red,paint.cream]);hoop(k,paint.cream,0,.016,-.2,1.5,.1)},
 hutan(k,g){hoop(k,'#8cf0dc',0,.018,3.6,1.9,.1);hoop(k,'#ffe08a',0,.018,3.6,1.55,.07);for(const d of [-1,1]){star(k,d*10.2,.02,3.9,1,['#8cf0dc','#c77dff']);hoop(k,'#8cf0dc',d*11,1.22,-5.6,1,.08)}star(k,0,2.42,-6.9,1,['#ffe08a','#8cf0dc'])},
 kota(k,g){hoop(k,'#fff0d0',.1,.018,3.4,1.9,.16);for(const d of [-1,1])k.add('box','#fff0d0',.1+d*.55,.02,4.25,.26,.02,1.3,{shade:0});k.add('box','#fff0d0',.1,.02,4.25,1.1,.02,.26,{shade:0});for(const [x,z,w,d] of [[-9.6,2.8,6.6,6.4],[9.7,1.9,6.4,6.6]])for(const s of [-1,1]){k.add('box','#ff8f7c',x,.018,z+s*d/2,w,.02,.12,{shade:0});k.add('box','#ff8f7c',x+s*w/2,.018,z,.12,.02,d,{shade:0})}},
}
// What stands in for the pillar on each stage.
export const pillars={
 batu_kawah:k=>{k.add('cyl','#8f5a6b',0,.16,0,1.75,.32);k.add('rock','#6b4656',0,.85,0,1.55,1.75,1.5);k.add('rock2','#84586a',.15,1.25,.1,1.25,1.05,1.2,{ry:1});for(let i=0;i<5;i++){const a=i*1.3;k.add('dia','#ff9a3a',Math.cos(a)*.68,.75+i%2*.3,Math.sin(a)*.66,.14,.7,.14,{rz:.3-i%3*.3,shade:0})}},
 batu_dermaga:k=>{for(const [x,y,z,a] of [[-.36,.3,.2,.1],[.4,.3,-.1,-.1],[0,.86,.05,.5],[.05,1.38,0,-.2]]){k.at(x,y,z,a,1,k=>{k.add('box',y>.8?'#ffce4f':y<.5&&x<0?paint.teal:paint.red,0,0,0,.92,.54,1.15);for(const d of [-.3,.3])k.add('box',paint.cream,d,0,0,.09,.56,1.17,undefined);k.add('box',paint.ink,0,.02,.585,.3,.16,.02,{shade:0})})}},
 batu_hutan:k=>{k.add('box','#7489a3',0,.14,0,1.55,.28,1.55);k.add('box','#5d6f8c',0,.72,0,1.2,.9,1.2);k.add('box','#8ea5c4',0,1.24,0,1.42,.2,1.42);k.add('pyr','#6d80a3',0,1.55,0,1.15,.45,1.15);for(const d of [-1,1]){k.add('ball','#8cf0dc',d*.27,.85,.6,.2,.13,.08,{shade:0});k.add('leaf','#4fb48a',d*.6,1.3,d*.4,.5,.34,.5)}k.add('box','#3f5270',0,.55,.61,.5,.12,.04,{shade:0})},
 batu_kota:k=>{k.add('box','#e6ecf8',0,.86,0,1.45,1.5,1.3);k.add('box','#8d97b8',0,.06,0,1.6,.14,1.45);k.add('disc','#26305e',0,1.63,0,1.05,.06);k.add('disc','#aab4d6',0,1.67,0,.4,.07);for(let i=0;i<4;i++)k.add('box','#5d6796',0,1.67,0,.95,.03,.09,{ry:i*.785});for(let i=0;i<6;i++)k.add('box','#8d97b8',0,.4+i*.18,.66,1.1,.07,.04,{shade:0})},
}
