// Starts the body reader once beside the game, only to get its graphics programs compiled without freezing the page.
// The reader expects a page: it adds script tags and makes canvases. Here those load scripts directly and draw off-screen.
const tag=t=>{
 if(t==='canvas')return Object.assign(new OffscreenCanvas(1,1),{style:{}})
 const a={},on={};return {a,on,style:{},setAttribute(k,v){a[k]=v},addEventListener(k,f){on[k]=f}}
}
const body={appendChild(e){if(e.a?.src)try{importScripts(e.a.src);e.on.load?.()}catch{e.on.error?.()}}}
self.window=self;self.document={createElement:tag,body,addEventListener(){},removeEventListener(){}}
importScripts('pose.js')
const pose=new Pose({locateFile:f=>new URL(f,self.location.href).href})
pose.setOptions({modelComplexity:0,smoothLandmarks:false,enableSegmentation:false})
pose.onResults(()=>{})
self.onmessage=async({data})=>{try{await pose.initialize();for(let i=0;i<3;i++)await pose.send({image:data})}finally{postMessage('done')}}
