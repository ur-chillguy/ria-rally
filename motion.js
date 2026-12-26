// Reads the phone's motion sensor and hands clean events to the app. Raw sensor data never leaves this device.
import {Gesture} from './gesture.js'
const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
const three=v=>v&&[v.x,v.y,v.z].every(Number.isFinite)?[v.x,v.y,v.z]:null
const keep=(k,v)=>{try{localStorage.setItem('rally.'+k,v)}catch{}},load=k=>{try{return localStorage.getItem('rally.'+k)}catch{return null}}
export const options={left:load('hand')==='L',flip:load('flip')==='1',level:+(load('level')||1)}
export function setOption(k,v){options[k]=v;keep(k==='left'?'hand':k,k==='left'?(v?'L':'R'):k==='flip'?(v?'1':'0'):v)}
// Inside the sideways frame, the sensor belongs to the outer page and the picture may be turned a quarter.
const layar=(()=>{try{return parent!==window&&parent.layar||null}catch{return null}})(),out=layar?parent:window
const angle=()=>((out.screen.orientation?.angle??out.orientation??0)+(layar?.turn||0)+360)%360
export function sensor(onEvent,onState){
 const g=new Gesture({invert:ios});let on=false,timer,count=0,since=0
 const self={g,armed:false,ready:false,hz:0,gyro:false,
  get run(){return g.run},get duck(){return g.duck},get blade(){return g.roll},get rod(){return g.rod},get bank(){return g.bank},get aim(){return [g.px,g.py]},steady:()=>g.steady(),centre:()=>g.centre(),watch:()=>g.watch(),get tilt(){return g.tilt||0},get meter(){return g.meter||0},
  mode(m){if(g.mode!==m){g.mode=m;g.centre();g.duck=false;g.level=0;g.run=0;g.peak=null}},
  async start(){
   if(on)return true
   if(!window.isSecureContext){onState('insecure');return false}
   const M=out.DeviceMotionEvent;if(!M){onState('missing');return false}
   try{if(typeof M.requestPermission==='function'&&await M.requestPermission()!=='granted'){onState('denied');return false}}catch{onState('denied');return false}
   on=true;self.armed=true;self.ready=false;count=0;g.reset();out.addEventListener('devicemotion',read,{passive:true});onState('warming')
   clearTimeout(timer);timer=setTimeout(()=>{if(!self.ready){self.stop();onState('silent')}},3500);return true
  },
  stop(){on=self.armed=self.ready=false;out.removeEventListener('devicemotion',read);clearTimeout(timer);onState('off')}
 }
 function read(e){
  const t=e.timeStamp||performance.now(),a=three(e.acceleration),full=three(e.accelerationIncludingGravity),r=e.rotationRate
  const w=r&&[r.alpha,r.beta,r.gamma].every(Number.isFinite)?[r.alpha,r.beta,r.gamma]:null
  if(!a&&!full)return
  if(!count++)since=t;else if(t>since+400)self.hz=Math.round((count-1)/(t-since)*1000)
  if(count>400)count=0
  self.gyro=!!w
  g.left=options.left;g.flip=options.flip;g.threshold=[10,14,19][options.level]??14
  for(const ev of g.feed(t,a,full,w,angle())){
   if(ev.type==='ready'){self.ready=true;clearTimeout(timer);onState('ready')}
   else onEvent(ev)
  }
 }
 // A pocketed or backgrounded phone should not fire a stroke when it comes back.
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&on){self.ready=false;g.reset()}})
 return self
}
