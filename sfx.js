// All audio is synthesised, so there is nothing to download or license.
// Tunes live in musik.js, effects in bunyi.js, and telinga.js decides which speaker they come from.
import {render,tunes} from './musik.js'
import {bunyi,everywhere,trim} from './bunyi.js'
import {hear} from './telinga.js'
let ctx,master,musicBus,fxBus,airBus,hall,noiseBuf,out,on=true
try{on=localStorage.getItem('rally.sound')!=='0'}catch{}
const coarse=matchMedia('(pointer:coarse)').matches
export const audible=()=>on
const running=()=>ctx&&ctx.state==='running'
function wake(){
 if(ctx){if(ctx.state==='suspended')ctx.resume();return}
 const A=window.AudioContext||window.webkitAudioContext;if(!A)return
 ctx=new A;master=ctx.createGain();master.gain.value=on?.8:0
 const limit=ctx.createDynamicsCompressor();limit.threshold.value=-10;limit.ratio.value=6;limit.attack.value=.003;limit.release.value=.16;master.connect(limit)
 // Short bangs slip past the limiter. Up to 0.7 nothing changes; above that they bend towards 1 instead of crackling.
 const soft=ctx.createWaveShaper(),bend=new Float32Array(4097);for(let i=0;i<4097;i++){const x=(i/2048-1)*4,a=Math.abs(x);bend[i]=Math.sign(x)*(a<.7?a:.7+.29*Math.tanh((a-.7)/.29))}
 soft.curve=bend;const down=ctx.createGain();down.gain.value=.25;limit.connect(down).connect(soft).connect(ctx.destination)
 const bus=v=>{const g=ctx.createGain();g.gain.value=v;g.connect(master);return g}
 musicBus=bus(.42);fxBus=bus(.75);airBus=bus(1.3);out=fxBus
 noiseBuf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
 // A short room around the effects keeps them from sounding pasted on.
 const n=Math.round(ctx.sampleRate*.9),b=ctx.createBuffer(2,n,ctx.sampleRate);for(let k=0;k<2;k++){const a=b.getChannelData(k);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.exp(-i/n*7)}
 hall=ctx.createConvolver();hall.buffer=b;const send=ctx.createGain();send.gain.value=.16;fxBus.connect(send).connect(hall).connect(master)
 ctx.onstatechange=()=>tuneIn()
}
for(const e of ['pointerdown','keydown','touchend'])addEventListener(e,wake,{passive:true})
export function toggle(){on=!on;try{localStorage.setItem('rally.sound',on?'1':'0')}catch{};wake();master?.gain.setTargetAtTime(on?.8:0,ctx.currentTime,.03);return on}
document.addEventListener('visibilitychange',()=>{if(ctx&&master)master.gain.setTargetAtTime(on&&!document.hidden?.8:0,ctx.currentTime,.05)})
/* ---------- Effects ---------- */
const shape=(g,at,v,attack,d)=>{g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+attack);g.gain.exponentialRampToValueAtTime(.0008,at+Math.max(attack+.01,d))}
function tone(f,{t=0,d=.2,v=.3,type='sine',to=f,attack=.004}={}){
 const o=ctx.createOscillator(),g=ctx.createGain(),at=ctx.currentTime+t
 o.type=type;o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),at+d);shape(g,at,v,attack,d)
 o.connect(g).connect(out);o.start(at);o.stop(at+d+.02)
}
function hiss({t=0,d=.2,v=.3,f=1200,to=f,q=1,type='bandpass',attack=.003}={}){
 const s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain(),at=ctx.currentTime+t
 s.buffer=noiseBuf;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,at);b.frequency.exponentialRampToValueAtTime(to,at+d);shape(g,at,v,attack,d)
 s.connect(b).connect(g).connect(out);s.start(at,Math.random());s.stop(at+d+.02)
}
// One oscillator shaking another: metal, magic and growls.
function fm(f,{ratio=2,index=3,t=0,d=.3,v=.2,to=f,attack=.004}={}){
 const o=ctx.createOscillator(),m=ctx.createOscillator(),k=ctx.createGain(),g=ctx.createGain(),at=ctx.currentTime+t
 o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),at+d);m.frequency.setValueAtTime(f*ratio,at);m.frequency.exponentialRampToValueAtTime(Math.max(5,to*ratio),at+d)
 k.gain.setValueAtTime(f*index,at);k.gain.exponentialRampToValueAtTime(Math.max(1,f*index*.12),at+d);shape(g,at,v,attack,d);m.connect(k).connect(o.frequency);o.connect(g).connect(out);for(const x of [o,m]){x.start(at);x.stop(at+d+.02)}
}
// A struck bell.
function ring(f,{t=0,d=.8,v=.2}={}){tone(f,{t,d,v});tone(f*2.01,{t,d:d*.7,v:v*.4});tone(f*2.99,{t,d:d*.35,v:v*.22});tone(f*5.4,{t,d:.05,v:v*.3})}
// Filtered noise loses most of its strength, the more so the narrower the band; the effects get that back.
const rush=(o={})=>{const {f=1200,to=f,q=1,type='bandpass',v=.3}=o,band=Math.sqrt(f*to)/(type==='bandpass'?q:1);hiss({...o,v:v*Math.max(.8,Math.min(5,.5*Math.sqrt(24000/band)))})}
const sounds=bunyi({tone,hiss:rush,fm,ring})
// Everything played after from(x,y,z) comes from that point in the world, until from() is called again.
let spot=null
export const from=(x,y,z)=>{spot=x==null?null:[x,y||0,z||0]}
const recent={}
export function play(name,arg){
 if(!running()||!on||document.hidden||!sounds[name])return
 const now=ctx.currentTime,p=spot&&!everywhere.has(name)?hear(...spot):null,vol=p?p.vol:1,last=recent[name]
 if(last&&now-last[0]<.045&&vol<=last[1]*1.25)return
 recent[name]=[now,vol]
 const g=ctx.createGain();g.gain.value=vol*(trim[name]||1);let end=g
 // Off the screen it is not only softer but duller.
 if(p&&(p.out>.15||vol<.5)){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=900+7000*vol;end.connect(f);end=f}
 if(p&&ctx.createStereoPanner){const s=ctx.createStereoPanner();s.pan.value=p.pan;end.connect(s);end=s}
 end.connect(fxBus);out=g;try{sounds[name](arg)}finally{out=fxBus}
 setTimeout(()=>end.disconnect(),3200)
}
/* ---------- Karts: engine, exhaust, tyres and flame, each at its own place ---------- */
const pool=new Map,gears=[0,5.5,10,14.5,19.5,25,40],seats=coarse?3:6
function motor(){
 const G=(v,to)=>{const g=ctx.createGain();g.gain.value=v;g.connect(to);return g},pan=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();pan.connect(fxBus)
 const all=G(0,pan),body=ctx.createBiquadFilter();body.type='lowpass';body.Q.value=1.6;body.connect(G(.5,all))
 const osc=(type,v)=>{const o=ctx.createOscillator();o.type=type;o.connect(G(v,body));o.start();return o},a=osc('sawtooth',.5),b=osc('square',.42),c=osc('sawtooth',.2)
 // The exhaust note: noise chopped at firing speed.
 const src=ctx.createBufferSource();src.buffer=noiseBuf;src.loop=true;src.start(0,Math.random())
 const band=(type,f,q,v)=>{const w=ctx.createBiquadFilter();w.type=type;w.frequency.value=f;w.Q.value=q;const g=G(v,all);src.connect(w).connect(g);return [w,g]}
 const [pipe,puff]=band('bandpass',420,.8,.2),chop=G(.2,puff.gain);b.connect(chop)
 const [tyre,skid]=band('bandpass',2300,5,0),[flame,fire]=band('bandpass',900,.6,0),shriek=ctx.createOscillator(),squeal=G(0,all);shriek.type='triangle';shriek.connect(squeal);shriek.start()
 return {all,pan,body,a,b,c,src,pipe,tyre,skid,flame,fire,shriek,squeal,gear:0,seen:0}
}
export function engines(list){
 if(!running())return
 const t=ctx.currentTime,set=(p,v,k=.05)=>p.setTargetAtTime(v,t,k)
 const heard=(on&&!document.hidden?list:[]).map(e=>{const h=hear(e.x,e.y,e.z)||{pan:0,vol:e.me?1:0};return {...e,pan:h.pan,vol:e.me?Math.max(.85,h.vol):h.vol*.8}}).filter(e=>e.vol>.05).sort((a,b)=>b.vol-a.vol).slice(0,seats),share=1/Math.sqrt(Math.max(1,heard.filter(e=>e.me).length))
 for(const e of heard){
  let m=pool.get(e.id);if(!m){if(pool.size>=seats+2){const [k,old]=[...pool].sort((a,b)=>a[1].seen-b[1].seen)[0];quiet(old);pool.delete(k)}m=motor();m.gear=9;pool.set(e.id,m)}
  m.seen=t;let g=0;while(g<5&&e.v>gears[g+1]+(g<m.gear?-.7:.4))g++
  if(g>m.gear&&e.v>4&&e.vol>.3){from(e.x,e.y,e.z);play('backfire',e.lv>0||e.boost?2:.6);from()}
  m.gear=g;const rpm=Math.max(0,Math.min(1.1,(e.v-gears[g])/(gears[g+1]-gears[g]))),f=50+g*8+rpm*(50+g*3)+(e.air?26:0)+(e.boost?14:0)+e.id.length%4*2
  set(m.a.frequency,f);set(m.b.frequency,f/2);set(m.c.frequency,f*1.502);set(m.body.frequency,330+e.v*42+(e.boost?900:0));set(m.pipe.frequency,300+f*3.2)
  set(m.all.gain,e.vol*share*(.27+Math.min(1,e.v/25)*.19));set(m.pan.pan||m.all.gain,m.pan.pan?e.pan:e.vol*.2)
  const slide=e.slide&&!e.air?Math.min(1,e.v/14):0;set(m.skid.gain,slide*2.2,.03);set(m.tyre.frequency,1900+Math.sin(t*9)*180+e.v*14);set(m.shriek.frequency,1050+Math.sin(t*23)*60+e.v*9);set(m.squeal.gain,slide*.1,.03)
  set(m.fire.gain,e.boost?.5:0,e.boost?.03:.16);set(m.flame.frequency,e.boost?1500:700,.12)
 }
 for(const [k,m] of pool)if(m.seen!==t){set(m.all.gain,0,.06);if(t-m.seen>1.5){quiet(m);pool.delete(k)}}
}
const quiet=m=>{for(const o of [m.a,m.b,m.c,m.src,m.shriek])try{o.stop()}catch{}m.pan.disconnect()}
/* ---------- Background music ---------- */
// Loops are rendered when first needed, one at a time with the wanted one first, and the last few are kept.
const loops=new Map,queue=[],keep=coarse?3:4;let want=null,deck=null,speed=1,busy=false
async function press(){
 if(busy||!queue.length)return
 busy=true;const at=queue.findIndex(q=>q.name===want),job=queue.splice(at<0?queue.length-1:at,1)[0]
 try{job.ok(await render(job.name,coarse?24000:32000))}catch(e){loops.delete(job.name);job.no(e)}
 busy=false;press()
}
function loopOf(name){
 let p=loops.get(name);loops.delete(name)
 if(!p){p=new Promise((ok,no)=>queue.push({name,ok,no}));p.catch(()=>{});for(const k of [...loops.keys()])if(loops.size>=keep&&k!==want&&k!==deck?.name&&!queue.some(q=>q.name===k))loops.delete(k)}
 loops.set(name,p);press();return p
}
const fade=()=>{if(!deck)return;const d=deck;deck=null;d.g.gain.setTargetAtTime(0,ctx.currentTime,.12);d.s.stop(ctx.currentTime+.8)}
let asked=null
async function tuneIn(){
 if(!running()||deck?.name===want)return
 if(!want){fade();return}
 if(asked===want)return
 // The old tune goes on softly until the new one is ready.
 const name=asked=want;deck?.g.gain.setTargetAtTime(.35,ctx.currentTime,.2);let b=null;try{b=await loopOf(name)}catch{}
 asked=null;if(want!==name)return tuneIn();if(!b||!running())return
 fade();const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.loop=true;s.playbackRate.value=speed;g.gain.value=0;g.gain.setTargetAtTime(1,ctx.currentTime,.09);s.connect(g).connect(musicBus);s.start();deck={name,s,g}
}
export function music(name){if(name===want)return;want=tunes[name]?name:null;speed=1;tuneIn()}
// Gets a tune ready while people are still in the room, so the match starts with it.
export const prepare=name=>{if(tunes[name]&&on)loopOf(name).catch(()=>{})}
// The last lap and the last seconds run faster.
export function hurry(k=1){if(k===speed)return;speed=k;if(deck?.name===want)deck?.s.playbackRate.setTargetAtTime(k,ctx.currentTime,.25)}
export const playing=()=>deck?.name||null
/* ---------- The world around: sea and gulls, stands, crickets, a busy kitchen ---------- */
const beds={
 // name: [noise colour, frequency, width, level, how slowly it breathes]
 pantai:[['lowpass',420,.4,.1,7],['bandpass',1500,.5,.018,11]],stadion:[['bandpass',620,.7,.085,5],['bandpass',1250,.9,.04,3]],malam:[['bandpass',380,2.2,.09,8]],hutan:[['bandpass',2600,.6,.02,6]],danau:[['lowpass',500,.6,.07,4]],
 dapur:[['bandpass',5200,.5,.022,3],['bandpass',560,1,.05,2.4]],kawah:[['lowpass',150,.8,.18,5]],kota:[['lowpass',260,.5,.12,9]],langit:[['bandpass',700,1.6,.07,6]],pasar:[['bandpass',700,.8,.07,3]],
}
const R=(a,b)=>a+Math.random()*(b-a)
const chirps={
 pantai:[[4.2,ombak],[7,camar],[23,lonceng]],stadion:[[9,sorak],[16,terompet]],malam:[[1.1,jangkrik],[13,burungHantu]],hutan:[[3.2,kicau],[2.2,jangkrik]],danau:[[2.4,kecipak],[5,kicau],[11,kodok]],dapur:[[1.6,piring],[5,desis]],kawah:[[1.3,letup]],kota:[[14,klakson]],langit:[[6,angin]],pasar:[[6,lonceng],[9,sorak]],
}
// Far-off things play through this: level and side first, then the recipe.
function far(v,pan,fn,cut=0){const g=ctx.createGain();g.gain.value=v;let end=g;if(cut){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=cut;end.connect(f);end=f}if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;end.connect(p);end=p}end.connect(airBus);out=g;try{fn()}finally{out=fxBus}setTimeout(()=>end.disconnect(),8000)}
// A wave: swells, breaks, then hisses back over the sand.
function ombak(){far(1,R(-.7,.7),()=>{hiss({d:4.6,v:.42,f:260,to:900,q:.4,type:'lowpass',attack:1.7});hiss({t:1.3,d:3.4,v:.2,f:1500,to:700,q:.5,attack:.5});hiss({t:2.1,d:3.6,v:.09,f:4200,to:2600,q:.7,attack:.7})})}
function camar(){const n=2+Math.floor(R(0,4)),f=R(1000,1350),side=R(-.95,.95);far(R(.35,.8),side,()=>{for(let i=0;i<n;i++){const t=i*R(.26,.34),k=i?1:1.12;tone(f*k,{t,d:.09,v:.1,to:f*1.42*k,type:'sawtooth',attack:.02});tone(f*1.42*k,{t:t+.08,d:.2,v:.12,to:f*.86*k,type:'sawtooth',attack:.01});hiss({t:t+.05,d:.18,v:.05,f:f*2.4,to:f*1.7,q:5,attack:.03})}},3400)}
function lonceng(){far(.5,R(-.8,.8),()=>{const s=[1046,1174,1318,1568,1760];for(let i=0;i<5;i++)ring(s[Math.floor(R(0,5))],{t:i*R(.1,.24),d:1.4,v:.05})})}
function sorak(){far(.7,R(-.8,.8),()=>sounds.cheer(.3))}
function terompet(){far(.3,R(-.9,.9),()=>{for(const [t,d] of [[0,.12],[.17,.12],[.34,.36]])for(const f of [415,523])tone(f,{t,d,v:.14,type:'sawtooth',attack:.02})},2200)}
function jangkrik(){far(R(.3,.7),R(-.9,.9),()=>{const f=R(4100,4700);for(let i=0;i<6;i++)tone(f,{t:i*.05,d:.035,v:.09,type:'triangle'})})}
function burungHantu(){far(.8,R(-.9,.9),()=>{tone(392,{d:.28,v:.18,to:370,attack:.05});tone(370,{t:.42,d:.7,v:.2,to:340,attack:.08})})}
function kicau(){far(R(.3,.7),R(-.9,.9),()=>{const f=R(2300,3300);for(let i=0;i<2+R(0,4);i++)tone(f*R(.9,1.2),{t:i*.13,d:.09,v:.1,to:f*R(1.1,1.5),attack:.01})})}
function kecipak(){far(.6,R(-.8,.8),()=>{hiss({d:.5,v:.18,f:700,to:380,q:.8,attack:.12});tone(R(320,480),{t:.2,d:.08,v:.1,to:R(600,800)})})}
function kodok(){far(.5,R(-.9,.9),()=>{for(let i=0;i<3;i++)fm(190,{ratio:.12,index:2,t:i*.3,d:.17,v:.22,to:215})},1500)}
function piring(){far(R(.2,.5),R(-.8,.8),()=>sounds[R(0,1)<.6?'dishes':'plate']())}
function desis(){far(.4,R(-.8,.8),()=>sounds.sizzle())}
function letup(){far(R(.4,.9),R(-.8,.8),()=>{tone(R(70,110),{d:.16,v:.5,to:R(150,230)});hiss({t:.1,d:.2,v:.12,f:600,q:.6})})}
function klakson(){far(.22,R(-.95,.95),()=>{for(const t of [0,.2])for(const f of [370,466])tone(f,{t,d:.13,v:.14,type:'square'})},1300)}
function angin(){far(.7,R(-.8,.8),()=>hiss({d:3,v:.3,f:400,to:900,q:2,attack:1.2}))}
let air=null,due=[]
export function ambience(name,level=1){
 if(!running())return
 const key=name&&name+level;if(air?.key===key||!air&&!key)return
 if(air){const a=air;air=null;a.g.gain.setTargetAtTime(0,ctx.currentTime,.4);setTimeout(()=>{for(const s of a.src)s.stop();a.g.disconnect()},2500)}
 due=[];if(!beds[name])return
 const g=ctx.createGain(),src=[];g.gain.value=0;g.gain.setTargetAtTime(level,ctx.currentTime,.7);g.connect(airBus)
 for(const [type,f,q,v,slow] of beds[name]){const s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),w=ctx.createGain(),l=ctx.createOscillator(),d=ctx.createGain();s.buffer=noiseBuf;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;w.gain.value=v;l.frequency.value=1/slow;d.gain.value=v*.5;l.connect(d).connect(w.gain);s.connect(b).connect(w).connect(g);s.start(0,Math.random());l.start();src.push(s,l)}
 air={key,g,src,level};due=chirps[name].map(([every,fn])=>({every,fn,at:ctx.currentTime+R(.2,every)}))
}
setInterval(()=>{
 tuneIn();if(!running()||!air||!on||document.hidden)return
 for(const c of due)if(ctx.currentTime>=c.at){c.at=ctx.currentTime+c.every*R(.6,1.5);if(air.level>.5||Math.random()<.5)c.fn()}
},250)

