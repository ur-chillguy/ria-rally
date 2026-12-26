// Plays Lari Rintang with the webcam. Everything is worked out on this device: no picture is stored or sent.
import {Body} from './badan.js'
const bones=[[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]]
const home=new URL('kamera/',document.baseURI).href
let engine=null,warm=false
// Compiling the reader's graphics programs takes seconds. A worker does it first, so the page can go on; the browser then reuses them.
const warmUp=shot=>new Promise(done=>{
 let w;const end=()=>{clearTimeout(limit);w?.terminate();done()},limit=setTimeout(end,25000)
 try{w=new Worker(home+'kerja.js');w.onmessage=w.onerror=end;w.postMessage(shot,[shot])}catch{end()}
})
// The reader is 12 MB, so it is fetched only when somebody turns the camera on. Afterwards it runs on the page: a worker reads four times slower.
const load=()=>engine??=(async()=>{
 if(!window.Pose)await new Promise((ok,no)=>{const s=document.createElement('script');s.src=home+'pose.js';s.onload=ok;s.onerror=()=>{s.remove();no(Error('load'))};document.head.append(s)})
 const p=new window.Pose({locateFile:f=>home+f});p.setOptions({modelComplexity:0,smoothLandmarks:false,enableSegmentation:false,minDetectionConfidence:.5,minTrackingConfidence:.5});await p.initialize();return p
})().catch(e=>{engine=null;throw e})
export function webcam(onEvent,onState){
 const body=new Body,video=document.createElement('video'),view=document.createElement('canvas'),c=view.getContext('2d');video.muted=true;video.playsInline=true;view.width=320;view.height=240
 let stream=null,pose=null,ticket=0,busy=false,points=null,flash='',flashAt=0,shot=0
 const self={body,view,on:false,ready:false,state:'off',cost:0,hz:0,
  get run(){return body.run},get duck(){return body.duck},get lane(){return body.lane},
  recentre(){body.reset();self.ready=false;if(self.on)tell('find')},
  async start(){
   if(self.on)return true
   const mine=++ticket,left=()=>mine!==ticket
   if(!navigator.mediaDevices?.getUserMedia){tell(window.isSecureContext?'missing':'insecure');return false}
   self.on=true;tell('ask');let got
   try{got=await navigator.mediaDevices.getUserMedia({audio:false,video:{width:{ideal:640},height:{ideal:480},frameRate:{ideal:30},facingMode:'user'}})}
   catch(e){if(!left()){self.on=false;tell(e.name==='NotAllowedError'||e.name==='SecurityError'?'denied':e.name==='NotFoundError'||e.name==='OverconstrainedError'?'missing':'busy')}return false}
   if(left()){got.getTracks().forEach(t=>t.stop());return false}
   stream=got;stream.getVideoTracks()[0].onended=()=>{if(!left()){self.stop();tell('unplugged')}}
   video.srcObject=stream;tell('load')
   try{
    await video.play();if(!warm){await warmUp(await createImageBitmap(video));warm=true}
    pose=await load();pose.onResults(r=>{points=r.poseLandmarks||null});for(let i=0;i<2&&!left();i++)await see()
   }catch{if(!left()){self.stop();tell('failed')}return false}
   if(left())return false
   body.reset();tell('find');next(mine);return true
  },
  stop(){ticket++;stream?.getTracks().forEach(t=>{t.onended=null;t.stop()});stream=null;video.srcObject=null;points=null;self.on=self.ready=false;body.reset();c.clearRect(0,0,view.width,view.height);tell('off')}
 }
 const tell=s=>{self.state=s;onState(s)}
 // One picture at a time, and never an old one.
 const see=async()=>{while(busy)await new Promise(r=>setTimeout(r,20));busy=true;points=null;try{await pose.send({image:video})}finally{busy=false}}
 const next=mine=>{if(mine!==ticket)return;video.requestVideoFrameCallback?video.requestVideoFrameCallback(()=>look(mine)):setTimeout(()=>look(mine),30)}
 async function look(mine){
  if(mine!==ticket)return
  if(busy||document.hidden||video.readyState<2){setTimeout(()=>next(mine),30);return}
  const t=performance.now()
  try{await see()}catch{if(mine===ticket){self.stop();engine=null;tell('failed')}return}
  if(mine!==ticket)return
  const done=performance.now();self.cost+=(done-t-self.cost)*.1;if(shot)self.hz+=(1000/Math.max(1,t-shot)-self.hz)*.1;shot=t
  // The picture was taken just before it was read, so that moment is the one to time by.
  for(const e of body.feed(t,points,video.videoWidth/video.videoHeight||4/3)){
   if(e==='ready'){self.ready=true;tell('ready')}else if(e==='lost'){self.ready=false;tell('find')}else{flash=e;flashAt=done;onEvent(e)}
  }
  paint();next(mine)
 }
 // A small mirror: the player, three lanes, and what was understood.
 function paint(){
  const W=view.width,H=view.height,vw=video.videoWidth||4,vh=video.videoHeight||3,k=Math.max(W/vw,H/vh),ox=(W-vw*k)/2,oy=(H-vh*k)/2,X=x=>W-(ox+x*vw*k),Y=y=>oy+y*vh*k
  c.save();c.translate(W,0);c.scale(-1,1);c.drawImage(video,ox,oy,vw*k,vh*k);c.restore();c.fillStyle='#26305e59';c.fillRect(0,0,W,H)
  const b=body.base,asp=vw/vh
  if(b){
   const at=o=>X((b.x-o*b.w)/asp),e=[0,at(-.62),at(.62),W];c.fillStyle='#ffc53159';const i=body.lane+1;c.fillRect(e[i],0,e[i+1]-e[i],H)
   c.strokeStyle='#fff';c.lineWidth=2;c.setLineDash([7,6]);for(const x of e.slice(1,3)){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}c.setLineDash([])
  }
  if(points){
   c.lineCap='round';for(const [w,s] of [[9,'#26305e'],[5,performance.now()-flashAt<350?'#ffc531':b?'#4be08d':'#fff']]){c.lineWidth=w;c.strokeStyle=s;c.beginPath();for(const [p,q] of bones){const m=points[p],n=points[q];if((m.visibility??1)<.5||(n.visibility??1)<.5)continue;c.moveTo(X(m.x),Y(m.y));c.lineTo(X(n.x),Y(n.y))}c.stroke()
    const n=points[0],r=Math.abs(points[11].x-points[12].x)*vw*k*.34;if((n.visibility??1)>.5){c.beginPath();c.arc(X(n.x),Y(n.y),r,0,7);c.stroke()}}
  }
 }
 document.addEventListener('visibilitychange',()=>{if(self.ready&&!document.hidden)self.recentre()})
 addEventListener('pagehide',()=>self.stop())
 return self
}
