import {resetTennis,stepTennis} from './tennis.js'
import {resetRun,stepRun} from './runner.js'
import {resetBomb,stepBomb,CAP as BOMBCAP} from './bomb.js'
import {resetMeriam,stepMeriam,CAP as WARCAP} from './meriam.js'
import {resetFutsal,stepFutsal,TIME as FUTSAL} from './futsal.js'
import {resetRing,stepRing,TIME as HOOPS} from './ring.js'
import {resetBuru,stepBuru,CAP as HUNT} from './buru.js'
import {resetIrama,stepIrama} from './irama.js'
import {resetDuel,stepDuel} from './duel.js'
import {resetGolf,stepGolf} from './golf.js'
import {resetKitchen,stepKitchen,SHIFT} from './kitchen.js'
import {resetFishing,stepFishing} from './fishing.js'
import {resetBattle,stepBattle} from './battle.js'
import {resetRace,stepRace} from './race.js'
export const games=[
['Battle Arena','Bawa 3 hero, rangkai kombo, keluarkan jurus, lempar lawan keluar arena.','Pukul','💥','ff765c'],
['Crazy Race','Balap kart 3 putaran. Drift untuk isi turbo, ambil barang, jahili lawan.','Drift','🏁','ffbd39'],
['Bomb Party','Oper bomnya sebelum meledak! Loncat, terjang, dan awas lantainya. 3 ronde, yang bertahan menang.','Loncat','💣','b198ff'],
['Meriam Ngamuk','Atur sudut, tahan tenaga, perhitungkan angin. Hancurkan tanahnya biar lawan nyemplung.','Tembak','🎯','65db9d'],
['Treasure Rush','Rebut kristal emas sebelum lawan. Gunakan dash untuk melesat.','Dash','💎','53d9fa'],
['Kitchen Chaos','Jaga warung bareng! Antar tamu, catat, sajikan, tagih. Kerjaan yang sama beruntun dibayar berlipat.','Layani','🍳','ff907b'],
['Mini Futsal','Futsal pakai jurus! Ambil kotak, jadi raksasa, tebar pisang, tendang bola api.','Tendang','⚽','68db90'],
['Beach Volley','Jaga area tim. Dekati bayangan bola dan smes saat bola turun.','Smes','🏐','ffb855'],
['Pocket Tennis','Ayun menyamping untuk memukul, naik untuk lob, turun cepat untuk smash.','Pukul','🎾','c5ec62'],
['Hoop Shot','Basket jalanan satu ring. Oper, crossover, rebound, blok, dan dunk.','Tembak','🏀','ff8451'],
['Neon Bowling','Geser kiri atau kanan lalu lempar saat panah mengarah ke pin.','Lempar','🎳','be98ff'],
['Lari Rintang','Ayun tangan untuk lari. Loncat, menunduk, dan geser badan untuk melewati rintangan.','Loncat','🏃','ff8d3a'],
['Buru Monster','Arahkan HP, tembak monster yang beterbangan. 3 peluru sekali isi, jangan kena ayam Pak RT!','Tembak','👹','7af0dc'],
['Duel Bambu','Tangkis dengan memalangkan bambu ke arah tebasan, lalu balas. Dorong lawan sampai jatuh.','Tebas','🎋','8fd14f'],
['Golf Target','Golf 3 hole. Kunci tenaga, ketuk pas di garis putih, keluarkan jurus Tomahawk.','Pukul','⛳','5cc25a'],
['Mancing Mania','Lempar umpan, tunggu HP getar, lalu angkat. Jaga tegangan senar sampai ikannya naik.','Tarik','🎣','2fa8e8'],
['Ramein Beat','Game ritme 7 jalur. Tekan pas nadanya sampai garis, kejar COOL dan kombo.','Pukul','🎵','ff7ac8']
]
export const order=[11,8,15,12,13,14,7,6,9,10,0,16,2,3,4,5,1]
// Meriam Ngamuk splits into teams only when an even crowd of four or more plays.
export const isTeam=g=>g>=6&&g<=9,isCourt=g=>g===8,teamed=s=>isTeam(s.g)||s.g===3&&!!s.duo
export const colors=['#128cff','#ff516b','#8c57ec','#ff9e12','#0ab79b','#db429f','#4956bc','#8c671a']
export const limit=g=>g<=6||g===16?8:g===9||g===12?6:g===13?2:4
const clamp=(x,l,h)=>Math.min(h,Math.max(l,x)),dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z),rng=n=>(Math.random()*2-1)*n
const ring=(i,n,r)=>({x:r*Math.cos(i*6.283/n),z:r*Math.sin(i*6.283/n)})
function closest(p,arr){return arr.reduce((a,b)=>!a||dist(p,b)<dist(p,a)?b:a,null)}
const side=i=>i%2?1:-1
export const duration=g=>({0:150,1:300,2:BOMBCAP,3:WARCAP,5:SHIFT,6:FUTSAL,8:90,9:HOOPS,11:75,12:HUNT,13:75,14:60,15:90,16:300})[g]||45
export function start(g,people,{practice=false,chill=false,map,opt={}}={}){
 const n=people.length,s={g,t:0,left:duration(g),practice,chill,p:[],o:[],fx:[],team:[0,0],fuse:6,bomb:0,order:0,next:0,ball:null}
 if(map)s.map=map
 people.forEach((u,i)=>{
 const p={...u,...ring(i,n,3.4),i,y:0,vx:0,vz:0,angle:Math.PI,run:false,score:0,hp:3,cd:0,flash:0,stun:0,carry:0,action:0,power:.55,lefty:false,motion:false,progress:0,aim:0,hit:0,fall:0}
 if(g>=6)Object.assign(p,{x:side(i)*4,z:(Math.floor(i/2)-(Math.ceil(n/2)-1)/2)*2.4})
 if(g===8)Object.assign(p,{angle:side(i)*Math.PI/2,x:side(i)*5.4,z:n>2?(i<2?-2:2):0})
 if(g===10)Object.assign(p,{angle:0,x:lane(i,n),z:4})
 s.p.push(p)
 })
 if(g===4)for(let i=0;i<12;i++)s.o.push(gem())
 if(g===5)resetKitchen(s)
 if(g===2)resetBomb(s);if(g===3)resetMeriam(s,opt);if(g===6)resetFutsal(s);if(g===9)resetRing(s);if(g===16)resetIrama(s,opt)
 if(g===7)serve(s,1)
 if(g===8)resetTennis(s)
 if(g===11)resetRun(s);if(g===12)resetBuru(s);if(g===13)resetDuel(s);if(g===14)resetGolf(s);if(g===15)resetFishing(s);if(g===0)resetBattle(s);if(g===1)resetRace(s)
 if(g===10)s.p.forEach(p=>rack(s,p))
 return s
}
function gem(){return {type:'gem',x:rng(7),z:rng(4.6)}}
export const lane=(i,n)=>(i-(n-1)/2)*4
function rack(s,p){
 for(let j=0;j<3;j++)for(let k=0;k<=j;k++)s.o.push({type:'pin',i:p.i,x:lane(p.i,s.p.length)+(k-j/2)*.81,z:-2.5-j*.85})
}
function serve(s,d){
 s.ball={type:'ball',x:0,z:0,y:3,vx:d*4.5,vz:rng(2),vy:1,bounce:0,lock:.3}
}
function fx(s,p,c){s.fx.push({x:p.x,z:p.z,c,t:.36})}
function bot(s,p){
 let {g,ball:b,o,p:ps}=s,act=true,x=p.x,z=p.z
 if(g===4){let a=closest(p,o);if(a){x=a.x;z=a.z}}
 if(g===7){x=b.vx*side(p.i)>0?clamp(b.x+b.vx*.27,-7,7):side(p.i)*4;z=b.z+b.vz*.25;act=dist(p,b)<1.75&&b.y<2.15&&b.vy<0&&Math.sin(s.t*1.71+p.i)>.0}
 if(g===10){x=lane(p.i,ps.length);z=4;act=Math.abs(p.aim)<.22}
 return {x:(x-p.x)*2,z:(z-p.z)*2,a:act&&Math.random()<.42}
}
export function step(s,dt,inputs){
 const {g,p:ps,ball:b}=s,n=ps.length
 if(s.left<=0)return
 s.t+=dt;s.left=s.practice?duration(g):Math.max(0,duration(g)-s.t);s.next-=dt
 for(let f of s.fx)f.t-=dt;s.fx=s.fx.filter(f=>f.t>0)
 if(g===0)return stepBattle(s,dt,inputs)
 if(g===1)return stepRace(s,dt,inputs)
 if(g===2)return stepBomb(s,dt,inputs)
 if(g===3)return stepMeriam(s,dt,inputs)
 if(g===5)return stepKitchen(s,dt,inputs)
 if(g===6)return stepFutsal(s,dt,inputs)
 if(g===8)return stepTennis(s,dt,inputs)
 if(g===11)return stepRun(s,dt,inputs)
 if(g===9)return stepRing(s,dt,inputs)
 if(g===12)return stepBuru(s,dt,inputs)
 if(g===13)return stepDuel(s,dt,inputs)
 if(g===14)return stepGolf(s,dt,inputs)
 if(g===15)return stepFishing(s,dt,inputs)
 if(g===16)return stepIrama(s,dt,inputs)
 // What is left here: Treasure Rush, Beach Volley and Neon Bowling.
 if(b)b.lock-=dt
 for(let p of ps){
  const i=p.i,sd=side(i);p.action=Math.max(0,p.action-dt);p.cd-=dt;p.flash-=dt;p.stun-=dt;p.hit-=dt;p.aim=Math.sin(s.t*3.7+i)
  const u=p.bot?bot(s,p):inputs[p.id]||{}
  let x=u.x||0,z=g===10?0:u.z||0
  if(g===7&&u.assist&&!x&&!z){
   const tx=sd*4.9,tz=b.z+b.vz*.21+(n>2?(i<2?-.55:.55):0)
   x=(tx-p.x)*2.7;z=(tz-p.z)*3
  }
  let d=Math.max(1,Math.hypot(x,z));x/=d;z/=d
  if(p.stun>0){p.run=false;continue}
  p.run=!!(Math.abs(x)+Math.abs(z)>.1)
  if(p.run)p.angle=Math.atan2(-x,-z)
  if(g===7)p.angle=sd*1.57
  if(!p.action)p.lefty=!!u.left
  p.x+=(x*5.9+p.vx)*dt;p.z+=(z*5.9+p.vz)*dt
  p.vx*=Math.exp(-3.7*dt);p.vz*=Math.exp(-3.7*dt)
  p.x=clamp(p.x,-7.55,7.55);p.z=clamp(p.z,-5,5)
  if(g===7)p.x=sd*clamp(p.x*sd,.6,7.5)
  if(g===10){let m=lane(i,n);p.x=clamp(p.x,m-1.32,m+1.32);p.angle=0}
  if(g===4){for(let a of s.o)if(dist(p,a)<.88){p.score++;fx(s,a,'#fff377');Object.assign(a,gem())}}
  const swing=u.swing
  if(swing)u.swing=null
  if(!(u.a||swing)||p.cd>0&&!(swing&&swing.fix&&p.cd<.3))continue
  const power=swing?swing.power:.55,curve=swing?swing.curve:0
  if(swing)fx(s,p,'#fff081')
  p.cd=.33;p.flash=.2
  if(g>=6){
   if(g===10&&s.o.some(a=>a.type==='bowl'&&a.i===i))continue
   p.power=power;p.motion=!!swing;p.lefty=swing?!!swing.left:!!u.left
   p.span=.61-.25*power;p.action=p.span;p.cd=Math.max(.32,p.span*.68)
  }
  if(g===4){p.vx=-Math.sin(p.angle)*12;p.vz=-Math.cos(p.angle)*12;p.cd=1.2;fx(s,p,colors[i])}
  if(g===7&&dist(p,b)<2.1&&b.y<2.8&&b.lock<=0&&b.vx*sd>0){
   b.vx=-sd*(4.65+power*4.2);b.vz=clamp(z*3.5-b.z*.85+curve*3,-4,4);b.y=1.45;b.vy=8.45-power*3.4;b.bounce=0;b.striker=i;b.lock=.26;fx(s,b,'white')
  }
  if(g===10&& !s.o.some(a=>a.type==='bowl'&&a.i===i)){s.o.push({type:'bowl',x:p.x,z:3.6,i,vx:swing?curve*1.9+p.aim*.65:p.aim*2.6,speed:4.8+power*8,radius:.55+.42*power});p.cd=1.32}
 }
 if(b){
 b.x+=dt*b.vx;b.z+=dt*b.vz
 if(Math.abs(b.z)>5.1){b.z=clamp(b.z,-5.1,5.1);b.vz*=-1}
 b.vy-=dt*9;b.y+=b.vy*dt;if(b.y<.32){b.y=.32;b.vy=4.7;b.bounce++}
 if(Math.abs(b.x)>7.9||b.bounce>=1){let w=b.x>0?0:1;s.team[w]++;fx(s,b,colors[w]);serve(s,b.x>0?-1:1)}
 ps.forEach(p=>p.score=s.team[p.i%2])
 }
 if(g===10){
 for(let a of [...s.o]){
 if(a.type==='bowl'){a.z-=dt*a.speed;a.x+=a.vx*dt;for(let pin of s.o)if(pin.type==='pin'&&pin.i===a.i&&!pin.dead&&dist(a,pin)<a.radius){pin.dead=true;ps[a.i].score++;fx(s,pin,'white')}
 if(a.z<-5.55){s.o=s.o.filter(q=>q.i!==a.i);rack(s,ps[a.i])}}
 }s.o=s.o.filter(a=>!a.dead)}
}

