// Buru Monster: a shooting gallery. Everybody shares one sky, three bullets to a clip, five waves and a giant.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rng=n=>(Math.random()*2-1)*n,pick=a=>a[Math.floor(Math.random()*a.length)]
// The sky is a flat window, 18 by 8.2, in front of the camera.
export const SX=9,Y0=.5,Y1=8.7,CLIP=3,CAP=170,WAVES=5
// name, points, radius, hits it takes, speed
export const beasts={
 lawa:['Kelelawar',10,.66,1,3.4],hantu:['Hantu Kedip',15,.74,1,2.6],buto:['Genderuwo',30,1.12,3,1.9],api:['Banaspati',25,.58,1,6.2],emas:['Tuyul Emas',50,.46,1,6.6],ayam:['Ayam Pak RT',-15,.6,1,3],jamu:['Jamu',0,.55,1,1.5],batu:['Batu',5,.6,1,0],
}
export const boosts={lambat:'Waktu Melambat',ramai:'Peluru Tanpa Batas',jaring:'Tembakan Lebar'}
// Per wave: who comes, how many at once, how many must be hit.
const waves=[
 {n:'Kelelawar keluar kandang',who:['lawa'],size:2,count:10,pass:6},
 {n:'Awas, ada hantu kedip',who:['lawa','lawa','hantu','hantu'],size:3,count:12,pass:7,ayam:1},
 {n:'Banaspati ngebut',who:['lawa','api','api','hantu'],size:3,count:14,pass:8,ayam:2},
 {n:'Genderuwo turun gunung',who:['buto','lawa','hantu','api'],size:3,count:14,pass:9,ayam:2},
 {n:'BUTO IJO RAKSASA',boss:true,pass:1},
]
export const waveInfo=i=>waves[i]
const say=(s,k,i,o)=>{s.ev.push({n:++s.evn,k,i,...o});if(s.ev.length>18)s.ev.shift()}
export function resetBuru(s){
 Object.assign(s,{ev:[],evn:0,phase:'intro',wait:3,no:0,sent:0,hits:0,seen:0,slow:0,nid:0,gap:0,boss:null,laugh:0,crew:s.p.length,gems:0})
 s.p.forEach((p,i)=>Object.assign(p,{px:(i-(s.p.length-1)/2)*2.6,py:3.4,vx:0,vz:0,am:CLIP,re:0,cb:0,top:0,shots:0,good:0,ram:0,jar:0,ai:{},crack:0,x:(i-(s.p.length-1)/2)*2.3,z:4.6,angle:0}))
}
function spawn(s,k,o={}){
 const [, ,r,hp,v]=beasts[k],d=Math.random()<.5?-1:1,f=1+s.no*.09
 const low=k==='buto'||k==='ayam',m={type:'mon',id:++s.nid,k,x:low?-d*(SX+1.2):rng(6.8),y:low?1.35:.3,r,hp,vx:low?d*v*f:rng(1)>0?v*.7*f:-v*.7*f,vy:low?0:v*.75*f,sp:v*f,a:0,turn:.5+Math.random()*.6,life:low?99:k==='jamu'?7:k==='emas'?4.2:5.6-Math.min(1.2,s.no*.25),f:Math.random()*6,...o}
 if(k==='jamu'){m.y=-.2;m.vx=rng(.8);m.vy=1.5}
 s.o.push(m);return m
}
const next=s=>{s.no++;s.sent=s.hits=s.seen=0;s.phase='intro';s.wait=3;s.gap=0}
function endWave(s){
 const w=waves[s.no],ok=w.boss?!s.boss||s.boss.hp<=0:s.hits>=w.pass,full=!w.boss&&s.hits>=w.count
 if(ok)for(const p of s.p)p.score+=full?25:10
 s.phase='done';s.wait=full||w.boss?3.4:3;s.laugh=ok?0:1;s.o=[];say(s,full?'perfect':ok?'clear':'fail',-1,{v:s.hits,w:s.no})
}
function shoot(s,p){
 if(p.re>0||p.cd>0)return
 if(p.am<=0&&!(p.ram>0)){p.re=.8;say(s,'dry',p.i);return}
 p.cd=p.ram>0?.13:.2;p.flash=.14;p.shots++;if(!(p.ram>0))p.am--
 const wide=p.jar>0,X=p.px,Y=p.py,list=s.o.filter(m=>m.type==='mon'&&!m.dead).map(m=>({m,d:Math.hypot(m.x-X,m.y-Y)/(m.r+(wide?1.5:p.pad?.3:.16))})).filter(a=>a.d<1&&!(a.m.k==='hantu'&&a.m.a<.25)).sort((a,b)=>a.d-b.d)
 let got=false
 for(const {m,d} of wide?list.filter(a=>a.m.k!=='ayam'):list.slice(0,1))got=hit(s,p,m,d<.42&&!wide)||got
 const b=s.boss;if(!got&&b&&b.hp>0){const spot=weak(b),e=Math.hypot(spot.x-X,spot.y-Y);if(e<spot.r+(p.pad?.35:.15)){got=true;b.hp--;b.hit=.16;p.good++;p.cb++;const v=Math.round(8*mult(p));p.score+=v;say(s,'boss',p.i,{x:X,y:Y,v});if(b.hp<=0){say(s,'slain',p.i,{x:b.x,y:b.y});b.gone=2.6;for(const q of s.p)q.score+=30}}else if(Math.hypot((b.x-X)/2.5,(b.y-Y)/2.9)<1){say(s,'ting',p.i,{x:X,y:Y});p.cb=0;got=true}}
 if(!got){p.cb=0;say(s,'miss',p.i,{x:X,y:Y})}
 p.top=Math.max(p.top,p.cb);if(p.am<=0&&!(p.ram>0))p.re=.8
}
export const mult=p=>1+Math.min(10,Math.floor(p.cb/2))*.2
function hit(s,p,m,centre){
 const [name,pts]=beasts[m.k];p.good++
 if(m.k==='ayam'){m.dead=true;p.score=Math.max(0,p.score+pts);p.cb=0;say(s,'ayam',p.i,{x:m.x,y:m.y});return true}
 if(--m.hp>0){m.hit=.18;p.cb++;p.score+=5;say(s,'tak',p.i,{x:m.x,y:m.y});return true}
 m.dead=true;p.cb++
 if(m.k==='jamu'){const k=pick(Object.keys(boosts));if(k==='lambat')s.slow=4.5;if(k==='ramai'){p.ram=5;p.re=0}if(k==='jaring')p.jar=6;p.score+=5;say(s,'boost',p.i,{v:k,x:m.x,y:m.y});return true}
 const v=Math.round((pts+(centre?5:0))*mult(p));p.score+=v;if(m.k!=='batu')s.hits++
 say(s,'down',p.i,{x:m.x,y:m.y,v,q:m.k,c:centre?1:0,b:p.cb});return true
}
export const weak=b=>b.open>0?{x:b.x,y:b.y-.35,r:.85}:{x:b.x+(b.eye?.72:-.72),y:b.y+1.15,r:.5}
function giant(s,dt){
 const b=s.boss;if(b.hp<=0){b.gone-=dt;b.y-=dt*1.6;if(b.gone<=0)endWave(s);return}
 b.t+=dt;b.hit-=dt;b.open=Math.max(0,b.open-dt);b.x=Math.sin(b.t*.55)*4.6;b.y+=(4.1+Math.sin(b.t*1.3)*.45-b.y)*(1-Math.exp(-2*dt))
 if((b.blink-=dt)<=0){b.blink=1.6+Math.random();b.eye=b.eye?0:1}
 if((b.cool-=dt)<=0){b.cool=Math.max(1.7,3.1-b.t*.05);b.open=1.25;say(s,'roar',-1,{x:b.x,y:b.y});const n=1+(s.p.length>2)+(b.hp<b.max/2);for(let i=0;i<n;i++){const q=s.p[(Math.floor(b.t*7)+i)%s.p.length],o=spawn(s,'batu',{x:b.x,y:b.y,r:.35,life:9,to:q.i,tx:clamp(q.px,-7,7)+rng(1.5),ty:clamp(q.py+rng(1),1.5,7),age:-.12*i});o.vx=o.vy=0}}
 if((b.gift=(b.gift??6)-dt)<=0){b.gift=8;spawn(s,'jamu')}
 if(b.t>32){b.hp=0;b.gone=1.5;b.fled=1;say(s,'flee',-1,{x:b.x,y:b.y})}
}
function bot(s,p,dt){
 const A=p.ai,u={x:0,z:0};A.t=(A.t??.5)-dt
 let q=s.o.find(m=>m.id===A.id&&!m.dead);if(!q||A.t<-1.4){const list=s.o.filter(m=>m.type==='mon'&&m.k!=='ayam'&&m.y>.8&&!(m.k==='hantu'&&m.a<.4)).sort((a,b)=>Math.hypot(a.x-p.px,a.y-p.py)-Math.hypot(b.x-p.px,b.y-p.py));q=list[Math.floor(Math.random()*Math.min(2,list.length))];if(q||A.id){A.id=q?.id;A.t=.45+Math.random()*.65}A.ex=rng(.55);A.ey=rng(.55)}
 const b=s.boss,at=q||(b&&b.hp>0?weak(b):null);if(!at)return u
 const tx=at.x+(at.vx||0)*.12+(A.ex||0),ty=at.y+(at.vy||0)*.12+(A.ey||0);u.x=(tx-p.px)*.55;u.z=-(ty-p.py)*.55
 if(A.t<=0&&Math.hypot(tx-p.px,ty-p.py)<.5){u.tap=true;A.t=.5+Math.random()*.6;A.ex=rng(.7);A.ey=rng(.7)}
 return u
}
export function stepBuru(s,dt,inputs){
 s.left=Math.max(s.practice?CAP:1,CAP-s.t);s.wait-=dt;s.slow=Math.max(0,s.slow-dt)
 const w=waves[s.no],D=dt*(s.slow>0?.42:1)
 for(const p of s.p){
  p.cd-=dt;p.flash-=dt;p.hit-=dt;p.ram=Math.max(0,p.ram-dt);p.jar=Math.max(0,p.jar-dt);p.crack=Math.max(0,p.crack-dt)
  if(p.re>0&&(p.re-=dt)<=0){p.am=CLIP;say(s,'load',p.i)}
  const u=p.bot?bot(s,p,dt):inputs[p.id]||{},x=u.x||0,z=u.z||0
  p.pad=!p.bot&&(!!x||!!z)?1:u.px!=null?0:p.pad
  if(u.px!=null&&!x&&!z){p.px=clamp(u.px,-1,1)*SX;p.py=Y0+(clamp(u.py,-1,1)+1)/2*(Y1-Y0)}
  else{const l=Math.max(1,Math.hypot(x,z)),k=1-Math.exp(-14*dt),top=p.bot?8:12.5;p.vx+=(x/l*top-p.vx)*k;p.vz+=(-z/l*top-p.vz)*k;p.px=clamp(p.px+p.vx*dt,-SX,SX);p.py=clamp(p.py+p.vz*dt,Y0,Y1)}
  if(u.at){p.px=clamp(u.at[0],-1,1)*SX;p.py=Y0+(clamp(u.at[1],-1,1)+1)/2*(Y1-Y0);u.at=null;p.pad=0}
  if((u.s1||u.swing&&u.swing.stroke==='smash')&&p.am<CLIP&&!(p.re>0)){p.re=.4;say(s,'mag',p.i)}
  if(u.tap||u.jump)shoot(s,p);if(u.swing)u.swing=null
  if(p.ram>0&&u.a&&!p.bot)shoot(s,p)
 }
 if(s.phase==='intro'&&s.wait<=0){s.phase='play';if(w.boss){const max=12+s.p.length*7;s.boss={x:0,y:-4,hp:max,max,t:0,hit:0,open:0,blink:2,eye:0,cool:3.2}}say(s,w.boss?'boss!':'wave',-1,{w:s.no})}
 if(s.phase==='done'&&s.wait<=0){s.boss=null;if(s.no>=WAVES-1){if(!s.practice){s.left=0;return}s.no=-1}next(s)}
 if(s.phase==='play'){
  if(w.boss)giant(s,D)
  else{
   const on=s.o.filter(m=>!m.dead&&m.k!=='jamu'&&m.k!=='ayam'&&m.k!=='emas').length;s.gap-=D
   if(s.sent<w.count&&s.gap<=0&&on<w.size+(s.p.length>2?1:0)){spawn(s,pick(w.who));s.sent++;s.gap=on?.5:.18;if(w.ayam&&Math.random()<w.ayam*.12)spawn(s,'ayam');if(Math.random()<.11)spawn(s,'jamu');if(s.no&&Math.random()<.09)spawn(s,'emas')}
   if(s.sent>=w.count&&!s.o.some(m=>m.k!=='jamu'))endWave(s)
  }
 }
 for(const m of s.o){
  m.f+=D;m.life-=D;m.hit=Math.max(0,(m.hit||0)-dt)
  if(m.k==='batu'){m.age+=D*.62;const u=clamp(m.age,0,1);m.x+=(m.tx-m.x)*u*u*.12;m.y+=(m.ty-m.y)*u*u*.12+(1-u)*D*1.4;m.r=.35+u*u*1.15;if(m.age>=1){m.dead=true;const q=s.p[m.to];q.crack=2.2;q.hit=.4;q.cb=0;q.score=Math.max(0,q.score-10);say(s,'crack',q.i,{x:m.x,y:m.y})}continue}
  if(m.k==='buto'||m.k==='ayam'){m.x+=m.vx*D;m.y=(m.k==='buto'?1.75:1.1)+Math.abs(Math.sin(m.f*(m.k==='buto'?3.2:6)))*(m.k==='buto'?.9:.5);if(Math.abs(m.x)>SX+1.6){m.dead=true;if(m.k==='buto')say(s,'away',-1,{x:m.x,y:m.y})}continue}
  if((m.turn-=D)<=0&&m.life>0){m.turn=.45+Math.random()*.7;const a=m.k==='jamu'?Math.PI/2+rng(.6):m.y>6?-Math.PI/2+rng(1.3):m.y<2.2?Math.PI/2+rng(1.3):Math.random()*6.28;m.vx=Math.cos(a)*m.sp;m.vy=Math.sin(a)*m.sp*.75}
  if(m.life<=0){m.vy+=(8-m.vy)*D*3;if(m.y>Y1+1.4){m.dead=true;if(m.k!=='jamu'&&m.k!=='emas')say(s,'away',-1,{x:m.x,y:Y1})}}
  else{if(Math.abs(m.x)>SX-.8)m.vx=-Math.sign(m.x)*Math.abs(m.vx);if(m.y>Y1-.7)m.vy=-Math.abs(m.vy);if(m.y<1.1&&m.f>1&&m.vy<0)m.vy=Math.abs(m.vy)}
  m.x+=m.vx*D;m.y+=m.vy*D
  m.a=m.k==='hantu'?clamp(.62+Math.sin(m.f*2.6)*.75,0,1):1
 }
 s.o=s.o.filter(m=>!m.dead)
}
