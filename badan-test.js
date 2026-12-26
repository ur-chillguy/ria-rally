// Synthetic people in front of a camera: different sizes, distances, frame rates and jitter.
import {Body} from './badan.js'
const rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})(),gauss=()=>Math.sqrt(-2*Math.log(rnd()+1e-9))*Math.cos(6.283*rnd())
const ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u)
// Metres to picture: shoulder 0.36 m wide.
function person({far=2,noise=.004,fps=30,jog=0,acts=[],secs=8,arms=true}){
 const b=new Body,log=[],f=1/(2*Math.tan(.55)*far)*1.33,sw=.36
 for(let i=0;i<secs*fps;i++){
  const t=i/fps+gauss()*.002;let x=0,y=0
  for(const a of acts){const u=t-a.at;if(u<0)continue
   if(a.k==='jump'){const T=.3,v=a.h?Math.sqrt(2*9.8*a.h):1.98,air=2*v/9.8;if(u<T)y-=.14*Math.sin(Math.PI*u/T);else if(u<T+air){const q=u-T;y+=v*q-4.9*q*q}else if(u<T+air+.25)y-=.16*Math.sin(Math.PI*(u-T-air)/.25)}
   if(a.k==='duck')y-=(a.h||.4)*(ease(u/.28)-ease((u-.28-(a.hold||.5))/.35))
   if(a.k==='step')x+=a.x*ease(u/(a.t||.35))}
  let hop=0,wl=.42,wr=.42;if(jog){const p=t*jog*6.283;hop=.035*Math.abs(Math.sin(p/2+.3));wl+=.13*Math.sin(p/2);wr-=.13*Math.sin(p/2)}
  const put=(mx,my,v=1)=>({x:.5-mx*f*.75+gauss()*noise*.75,y:.45-(my-1.35)*f+gauss()*noise,visibility:v}),h=1.35+y+hop,pts=[]
  pts[0]=put(x,h+.24);pts[11]=put(x-sw/2,h);pts[12]=put(x+sw/2,h);pts[15]=put(x-.25,h-wl,arms?1:.1);pts[16]=put(x+.25,h-wr,arms?1:.1)
  for(const e of b.feed(t*1000,pts,4/3))log.push([e,t]);log.push(['lane',t,b.lane]);log.push(['run',t,b.run]);log.push(['low',t,b.duck])
 }
 return log
}
let bad=0,runs=0;const late={jump:[],duck:[],step:[]},fail=(m,o)=>{if(bad++<12)console.log('GAGAL',m,JSON.stringify(o))}
for(const far of [1.4,2,2.8])for(const fps of [15,24,30])for(const noise of [.002,.004])for(const jog of [0,2.6])for(let r=0;r<6;r++){
 const o={far,fps,noise,jog},ev=l=>l.filter(e=>['jump','duck'].includes(e[0]));runs++
 if(ev(person({...o,secs:9})).length)fail('diam atau lari di tempat kebaca gerakan lain',o)
 {const l=person({...o,acts:[{k:'jump',at:3,h:.12+.2*rnd()}],secs:6}),e=ev(l);if(e.length!==1||e[0][0]!=='jump')fail('loncat',{...o,e});else late.jump.push(e[0][1]-3.3)}
 {const l=person({...o,acts:[{k:'duck',at:3,h:.3+.25*rnd()}],secs:6}),e=ev(l);if(e.length!==1||e[0][0]!=='duck')fail('menunduk',{...o,e});else late.duck.push(e[0][1]-3)}
 for(const s of [-1,1]){const l=person({...o,acts:[{k:'step',at:3,x:s*.5},{k:'step',at:4.5,x:-s*.5}],secs:6}),q=l.filter(e=>e[0]==='lane'),seq=q.map(e=>e[2]).filter((v,i,a)=>v!==a[i-1]).join();if(seq!=='0,'+s+',0'||ev(l).length)fail('geser',{...o,s,seq,e:ev(l)});else late.step.push(q.find(e=>e[2])[1]-3)}
 {const l=person({...o,acts:[{k:'step',at:3,x:-.5},{k:'step',at:4.5,x:1}],secs:6}),seq=l.filter(e=>e[0]==='lane').map(e=>e[2]).filter((v,i,a)=>v!==a[i-1]).join();if(!['0,-1,0,1','0,-1,1'].includes(seq))fail('kiri ke kanan',{...o,seq})}
 {const v=person({...o,secs:7}).filter(e=>e[0]==='run'&&e[1]>4).map(e=>e[2]),m=v.reduce((a,b)=>a+b,0)/v.length;if(jog?m<.85:m>.72)fail('tempo lari',{...o,m})}
 {const v=person({...o,secs:7,arms:false}).filter(e=>e[0]==='run'&&e[1]>4).map(e=>e[2]),m=v.reduce((a,b)=>a+b,0)/v.length;if(!jog&&m>.75)fail('tempo tanpa tangan',{...o,m})}
}
// Walking out of the picture asks for a new start instead of leaving the runner in a duck.
{const b=new Body;let got='';const p=[];p[0]={x:.5,y:.3};p[11]={x:.56,y:.42};p[12]={x:.44,y:.42};for(let t=0;t<2000;t+=33)for(const e of b.feed(t,p))got+=e+' ';for(let t=2000;t<6000;t+=33)for(const e of b.feed(t,null))got+=e+' ';if(got!=='ready lost ')fail('keluar layar',got)}
const ms=a=>{a.sort((x,y)=>x-y);return Math.round(a[a.length>>1]*1000)+' ms, paling lambat '+Math.round(a.at(-1)*1000)+' ms'}
console.log(runs+' setelan, gagal '+bad+'\nloncat setelah kaki lepas '+ms(late.jump)+'\nmenunduk sejak mulai turun '+ms(late.duck)+'\ngeser sejak mulai melangkah '+ms(late.step));process.exitCode=bad?1:0
