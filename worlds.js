// Home island and match arenas. Boards sit in the middle, |x|<8.4 and |z|<5.9.
import {toys} from './mainan.js'
import * as T from 'three'
import {Kit,seeded,slab,sea,sky,surface} from './kit.js'
import * as P from './props.js'
import {crowd} from './troupe.js'
import {life} from './life.js'
const {paint}=P,TAU=Math.PI*2
const day={sky:{},sun:['#fff0cf',2.7,[-9,17,9]],hemi:['#e4f4ff','#e8c79a',1.75],fog:['#cfefff',55,170]}
const night={sky:{top:'#17114a',mid:'#4a2b8c',low:'#e0628f',sun:'#ffd9b0',dir:[.5,.32,-1],stars:1},sun:['#ffd6f0',1.7,[8,16,8]],hemi:['#a99bff','#8a4a86',1.65],fog:['#a34d8c',45,150]}
export const themes={
 dermaga:{name:'Dermaga',...day},
 pantai:{name:'Pantai',...day,sky:{top:'#1696e6',mid:'#7fdcff',low:'#fff0cf'},fog:['#e8f6ff',60,180]},
 stadion:{name:'Stadion Kampung',...day,sky:{top:'#2a86e4',mid:'#8fd3ff',low:'#e9fbe8'}},
 sirkuit:{name:'Jalur Pesisir',...day,sky:{top:'#1c86dd',mid:'#8bdcff',low:'#ffe9c4'},fog:['#e6f3ec',38,105]},
 pasar:{name:'Pasar Malam',...night},
 kota:{name:'Atap Kota',sky:{top:'#5b4bc4',mid:'#ff8f7c',low:'#ffe0a0',sun:'#fff2c0',dir:[.35,.16,-1]},sun:['#ffd3a0',2.7,[10,12,7]],hemi:['#ffd7e0','#a8709a',1.6],fog:['#ffb58c',45,150]},
 hutan:{name:'Hutan Kunang',sky:{top:'#0c1d47',mid:'#1e5a74',low:'#6fd0a8',sun:'#e8fff0',dir:[-.4,.42,-1],stars:1},sun:['#c8f4ff',1.75,[-8,16,8]],hemi:['#9be0e8','#4c7f86',1.6],fog:['#4a9c96',32,105]},
 teluk:{name:'Teluk Bambu',...day,sky:{top:'#1c8fe2',mid:'#86dcff',low:'#fff2d0'},fog:['#dcf5ff',70,190]},
 kawah:{name:'Kawah Merah',sky:{top:'#33163f',mid:'#a8324c',low:'#ffb347',sun:'#fff0b0',dir:[.3,.2,-1]},sun:['#ffd0a0',2.3,[-8,16,9]],hemi:['#ffc0a8','#ff6a3a',1.5],fog:['#d8583f',45,135]},
}
export const home={...day,sky:{top:'#1a8cea',mid:'#79d0ff',low:'#e6f8ff'},fog:['#d5f1ff',75,190]}
export const venue=['kawah','pantai','kota','dermaga','pantai','dermaga','stadion','pantai','dermaga','kota','pasar','sirkuit','hutan','teluk','teluk','teluk','pasar']
// Battle Arena is played on stages of its own, built into these places.
export const stages=['kawah','dermaga','hutan','kota']
// Games whose course is part of the scenery keep their own venue.
// These are played over open ground, so they need the roomy version of a place.
export const roomy=g=>g===0||g===2||g===3
export const fixed=g=>g===11||g>=12&&g<16
const around=(n,f)=>{for(let i=0;i<n;i++)f(i/n*TAU,i)}
function row(n,x0,x1,z,y=0,ry=0,out=[]){for(let i=0;i<n;i++)out.push({x:x0+(x1-x0)*i/Math.max(1,n-1),y,z,ry});return out}
const build={
 teluk({k,g,r,root,ticks,game}){
  sea(root,{y:-1,shallow:'#3fe0d4',deep:'#0f8fd0',fog:'#dcf5ff',scale:.085,line:.5,far:190})
  for(const d of [-1,1]){
   P.hill(k,r,d*36,-14,20,7,-1.2);P.hill(k,r,d*31,8,14,5,-1.2)
   for(let i=0;i<5;i++)P.palm(k,r,d*(21+r()*7),-20+i*7.5,6+r()*2.4,-1.2)
   for(let i=0;i<4;i++){k.add('rock','#f3d59a',d*(24+i),-1.3,-19+i*8.5,12,1.4,9);P.bush(k,r,d*(21.5+i*.6),-17+i*8,1.2,-.7,paint.pink)}
   P.hut(k,g,r,d*24,-9,-d*Math.PI/2,{wall:d>0?'#ffce4f':paint.teal,awn:paint.red,stilts:1.6,s:1.1});P.hut(k,g,r,d*25,1,-d*Math.PI/2,{wall:d>0?paint.pink:'#ff8a5c',awn:paint.teal,stilts:1.6})
   P.bulbs(k,g,[d*17,3.6,-14],[d*17,3.6,2],14,.8);for(const z of [-14,-6,2])k.add('cyl',paint.woodDark,d*17,1.2,z,.24,5)
  }
  P.pinisi(k,r,-14,-52,.25,1.6,-1);P.pinisi(k,r,21,-60,-.4,1.5,-1);P.boat(k,r,13.5,-12,.4,1.2,-1,paint.red);P.boat(k,r,-14,-20,-.5,1.2,-1,paint.yellow);P.lighthouse(k,g,40,-46,1.3,-1)
  for(const [x,z,w,h] of [[-50,-70,44,15],[4,-96,60,18],[56,-78,44,14]])P.hill(k,r,x,z,w,h,-1.2)
  ticks.push(P.balloon(root,-20,15,-42,1.6),P.balloon(root,17,19,-50,1.5,paint.blue,paint.yellow))
 },
 dermaga({k,g,fk,fg,r,root,ticks,wide}){
  if(wide){
   sea(root,{y:-3,shallow:'#35dcd2',deep:'#0f8fc9',fog:'#cfefff',scale:.085,line:.5});slab(root,'planks',0,-.6,-15.5,46,6,7);k.add('box',paint.woodDark,0,-1.1,-15.5,46.4,.9,6.4);for(let x=-22;x<=22;x+=4)k.add('cyl',paint.woodDark,x,-2,-12.6,.6,3.4)
   for(const [x,a,w,c] of [[-17,.12,paint.teal,paint.red],[-7,-.05,'#ff8a5c',paint.teal],[3,.05,paint.blue,paint.yellow],[14,-.14,'#ffce4f',paint.red]])P.hut(k,g,r,x,-16.6,a,{wall:w,awn:c,y:-.6,s:1.15})
   for(const x of [-12,-2,8.5])P.lamp(k,g,x,-13,3.4,-.6);P.bulbs(k,g,[-12,2.7,-13],[-2,2.7,-13],10,.6);P.bulbs(k,g,[-2,2.7,-13],[8.5,2.7,-13],10,.6)
   for(const d of [-1,1]){P.palm(k,r,d*24,-11,8,-3);P.palm(k,r,d*27,-6,7,-3);P.hill(k,r,d*30,-9,12,3,-3.2);P.boat(k,r,d*19,1+d*4,.4*d,1.3,-3,d>0?paint.red:paint.yellow)}
   P.pinisi(k,r,-34,-38,.35,1.7,-3);P.pinisi(k,r,24,-44,-.4,1.6,-3);P.lighthouse(k,g,36,-32,1.2,-3);for(const [x,z,w,h] of [[-55,-62,24,8],[5,-78,34,10],[58,-55,24,9]])P.hill(k,r,x,z,w,h,-3)
   const c=crowd(root,[...row(6,-15,-9,-13.4,-.6),...row(6,-1,5,-13.4,-.6),...row(5,10,16,-13.4,-.6)],4,1);ticks.push((t,dt,s)=>c(t,s.cheer));return
  }
  sea(root,{y:-2,shallow:'#35dcd2',deep:'#0f8fc9',fog:'#cfefff',scale:.085,line:.5})
  slab(root,'planks',0,-.1,0,37,21,7);slab(root,'clay',0,-.085,0,29,14.6,7)
  k.add('box',paint.woodDark,0,-.55,10.4,37.2,.8,.4);k.add('box',paint.woodDark,0,-.55,-10.4,37.2,.8,.4);for(const x of [-18.5,18.5])k.add('box',paint.woodDark,x,-.55,0,.4,.8,21)
  for(let x=-18;x<=18;x+=4)for(const z of [-10.2,10.2])k.add('cyl',paint.woodDark,x,-1.6,z,.55,3)
  P.ropeline(k,[-18,-9.9],[18,-9.9],12,0,true);P.ropeline(k,[18.1,-9.5],[18.1,9.5],6);P.ropeline(fk,[-18,9.9],[18,9.9],12,0,true)
  const huts=[[-13,-14.5,.12,paint.teal,paint.red],[-4.5,-15.6,-.05,'#ff8a5c',paint.teal],[4.6,-15.2,.05,paint.blue,paint.yellow],[13.4,-14.4,-.14,'#ffce4f',paint.red]]
  for(const [x,z,a,w,c] of huts){P.hut(k,g,r,x,z,a,{wall:w,awn:c,stilts:2.4});P.hut(fk,fg,r,-x,-z,Math.PI+a,{wall:w,awn:c,stilts:2.4})}
  for(const x of [-9,0,9]){P.lamp(k,g,x,-9.1);P.lamp(fk,fg,x,9.1)}
  P.bulbs(k,g,[-9,3.2,-9.1],[0,3.2,-9.1],8,.5);P.bulbs(k,g,[0,3.2,-9.1],[9,3.2,-9.1],8,.5);P.bulbs(fk,fg,[-9,3.2,9.1],[9,3.2,9.1],14,.7)
  for(const d of [-1,1]){P.hut(k,g,r,d*24,d*3,-d*Math.PI/2,{wall:d>0?'#ff7f63':paint.teal,awn:paint.yellow,stilts:2.4,s:1.15});P.barrel(k,d*16.6,-8.6);P.crate(k,d*15.4,-8.7,1,0,.2,'#ffa62e');P.barrel(k,d*16.6,-7.5,.8)
   P.palm(k,r,d*22,-9,7.5,-2);P.palm(k,r,d*25.5,-6,6.4,-2);P.palm(k,r,d*22,11,7,-2);P.palm(k,r,d*29,9,8,-2)}
  P.boat(k,r,19,-20,.5,1.4,-2.1,paint.red);P.boat(k,r,-21,-22,-.4,1.3,-2.1);P.boat(fk,r,-20,20,.5,1.4,-2.1,paint.red);P.pinisi(k,r,-34,-34,.35,1.7,-2);P.lighthouse(k,g,34,-32,1.15,-2)
  for(const [x,z,w,h] of [[-55,-62,24,8],[5,-78,34,10],[58,-55,24,9],[70,18,26,9],[-70,10,28,9]])P.hill(k,r,x,z,w,h,-2)
  P.hill(k,r,34,-32,9,1.6,-2);const c=crowd(root,[...row(5,-7.6,-1.6,-8.5),...row(5,1.7,7.6,-8.5)],4,1);ticks.push((t,dt,s)=>c(t,s.cheer))
 },
 pantai({k,g,fk,fg,r,root,ticks,game}){
  sea(root,{y:-.75,radius:1,rx:27,rz:18.5,cz:2,shallow:'#4be3d4',deep:'#0c93d6',fog:'#e8f6ff',scale:.08,line:.45})
  const o=slab(root,'sand',0,-.1,2,54,37,7,true);k.add('disc','#eec98b',0,-.55,2,55.5,.85,38.5,{shade:.1})
  for(const [x,z,h] of [[-13.5,-9.8,7.5],[-16.5,-7.5,6.2],[13.8,-10.3,7.8],[17.4,-7,6.4],[-19.5,3,6.8],[20,4.5,6.6],[-9.6,-12.2,5.6]])P.palm(k,r,x,z,h,-.1)
  P.stall(k,g,r,-8,-9.8,.15,paint.teal,0,1.15);P.stall(k,g,r,8.4,-10,-.2,paint.red,0,1.15)
  P.umbrella(k,-12.6,-3.5,paint.red,0,1.05);P.lounger(k,-13.6,-2.6,Math.PI/2,paint.yellow);P.lounger(k,-13.2,-4.9,Math.PI/2,paint.teal);P.umbrella(k,12.8,-3.4,paint.blue,0,1.05);P.lounger(k,13.7,-2.7,-Math.PI/2,paint.red);P.lounger(k,13.4,-4.8,-Math.PI/2,paint.yellow)
  for(let i=0;i<5;i++)k.add('ball',[paint.red,paint.yellow,paint.teal,paint.blue,paint.pink][i],-2.4+i*1.2,1.05,-9.6,.62,2.8,.16,{rx:-.12,rz:(i-2)*.05});k.add('box',paint.wood,0,.7,-9.75,6.4,.14,.14)
  for(const [x,z,s] of [[-10.5,3.5,.7],[11,3,.8],[-17,8,1.2],[17,10,1.2],[-11.5,-7.6,.7],[12,-7.4,.8]])P.rocks(k,r,x,z,s,-.1,['#d9b58c','#eccfa2'])
  P.bunting(k,[-15,4.6,-9],[-4,3.5,-10],10);P.bunting(k,[4,3.5,-10],[15,4.6,-9],10)
  if(game===4)P.pinisi(k,r,1,-17.5,.12,1.25,-1.3,.12);else{P.boat(k,r,-3,-20,.25,1.5,-.9,paint.red);P.boat(k,r,12,-23,-.3,1.4,-.9)}
  for(const [x,z,w,h] of [[-46,-52,22,9],[40,-60,30,11],[0,-85,36,9]])P.hill(k,r,x,z,w,h,-1)
  for(const [x,z] of [[-10,13],[9.5,14]])P.palm(fk,r,x,z,6.5,-.1)
  P.umbrella(fk,0,12,paint.yellow,0,1.1)
  const c=crowd(root,[...row(4,-5.5,-3,-8.4),...row(4,3,5.5,-8.4),{x:-11.6,z:-.5,ry:1.5},{x:11.6,z:-.6,ry:-1.5},{x:-11.8,z:1,ry:1.5}],8,1);ticks.push((t,dt,s)=>c(t,s.cheer))
 },
 stadion({k,g,fk,fg,r,root,ticks}){
  slab(root,'grass',0,-.1,0,120,120,9);slab(root,'clay',0,-.09,0,25,18,7)
  P.goalStand(k,0,-10.6,0,21,5,paint.blue);P.goalStand(fk,0,10.6,Math.PI,21,5,paint.red);P.goalStand(k,-18.5,0,Math.PI/2,12,4,paint.teal);P.goalStand(k,18.5,0,-Math.PI/2,12,4,paint.yellow)
  const seats=[],front=[]
  for(let i=0;i<4;i++){row(15,-9.7,9.7,-10.75-i*1.15,.78+i*.8,0,seats);row(15,-9.7,9.7,10.75+i*1.15,.78+i*.8,Math.PI,front)}
  for(let i=0;i<3;i++){row(8,-5,5,0,.78+i*.8,0).forEach(p=>{seats.push({x:-18.6-i*1.15,z:p.x,y:p.y,ry:Math.PI/2},{x:18.6+i*1.15,z:p.x,y:p.y,ry:-Math.PI/2})})}
  const a=crowd(root,seats,5,.95),f=new T.Group;fk.group=f;root.add(f);const b=crowd(f,front,6,.95);ticks.push((t,dt,s)=>{a(t,s.cheer);if(f.visible)b(t,s.cheer)})
  for(const [x,z] of [[-14,-13],[14,-13]])P.floodlight(k,g,x,z,-x*.03);for(const [x,z] of [[-14,13],[14,13]])P.floodlight(fk,fg,x,z,Math.PI)
  for(let i=0;i<8;i++){P.umbul(k,-12+(i<4?i*.0:0)+(i<4?-.8:24.8),-7.5+i%4*4.6,[paint.red,paint.yellow,paint.teal,paint.blue][i%4],4.6,0,i<4?0:Math.PI)}
  for(let i=0;i<12;i++)P.tree(k,r,-33+i*6+r()*2,-23-r()*9,1.2+r()*.5);for(let i=0;i<10;i++)P.tree(k,r,(i%2?1:-1)*(28+r()*9),-14+i*4,1.2+r()*.5);for(let i=0;i<8;i++)P.tree(fk,r,-28+i*8,22+r()*6,1.3)
  ticks.push(P.balloon(root,-22,15,-34,1.5),P.balloon(root,25,19,-44,1.4,paint.blue,paint.yellow))
  for(const [x,z,w,h] of [[-50,-70,44,16],[10,-85,60,20],[62,-66,40,15]])P.hill(k,r,x,z,w,h,-1,['#6fb56b','#8ccf74'])
 },
 sirkuit({k,g,r,root,ticks}){
  sea(root,{y:-1.6,shallow:'#3bdcd0',deep:'#1292cf',fog:'#e6f3ec',far:120})
  const L=36,moving=new T.Group;root.add(moving)
  // Two identical segments wrap to give an endless road.
  const seg=new Kit,sg=new Kit(true)
  for(const d of [-1,1]){
   seg.add('box','#f3d59a',d*13.6,-.45,0,10.8,.7,L,{shade:0})
   for(let i=0;i<36;i++)seg.add('box',i%2?paint.red:paint.cream,d*8.15,.05,-L/2+.5+i,.5,.28,1,{shade:.1})
   for(let i=0;i<5;i++)P.palm(seg,r,d*(12.5+r()*4),-L/2+4+i*7.2,5.6+r()*2)
   for(let i=0;i<4;i++)P.umbul(seg,d*9.4,-L/2+6+i*9,[paint.red,paint.yellow,paint.teal,paint.blue][i],4.4,0,d>0?0:Math.PI)
   P.stall(seg,sg,r,d*13,-6*d,-d*Math.PI/2,d>0?paint.red:paint.teal);P.hut(seg,sg,r,d*15.4,10*d,-d*Math.PI/2,{wall:d>0?'#ffce4f':paint.teal});P.bush(seg,r,d*10.4,2,1,0,paint.pink);P.bush(seg,r,d*10.6,-13,.9,0,paint.yellow);P.rocks(seg,r,d*18.4,16,1.4,-.3)
  }
  // Arches are separate so one can vanish before it swings through the camera.
  const arch=new Kit,ag=new Kit(true),gates=[]
  for(const d of [-1,1])arch.beam(paint.wood,[d*8.7,0,-14],[d*8.7,5.4,-14],.4);arch.add('box',paint.red,0,5.5,-14,18.2,1.1,.4);for(let i=0;i<14;i++)arch.add('box',i%2?paint.ink:paint.cream,-7.8+i*1.2,4.85,-14,1.2,.3,.42);for(let i=0;i<9;i++)ag.add('ball',i%2?'#ffe27a':'#fff',-7.2+i*1.8,5.5,-13.75,.4)
  const road=slab(root,'concrete',0,-.06,-30,16,88,8);road.material=road.material.clone();road.material.map=road.material.map.clone();road.material.map.repeat.set(2,11);road.material.color.set('#cdb7d6')
  const marks=new Kit;for(let i=0;i<18;i++)for(const x of [-4,0,4])marks.add('box',paint.cream,x,-.045,-L/2+1+i*2,.16,.02,1,{shade:0})
  for(let i=0;i<4;i++){const z=-i*L+6;const a=new T.Group;a.position.z=z;moving.add(a);const gate=new T.Group;if(i){for(const c of moving.children[0].children)if(c.isMesh)a.add(c.clone());for(const c of gates[0].children)gate.add(c.clone())}else{seg.mesh(a);sg.mesh(a);marks.mesh(a,false);arch.mesh(gate);ag.mesh(gate)}a.add(gate);gates.push(gate)}
  let at=0;ticks.push((t,dt,s)=>{const q=s.state,v=q?.g===1?(q.t>0&&q.left>0?6+q.t*.065:0):q?.g===11?q.p.reduce((a,p)=>a+(p.v||0),0)/q.p.length:3.5;at=(at+dt*v)%L;moving.position.z=at;gates.forEach((o,i)=>o.visible=at-i*L+6-14<1);road.material.map.offset.y=at/8})
  for(const [x,z,w,h] of [[-48,-74,30,14],[52,-82,36,16],[0,-104,50,18]])P.hill(k,r,x,z,w,h,-1.7)
 },
 pasar({k,g,fk,fg,r,root,ticks,game}){
  slab(root,'pavingNight',0,-.1,0,110,110,9)
  ticks.push(P.wheel(root,-15,7.6,-19,.32,1.15),P.carousel(root,14.6,0,-14,1.05))
  P.stage(k,g,r,0,-14.5,0,1);const cs=[paint.red,paint.teal,paint.yellow,paint.purple]
  for(const d of [-1,1]){for(let i=0;i<3;i++)P.stall(k,g,r,d*(20-i*.6),-7+i*5.4,-d*Math.PI/2,cs[(i+(d>0?1:0))%4],0,1.15);P.lamp(k,g,d*10.8,-7.8,3.8);P.bulbs(k,g,[d*10.8,3.7,-7.8],[d*18,4.4,-4],8,.6);P.lantern(k,g,d*7.4,5.7,-11.4)}
  P.bulbs(k,g,[-10.8,3.7,-7.8],[-5.2,6.5,-12],8,.7);P.bulbs(k,g,[10.8,3.7,-7.8],[5.2,6.5,-12],8,.7)
  for(let i=0;i<4;i++){P.stall(fk,fg,r,-11+i*7.4,12.6,Math.PI,cs[i],0,1.15);P.lamp(fk,fg,-14+i*9,9.6,3.6)}P.bulbs(fk,fg,[-14,3.5,9.6],[13,3.5,9.6],22,.8)
  P.gadang(k,g,r,-33,-26,.7,1.4);P.candi(k,r,31,-24,-.6,1.7,['#6d5a94','#8a74b3']);for(let i=0;i<13;i++)P.tree(k,r,-40+i*7,-34-r()*8,1.7+r(),0,['#2f4f7c','#3f6a8c','#5b8fa3'])
  const spots=[...row(5,-8.2,-3.6,-8.3),...row(5,3.6,8.2,-8.3)];for(let i=0;i<14;i++)spots.push({x:(i%2?1:-1)*15.5,z:-8+i*1.1,rad:1.6+r()*1.4,walk:(r()>.5?1:-1)*(.15+r()*.2)})
  const c=crowd(root,spots,12);ticks.push((t,dt,s)=>c(t,s.cheer))
  ticks.push(P.balloon(root,24,17,-46,1.7,paint.yellow,paint.red))
 },
 kota({k,g,fk,fg,r,root,ticks,wide}){
  if(wide){
   P.building(k,g,r,0,-16,22,12.4,7,'#8a6f9c',-13);const c=crowd(root,[...row(6,-9,-3.4,-13.4,-.6),...row(6,3.4,9,-13.4,-.6)],15);ticks.push((t,dt,s)=>c(t,s.cheer))
   k.add('box',paint.ink,0,3.2,-15.6,8.2,3.8,.3);g.add('box','#ff4f7d',0,3.2,-15.42,7.8,3.4,.05);g.add('ball','#ffc531',-2.2,3.2,-15.38,2,2,.1);for(let i=0;i<3;i++)g.add('box','#fff3d6',1.4,4-i*.8,-15.38,3-i*.6,.38,.06);for(const x of [-3,3])k.add('box',paint.ink,x,.4,-15.6,.3,2.4,.3)
   city();return
  }
  slab(root,'concrete',0,-.1,0,34,22,8);k.add('box','#8a6f9c',0,-7.1,0,34,13.9,22,{shade:.3})
  for(const z of [-11,11])(z<0?k:fk).add('box','#d88f7f',0,.35,z,34.4,.95,.5);for(const x of [-17,17])k.add('box','#d88f7f',x,.35,0,.5,.95,22)
  for(let i=0;i<9;i++){k.add('cyl',paint.ink,-8+i*2,2.6,-9.4,.1,5.2);if(i<8)for(const y of [1.2,2.4,3.6,4.8])k.add('box','#566099',-7+i*2,y,-9.4,2,.04,.04)}
  for(let i=0;i<32;i++)k.beam('#566099',[-8+i*.5,0,-9.4],[-8+(i+1)*.5,5,-9.4],.022,'box')
  k.add('cyl','#ffb13d',-13.6,2.5,-8.2,3,2.6);k.add('cone',paint.red,-13.6,4.4,-8.2,3.4,1.2);for(const a of [-1,1])for(const b of [-1,1])k.add('box',paint.ink,-13.6+a,.6,-8.2+b,.2,1.4,.2)
  k.add('box',paint.ink,13,3.6,-9.6,6.2,3.6,.3);g.add('box','#ff4f7d',13,3.6,-9.42,5.8,3.2,.05);g.add('ball','#ffc531',12,3.6,-9.38,1.9,1.9,.1);for(let i=0;i<3;i++)g.add('box','#fff3d6',14.3,4.4-i*.75,-9.38,2.1-i*.4,.36,.06);for(const x of [11,15])k.add('box',paint.ink,x,1,-9.7,.25,2,.25)
  P.stall(k,g,r,12.8,-3.5,-Math.PI/2,paint.yellow);for(const [x,z] of [[-14,-3.8],[-14,-2],[14.4,3],[-14.4,3]])k.add('box',paint.wood,x,.35,z,1.3,.7,1.3).add('leaf','#58ad4a',x,1,z,1.5,1.2,1.5)
  P.bulbs(k,g,[-13.6,4.5,-8.2],[0,5.3,-9.4],12,.7);P.bulbs(k,g,[0,5.3,-9.4],[13,5.4,-9.6],12,.7);k.add('cyl',paint.ink,0,2.6,-9.4,.16,5.4)
  city()
  function city(){const cs=['#c65f7c','#7a5cb8','#e2855a','#4d5ba8','#d6a05a','#a34d8c']
  for(let i=0;i<22;i++){const h=9+r()*19;P.building(k,g,r,-60+i*5.8+r()*2,-24-r()*26,5+r()*3,h,5,cs[i%6],-13)}
  for(let i=0;i<14;i++){const d=i%2?1:-1;P.building(k,g,r,d*(26+r()*18),-14+i*3,6+r()*3,8+r()*14,6,cs[(i+2)%6],-13,-d*Math.PI/2)}
  for(let i=0;i<9;i++)P.building(fk,fg,r,-34+i*8.5,25+r()*8,6,9+r()*12,5,cs[i%6],-13,Math.PI)
  slab(root,'pavingNight',0,-13.5,0,260,260,16);ticks.push(P.balloon(root,-30,13,-46,1.8,paint.yellow,paint.red),P.balloon(root,24,20,-52,1.5,paint.teal,paint.cream))}
  const c=crowd(root,[...row(4,-6.5,-3.6,-8.3),...row(4,3.6,6.5,-8.3),{x:11.2,z:-2.6,ry:-1.6},{x:-12,z:-3,ry:1.6},{x:-12,z:-1.6,ry:1.6}],15);ticks.push((t,dt,s)=>c(t,s.cheer))
 },
 hutan({k,g,fk,fg,r,root,ticks,wide}){
  if(wide){sea(root,{y:-2.9,deep:'#0d5a72',shallow:'#2fbfa6',foam:'#c8ffe9',fog:'#4a9c96',far:105});slab(root,'grassNight',0,-1.6,-42,130,56,10);k.add('box','#2a5560',0,-2.4,-42,130,1.5,56.2);for(const d of [-1,1]){slab(root,'grassNight',d*42,-1.6,8,46,44,10);k.add('box','#2a5560',d*42,-2.4,8,46.2,1.5,44)}}
  else slab(root,'grassNight',0,-.1,0,130,130,10)
  const dark=['#1f5f63','#2c7f74','#54b08a']
  for(let i=0;i<34;i++){const a=i*2.4,d=17+i*.95,x=Math.cos(a)*d*1.15,z=Math.sin(a)*d*.9-4;if(z>7)P.tree(fk,r,x,z+6,1.5+r(),0,dark);else if(wide?Math.abs(x)>21||z<-16:Math.abs(x)>19||z<-11)P.tree(k,r,x,z,1.5+r(),wide?-1.6:0,dark)}
  if(!wide){  P.candi(k,r,0,-11.5,0,1.15,['#5d6f8c','#7489a3']);for(const [x,z] of [[-2.2,-9.3],[2.2,-9.3],[-10,-8],[10,-8]])P.torch(k,g,x,z)
  for(const [x,z,s,c] of [[-7,-9,1.4,'#c25bff'],[-8.8,-10.4,2,'#ff6fae'],[7.2,-9.2,1.5,'#54c8ff'],[9.4,-10.8,2.2,'#c25bff'],[-12,-4,1.2,'#54c8ff'],[12.4,-5,1.3,'#ff6fae'],[-12.6,3,1,'#ff6fae'],[12.4,3,1.1,'#c25bff'],[-14,-7,2.6,'#54c8ff'],[15,-7.6,2.4,'#ffb14a']])P.mushroom(k,g,r,x,z,s,c)
  for(let i=0;i<18;i++){const a=i*2.4;P.bush(k,r,Math.cos(a)*(12+i*.4),Math.sin(a)*8.2-1.4>5.5?-8.6:Math.sin(a)*8.2-1.4,.9,0,'#9fffe0')}
  P.rocks(k,r,-5,-9.6,1.2,0,['#5d6f8c','#7489a3']);P.rocks(k,r,5.2,-10,1.4,0,['#5d6f8c','#7489a3'])
  }else{k.at(0,-1.7,0,0,1,k=>{P.candi(k,r,0,-19,0,1.9,['#5d6f8c','#7489a3']);P.candi(k,r,-16,-20,.3,1.2,['#4f6283','#64799a']);P.candi(k,r,16,-20,-.3,1.2,['#4f6283','#64799a'])});for(const [x,z,s,c] of [[-9,-15.5,2.2,'#c25bff'],[9.5,-15.8,2.4,'#ff6fae'],[-20.5,-10,2,'#54c8ff'],[20.5,-9,2.2,'#c25bff'],[-20.8,2,1.7,'#ff6fae'],[20.8,3,1.8,'#54c8ff'],[-6,-15,1.3,'#54c8ff'],[6,-15,1.4,'#ffb14a']])k.at(0,-1.7,0,0,1,k=>P.mushroom(k,g,r,x,z,s,c));for(const x of [-3.4,3.4])P.torch(k,g,x,-14.6,-1.6,2.4)}
  const f=new Kit(true);f.add('ball','#eaff9a',0,0,0,.14);const m=new T.InstancedMesh(f.geometry(),new T.MeshBasicMaterial({vertexColors:true,fog:false}),70);m.frustumCulled=false;root.add(m);const d=new T.Object3D,seeds=Array.from({length:70},()=>[r()*34-17,.6+r()*4,r()*22-14,r()*7])
  ticks.push(t=>{seeds.forEach(([x,y,z,o],i)=>{d.position.set(x+Math.sin(t*.4+o)*1.6,y+Math.sin(t*.9+o*2)*.5,z+Math.cos(t*.33+o)*1.6);d.scale.setScalar(.35+.75*Math.abs(Math.sin(t*1.4+o)));d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.instanceMatrix.needsUpdate=true})
 },
 kawah({k,g,r,root,ticks,wide}){
  sea(root,{y:-3.2,deep:'#c22d16',shallow:'#ff7a1e',foam:'#ffe27a',fog:'#d8583f',scale:.06,line:.95,far:130})
  if(!wide){slab(root,'basalt',0,-.1,0,16.5,14.4,6,true);k.add('taper','#51364a',0,-2.1,0,17,4,15,{shade:.7})
  around(26,(a,i)=>{k.add(i%2?'rock':'rock2',i%3?'#6b4656':'#7f5663',Math.cos(a)*8.2,-.55-r()*.5,Math.sin(a)*7.1,2.2,1.5,2,{ry:a})})
  around(8,(a)=>P.torch(k,g,Math.cos(a+.2)*7.4,Math.sin(a+.2)*6.35,-.1,1.2))}
  for(const [x,z,s] of [[-13,-7,1.6],[14,-8,1.9],[-15,3,1.3],[15.5,2,1.4],[-7,-13,1.5],[8,-14,1.7],[0,-17,1.3]].map(([x,z,s])=>wide?[x*1.4,z*(Math.abs(x)>10?1.2:1.25)-1,s*1.2]:[x,z,s])){k.add('rock','#5c3b4c',x,-2.6,z,s*3.2,s*2.6,s*3);k.add('spike','#7a5160',x+.4,-.4+s*.5,z,s*1.5,s*3.4,s*1.5,{ry:x});k.add('spike','#6b4656',x-1.1,-1,z+.7,s,s*2.4,s);g.add('dia','#ffb13d',x-.4,-1.3+s*.5,z+1.3,.5,1.2,.5)}
  k.add('spike','#5a3146',-10,8,-62,78,34,44,{shade:.2});k.add('spike','#74405a',38,4,-68,60,24,40,{shade:.2});g.add('cyl','#ffb02e',-10,23,-61,10,.8,6);for(const [x,h] of [[-12,13],[-8,17],[-15,9]])g.add('dia','#ff7a1e',x,21-h/2,-47+(x+12)*.2,1.5,h,1)
  P.candi(k,r,0,wide?-15.5:-10.6,0,wide?1.4:1.05,['#6b4656','#8a5f6b']);const smoke=P.clouds(root,r,[[-12,30,-64,2.6],[-2,35,-66,3.2],[12,40,-68,4]],.6);ticks.push(smoke)
  const f=new Kit(true);f.add('dia','#ffc04a',0,0,0,.2);const m=new T.InstancedMesh(f.geometry(),new T.MeshBasicMaterial({vertexColors:true,fog:false}),60);m.frustumCulled=false;root.add(m);const d=new T.Object3D,seeds=Array.from({length:60},()=>[r()*44-22,r()*9,r()*26-18,.6+r()])
  ticks.push(t=>{seeds.forEach(([x,o,z,v],i)=>{const y=(o+t*v)%9;d.position.set(x+Math.sin(t+o)*.6,y-2.6,z);d.rotation.set(t+o,t*v,0);d.scale.setScalar(1-y/9);d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.instanceMatrix.needsUpdate=true})
 },
}
const cache=new Map()
export function arena(name,game=-1,wide=false){
 const key=name+(name==='pantai'&&game===4?'4':'')+(wide?'+':'')
 if(cache.has(key))return cache.get(key)
 const spec=themes[name],root=new T.Group,front=new T.Group,ticks=[],r=seeded(name.length*31+7)
 root.add(front)
 const k=new Kit,g=new Kit(true),fk=new Kit,fg=new Kit(true)
 sky(root,spec.sky)
 build[name]({k,g,fk,fg,r,root,ticks,game,wide})
 k.mesh(root);g.mesh(root);fk.mesh(front);fg.mesh(front);if(fk.group)front.add(fk.group)
 if(!['pasar','hutan','kawah'].includes(name))ticks.push(P.clouds(root,r,[[-46,22,-80,3],[-12,28,-92,4],[30,24,-84,3.2],[62,30,-70,3.6],[-74,26,-40,3.4],[84,20,-20,3],[-80,24,24,3.4],[70,26,40,3.6]]))
 const w={root,front,spec,tick(t,dt,s){for(const f of ticks)f(t,dt,s)}}
 cache.set(key,w);if(cache.size>5){const [old,o]=cache.entries().next().value;if(o!==w){cache.delete(old);o.root.traverse(x=>{if(x.userData.troupe)x.dispose();else if(x.isMesh)x.geometry.dispose()})}}
 return w
}
// Landmarks on the home island. at: ground point the camera frames when its game is selected.
export const landmarks=[
 {at:[-27,1,-15],from:[-17,9,-3]},{at:[0,.6,-23],from:[7,7,-37]},{at:[15,2,-12],from:[7,8,8]},{at:[35,5,-7],from:[46,8,12]},
 {at:[22,2,16],from:[9,8,31]},{at:[7,1.4,8],from:[4,5.5,19]},{at:[-15,1,9],from:[-9,9,20]},{at:[24,.6,2],from:[15.5,7.5,13]},
 {at:[-14.5,1,-5],from:[-8,8.5,7]},{at:[-25,1.5,3],from:[-14,7,12]},{at:[8,2,-20],from:[6,7,-3]},
 {at:[8.4,.6,16],from:[1,7,27]},{at:[-9,2,-18],from:[-6,6,0]},{at:[9,0,32],from:[3,6,44]},{at:[-27,0,20.5],from:[-14,8,29]},{at:[34.6,.8,6.6],from:[43,5.6,19.5]},{at:[14.5,2.2,-3.4],from:[8.5,5.5,6.5]}
]
let isle
export function island(){
 if(isle)return isle
 const root=new T.Group,k=new Kit,g=new Kit(true),r=seeded(21),ticks=[]
 sky(root,home.sky)
 sea(root,{y:-1.4,radius:1,rx:33.5,rz:28.5,shallow:'#3fe0d4',deep:'#0e8bd0',fog:'#d5f1ff',far:185,scale:.07,line:.42})
 // Terraces: sand skirt, cliff ring, grass top.
 k.add('disc','#f3d59a',0,-1.1,0,68,1,58,{shade:0});slab(root,'sand',0,-.58,0,67.6,57.6,9,true)
 k.add('disc','#c98f63',0,-.45,-2,57,1,46,{shade:.5});slab(root,'grass',0,.07,-2,57,46,11,true)
 around(58,(a,i)=>{const x=Math.cos(a)*28.6,z=-2+Math.sin(a)*23;if(z>17&&x>-14&&x<-4||z<-19&&Math.abs(x)<19)return;k.add(i%2?'rock':'rock2',i%3?'#c39a7c':'#d9b492',x,-.4,z,2.7,1.5+r(),2.3,{ry:a});if(i%3)P.bush(k,r,x*.965,z*.965,.8+r()*.4,0,i%2?paint.pink:paint.yellow)})
 slab(root,'paving',0,.09,2,19,15,8,true);const path=(x,z,w,d,a=0)=>{const o=slab(root,'paving',x,.082,z,w,d,8);o.rotation.z=a}
 path(-9,15.5,4.4,15,-.12);path(-14,1,20,3,.1);path(13,3,16,3,-.06);path(3,-9,3.2,18,.12)
 // Plaza
 P.fountain(k,0,2,1);for(const a of [.6,2.5,3.8,5.6])P.lamp(k,g,Math.cos(a)*7.8,2+Math.sin(a)*6)
 for(let i=0;i<6;i++){const a=i*TAU/6+.3;P.bush(k,r,Math.cos(a)*4,2+Math.sin(a)*3.7,.6,0,paint.yellow)}
 // 0 Battle Arena: crater islet
 k.add('rock','#6b4656',-28,-1.2,-18,17,6,15);k.add('spike','#7a4a5a',-31,2.4,-22.5,12,11,10);g.add('cyl','#ffb02e',-31,7.4,-22.4,2,.5,1.6);g.add('dia','#ff7a1e',-30,4.7,-18.6,.7,4,.4)
 k.add('disc','#8d5a63',-26.5,1.3,-14.5,9.4,1.1,8);k.add('disc','#ffbb2e',-26.5,1.9,-14.5,8.6,.12,7.3);k.add('disc','#6f4bd0',-26.5,1.95,-14.5,7.8,.12,6.6);around(6,a=>P.torch(k,g,-26.5+Math.cos(a)*4.3,-14.5+Math.sin(a)*3.7,1.8,.9))
 // 1 Crazy Race: beach track at the back
 k.add('box','#8d7f9f',0,.16,-23.5,34,.16,4.6);for(let i=0;i<34;i++)for(const z of [-25.9,-21.1])k.add('box',i%2?paint.red:paint.cream,-16.5+i,.25,z,1,.26,.3)
 for(const x of [-8,8]){for(const z of [-26.3,-20.7])k.add('cyl',paint.cream,x,2.3,z,.35,4.6);k.add('box',paint.red,x,4.6,-23.5,.5,1.1,6.4);for(let i=0;i<8;i++)k.add('box',i%2?paint.ink:paint.cream,x+.27,4.6,-26.2+i*.8,.06,.8,.8)}
 // 2 Bomb Party: fairground
 ticks.push(P.wheel(root,20,7.1,-15.5,-.42,1.02),P.carousel(root,11.6,.05,-10.5,.82));P.stage(k,g,r,14.5,-3.4,-.6,.62)
 P.stall(k,g,r,21,-7.2,-.75,paint.teal);P.stall(k,g,r,24.4,-10.2,-.8,paint.yellow);P.lamp(k,g,17.4,-8.2,4);P.lamp(k,g,8.2,-7.3,4);P.bulbs(k,g,[8.2,3.9,-7.3],[17.4,3.9,-8.2],14,.7)
 // 12 Buru Monster: grove with temple gate
 P.candi(k,r,-9,-18,.15,.95);for(const [x,z,s,c] of [[-6,-16.4,1,'#c25bff'],[-12.2,-16.6,1.2,'#ff6fae'],[-11.4,-14.8,.7,'#54c8ff'],[-5,-19,1.3,'#54c8ff']])P.mushroom(k,g,r,x,z,s,c)
 for(const [x,z,s] of [[-15.5,-19,1.3],[-13,-21,1],[-5,-21,1.05],[-17.5,-15.5,1.1],[-3.4,-15,.9]])P.tree(k,r,x,z,s,0,['#2c7a5c','#3b946a','#62b783'])
 // 3 Meriam Ngamuk: two flying islets with a cannon each
 for(const [x,y,z,s,ry,n] of [[33,5,-9.5,1,1.1,0],[37.5,4.2,-3.5,.9,-2.1,1]])k.at(x,y,z,0,s,k=>{k.add('disc','#7ed957',0,0,0,5.6,.5,5);k.add('disc','#c98a50',0,-.45,0,5.3,.6,4.7);k.add('rock','#a8693f',0,-1.5,0,4.6,2.6,4);k.add('rock2','#8f5433',.3,-2.8,.2,2.6,2.4,2.3);P.bush(k,r,-1.7,1.2,.7,.2,paint.pink);P.palm(k,r,1.7,-1.3,2.6,.2,.5);k.at(0,.25,0,ry,1.15,k=>toys['ride'+n](k))})
 // 4 Treasure Rush: stranded pinisi
 P.pinisi(k,r,23,18,-.35,.78,-1.1,.14);P.crate(k,18,18.6,1,-.55,.4,'#ffd23f');P.barrel(k,16.8,19.5,.9,-.55);P.crate(k,19.4,20,.8,-.55,1);P.palm(k,r,27,12,6,-.5);P.palm(k,r,17,22,5,-.6)
 // 5 Kitchen: warung
 P.hut(k,g,r,9,7,-.35,{wall:'#ff8a5c',awn:paint.teal,s:.95});P.stall(k,g,r,3.8,10.6,-.1,paint.red);P.umbrella(k,8.2,12,paint.yellow);P.umbrella(k,12.3,10.4,paint.red);for(const [x,z] of [[8.2,12],[12.3,10.4]]){k.add('disc',paint.cream,x,.85,z,1.5,.1);for(const a of [0,2.1,4.2])k.add('cyl',paint.teal,x+Math.cos(a)*1.15,.3,z+Math.sin(a)*1.15,.5,.6)}
 // Mini courts. Shared painter for futsal, volley, tennis and hoops.
 const court=(x,z,a,w,d,base,inner,fn)=>k.at(x,.1,z,a,1,k=>{k.add('box',base,0,.02,0,w+1.8,.14,d+1.8,{shade:0});k.add('box',inner,0,.06,0,w,.14,d,{shade:0});const l=(x,z,w,d)=>k.add('box',paint.cream,x,.14,z,w,.03,d,{shade:0});for(const s of [-1,1]){l(0,s*d/2,w,.13);l(s*w/2,0,.13,d)}l(0,0,.13,d);fn?.(k,l)})
 court(-15,9.5,.12,10,6.2,'#3f9d45','#5cc25a',(k,l)=>{k.add('thin',paint.cream,0,.15,0,2.4,2.4,1,{rx:Math.PI/2});for(const s of [-1,1]){for(const b of [-1,1])k.add('box',paint.cream,s*5,.75,b*1.1,.14,1.3,.14);k.add('box',paint.cream,s*5,1.4,0,.14,.14,2.3);k.add('box',s>0?paint.red:paint.blue,s*5.35,.7,0,.08,1.2,2.1)}})
 P.goalStand(k,-16,3.9,.12,9,2,paint.red,false)
 court(24,2,-.2,8.6,5.6,'#eec98b','#ffe2ad',(k)=>{for(const b of [-1,1])k.add('cyl',paint.wood,0,1.3,b*3.2,.16,2.5);k.add('box',paint.cream,0,2.35,0,.08,.16,6.3);k.add('box',paint.teal,0,1.75,0,.05,.9,6.2)});P.umbrella(k,28.2,5.8,paint.red);P.umbrella(k,20,6.3,paint.blue)
 court(-14.5,-6,.12,11,6.2,'#e0674c','#2a9a86',(k,l)=>{l(0,0,5.4,.1);for(const s of [-1,1]){l(s*2.7,0,.1,4.6);l(0,s*2.3,11,.1)}for(const b of [-1,1])k.add('cyl',paint.wood,0,.55,b*3.5,.18,1);k.add('box',paint.cream,0,.98,0,.1,.12,6.9);k.add('box',paint.ink,0,.55,0,.03,.75,6.8)})
 court(-25,2.4,.25,6,5.4,'#7a5cb8','#ff9a55',(k,l)=>{for(const s of [-1,1]){k.add('cyl',paint.ink,s*3.5,1.4,0,.18,2.8);k.add('box',paint.cream,s*3.3,2.8,0,.12,1.1,1.7);k.add('thin',paint.red,s*2.85,2.45,0,.8,.8,2,{rx:Math.PI/2})}})
 // Public pool: raised rim, water, a slide with a ladder, loungers and a lifeguard's chair.
 k.at(-2.6,.08,13,-.04,1,k=>{
  k.add('box','#ffe9c4',0,.03,0,9,.12,5.9,{shade:0});for(let i=0;i<9;i++)for(let j=0;j<6;j++)if((i+j)%2&&(i<1||i>7||j<1||j>4))k.add('box','#ffd6a0',-4+i,.075,-2.5+j,.98,.06,.96,{shade:0})
  k.add('box','#ffffff',.2,.2,.1,6.9,.4,4,{shade:.1});k.add('box','#2fb5e8',.2,.34,.1,6.5,.16,3.6,{shade:0});k.add('box','#5fd8f5',.2,.35,.1,5.9,.16,3,{shade:0});for(const z of [-.9,.1,1.1])for(let i=0;i<7;i++)k.add('box',i%2?'#ffffff':paint.red,-2.2+i*.8,.45,z,.5,.05,.07,{shade:0})
  for(const d of [-1,1])for(const e of [-1,1])k.add('cyl',paint.ink,-3.6+d*.45,1.05,-1.7+e*.45,.1,2.1);k.add('box',paint.teal,-3.6,2.1,-1.7,1.25,.12,1.25);k.add('gable',paint.red,-3.6,3.55,-1.7,1.6,.6,1.6);for(const d of [-1,1])k.add('cyl',paint.yellow,-3.6+d*.5,2.7,-2.2,.07,1.2);for(const d of [-1,1])k.add('cyl',paint.yellow,-3.6+d*.5,2.7,-1.2,.07,1.2)
  for(let i=0;i<6;i++)k.add('box',paint.cream,-4.3,.35+i*.33,-1.7,.1,.07,.7);for(const d of [-1,1])k.beam(paint.ink,[-4.45,0,-1.7+d*.36],[-4.2,2.3,-1.7+d*.36],.07)
  const s=u=>[-3+u*2.9,2.15-1.75*u*(1.5-.5*u),-1.7+Math.sin(u*Math.PI)*.55];for(let i=0;i<9;i++){const a=s(i/9),b=s((i+1)/9);k.beam('#ffc531',a,b,.62,'box');for(const d of [-1,1])k.beam('#ff8a3a',[a[0],a[1]+.24,a[2]+d*.36],[b[0],b[1]+.24,b[2]+d*.36],.14)}k.beam(paint.ink,[-1.6,0,-1.2],[-1.6,1.1,-1.2],.1)
  for(const d of [-1,1])k.beam(paint.cream,[4.05,0,-1.9+d*.32],[4.05,1.5,-1.9+d*.32],.1);k.add('box',paint.red,4.05,1.45,-1.9,.8,.1,.8);k.add('box',paint.red,4.42,1.85,-1.9,.1,.75,.8);for(let i=0;i<3;i++)k.add('box',paint.cream,3.72,.4+i*.35,-1.9,.07,.06,.6)
 })
 for(const [x,z,c] of [[-5.6,16.4,paint.red],[-2.2,16.6,paint.yellow],[1.1,16.3,paint.teal]]){P.umbrella(k,x,z,c)}
 // 11 Obstacle run, 13 bamboo raft, 14 floating green
 k.at(8.6,.08,15.9,-.06,1,k=>{k.add('box',paint.red,0,.02,0,13.4,.16,3.4,{shade:0});k.add('box','#ff9b72',0,.05,0,13,.16,3,{shade:0});for(const z of [-.5,.5])k.add('box',paint.cream,0,.14,z,13,.02,.07,{shade:0});for(const [x,h] of [[-3.6,.45],[2.6,.45]]){for(const d of [-1,1])k.add('box',paint.ink,x,.3,d*1.3,.1,.6,.1);for(let i=0;i<7;i++)k.add('box',i%2?paint.cream:paint.red,x,h+.1,-1.14+i*.38,.1,.24,.38)}for(const d of [-1,1])k.add('cyl',paint.ink,-.4,1,d*1.4,.14,2);k.add('box',paint.yellow,-.4,1.65,0,.14,.6,2.9);for(const [x,z] of [[4.6,-.9],[4.6,.05],[-5.4,.9]])k.add('box',paint.wood,x,.5,z,.8,.8,.8);for(const d of [-1,1])k.add('cyl',paint.cream,6.3,1.5,d*1.6,.18,2.8);for(let i=0;i<8;i++)k.add('box',i%2?paint.ink:paint.cream,6.3,2.7,-1.4+i*.4,.12,.5,.4)})
 k.at(9,-1.05,32,.12,1,k=>{for(let i=0;i<14;i++)k.add('cyl',i%2?'#c9c25a':'#b5b04a',0,.5,-1.85+i*.28,.28,6.4,.28,{rz:Math.PI/2});for(const d of [-1,1]){k.add('box',d>0?paint.blue:paint.red,d*2.9,.66,0,.34,.05,3.8);for(const z of [-1.9,1.9]){k.add('cyl','#8f9a3c',d*3,0,z,.3,2.6);k.add('ball',paint.yellow,d*3,1.4,z,.36)}}})
 for(let i=0;i<9;i++)k.add('box',i%2?'#c48a55':'#b87d49',-25.6+i*.6,-.2,20.6,.57,.2,4.6);k.add('box','#5fca58',-24.4,-.06,20,1.9,.1,1.9);k.at(-34,-.75,24.5,0,.62,k=>{k.add('disc',paint.cream,0,0,0,8.7,.3);k.add('disc','#4fb84f',0,.05,0,8,.3);k.add('disc',paint.cream,0,.08,0,3,.3);k.add('disc',paint.red,0,.1,0,2.4,.3);k.add('cyl',paint.cream,0,2.4,0,.2,4.6);for(let i=0;i<5;i++)k.add('box',paint.red,.4+i*.42,4,0,.43,1.5-i*.24,.1)})
 for(let i=0;i<6;i++)P.umbul(k,-20.6+i*2.5,-10.2,[paint.red,paint.yellow,paint.teal][i%3],4.2,.1)
 // 10 Bowling: neon hall
 k.at(8,.1,-17.4,-.1,1,k=>{const o=g.m;g.m=k.m;k.add('box','#4a2f8f',0,1.9,0,7.4,3.8,4.4);k.add('gable','#ff5d8a',0,4.6,0,8,1.7,5);for(let i=0;i<9;i++)g.add('ball',i%2?'#ffe27a':'#7af0dc',-3.6+i*.9,3.85,2.35,.28);g.add('box','#ffe39a',0,1.1,2.22,2,2,.06);k.add('ball',paint.cream,-2.5,5.7,1.3,1,1.6,1);k.add('ball',paint.red,-2.5,6.25,1.3,.62,.3,.62);k.add('ball',paint.cream,-2.5,6.8,1.3,.72);k.add('ball',paint.teal,-.9,5.8,1.5,1.4);g.m=o})
 // Dock and boats
 for(let i=0;i<17;i++)k.add('box',i%2?paint.wood:'#b97b45',-9.6,.02-i*.012,19.5+i*.72,5.2,.2,.68);for(let i=0;i<5;i++)for(const d of [-1,1])k.add('cyl',paint.woodDark,-9.6+d*2.5,-.6,20+i*2.8,.34,2.7)
 for(const d of [-1,1])for(let i=0;i<4;i++){const z=20+i*2.8;for(let j=0;j<4;j++){const p=t=>[-9.6+d*2.5,.62-t*(1-t)*.9,z+t*2.8];k.beam(paint.rope,p(j/4),p((j+1)/4),.09)}}
 P.boat(k,r,-16.8,28,.55,1.35,-1.5,paint.red);P.boat(k,r,-1.6,30.5,-.4,1.2,-1.5,paint.teal);P.pinisi(k,r,-44,16,.5,1.35,-1.4);P.pinisi(k,r,48,-26,-.6,1.3,-1.4);P.lighthouse(k,g,33,-22,1.15,-.6);k.add('rock','#c39a7c',33,-1.4,-22,9,3,8)
 // 15 Fishing jetty on the east shore
 for(let i=0;i<13;i++)k.add('box',i%2?paint.wood:'#b97b45',29.2+i*.72,-.02,7,.68,.2,3.6);for(let i=0;i<4;i++)for(const d of [-1,1])k.add('cyl',paint.woodDark,30+i*2.7,-.8,7+d*1.7,.32,2.6)
 k.add('box',paint.wood,31.4,.4,6,.9,.7,.9);k.add('taper','#2c7be5',34.6,.4,7.4,.7,.6,.7,{rx:Math.PI});k.add('taper',paint.red,37,.4,7.5,.7,.6,.7,{rx:Math.PI});k.add('cyl',paint.woodDark,29.6,1.4,5,.16,2.8);k.add('ball','#3fa7e0',29.6,2.7,5.1,1.5,.7,.2);k.add('dia','#3fa7e0',28.75,2.7,5.1,.4,.8,.14);k.add('ball',paint.ink,30.05,2.8,5.22,.14)
 // Homes and greenery
 P.gadang(k,g,r,-1,-13.8,.05,1.05,.1);P.hut(k,g,r,-21.5,14.6,.7,{wall:paint.teal,awn:paint.red,s:.85});P.hut(k,g,r,-21,-13.5,.6,{wall:'#ffce4f',awn:paint.teal,s:.85})
 P.bunting(k,[-7,3.6,6.6],[-6,3.6,-2.6],9,.6);P.bunting(k,[7,3.6,6],[6.3,3.6,-2.8],9,.6)
 for(const [x,z,s] of [[-5,-9.6,1.1],[5,-8.6,1],[-8,-11.6,1.2],[19.6,-1.6,1],[-7.8,6.4,.75],[3.5,-18.6,1.1],[26.2,-4.6,1.05]])P.tree(k,r,x,z,s)
 for(const [x,z,h] of [[-19.4,19,5.6],[-26,11,6],[-29.4,6,6.4],[28.4,10.6,6],[16.4,18.4,5.2],[-12,20.8,6.4],[29.6,-9,6],[15,-22,5.5],[-18,-23,5.6]])P.palm(k,r,x,z,h,-.4)
 // Bushes keep off the courts, paths and seating: centre x, z, width, depth.
 const busy=[[-15,9.5,13,9],[24,2,11.5,9],[-14.5,-6,14,9.5],[-25,2.4,9.5,8.5],[-2.6,13.8,10.5,8],[8.6,15.9,16,7],[-16,2.8,11,5],[10,10.5,8.5,6.5],[3.8,11.5,6,6],[14.5,-2,10,8],[0,2,17,14],[-9,15.5,7,17],[-14,1,22,5],[13,3,18,5],[3,-9,5,19]]
 for(let i=0,n=0;i<26&&n<400;n++){const a=r()*TAU,d=8+r()*16,x=Math.cos(a)*d,z=Math.sin(a)*d*.8-2;if(busy.some(b=>Math.abs(x-b[0])<b[2]/2&&Math.abs(z-b[1])<b[3]/2))continue;i++;P.bush(k,r,x,z,.5+r()*.35,0,i%2?paint.red:'#ffffff')}
 for(let i=0;i<9;i++){if(i===2)continue;const a=i*.7+.4;P.rocks(k,r,Math.cos(a)*36,Math.sin(a)*31,1+r(),-1.4)}
 for(const [x,z,w,h] of [[-88,-70,38,12],[-20,-120,56,15],[70,-100,48,16],[112,-20,34,10],[-116,10,32,10]])P.hill(k,r,x,z,w,h,-1.4)
 k.mesh(root);g.mesh(root)
 ticks.push(life(root))
 ticks.push(P.balloon(root,-24,17,-26,1.15),P.balloon(root,34,21,-34,1.2,paint.blue,paint.yellow),P.clouds(root,r,[[-60,24,-70,3.4],[-10,34,-100,4.4],[44,28,-86,3.8],[86,24,-40,3.4],[-96,30,-20,4],[-44,8,30,1.4],[46,6,26,1.6]],.5))
 // Fountain spray
 const drop=new Kit(true);drop.add('ball','#e9ffff',0,0,0,.17);const spray=new T.InstancedMesh(drop.geometry(),new T.MeshBasicMaterial({color:'#dffcff'}),46),d=new T.Object3D;spray.frustumCulled=false;root.add(spray)
 ticks.push(t=>{for(let i=0;i<46;i++){const a=i*2.4,f=(t*.85+i*.137)%1;d.position.set(Math.cos(a)*1.75*f,3+Math.sin(f*Math.PI)*1.7-f*2.3,2+Math.sin(a)*1.75*f);d.scale.setScalar(1.2-f*.6);d.updateMatrix();spray.setMatrixAt(i,d.matrix)}spray.instanceMatrix.needsUpdate=true})
 return isle={root,front:new T.Group,spec:home,tick(t,dt,s){for(const f of ticks)f(t,dt,s)}}
}
