import {classify,names} from './tennis.js'
// Only a normalized impulse leaves this device.
const tips=['Dorong pendek ke depan untuk menendang.','Ayun naik saat bola turun untuk smes.','↔ Forehand / backhand   ↑ Lob   ↓ Cepat untuk smash','Dorong ke atas dari titik tim untuk menembak.','Ayun dari bawah ke depan untuk melepas bola.']
export function sensor(onStrike,assist){
 const box=document.querySelector('#motion'),key=box.querySelector('button'),text=box.querySelector('output'),bar=box.querySelector('meter'),hint=box.querySelector('p'),sensitivity=box.querySelector('#sensitivity')
 const follow=box.querySelector('input')
 follow.onchange=()=>assist(ready&&follow.checked)
 let g=-1,armed=false,playing=false,ready=false,start=0,count=0,noise=0,baseline=0,prev=0,timeout,last=0,peak=null,gravity=null,rest=true,quiet=0,tipTimer
 const ui=msg=>{text.textContent=msg}
 const stop=msg=>{
  removeEventListener('devicemotion',read);clearTimeout(timeout);clearTimeout(tipTimer)
  assist(false);armed=ready=false;peak=null;gravity=null;rest=true;quiet=0;key.textContent='Aktifkan ayunan';ui(msg||'Sensor mati');bar.value=0;box.classList.remove('armed')
 }
 function read(e){
  if(!armed||document.hidden)return
  const t=performance.now(),vec=a=>[a?.x,a?.y,a?.z],good=a=>a.every(Number.isFinite)
  let a=vec(e.acceleration),full=vec(e.accelerationIncludingGravity),w=[e.rotationRate?.alpha,e.rotationRate?.beta,e.rotationRate?.gamma]
  if(!good(a)&&!good(full)&&!good(w))return
  let dt=Math.min(.1,Math.max(.003,(t-prev)/1000));prev=t
  if(good(full)){
   gravity??=full.slice()
   for(let i=0;i<3;i++)gravity[i]+=(full[i]-gravity[i])*(1-Math.exp(-dt*3.5))
   if(!good(a)||Math.hypot(...a)<.001)a=full.map((n,i)=>n-gravity[i])
  }
  if(!good(a))a=[0,0,0]
  if(!good(w))w=[0,0,0]
  const accel=Math.hypot(...a),spin=Math.hypot(...w)
  let value=Math.max(accel,spin/24)
  if(!ready){
   if(!count)start=t
   count++;noise+=Math.min(5,value)
   if(t-start<850||count<5)return
   ready=true;assist(follow.checked);baseline=Math.min(2,noise/count);key.textContent='Matikan';box.classList.add('armed');ui('Siap • coba ayun');clearTimeout(timeout);return
  }
  const threshold=Number(sensitivity.value)+baseline*1.3
  bar.value=Math.min(1,value/(threshold*2.25))
  if(value<threshold*.55){quiet+=dt;if(quiet>.085)rest=true}else quiet=0
  if(!peak&&rest&&value>=threshold&&t-last>285){
   peak={t,v:0,side:0,lateral:0,lift:0,weight:0};rest=false
  }
  if(!peak)return
  const rad=(screen.orientation?.angle||window.orientation||0)*Math.PI/180
  const cos=Math.cos(rad),sin=Math.sin(rad)
  const along=a[0]*cos-a[1]*sin,turn=-(w[2]*cos+w[1]*sin)/24
  // Preserve the initial stroke direction even if braking produces a stronger peak.
  const lateral=Math.abs(along)>=value*.16?along:turn
  const up=a[0]*sin+a[1]*cos
  const lift=Math.abs(up)>=value*.16?up:(w[1]*cos-w[2]*sin)/24
  if(value>threshold*.55){
   const factor=peak.weight?.55:1
   peak.lateral+=lateral*factor;peak.lift+=lift*factor;peak.weight+=value*factor
  }
  if(value>peak.v){
   peak.v=value
   peak.side=Math.sin(rad)*a[1]+Math.cos(rad)*a[0]
  }
  if(t-peak.t<13&&value>threshold*.55&&value<threshold*3.6)return
  const power=Math.min(1,.12+.88*Math.pow(Math.max(0,(peak.v-threshold)/(threshold*3.25)),.81))
  let curve=Math.max(-1,Math.min(1,peak.side/Math.max(peak.v,1)))
  if(g===8){
   const ratio=peak.lateral/Math.max(1,peak.weight)
   curve=Math.sign(ratio)*Math.min(1,Math.max(0,(Math.abs(ratio)-.14)/.68))
   if(document.getElementById('flip').checked)curve*=-1
  }
  const left=document.querySelector('#hand').value==='L'
  const stroke=g===8?classify(curve,peak.lift/Math.max(1,peak.weight),power,left):null
  peak=null;last=t
  const actual=playing&&g>=6?onStrike({power,curve,left,stroke}):null
  const arrow=curve<-.12?'←':curve>.12?'→':'•'
  ui((g===8?names[actual||stroke]+' '+arrow+' ':(power<.35?'Pelan ':power<.7?'Sedang ':'Kencang '))+Math.round(power*100)+'%');clearTimeout(tipTimer);tipTimer=setTimeout(()=>ui('Siap'),650)
 }
 key.onclick=async()=>{
  if(armed){stop();return}
  if(!window.isSecureContext){ui('Sensor perlu HTTPS. Buka versi online.');return}
  const Motion=window.DeviceMotionEvent
  if(!Motion){ui('Sensor tidak tersedia. Gunakan tombol.');return}
  try{
   if(typeof Motion.requestPermission==='function'&&await Motion.requestPermission()!=='granted'){ui('Izin ditolak. Cek pengaturan situs.');return}
   count=noise=0;armed=true;ui('Diamkan HP 1 detik…');key.textContent='Batal'
   addEventListener('devicemotion',read,{passive:true})
   timeout=setTimeout(()=>stop('Tidak ada data. Cek izin sensor gerak.'),4600)
  }catch{stop('Akses sensor gagal. Gunakan tombol.')}
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&armed){rest=false;peak=null;gravity=null}})
 return (game,live,show)=>{
  g=game;playing=live;document.getElementById('flip').parentElement.hidden=g!==8;follow.parentElement.hidden=g===10;box.hidden=!show||g<6
  const msg=tips[g-6]||''
  if(hint.textContent!==msg)hint.textContent=msg
  if(box.hidden&&armed)stop()
 }
}
