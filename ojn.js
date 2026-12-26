// Reads an O2Jam chart (.ojn) that the player owns. Only notes and tempo are used; the file stays on this device.
// Layout: a 300-byte header, then for each of the three levels a list of packages (measure, channel, count, events).
import {LEAD} from './irama.js'
const text=(v,at,n)=>{const a=new Uint8Array(v.buffer,v.byteOffset+at,n),end=a.indexOf(0),b=a.subarray(0,end<0?n:end);for(const code of ['utf-8','euc-kr'])try{return new TextDecoder(code,{fatal:true}).decode(b).trim()}catch{}return ''}
export function readOjn(buffer,name='Chart O2Jam'){
 const v=new DataView(buffer),i32=o=>v.getInt32(o,true),i16=o=>v.getInt16(o,true),f32=o=>v.getFloat32(o,true)
 if(v.byteLength<300||v.getUint32(4,true)!==0x006e6a6f)throw Error('ojn')
 const levels=[0,1,2].map(k=>read(k)),good=levels.find(l=>l.notes.length);if(!good)throw Error('empty')
 function read(k){
  const from=i32(284+k*4),to=Math.min(v.byteLength,i32(288+k*4)||v.byteLength),count=i32(64+k*4),tempo=[],cut={},raw=[];let o=from,sound=null,top=0
  if(from<300||from>=v.byteLength)return {notes:[],beats:[],end:0,start:0}
  for(let n=0;n<count&&o+8<=to;n++){
   const m=i32(o),ch=i16(o+4),e=i16(o+6);o+=8;if(e<0||m<0||m>4000||o+e*4>to)break
   for(let j=0;j<e;j++,o+=4){
    const p=j/e
    if(ch===0){const f=f32(o);if(f>0&&f<=8)cut[m]=f}
    else if(ch===1){const b=f32(o);if(b>0&&b<2000)tempo.push([m,p,b])}
    else{const id=i16(o);if(!id)continue;const kind=v.getUint8(o+3)&3;if(ch>=2&&ch<=8)raw.push([m,p,ch-2,kind]);else if(ch>8&&(sound==null||m+p<sound))sound=m+p}
    if(ch>1)top=Math.max(top,m)
   }
  }
  // Positions to seconds. A measure is four beats long unless it is cut short.
  tempo.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const first=f32(16)>0?f32(16):130,points=[];let t=0,bpm=first,i=0;const beats=[]
  for(let m=0;m<=top+1;m++){
   const size=cut[m]||1;let at=0;const row=[[0,t,bpm]]
   while(i<tempo.length&&tempo[i][0]===m){const p=Math.min(size,tempo[i][1]);t+=(p-at)*240/bpm;at=p;bpm=tempo[i][2];row.push([p,t,bpm]);i++}
   t+=(size-at)*240/bpm;points[m]=row
   for(let q=0;q<size-.001;q+=.25)beats.push({t:when(m,q)+LEAD,bar:q===0})
  }
  function when(m,p){const row=points[m];let a=row[0];for(const r of row)if(r[0]<=p)a=r;return a[1]+(p-a[0])*240/a[2]}
  raw.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||(b[3]===3)-(a[3]===3))
  const notes=[],held=[];let end=0
  for(const [m,p,lane,kind] of raw){const at=when(m,p)+LEAD;end=Math.max(end,at)
   if(kind===3){const n=held[lane];if(n)n[2]=Math.max(0,at-n[0]);held[lane]=null;continue}
   const n=[at,lane,0];notes.push(n);if(kind===2)held[lane]=n}
  return {notes:notes.map(([a,b,c])=>[+a.toFixed(3),b,c<.08?0:+c.toFixed(3)]),beats,end,start:sound==null?null:when(Math.floor(sound),sound%1),bpm:first}
 }
 const pick=k=>levels[k].notes.length?levels[k]:good
 return {id:'o'+Math.random().toString(36).slice(2,8),n:(text(v,108,64)||name.replace(/\.[^.]+$/,'')).slice(0,26),by:text(v,172,32)||'Chart milikmu',bpm:Math.round(good.bpm),charts:[0,1,2].map(k=>pick(k).notes),beats:good.beats,lead:[],length:Math.max(...levels.map(l=>l.end))+2,start:good.start}
}
// Seven lanes folded into four for phones and small keyboards.
export function fold(notes){
 const to=[0,0,1,1,2,2,3],free=[-9,-9,-9,-9],out=[]
 for(const [t,l,d] of notes){let k=l===3?free[1]<=free[2]?1:2:to[l];if(t<free[k]+.05){const alt=[k-1,k+1].find(q=>q>=0&&q<4&&t>=free[q]+.05);if(alt==null||out.some(n=>n[0]===t))continue;k=alt}out.push([t,k,d]);free[k]=t+d}
 return out
}
// Where the recording really begins: the first moment louder than silence.
export function onset(buffer){
 const x=buffer.getChannelData(0);let peak=0;for(let i=0;i<x.length;i+=7)peak=Math.max(peak,Math.abs(x[i]))
 for(let i=0;i<x.length;i++)if(Math.abs(x[i])>peak*.03)return i/buffer.sampleRate
 return 0
}
