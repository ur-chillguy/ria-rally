// Synthesises phone sensor traces from body movement and checks what is recognised, and how fast.
// The traces are a kinematic model, not recordings of people, so treat the numbers as a regression baseline.
import assert from 'node:assert/strict'
import {Gesture} from './gesture.js'
let seed=11;const rnd=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296),pm=n=>(rnd()*2-1)*n
const G=9.81,mj=u=>u<=0?0:u>=1?1:u*u*u*(10-15*u+6*u*u)
// Body frame: x right, y up, z towards the player's back. att(t) gives pitch, yaw, roll of the phone in radians.
const mul=(A,B)=>A.map((r,i)=>B[0].map((_,j)=>r.reduce((s,_,k)=>s+A[i][k]*B[k][j],0)))
const R=([p,y,r])=>{const [a,b,c,d,e,f]=[Math.cos(p),Math.sin(p),Math.cos(y),Math.sin(y),Math.cos(r),Math.sin(r)];return mul(mul([[c,0,d],[0,1,0],[-d,0,c]],[[1,0,0],[0,a,-b],[0,b,a]]),[[e,-f,0],[f,e,0],[0,0,1]])}
const back=(M,v)=>[0,1,2].map(j=>M[0][j]*v[0]+M[1][j]*v[1]+M[2][j]*v[2])
export function trace(pos,att,T,{hz=60,ios=false,fused=true,noise=.25}={}){
 const h=.002,out=[],phase=rnd()/hz,pose=t=>{const [p,y,r,arm=0]=att(t),M=R([p,y,r]);return arm?mul(R([arm,0,0]),M):M}
 for(let t=phase;t<T;t+=1/hz+pm(.0015)){
  const p=[pos(t-h),pos(t),pos(t+h)],acc=[0,1,2].map(i=>(p[0][i]-2*p[1][i]+p[2][i])/h/h),M=pose(t),N=pose(t+h)
  const D=mul(M[0].map((_,j)=>M.map(r=>r[j])),N),w=[D[2][1],D[0][2],D[1][0]].map(v=>v/h*180/Math.PI+pm(4))
  const s=ios?-1:1,a=back(M,acc).map(v=>(v+pm(noise))*s),g=back(M,[0,G,0]).map(v=>v*s)
  out.push({t:t*1000,a:fused?a:null,full:a.map((v,i)=>v+g[i]),w:fused?w:null})
 }
 return out
}
const hold=()=>{const p=-.35+pm(.35),y=pm(.2),r=pm(.12);return ()=>[p,y,r]}
export const act={
 // Each returns {pos,att,at,T}: at is the moment the body movement starts.
 swing(kind,{wind=.35}={}){
  const at=1+rnd()*.2,back=.28+rnd()*.2,D=.7+rnd()*.5,F=.2+rnd()*.12,dir=kind==='fore'?[-1,.05+pm(.15),-.45]:kind==='back'?[1,.05+pm(.15),-.45]:kind==='lob'?[pm(.2),1,-.4]:[pm(.25),-1,-.5]
  const w=wind*(.6+rnd()*.6),base=hold(),t1=at+back
  return {T:t1+1,at:t1,F,pos:t=>dir.map(d=>d*(-w*mj((t-at)/back)+(w+D)*mj((t-t1)/F))),att:t=>{const [p,y,r]=base(),u=mj((t-t1)/F)-.35*mj((t-at)/back);return kind==='lob'?[p+u*1.1,y,r]:kind==='smash'?[p-u*1.1,y,r]:[p,y-dir[0]*u*1.1*-1,r]}}
 },
 // Rod work. cast: raise back, then flick forward. strike: raise from a relaxed hold, by the wrist or the whole arm.
 rod(kind){
  const at=1.4+rnd()*.3,p0=-1.4+rnd()*.45,y=pm(.25),r=pm(.25)
  if(kind==='cast'){const back=.35+rnd()*.25,F=.16+rnd()*.12,A=.7+rnd()*.5,D=.9+rnd()*.6,t1=at+back;return {T:t1+1.2,at:t1,F,pos:t=>[0,.15*mj((t-at)/back)-.2*mj((t-t1)/F),.2*mj((t-at)/back)-.5*mj((t-t1)/F)],att:t=>[p0+A*mj((t-at)/back)-D*mj((t-t1)/F),y,r]}}
  const arm=kind==='arm',F=.24+rnd()*.16,A=arm?.12:.6+rnd()*.5,H=arm?.38+rnd()*.2:.12;return {T:at+F+.8,at,F,pos:t=>[0,H*mj((t-at)/F),.1*mj((t-at)/F)],att:t=>[p0+A*mj((t-at)/F),y,r]}
 },
 // A golf swing: phone hanging down, slow back and up, then down and through. hard is 0 for a chip, 1 for a full drive.
 golf(hard=rnd()){
  const at=1+rnd()*.2,back=.62+rnd()*.3,F=.36-hard*.14+pm(.02),B=.4+hard*.3+rnd()*.1,D=B+.45+hard*.65,t1=at+back,g=rnd()<.8?1:-1,y=pm(.2);return {T:t1+1,at:t1,F,hard,pos:t=>{const u=B*mj((t-at)/back)-D*mj((t-t1)/F);return [g*u,.28*u*u,0]},att:t=>[-1.35+.1*mj((t-at)/back),y,g*(-.9*mj((t-at)/back)+1.7*mj((t-t1)/F))]}
 },
 // Pointing at the screen: turn by yaw and pitch, holding the phone level or upright.
 aim(yaw,pitch){const p0=[-1.45,-.9,-.35][Math.floor(rnd()*3)],r=pm(.12);return {T:3,at:1.5,pos:()=>[0,0,0],att:t=>{const u=mj((t-1.5)/.22);return [p0+pitch*u,-yaw*u,r]}}},
 idle(){const p0=-1.4+rnd()*.7,a=.05+rnd()*.08,f=.3+rnd()*.5;return {T:6,at:9,pos:t=>[.03*Math.sin(t*2),.03*Math.sin(t*1.7),0],att:t=>[p0+a*Math.sin(6.283*f*t),.1*Math.sin(t),.06*Math.sin(t*1.3)]}},
 tilt(sgn){const base=hold(),at=1.6;return {T:3,at,pos:()=>[0,0,0],att:t=>{const [p,y,r]=base();return [p,y,r*.3-sgn*.75*mj((t-at)/.25)]}}},
 // Steering: turn the phone like a wheel to an angle, upright or sideways. hop: a short jerk upwards while steering.
 wheel(sgn,{hop=false,side=0}={}){const at=1.6+rnd()*.2,A=.35+rnd()*.35,p=-.7+rnd()*.5,F=.16+rnd()*.12,H=.1+rnd()*.07,wob=.03+rnd()*.03;return {T:at+1.1,at,A,pos:t=>[.01*Math.sin(t*5),hop?H*mj((t-at)/.15)-H*mj((t-at-.2)/.3):.012*Math.sin(t*6),0],att:t=>[p,.1*Math.sin(t*1.3),side*Math.PI/2+wob*Math.sin(t*4)-(hop?.3*sgn*Math.sin(t*2):sgn*A*mj((t-at)/F))]}},
 body(kind,{running=true}={}){
  const f=1.25+rnd()*.35,A=running?.5+rnd()*.25:0,L=.5,base=hold(),at=1.8+rnd()*.4,sgn=kind==='left'?-1:1,T=at+1.6,ph=rnd()*6
  const still=t=>kind==='jump'||kind==='duck'?1-.8*mj((t-at+.12)/.2)+.8*mj((t-at-.8)/.3):1
  const th=t=>A*still(t)*Math.sin(6.283*f*t+ph)*mj(t/.6)
  const dip=.13+rnd()*.07,c=.2+rnd()*.06,push=.17+rnd()*.05,v0=2+rnd()*.5,flight=2*v0/G
  const y=t=>{const u=t-at
   if(kind==='jump'){if(u<0)return 0;if(u<c)return -dip*mj(u/c);if(u<c+push){const q=(u-c)/push;return -dip+(dip*q*q*(3-2*q))+v0*push*(q*q*q-q*q)}const k=u-c-push;if(k<flight)return v0*k-G/2*k*k;const m=k-flight;return -.14*Math.sin(Math.min(1,m/.3)*Math.PI)*Math.exp(-m*2)}
   if(kind==='duck')return -(.34)*mj(u/.32)+.34*mj((u-.75)/.35)
   return 0}
  const X=t=>kind==='left'||kind==='right'?sgn*(.42+.1*Math.sin(at*9))*mj((t-at)/(.34+.04*Math.sin(at*5))):0
  return {T,at,takeoff:at+c+push,pos:t=>[X(t)+.012*Math.sin(6.283*f*t),y(t)+L*(1-Math.cos(th(t)))+(running?.022*mj(t/.6)*Math.cos(12.566*f*t+ph*2):0)*still(t),-L*Math.sin(th(t))],att:t=>{const [p,q,r]=base();return [p,q,r,th(t)]}}
 },
}
// A picture lying sideways: the player first looks at the screen, then takes the phone like a racket (tall) or keeps it sideways.
export function sideways(s,tall,dir=1){
 const S=1.1,M=.55,q=dir*Math.PI/2,first=s.att(0);return {...s,T:s.T+S,at:s.at+S,takeoff:s.takeoff+S,pos:t=>s.pos(Math.max(0,t-S)),att:t=>{const b=s.att(Math.max(0,t-S)),r=tall?q*(1-mj((t-S+M)/M)):q;if(t>=S)return [b[0],b[1],b[2]+(tall?0:q),b[3]||0];const u=mj((t-S+M)/M);return [-.6+(first[0]+.6)*u,first[1]*u,first[2]*u+r,(first[3]||0)*u]}}
}
export function run(sample,mode,opt={},left=false){
 if(opt.lies)sample=sideways(sample,opt.lies==='tall',opt.dir)
 const g=new Gesture({invert:!!opt.ios});g.mode=mode;g.left=left;let set=!opt.lies;const ev=[],turn=[],way=[];let level=0,n=0
 for(const s of trace(sample.pos,sample.att,sample.T,opt)){for(const e of g.feed(s.t,s.a,s.full,s.w,opt.lies?opt.dir===-1?270:90:0))if(!opt.lies||s.t>1550)ev.push({...e,t:s.t/1000-(opt.lies?1.1:0)});if(!set&&s.t>1500){set=true;g.centre()};const T=s.t/1000-(opt.lies?1.1:0);turn.push([T,g.tilt]);way.push([T,g.px,g.py]);if(s.t>900&&s.t<sample.at*1000){level+=g.run;n++}}
 return {ev,level:level/Math.max(1,n),rod:g.rod,turn,aim:[g.px,g.py],way}
}
const pct=(a,p)=>a.sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(a.length*p))]
const setups=[['Android',{}],['iPhone',{ios:true}],['Android 100 Hz',{hz:100}],['HP tanpa giroskop',{fused:false}],['Layar horizontal, dipegang kayak raket',{lies:'tall'}],['Layar horizontal, dipegang horizontal',{lies:'wide'}],['Layar horizontal sisi lain, dipegang kayak raket',{lies:'tall',dir:-1}],['iPhone, layar horizontal, dipegang horizontal',{lies:'wide',ios:true}],['Tanpa giroskop, layar horizontal, dipegang kayak raket',{lies:'tall',fused:false}]]
if(process.argv[1]?.endsWith('gesture-test.js')){
 const N=+process.argv[3]||240;let failed=0
 for(const [name,opt] of setups.filter((_,i)=>!process.argv[2]||process.argv[2]==='all'||+process.argv[2]===i)){
  console.log('\n'+name)
  for(const kind of ['fore','back','lob','smash']){
   let ok=0,early=0;const lag=[],power=[];for(let i=0;i<N;i++){const s=act.swing(kind),e=run(s,'swing',opt).ev.filter(e=>e.type==='swing');const near=e.filter(x=>x.t>s.at-.2&&x.t<s.at+s.F),last=near.at(-1);if(e.some(x=>x.t<s.at+s.F&&x.stroke!==kind))early++;if(last&&last.stroke===kind){ok++;lag.push((last.t-s.at)*1000);power.push(last.power)}}
   console.log(kind.padEnd(8),(ok/N*100).toFixed(0)+'% benar','  jeda median',pct(lag,.5)?.toFixed(0)+' ms, p95',pct(lag,.95)?.toFixed(0)+' ms','  terpicu ancang-ancang',(early/N*100).toFixed(0)+'%','  tenaga',pct(power,.1)?.toFixed(2)+'–'+pct(power,.9)?.toFixed(2));if(ok/N<.9)failed++
  }
  {let ok=0;const lag=[];for(let i=0;i<N;i++){const g=i%2?1:-1,s=act.tilt(g),e=run(s,'run',opt).ev.filter(e=>e.type==='left'||e.type==='right');if(e.length===1&&e[0].type===(g>0?'right':'left')){ok++;lag.push((e[0].t-s.at)*1000)}}
   console.log('miring HP  ',(ok/N*100).toFixed(0)+'% benar','  jeda median',pct(lag,.5)?.toFixed(0)+' ms');if(ok/N<.9)failed++}
  // Fishing: the cast must read as forward, the strike as upward, and holding still as nothing.
  for(const kind of ['cast','strike','arm','idle']){
   let ok=0;const lag=[],power=[];for(let i=0;i<N;i++){const s=kind==='idle'?act.idle():act.rod(kind),e=run(s,'rod',opt).ev.filter(e=>e.type==='swing');if(kind==='idle'){if(!e.length)ok++;continue}
    const any=opt.fused===false,hit=e.find(x=>x.t>s.at-(any?.7:.02)&&x.t<s.at+s.F+.25&&(any?kind!=='cast'||x.stroke!=='lob':x.stroke===(kind==='cast'?'smash':'lob')));if(hit){ok++;lag.push((hit.t-s.at)*1000);power.push(hit.power)}}
   console.log(({cast:'lempar kail',strike:'angkat joran',arm:'angkat lengan',idle:'nunggu diam'})[kind].padEnd(13),(ok/N*100).toFixed(0)+'% benar',lag.length?'  jeda median '+pct(lag,.5).toFixed(0)+' ms, p95 '+pct(lag,.95).toFixed(0)+' ms  tenaga '+pct(power,.1).toFixed(2)+'–'+pct(power,.9).toFixed(2):'');if(ok/N<.9)failed++
  }
  // Golf: one swing, one shot. The slow backswing must stay silent and a harder swing must read as more power.
  {let ok=0,soon=0;const lag=[],soft=[],hard=[];for(let i=0;i<N;i++){const s=act.golf(i%2?.8+rnd()*.2:rnd()*.2),e=run(s,'golf',opt).ev.filter(e=>e.type==='swing');if(e.some(x=>x.t<s.at-.12))soon++;const hit=e.find(x=>x.t>=s.at-.12&&x.t<s.at+s.F+.12);if(hit&&e.length===1){ok++;lag.push((hit.t-s.at-s.F/2)*1000);(i%2?hard:soft).push(hit.power)}}
   console.log('ayun golf    ',(ok/N*100).toFixed(0)+'% satu pukulan','  dari tengah ayunan',pct(lag,.5)?.toFixed(0)+' ms','  terpicu ancang-ancang',(soon/N*100).toFixed(0)+'%','  tenaga pelan',pct(soft,.5)?.toFixed(2),'kencang',pct(hard,.5)?.toFixed(2));if(ok/N<.9||pct(hard,.5)-pct(soft,.5)<.1)failed++}
  // The rod on screen follows the phone's angle: 5 degrees below level is 0, 65 above is 1.
  {let worst=0;for(const el of [0,20,40,60]){const s={T:2,at:9,pos:()=>[0,0,0],att:()=>[(el-90)*Math.PI/180,.2,.1]};worst=Math.max(worst,Math.abs(run(s,'rod',opt).rod-(el+5)/70))}console.log('sudut joran   selisih terbesar',(worst*70).toFixed(1)+' derajat');if(worst>.06)failed++}
  // Pointer: 12 degrees to the side and 7 up or down must land where they should, soon, and holding still must stay put.
  {let ok=0;const lag=[],off=[];for(let i=0;i<N;i++){const X=(i%2?1:-1)*.21,Y=(i%4>1?1:-1)*.12,q=run(act.aim(X,Y),'aim',opt),basic=opt.fused===false,want=[Math.sign(X)*.52,Math.sign(Y)*.47],e=Math.hypot(q.aim[0]-want[0],q.aim[1]-want[1]),calm=q.way.filter(p=>p[0]>.8&&p[0]<1.45).every(p=>Math.hypot(p[1],p[2])<.12);if(basic?Math.sign(q.aim[1])===Math.sign(Y):e<.16&&calm)ok++;off.push(e);const h=q.way.find(p=>p[0]>1.5&&p[1]*Math.sign(X)>.26);if(h)lag.push((h[0]-1.61)*1000)}
   console.log('bidik        ',(ok/N*100).toFixed(0)+'% kena','  selisih median',pct(off,.5).toFixed(2),lag.length?'  jeda median '+pct(lag,.5).toFixed(0)+' ms':'')
   // Lying flat without a gyroscope, nobody can tell which way a phone points.
   if(ok/N<(opt.lies&&opt.fused===false?.75:.9))failed++}
  // Karts: which way and how soon the wheel answers, and hops that must not come from steering.
  for(const side of [0,1])for(const kind of opt.fused===false?['steer']:['steer','hop']){
   let ok=0,extra=0;const lag=[];for(let i=0;i<N;i++){const g=i%2?1:-1,s=act.wheel(g,{hop:kind==='hop',side}),{ev,turn}=run(s,'wheel',opt),j=ev.filter(e=>e.type==='jump')
    if(kind==='hop'){const e=j.find(e=>e.t>s.at-.02&&e.t<s.at+.3);if(e){ok++;lag.push((e.t-s.at)*1000)}extra+=Math.max(0,j.length-1);continue}
    extra+=j.length;const e=turn.find(([t,v])=>t>s.at&&v*g>.25),end=turn.at(-1)[1]*g;if(e&&end>.4&&!turn.some(([t,v])=>t<s.at-.05&&t>1&&Math.abs(v)>.3)){ok++;lag.push((e[0]-s.at)*1000)}}
   console.log(((kind==='hop'?'sentak naik':'setir')+(side?' miring':'')).padEnd(18),(ok/N*100).toFixed(0)+'% benar','  salah loncat',(extra/N*100).toFixed(0)+'%','  jeda median '+pct(lag,.5)?.toFixed(0)+' ms, p95 '+pct(lag,.95)?.toFixed(0)+' ms');if(ok/N<.9||extra/N>.05)failed++
  }
  // Without a gyroscope, ducking uses the button and lanes use tilt.
  for(const running of [true,false])for(const kind of opt.fused===false?['run','jump']:['run','jump','duck','left','right']){
   let ok=0,extra=0;const lag=[];let level=0
   for(let i=0;i<N;i++){const s=act.body(kind,{running}),{ev,level:l}=run(s,'run',opt);level+=l;const moves=ev.filter(e=>['jump','duck','left','right'].includes(e.type)),hit=moves.find(e=>e.type===kind&&e.t>s.at-.03&&e.t<s.at+.75)
    if(kind==='run'){if(!moves.length)ok++}else if(hit){ok++;lag.push((hit.t-(kind==='jump'?s.takeoff:s.at))*1000)}
    extra+=moves.filter(e=>e.type!==kind&&!(kind==='jump'&&e.type==='duck')).length}
   console.log(((running?'lari+':'diam+')+kind).padEnd(11),(ok/N*100).toFixed(0)+'% benar','  salah tangkap',(extra/N*100).toFixed(0)+'%',kind==='run'?'  level '+(level/N).toFixed(2):'  jeda median '+pct(lag,.5)?.toFixed(0)+' ms, p95 '+pct(lag,.95)?.toFixed(0)+' ms'+(kind==='jump'?' (dari kaki lepas lantai)':''))
   if(ok/N<.9||extra/N>.12)failed++
  }
 }
 console.log('\n'+(failed?failed+' kelompok di bawah target':'Semua kelompok di atas target'));if(failed)process.exitCode=1
}
