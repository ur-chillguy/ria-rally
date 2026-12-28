// Ramein Beat: a seven-lane rhythm game. Songs are written out below as notes, so charts, sound and judging share one clock.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export const LEAD=2.4,LEVELS=['EX','NX','HX'],levelNames=['EX, santai','NX, normal','HX, jari keriting']
export const GRADES=['COOL','GOOD','BAD','MISS']
const semis={c:0,d:2,e:4,f:5,g:7,a:9,b:11}
// "e5:1.5" is a pitch and a length in beats; "r:1" rests; a bare "e5" uses the last length written.
function read(text,shift=0){const out=[];let d=1;for(const w of text.trim().split(/\s+/)){if(w==='|')continue;const [p,l]=w.split(':');if(l)d=+l;if(p==='r'){out.push([null,d]);continue}const m=/^([a-g])([#b]?)(\d)$/.exec(p);out.push([12*(+m[3]+1)+semis[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+shift,d])}return out}
const root={C:48,'C#':49,D:50,E:52,F:53,'F#':54,G:55,A:57,'A#':58,B:59}
const chord=n=>{const m=/^([A-G]#?)(m?)$/.exec(n),r=root[m[1]];return [r>55?r-12:r,r,r+(m[2]?3:4),r+7]}
const seq=(t,n=1)=>Array(n).fill(t).join(' ')
/* ---------- The songs ---------- */
const ode='e4:1 e4 f4 g4 g4 f4 e4 d4 c4 c4 d4 e4',odeA=ode+' e4:1.5 d4:.5 d4:2',odeB=ode+' d4:1.5 c4:.5 c4:2',odeC='d4:1 d4 e4 c4 d4 e4:.5 f4 e4:1 c4 d4 e4:.5 f4 e4:1 d4 c4 d4 g3:2'
const can1='f#5:2 e5 d5 c#5 b4 a4 b4 c#5',can2='d5:1 f#5 a5 g5 f#5 d5 f#5 e5 d5 b4 d5 a5 g5 b5 a5 g5'
const can3='a5:.5 f#5:.25 g5 a5:.5 f#5:.25 g5 a5 a4 b4 c#5 d5 e5 f#5 g5 f#5:.5 d5:.25 e5 f#5:.5 f#4:.25 g4 a4 b4 a4 g4 a4 f#4 g4 a4 g4:.5 b4:.25 a4 g4:.5 f#4:.25 e4 f#4 e4 d4 e4 f#4 g4 a4 b4 g4:.5 b4:.25 a4 b4:.5 c#5:.25 d5 a4 b4 c#5 d5 e5 f#5 g5 a5'
const eli='e5:.5 d#5 e5 b4 d5 c5 a4:1 r:.5 c4 e4 a4 b4:1 r:.5 e4 g#4 b4 c5:1 r:.5 e4 e5 d#5 e5 d#5 e5 b4 d5 c5 a4:1 r:.5 c4 e4 a4 b4:1 r:.5 e4 c5 b4',eliA=eli+' a4:1 r:1 e5:.5 d#5',eliAb=eli+' a4:1 r:.5 b4 c5 d5'
const eliB='e5:1.5 g4:.5 f5 e5 d5:1.5 f4:.5 e5 d5 c5:1.5 e4:.5 d5 c5 b4:1 r:.5 e4 e5 r r e5 e5:.5 e4 r d#5 e5 d#5 e5 d#5 e5 d#5'
const tur='c5:.5 r d5:.25 c5 b4 c5 e5:.5 r f5:.25 e5 d#5 e5 b5 a5 g#5 a5 b5 a5 g#5 a5',turA=tur+' c6:1 a5:.5 c6 b5 a5 g5 a5 b5 a5 g5 a5 b5 a5 g5 f#5 e5:1 b4:.25 a4 g#4 a4'
const turB='g5:.5 g5 a5:.25 g5 f5 e5 d5:1 e5:.5 f5 g5 g5 a5:.25 g5 f5 e5 d5:1 c5:.5 d5 e5 e5 f5:.25 e5 d5 c5 b4:1 c5:.5 d5 e5 e5 f5:.25 e5 d5 c5 b4:1 b4:.25 a4 g#4 a4'
const turC=tur+' c6:1 a5:.5 b5 c6 b5 a5 g#5 a5 e5 f5 d5 c5:1 b4:1 a4:1'
const king='b3:.5 c#4 d4 e4 f#4 d4 f#4:1 f4:.5 c#4 f4:1 e4:.5 c4 e4:1 b3:.5 c#4 d4 e4 f#4 d4 f#4 b4 a4 f#4 d4 f#4 a4:2',king2='f#4:.5 g#4 a#4 b4 c#5 a#4 c#5:1 d5:.5 a#4 d5:1 c#5:.5 a#4 c#5:1 f#4:.5 g#4 a#4 b4 c#5 a#4 c#5:1 d5:.5 a#4 d5:1 c#5:2'
// Ours: a night-market dance tune and a slow song for the last hour in the internet cafe.
const pasA='a5:.75 g5 e5:.5 d5 e5 g5:1 a5:.75 c6 a5:.5 g5 e5 d5:1 e5:.75 e5 g5:.5 a5 g5 e5:1 d5:.5 e5 d5 c5 a4:2',pasB='a4:.5 c5 d5 e5 g5:1 e5 a5:.5 g5 e5 d5 e5:1 c5 d5:.5 e5 g5 a5 c6:1 a5 g5:.5 e5 d5 c5 d5:2',pasC='a5:.5 a5:.25 c6 a5:.5 g5 e5 g5 a5:1 c6:.5 c6:.25 d6 c6:.5 a5 g5 a5 c6:1 e6:.5 d6 c6 a5 c6 a5 g5 e5 d5:.25 e5 g5 a5 g5:.5 e5 a5:2'
const warA='a4:1 c5:.5 d5 e5:2 d5:1 b4:.5 d5 g5:2 g5:.5 e5 d5 e5 b4:2 c5:.5 b4 a4 c5 a4:2',warB='f5:1 e5:.5 f5 a5:2 g5:1 f5:.5 e5 d5:2 e5:1 d5:.5 e5 g5 e5 c5:1 d5:1 e5:.5 d5 c5:2',warC='c5:.5 f5 e5 f5 a5:2 b4:.5 d5 g5 a5 g5:2 e5:.5 g5 b5 g5 a5:1 e5 d5:.5 c5 d5 e5 c5:2'
// Public-domain tunes: the internet cafe in December, Mozart at full speed, and a wedding in the kampung.
const lonceng='e5:1 e5 e5:2 e5:1 e5 e5:2 e5:1 g5 c5:1.5 d5:.5 e5:4 f5:1 f5 f5:1.5 f5:.5 f5:1 e5 e5 e5:.5 e5 e5:1 d5 d5 e5 d5:2 g5:2 e5:1 e5 e5:2 e5:1 e5 e5:2 e5:1 g5 c5:1.5 d5:.5 e5:4 f5:1 f5 f5:1.5 f5:.5 f5:1 e5 e5 e5:.5 e5 g5:1 g5 f5 d5 c5:4',hias='g5:1.5 f5:.5 e5:1 d5 c5 d5 e5 c5 d5:.5 e5 f5 d5 e5:1.5 d5:.5 c5:1 b4 c5:2 g5:1.5 f5:.5 e5:1 d5 c5 d5 e5 c5 d5:.5 e5 f5 d5 e5:1.5 d5:.5 c5:1 b4 c5:2 d5:1.5 e5:.5 f5:1 d5 e5:1.5 f5:.5 g5:1 d5 e5:.5 f#5 g5:1 a5:.5 b5 c6:1 b5 a5 g5:2 g5:1.5 f5:.5 e5:1 d5 c5 d5 e5 c5 a5:.5 a5 a5 a5 g5:1.5 f5:.5 e5:1 d5 c5:2',dunia='c6:1 b5:.75 a5:.25 g5:1.5 f5:.5 e5:1 d5 c5:1.5 g5:.5 a5:1.5 a5:.5 b5:1.5 b5:.5 c6:1.5 c6:.5 c6 b5 a5 g5 g5:.75 f5:.25 e5:.5 c6 c6 b5 a5 g5 g5:.75 f5:.25 e5:.5 e5 e5 e5 e5 e5:.25 f5 g5:1.5 f5:.25 e5 d5:.5 d5 d5 d5:.25 e5 f5:1.5 e5:.25 d5 c5:.5 c6:1 a5:.5 g5:.75 f5:.25 e5:.5 f5 e5:1 d5 c5:4'
const moz='e5:1 f5:.5 e5 e5:1 f5:.5 e5 e5:1 c6 r c6:.5 b5 a5:1 a5:.5 g5 f5:1 f5:.5 e5 d5:1 d5 r e5:.5 d5 d5:1 e5:.5 d5 d5:1 e5:.5 d5 d5:1 b5 r b5:.5 a5 g#5:1 g#5:.5 f5 e5:1 e5:.5 d5 c5:1 c5 r c6:.5 b5 b5:1 d6 g#5 b5 a5 e5 r c6:.5 b5 b5:1 d6 g#5 b5 a5 c6:.5 b5 a5 g5 f5 e5 f5:1 d5 e5 g#4 a4:2 r:1 f5:.5 e5',mozEnd='e5:1 f5:.5 e5 e5:1 f5:.5 e5 e5:1 c6 r c6:.5 b5 a5:1 a5:.5 g5 f5:1 f5:.5 e5 d5:1 d5 r e5:.5 d5 d5:1 e5:.5 d5 d5:1 e5:.5 d5 d5:1 b5 r b5:.5 a5 g#5:1 g#5:.5 f5 e5:1 e5:.5 d5 c5:1 c5 r c6:.5 b5 b5:1 d6 g#5 b5 a5 e5 r c6:.5 b5 b5:1 d6 g#5 b5 a5 c6:.5 b5 a5 g5 f5 e5 f5:1 d5 e5 g#4 a4:1 a4 r:1 g5:.5 b5',malam='c6:1 r:.5 g5 c6:1 r:.5 g5 c6 g5 c6 e6 g6:1 r f6 r:.5 d6 f6:1 r:.5 d6 f6 d6 b5 d6 g5:1 r'
const nikah='g4:1 c5:.75 c5:.25 c5:2 g4:1 d5:.75 b4:.25 c5:2 g4:1 c5:.75 f5:.25 f5:1 e5:.75 d5:.25 c5:1 b4:.75 c5:.25 d5:2 g4:1 c5:.75 c5:.25 c5:2 g4:1 d5:.75 b4:.25 c5:2 g4:1 c5:.75 e5:.25 g5:1 e5:.75 c5:.25 a4:1 d5:.75 b4:.25 c5:2',nikahB='e5:.5 g5 a5 g5 e5:1 c5 d5:.5 e5 d5 b4 g4:1 b4 c5:.5 e5 f5 e5 c5:1 a4 b4:.5 c5 d5 e5 d5:2 e5:.5 g5 a5 c6 b5:1 g5 a5:.5 g5 e5 d5 e5:2 f5:.5 a5 g5 f5 e5 g5 c6:1 b5:.5 a5 g5 b5 c6:2'
// The hidden one, ours from the first note: a music box in the snow, then a sleigh with no brakes.
const salA='e5:1 g5:.5 c6 b5:1 g5 a5:1 c6:.5 a5 g5:2 f5:1 a5:.5 g5 f5:1 c5 d5:1 e5:.5 d5 g5:2'
const salB='c5:.5 e5 g5 e5 c6:1 g5 b5:.5 a5 g5 d5 g5:1 b4 a4:.5 c5 e5 c5 a5:1 e5 f5:.5 e5 f5 a5 g5:1 f5 e5:.5 g5 c6 g5 e6:1 c6 d6:.5 c6 b5 g5 d5:1 g5 a5:.5 g5 f5 a5 c6:1 a5 g5:.5 a5 b5 d6 g5:2'
const salC='c6:1.5 a5:.5 f5:1 a5 b5:1.5 g5:.5 d5:1 g5 g5:.5 b5 e6 b5 g5:1 e5 a5:.5 b5 c6 e6 a5:2 d6:1 c6:.5 a5 f5:1 a5 b5:.5 c6 d6 b5 g5:1 b5 c6:.5 g5 e5 g5 c6 e6 d6 b5 c6:3 r:1'
const salD='a5:.5 e5 c5 e5 a5 b5 c6 a5 g5 e5 b4 e5 g5 a5 b5 g5 f5 c5 a4 c5 f5 g5 a5 f5 e5 c5 g4 c5 e5 g5 c6:1 d5:.5 f5 a5 d6 c6:1 a5 c5:.5 e5 a5 c6 b5:1 a5 a5:.5 c6 f6 c6 a5 g5 f5 a5 g5 b5 d6 b5 g6:2'
export const songs=[
 {n:'Pasar Malam 1999',by:'Lagu asli Ramein!',bpm:148,meter:4,v:'saw',lead:seq(pasA)+' '+pasA+' '+pasB+' '+pasB+' '+pasC+' '+pasC+' '+pasB+' '+pasC,ch:[...'Am F C G Am F C G Am F C G Am F C G Am F C G Am F C G Am F C G Am F C G'.split(' ')],beat:'dance'},
 {n:'Canon Ngebut',by:'Pachelbel, aransemen Ramein!',bpm:104,meter:4,v:'saw',lead:[can1,can2,can3,can3,can2,can3,can1].join(' '),ch:'D A Bm F#m G D G A',half:true,beat:'rock'},
 {n:'Elise Disko',by:'Beethoven, aransemen Ramein!',bpm:150,meter:3,v:'pluck',lead:'e5:.5 d#5 '+[eliA,eliAb,eliB,eliA,eliAb,eliB,eliA].join(' '),pick:1,ch:'Am Am E Am Am Am E Am Am Am E Am Am Am E Am C G Am E E E Am Am E Am Am Am E Am Am Am E Am Am Am E Am C G Am E E E Am Am E Am Am Am E Am',beat:'waltz'},
 {n:'Mars Turki Turbo',by:'Mozart, aransemen Ramein!',bpm:126,meter:2,v:'square',lead:'b4:.25 a4 g#4 a4 '+[turA,turA,turB,turA,turB,turC].join(' '),pick:1,ch:'Am Am Am C Em Em Em Em Am Am Am C Em Em Em Em C G C G Am E Am E Am Am Am C Em Em Em Em C G C G Am E Am E Am Am Am F Am Am E Am',beat:'march'},
 {n:'Raja Gunung',by:'Grieg, aransemen Ramein!',bpm:110,meter:4,v:'pluck',tempo:[[0,110],[32,132],[64,156],[96,180]],parts:[[king,0],[king2,0],[king,12],[king2,12],[king,12],[king2,12],[king,12],[king2,12]],ch:Array(4).fill('Bm C#m Bm D F# F# F# F#').join(' '),beat:'gallop'},
 {n:'Ode Ria',by:'Beethoven, aransemen Ramein!',bpm:128,meter:4,v:'square',parts:[[odeA,0],[odeB,0],[odeC,0],[odeB,0],[odeA,12],[odeB,12],[odeC,12],[odeB,12]],ch:Array(2).fill('C G C G C G C C G C G G C G C C').join(' '),beat:'dance'},
 {n:'Hujan di Warnet',by:'Lagu asli Ramein!',bpm:92,meter:4,v:'bell',lead:[warA,warA,warB,warC,warB,warC].join(' '),ch:Array(6).fill('F G Em Am').join(' '),beat:'ballad'},
 {n:'Natal di Warnet',by:'Jingle Bells dan kawan-kawan, aransemen Ramein!',bpm:164,meter:4,v:'bell',parts:[[lonceng,0],[hias,0],[dunia,0],[lonceng,2]],ch:'C C C C F C G G C C C C F C G C C C G C C C G C G C G G C C F C C C G C C C G G C C D D D D G D A A D D D D G D A D',beat:'dance'},
 {n:'Mozart Ngegas',by:'Simfoni 40 dan Serenade, aransemen Ramein!',bpm:142,meter:4,v:'saw',pick:1,parts:[['f5:.5 e5',0],[mozEnd,0],[malam,0],[malam.replace(/g5:1 r$/,'g5:1 f5:.5 e5'),0],[moz.replace(/ r:1 f5:.5 e5$/,' r:2'),0]],ch:'Am Am F Dm Dm E E Am E Am E Am Dm Am C C G G C C G G Am Am F Dm Dm E E Am E Am E Am Dm Am',beat:'rock'},
 {n:'Pesta Kawinan',by:'Wagner, aransemen Ramein!',bpm:122,meter:4,v:'pluck',parts:[[nikah,0],[nikahB,0],[nikah,12],[nikahB,0],[nikah,0]],ch:'C C G C C F C G C C G C C C Dm C C C G G Am F G G C G Am C F C G C C C G C C F C G C C G C C C Dm C C C G G Am F G G C G Am C F C G C C C G C C F C G C C G C C C Dm C',half:true,beat:'dance'},
 {n:'Salju di Pasar Malam',by:'Lagu rahasia, asli Ramein!',secret:true,bpm:176,meter:4,v:'bell',calm:16,tempo:[[0,96],[16,176]],parts:[[salA,0],[salB,0],[salB,0],[salC,0],[salD,0],[salB,0],[salC,2],[salC,2]],ch:'C F F G C G Am F C G F G C G Am F C G F G F G Em Am Dm G C C Am Em F C Dm Am F G C G Am F C G F G G A F#m Bm Em A D D G A F#m Bm Em A D D',beat:'dance'},
]
// Secret songs stay at the end of the list, out of sight until they are found.
export const openSongs=songs.filter(s=>!s.secret).length
// A song that only exists on this computer takes the hidden song's place: ready-made notes, and a recording for sound.
export const addSong=S=>{songs[openSongs]={...S,secret:true,local:true};delete built[openSongs];for(const id in charts)if(id.startsWith(openSongs+'/'))delete charts[id]}
const none={lead:[],bass:[],pads:[],drums:[],beats:[{t:0,bar:true}],length:60}
// Seven lanes folded into four for phones and small keyboards.
function fold(notes){
 const to=[0,0,1,1,2,2,3],free=[-9,-9,-9,-9],out=[]
 for(const [t,l,d] of notes){let k=l===3?free[1]<=free[2]?1:2:to[l];if(t<free[k]+.05){const alt=[k-1,k+1].find(q=>q>=0&&q<4&&t>=free[q]+.05);if(alt==null||out.some(n=>n[0]===t))continue;k=alt}out.push([t,k,d]);free[k]=t+d}
 return out
}
const list=v=>typeof v==='string'?v.split(' '):v
// Beats to seconds, with tempo changes. Every song starts LEAD seconds in.
function clockOf(S){
 const map=S.tempo||[[0,S.bpm]];return b=>{let t=LEAD;for(let i=0;i<map.length;i++){const [at,bpm]=map[i],end=map[i+1]?.[0]??1e9;if(b<=end||i===map.length-1)return t+(b-at)*60/bpm;t+=(end-at)*60/bpm}return t}
}
export const bpmAt=(S,t)=>{if(!S.tempo)return S.bpm;const at=clockOf(S);let v=S.bpm;for(const [b,bpm] of S.tempo)if(t>=at(b)-.01)v=bpm;return v}
const built=[]
// The whole arrangement: lead, chords, bass and drums as timed events.
export function arrange(k){
 if(built[k])return built[k]
 if(!songs[k])return none
 if(songs[k].charts)return built[k]={...none,beats:songs[k].beats,length:songs[k].length}
 const S=songs[k],at=clockOf(S),tune=S.parts?S.parts.flatMap(([t,s])=>read(t,s)):read(S.lead),lead=[],bass=[],pads=[],drums=[],beats=[]
 let b=0;for(const [m,d] of tune){if(m!=null)lead.push({t:at(b),d:at(b+d)-at(b),m,b,l:d});b+=d}
 const total=b,off=S.pick||0,ch=list(S.ch),bar=S.half?2:S.meter;let c=0
 for(let q=off;q<total-.01;q+=bar,c++){const N=chord(ch[c%ch.length]),q2=Math.min(total,q+bar);pads.push({t:at(q),d:at(q2)-at(q),n:N.slice(1),c});for(let i=0;i<bar;i+=.5){if(q+i>=total)break;const soft=S.beat==='ballad'||S.beat==='waltz';if(soft&&i%1)continue;bass.push({t:at(q+i),d:(at(q+i+.5)-at(q+i))*(soft?1.7:.85),m:N[0]+(i%1?12:S.beat==='gallop'&&i%2===1?7:0)})}}
 for(let q=0;q<total;q+=.5){
  const p=((q-off)%S.meter+S.meter)%S.meter,t=at(q),whole=q%1===0;if(whole)beats.push({t,bar:p===0})
  if(q<off)continue
  if(q<S.calm){if(whole)drums.push({t,k:'hat',v:p?.3:.6});continue}
  if(S.beat==='dance'){if(whole)drums.push({t,k:'kick'});else drums.push({t,k:'open'});if(p===1||p===3)drums.push({t,k:'snare'})}
  else if(S.beat==='rock'){drums.push({t,k:'hat'});if(p===0||p===2||p===2.5)drums.push({t,k:'kick'});if(p===1||p===3)drums.push({t,k:'snare'})}
  else if(S.beat==='waltz'){if(p===0)drums.push({t,k:'kick'});else if(whole)drums.push({t,k:'snare',v:.55});drums.push({t,k:'hat'})}
  else if(S.beat==='march'){if(p===0)drums.push({t,k:'kick'});if(p===1)drums.push({t,k:'snare'});if(!whole)drums.push({t,k:'snare',v:.4});drums.push({t,k:'hat'})}
  else if(S.beat==='gallop'){if(whole)drums.push({t,k:'kick'});if(q>31&&!whole)drums.push({t,k:'snare',v:.35+Math.min(.5,q/200)});if(q>63)drums.push({t,k:'hat'});if(p===2)drums.push({t,k:'snare'})}
  else{if(p===0||p===2.5)drums.push({t,k:'kick'});if(p===2)drums.push({t,k:'snare',v:.7});if(whole)drums.push({t,k:'hat',v:.6})}
 }
 return built[k]={lead,bass,pads,drums,beats,end:at(total),length:at(total)+1.6}
}
/* ---------- Charts ---------- */
const mix=n=>{n=Math.imul(n^n>>>15,2246822519);n=Math.imul(n^n>>>13,3266489917);return ((n^n>>>16)>>>0)/4294967296}
// Lanes follow the tune up and down. Harder levels keep more notes and add chords.
export function charter(src,lv,keys){
 const gap=[.36,.2,.09][lv],out=[],last=Array(keys).fill(-9);let lane=Math.floor(keys/2),pm=null,pt=-9
 const strong=new Set(src.beats.map(b=>Math.round(b.t*50))),bars=new Set(src.beats.filter(b=>b.bar).map(b=>Math.round(b.t*50)))
 src.lead.forEach((e,i)=>{
  const on=strong.has(Math.round(e.t*50)),bar=bars.has(Math.round(e.t*50));if(e.t-pt<gap-.004&&!(on&&lv&&e.t-pt>gap*.8))return
  if(pm!=null&&e.m!==pm){const s=clamp(Math.round(Math.abs(e.m-pm)/(keys>4?2.2:3.5)),1,keys>4?3:2)*Math.sign(e.m-pm);lane+=s;if(lane<0)lane=-lane;if(lane>keys-1)lane=2*(keys-1)-lane}
  lane=clamp(lane,0,keys-1);let k=lane;if(e.t<last[k]+.07){for(let j=1;j<keys;j++){const q=(lane+(j%2?1:-1)*Math.ceil(j/2)+keys)%keys;if(e.t>=last[q]+.07){k=q;break}}}
  const long=e.d>=(lv?.62:.85)&&(e.l??2)>=1.5?Math.max(.3,e.d*.82):0;out.push([e.t,k,long]);last[k]=e.t+long;lane=k;pm=e.m;pt=e.t
  const extra=lv===2?(bar?2:on?1:0):lv===1?(bar?1:0):0;for(let j=0;j<extra;j++){const q=(k+2+Math.floor(mix(i*7+j*31+keys)*(keys-3)))%keys;if(q!==k&&e.t>=last[q]+.07){out.push([e.t,q,0]);last[q]=e.t}}
 })
 // Fill quiet stretches with the beat, so nobody stands still.
 if(lv)src.beats.forEach((b,i)=>{if(b.t<(src.lead[0]?.t??0))return;const near=out.some(n=>Math.abs(n[0]-b.t)<(lv>1?.12:.24)||n[2]&&b.t>n[0]&&b.t<n[0]+n[2]&&lv<2);if(near)return;const k=Math.floor(mix(i*13+keys)*keys);if(b.t>=last[k]+.07||!out.some(n=>n[1]===k&&b.t>=n[0]-.1&&b.t<=n[0]+n[2]+.1))out.push([b.t,k,0])})
 return out.sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(([t,k,l])=>[+t.toFixed(3),k,+l.toFixed(3)])
}
const charts={}
export const infoOf=k=>songs[k]||songs[0]
export const chartOf=(k,lv,keys)=>{if(!songs[k])return [];const id=k+'/'+lv+'/'+keys,own=songs[k].charts?.[lv];return charts[id]??=own?keys===7?own:fold(own):charter(arrange(k),lv,keys)}
export const lengthOf=k=>arrange(k)?.length||60
// What is on screen: [index, time, lane, length].
export function upcoming(s,keys,ahead=2.6){
 const c=chartOf(s.song,s.lv,keys),out=[];let i=0,lo=0,hi=c.length;while(lo<hi){const m=lo+hi>>1;if(c[m][0]<s.t-6)lo=m+1;else hi=m}
 for(i=lo;i<c.length&&c[i][0]<s.t+ahead;i++)if(c[i][0]+c[i][2]>s.t-.35)out.push([i,...c[i]]);return out
}
/* ---------- Playing ---------- */
const gain=[[3,2,-10,-50],[2,1,-10,-50],[1,0,-7,-40]],worth=[200,100,4,-10]
const say=(s,k,i,o)=>{s.ev.push({n:++s.evn,k,i,...o});if(s.ev.length>20)s.ev.shift()}
export function resetIrama(s,{song=0,level=0,speed=1}={}){
 s.song=clamp(song|0,0,songs.length-1);s.lv=clamp(level,0,2);s.sp=speed;s.ev=[];s.evn=0;s.len=lengthOf(s.song)
 for(const p of s.p)Object.assign(p,{k:p.k===4?4:7,ix:0,gone:[],dn:0,ln:[],off:0,cb:0,mx:0,cnt:[0,0,0,0],pill:0,cool:0,jam:0,jg:0,hp:1000,weak:false,g:-1,ga:-9,ge:0,ai:{},beam:0,skill:p.bot?[.55,.7,.82][Math.floor(Math.random()*3)]:0})
}
const windows=s=>{const b=bpmAt(songs[s.song],s.t);return [Math.max(.052,7.5/b),Math.min(.17,22.5/b),Math.min(.22,31.25/b)]}
export function grade(s,p,g,lane,err=0){
 if(g===2&&p.pill>0){p.pill--;g=0;say(s,'pill',p.i)}
 p.cnt[g]++;p.hp=clamp(p.hp+gain[s.lv][g]*(p.weak&&g<2?6:1),0,1000)
 if(g<2){p.cb++;p.mx=Math.max(p.mx,p.cb);p.jg+=g?1:2;if(p.jg>=50){p.jg-=50;p.jam++;say(s,'jam',p.i,{v:p.jam})}}else{if(g===3||p.cb>9)say(s,'break',p.i,{v:p.cb});p.cb=0;p.jam=0;p.jg=0}
 if(g===0){if(++p.cool>=15&&p.pill<5){p.cool=0;p.pill++;say(s,'gotpill',p.i)}}else p.cool=0
 p.score=Math.max(0,p.score+(worth[g]+(g<2?p.jam*10:0))*(p.weak&&g<2?.5:1))
 if(p.hp<=0&&!p.weak){p.weak=true;say(s,'weak',p.i)}else if(p.weak&&p.hp>=300){p.weak=false;say(s,'back',p.i)}
 p.g=g;p.ga=+s.t.toFixed(3);p.ge=+err.toFixed(3);p.gl=lane;if(g<2){p.beam|=1<<lane;p.action=p.span=.28;p.power=g?.5:.9}
 say(s,'hit',p.i,{g,l:lane})
}
const mark=(p,i,c)=>{if(i===p.ix){p.ix++;while(p.gone.includes(p.ix)){p.gone.splice(p.gone.indexOf(p.ix),1);p.ix++}}else p.gone.push(i)}
function press(s,p,c,w,lane,any){
 const now=s.t-p.off;let best=-1
 for(let i=p.ix;i<c.length&&c[i][0]<now+w[2];i++){if(p.gone.includes(i)||!any&&c[i][1]!==lane)continue;if(Math.abs(c[i][0]-now)<=w[2]){best=i;break}}
 if(best<0){p.beam|=1<<lane;return}
 const n=c[best],e=now-n[0],a=Math.abs(e),g=a<=w[0]?0:a<=w[1]?1:2;p.off=clamp(p.off+(e+0)*(p.cnt[0]+p.cnt[1]<16?.14:.045),any?-.02:-.06,any?.24:.2)
 const all=any?c.map((q,i)=>i).slice(p.ix,p.ix+12).filter(i=>!p.gone.includes(i)&&Math.abs(c[i][0]-n[0])<.02):[best]
 for(const i of all){const q=c[i];mark(p,i,c);grade(s,p,g,q[1],e);if(q[2])p.ln.push({l:q[1],e:+(q[0]+q[2]).toFixed(3),a:any?1:0})}
}
export function stepIrama(s,dt,inputs){
 s.left=s.practice?Math.max(1,s.len-s.t):Math.max(0,s.len-s.t);if(s.practice&&s.t>s.len){s.t=0;for(const p of s.p)Object.assign(p,{ix:0,gone:[],ln:[],hp:1000,weak:false})}
 const w=windows(s)
 for(const p of s.p){
  p.action=Math.max(0,p.action-dt);p.flash-=dt;p.beam=0
  const c=chartOf(s.song,s.lv,p.k),now=s.t-p.off
  if(p.bot){
   while(p.ix<c.length&&c[p.ix][0]<=s.t){const n=c[p.ix],r=Math.random();mark(p,p.ix,c);const g=r<p.skill?0:r<p.skill+.2?1:r<.965?1:Math.random()<.5?2:3;grade(s,p,g,n[1]);if(n[2]&&g<3)p.ln.push({l:n[1],e:n[0]+n[2],a:1})}
   p.dn=0;for(const l of p.ln)p.dn|=1<<l.l
  }else{
   const u=inputs[p.id]||{}
   if(u.k===4||u.k===7){if(u.k!==p.k){p.k=u.k;p.ix=0;p.gone=[];p.ln=[];const d=chartOf(s.song,s.lv,p.k);while(p.ix<d.length&&d[p.ix][0]<s.t+.25)p.ix++}}
   for(const [lane,on] of u.hits||[]){if(!(lane>=0&&lane<p.k))continue
    if(on){p.dn|=1<<lane;press(s,p,c,w,lane)}
    else{p.dn&=~(1<<lane);const l=p.ln.find(l=>l.l===lane&&!l.a);if(l){p.ln.splice(p.ln.indexOf(l),1);const e=Math.abs(l.e-now);grade(s,p,now>l.e||e<=w[1]*1.15?e<=w[0]*1.7||now>l.e?0:1:e<w[2]*1.6?2:3,lane)}}}
   if(u.hits)u.hits=null
   if(u.swing){press(s,p,c,w,Math.floor(p.k/2),true);u.swing=null}
   while(p.ix<c.length&&c[p.ix][0]<now-w[2]){const n=c[p.ix];mark(p,p.ix,c);grade(s,p,3,n[1])}
  }
  p.ln=p.ln.filter(l=>{if(now<l.e+.02)return true;grade(s,p,0,l.l);return false})
 }
}