/* ---------- Ramein Beat: plays an arrangement in step with the match clock ---------- */
let band=null
const hz=m=>440*2**((m-69)/12)
function voice(type,f,at,d,v,out,cut=0){
 const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+.008);g.gain.setValueAtTime(v,Math.max(at+.01,at+d*.55));g.gain.exponentialRampToValueAtTime(.0006,at+d)
 if(cut){const q=ctx.createBiquadFilter();q.type='lowpass';q.frequency.setValueAtTime(cut*1.7,at);q.frequency.exponentialRampToValueAtTime(cut*.6,at+d);o.connect(q).connect(g)}else o.connect(g);g.connect(out);o.start(at);o.stop(at+d+.03);return o
}
const leads={
 saw(e,at,out){voice('sawtooth',hz(e.m)*1.004,at,e.d*.96,.13,out,2600);voice('sawtooth',hz(e.m)*.996,at,e.d*.96,.13,out,2600);voice('triangle',hz(e.m),at,e.d*.9,.12,out)},
 square(e,at,out){voice('square',hz(e.m),at,e.d*.85,.1,out,3000);voice('triangle',hz(e.m)*2,at,e.d*.5,.07,out)},
 pluck(e,at,out){const d=Math.max(.22,Math.min(.9,e.d*1.5));voice('triangle',hz(e.m),at,d,.34,out);voice('triangle',hz(e.m)*2,at,d*.6,.12,out);voice('sine',hz(e.m)*3,at,.1,.08,out)},
 bell(e,at,out){const d=e.d*1.2+.5;voice('sine',hz(e.m),at,d,.26,out);voice('sine',hz(e.m)*2,at,d*.7,.1,out);voice('sine',hz(e.m)*4.02,at,.25,.05,out)},
}
const noise=(at,d,v,f,q,type,out)=>{const s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,at);g.gain.exponentialRampToValueAtTime(.0006,at+d);s.connect(b).connect(g).connect(out);s.start(at,Math.random());s.stop(at+d+.02)}
const kit={
 kick(at,v,out){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(150,at);o.frequency.exponentialRampToValueAtTime(44,at+.13);g.gain.setValueAtTime(.85*v,at);g.gain.exponentialRampToValueAtTime(.0006,at+.24);o.connect(g).connect(out);o.start(at);o.stop(at+.26)},
 snare(at,v,out){noise(at,.16,.42*v,1900,.7,'bandpass',out);voice('triangle',190,at,.1,.24*v,out)},hat(at,v,out){noise(at,.04,.16*v,8200,.7,'highpass',out)},open(at,v,out){noise(at,.12,.17*v,7600,.7,'highpass',out)},
}
export const songStop=()=>{if(!band)return;const b=band;band=null;try{b.out.gain.setTargetAtTime(0,ctx.currentTime,.05);b.src?.stop(ctx.currentTime+.4)}catch{}}
// t is the match clock. Called every frame; books whatever sounds in the next quarter second.
export const decode=async b=>ctx?ctx.decodeAudioData(b):null
export function songPlay(id,arr,t,{sound='saw',duck=false,tape=null,from0=0}={}){
 if(!ctx||!on||ctx.state!=='running'){return}
 const late=Math.min(.25,(ctx.outputLatency||0)+(ctx.baseLatency||0)),want=ctx.currentTime-t-late
 if(!band||band.id!==id||Math.abs(want-band.off)>.09){
  songStop();const out=ctx.createGain(),tune=ctx.createGain();out.gain.value=.62;tune.connect(out);out.connect(master);band={id,off:want,out,tune,i:{}};const from=t+.02
  for(const k of ['lead','bass','pads','drums']){let i=0;while(i<arr[k].length&&arr[k][i].t<from)i++;band.i[k]=i}
 }
 // A recording runs by itself; it is only started again when the match clock jumps.
 if(tape){if(!band.src){const s=band.src=ctx.createBufferSource(),at=ctx.currentTime+.03;s.buffer=tape;s.connect(band.tune);if(band.off+from0>at)s.start(band.off+from0);else s.start(at,Math.min(tape.duration,at-band.off-from0))}band.tune.gain.setTargetAtTime(duck?.55:1.1,ctx.currentTime,.03);return}
 // Follow slow drift between the two clocks.
 band.off+=(want-band.off)*.02
 band.tune.gain.setTargetAtTime(duck?.22:1,ctx.currentTime,.03)
 const end=t+late+.28,go=(k,f)=>{while(band.i[k]<arr[k].length&&arr[k][band.i[k]].t<end){const e=arr[k][band.i[k]++],at=band.off+e.t;if(at>ctx.currentTime-.03)f(e,Math.max(ctx.currentTime,at))}}
 go('lead',(e,at)=>leads[sound](e,at,band.tune))
 go('bass',(e,at)=>voice('triangle',hz(e.m-12),at,e.d,.36,band.out,900))
 go('pads',(e,at)=>{for(const m of e.n)voice('sawtooth',hz(m+12),at,e.d*1.02,.028,band.out,1100)})
 go('drums',(e,at)=>kit[e.k](at,e.v||1,band.out))
}

