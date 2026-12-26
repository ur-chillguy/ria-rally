// Turns a song file on this device into something playable. Nothing is uploaded; it only looks for loud onsets.
import {LEAD} from './irama.js'
export function analyse(x,rate,name='Lagu dari file'){
 const hop=512,n=Math.floor(x.length/hop),low=new Float32Array(n),all=new Float32Array(n),bright=new Float32Array(n);let lp=0,prev=0;const a=1-Math.exp(-2*Math.PI*180/rate)
 for(let i=0;i<n;i++){let e=0,l=0,z=0;for(let j=i*hop;j<(i+1)*hop;j++){const v=x[j];lp+=(v-lp)*a;l+=lp*lp;const d=v-prev;prev=v;e+=d*d;if((v>0)!==(v-d>0))z++}low[i]=Math.sqrt(l/hop);all[i]=Math.sqrt(e/hop);bright[i]=z/hop}
 const step=hop/rate,flux=new Float32Array(n);const ml=Math.max(1e-6,...pickMax(low)),ma=Math.max(1e-6,...pickMax(all));for(let i=1;i<n;i++)flux[i]=Math.max(0,Math.log1p(8*low[i]/ml)-Math.log1p(8*low[i-1]/ml))+Math.max(0,Math.log1p(8*all[i]/ma)-Math.log1p(8*all[i-1]/ma))
 // Tempo: the lag at which the onsets repeat best, between 80 and 180 beats a minute.
 const m=Math.min(n,Math.floor(60/step));let bpm=120,best=0;for(let b=80;b<=180;b+=.5){const lag=60/b/step;let v=0;for(const k of [1,2,4]){const L=lag*k;let q=0;for(let i=Math.ceil(L);i<m;i++){const p=i-L,f=Math.floor(p);q+=flux[i]*(flux[f]+(flux[f+1]-flux[f])*(p-f))}v+=q}v*=1-.25*Math.abs(Math.log2(b/125));if(v>best){best=v;bpm=b}}
 const beat=60/bpm;let phase=0;best=-1;for(let q=0;q<40;q++){let v=0;for(let t=q/40*beat;t/step<n-1;t+=beat)v+=flux[Math.round(t/step)];if(v>best){best=v;phase=q/40*beat}}
 // Onsets: local peaks well above what surrounds them, nudged onto the nearest sixteenth.
 const lead=[],w=Math.round(.1/step),W=Math.round(.7/step);let sum=0;const pre=new Float64Array(n+1);for(let i=0;i<n;i++)pre[i+1]=pre[i]+flux[i];let last=-1
 for(let i=2;i<n-2;i++){const mean=(pre[Math.min(n,i+W)]-pre[Math.max(0,i-W)])/(Math.min(n,i+W)-Math.max(0,i-W));if(flux[i]<mean*1.7+.03)continue;let top=true;for(let j=Math.max(0,i-w);j<=Math.min(n-1,i+w);j++)if(flux[j]>flux[i]){top=false;break}if(!top)continue
  let t=i*step;const g=beat/4,near=phase+Math.round((t-phase)/g)*g;if(Math.abs(near-t)<.045)t=near;if(t-last<.08)continue;last=t;lead.push({t:t+LEAD,d:.2,m:55+Math.round(Math.min(1,bright[i]*3.2)*24),l:1})}
 lead.forEach((e,i)=>{const gap=(lead[i+1]?.t??e.t+.5)-e.t;if(gap>.8){e.d=gap*.85;e.l=2}})
 const beats=[];for(let t=phase,i=0;t<n*step;t+=beat,i++)beats.push({t:t+LEAD,bar:i%4===0})
 return {id:'f'+Math.random().toString(36).slice(2,8),n:name,bpm:Math.round(bpm),lead,beats,length:n*step+LEAD+1.5}
}
function pickMax(a){let v=0;for(const x of a)if(x>v)v=x;return [v]}
export async function fromFile(file,decode){
 const raw=await decode(await file.arrayBuffer()),x=new Float32Array(raw.length);for(let c=0;c<raw.numberOfChannels;c++){const d=raw.getChannelData(c);for(let i=0;i<x.length;i++)x[i]+=d[i]/raw.numberOfChannels}
 return {song:analyse(x,raw.sampleRate,file.name.replace(/\.[^.]+$/,'').slice(0,26)),buffer:raw}
}
