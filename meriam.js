// Meriam Ngamuk: artillery on crumbling islands. Whoever has the least delay shoots next; no ground means the sea.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rng=n=>(Math.random()*2-1)*n
export const N=200,W=40,DX=W/N,G=12,VMAX=23.5,CAP=420,TURN=16,PICK=9,SINK=-4.5,HP=100,ROCK=1.1
export const X=i=>-W/2+(i+.5)*DX,col=x=>clamp(Math.floor((x+W/2)/DX),0,N-1)
const bump=(x,c,w)=>Math.max(0,1-((x-c)/w)**2),flat=(x,c,w)=>Math.min(1,Math.max(0,(w-Math.abs(x-c))*1.1))
// Each map: underside and height of the land over x.
export const lands={
 kembar:{name:'Pulau Kembar',base:x=>.6+Math.cos(x*.8)*.25-Math.max(bump(x,-11,8),bump(x,11,8))*1.5,h:x=>flat(x,-11,7.6)*(3.6+Math.sin(x*.9)*.5+bump(x,-13,3)*1.1)+flat(x,11,7.6)*(3.6+Math.cos(x*.8)*.5+bump(x,14,3)*1.1)+flat(x,0,1.9)*2.6},
 candi:{name:'Bukit Candi',base:x=>.3-bump(x,0,19)*1.8,h:x=>flat(x,0,18.4)*(3.1+bump(x,0,5.5)*3.4+Math.sin(x*.7)*.45+bump(x,-15,4)*1.2+bump(x,15,4)*1.2)},
 lembah:{name:'Lembah Naga',base:x=>.4-bump(x,0,19)*1.4,h:x=>flat(x,0,18.6)*(2+Math.abs(x)*.17+Math.sin(x*1.1)*.4+bump(x,-7,2.2)*1.3+bump(x,7,2.2)*1.3)},
 empat:{name:'Empat Pulau',base:x=>.8-Math.max(bump(x,-15,4),bump(x,-5.2,4),bump(x,5.2,4),bump(x,15,4))*1.4+(Math.abs(x)<10?1:0),h:x=>[-15,-5.2,5.2,15].reduce((a,c,i)=>a+flat(x,c,3.7)*(3+(i%2)*.7+Math.sin(x*1.3)*.25),0)},
}
export const landNames=Object.keys(lands)
const bases={};export const baseOf=m=>bases[m]??=Array.from({length:N},(_,i)=>lands[m].base(X(i)))
// Heights travel to the phones as one short string.
const enc=a=>{let o='';for(const v of a)o+=String.fromCharCode(35+Math.round(clamp(v,0,8.8)*10));return o}
export const dec=s=>Array.from(s,c=>(c.charCodeAt(0)-35)/10)
// n shells, gap in degrees between them, dmg, blast radius, dig factor, delay.
export const rides=[
 {n:'Titan',c:'#5c78dc',tip:'Kuat dan simpel',s:[{n:'Peluru',m:1,dmg:27,r:1.7,k:'bola'},{n:'Dobel',m:2,seq:.22,dmg:16,r:1.35,k:'bola'},{n:'Meriam Berat',m:1,dmg:50,r:2.7,k:'besar'}]},
 {n:'Ricochet',c:'#58c25e',tip:'Pelurunya mantul',s:[{n:'Mantul',m:1,dmg:28,r:1.6,k:'granat',b:1},{n:'Pecah',m:1,dmg:14.5,r:1.2,k:'granat',b:1,split:3},{n:'Mantul 5',m:1,dmg:17,r:1.5,k:'granat',b:4,each:1}]},
 {n:'Viper',c:'#f08a3a',tip:'Tembakan menyebar',s:[{n:'3 Roket',m:3,gap:3.4,dmg:10.5,r:1.05,k:'misil'},{n:'5 Roket',m:5,gap:3.2,dmg:8,r:1,k:'misil'},{n:'Hujan Roket',m:9,gap:2.1,dmg:8.5,r:1.1,k:'misil'}]},
 {n:'Inferno',c:'#e23b3b',tip:'Peluru lurus dan ngejar',s:[{n:'Plasma',m:1,dmg:25,r:1.5,k:'api',g:.72},{n:'Pengejar',m:1,dmg:23,r:1.5,k:'api',home:1},{n:'Semburan Api',m:6,seq:.09,gap:.7,dmg:11,r:1.3,k:'api',g:.72}]},
 {n:'Volt',c:'#ffd23a',tip:'Petir nyamber dari langit',s:[{n:'Setrum',m:1,dmg:16,r:1.3,k:'setrum',bolt:1},{n:'Dua Petir',m:1,dmg:9,r:1,k:'setrum',bolt:2},{n:'Badai Petir',m:1,dmg:12,r:1.4,k:'setrum',bolt:5}]},
 {n:'Quake',c:'#8c6bea',tip:'Jago bikin lawan jatuh',s:[{n:'Bor',m:1,dmg:24,r:1.9,dig:2,k:'bor'},{n:'Gali Dalam',m:3,seq:.3,dmg:11,r:1.45,dig:1.9,k:'bor'},{n:'Belah Bumi',m:1,dmg:36,r:3.1,dig:2.2,k:'bor'}]},
]
const cost=[100,135,200]
export const cargo=[['Biasa',''],['Dobel','Tembak dua kali'],['Obat','Darah +35'],['Pindah','Pelurunya jadi pintu pindah tempat']],cargoCost=[0,65,70,45],SSWAIT=4
const say=(s,k,i,o)=>{s.ev.push({n:++s.evn,k,i,...o});if(s.ev.length>16)s.ev.shift()}
const top=(s,x)=>{const i=col(x);return Math.abs(x)<W/2&&s.buf[i]>.12?baseOf(s.land)[i]+s.buf[i]:-99}
export const alive=s=>s.p.filter(p=>p.hp>0)
export const foes=(s,p)=>alive(s).filter(q=>q!==p&&(!s.duo||q.i%2!==p.i%2))
export const muzzle=p=>{const a=p.ang*Math.PI/180;return [p.x+p.dir*Math.cos(a)*1.05,p.y+.75+Math.sin(a)*1.05]}
function place(s){
 const n=s.p.length,slots=[];for(let j=0;j<n;j++){let x=-15.6+31.2*(j+.5)/n,k=0;while(top(s,x)<-50||top(s,x-.6)<-50||top(s,x+.6)<-50){x+=(k++%2?-1:1)*k*.3;if(k>60)break}slots.push(x)}
 const seat=s.duo?s.p.map((_,i)=>i%2?n-1-Math.floor(i/2):Math.floor(i/2)):s.p.map((_,i)=>i).sort(()=>Math.random()-.5)
 s.p.forEach((p,i)=>{p.x=slots[seat[i]];p.y=top(s,p.x);p.dir=p.x<0?1:-1})
}
export function resetMeriam(s,{land,all,duo}={}){
 const n=s.p.length;s.land=lands[land]?land:landNames[Math.floor(Math.random()*4)]
 const m=lands[s.land];s.buf=Array.from({length:N},(_,i)=>Math.max(0,m.h(X(i))));s.map=enc(s.buf)
 Object.assign(s,{ev:[],evn:0,duo:duo??(n>3&&n%2===0),all:all??n>4,phase:'pick',wait:PICK,on:[],turn:0,wind:Math.round(rng(8)),sky:[],shooter:-1,hot:false,clock:0,im:[],bolts:[]})
 place(s)
 for(const p of s.p)Object.assign(p,{hp:HP,mob:p.bot?Math.floor(Math.random()*6):(p.mob??p.i%6),ok:!!p.bot,ang:45,vy:0,fuel:0,shot:0,item:0,items:7,ss:2,delay:Math.random()*20,pw:0,ch:false,last:0,lock:false,dmgd:0,ai:{},kills:0,dx:0,held:true,out:false,angle:0})
}
function begin(s){
 const on=alive(s);s.turn++;s.phase='turn';s.wait=TURN;s.clock=0
 if(s.turn>1&&s.turn%3===1){s.wind=Math.round(rng(12));say(s,'wind',-1,{v:s.wind})}
 s.sky=s.sky.filter(c=>--c.n>0);if(s.turn>2&&s.sky.length<2&&Math.random()<.4){const k=['puyuh','api','petir'][Math.floor(Math.random()*3)];s.sky.push({k,x:+rng(8).toFixed(1),n:4});say(s,'cloud',-1,{v:k})}
 if(!s.hot&&s.t>200){s.hot=true;say(s,'hot',-1)}
 const low=Math.min(...on.map(p=>p.delay));for(const p of on)p.delay-=low
 s.on=s.all?on.map(p=>p.i):[on.reduce((a,p)=>p.delay<a.delay?p:a).i]
 for(const i of s.on){const p=s.p[i];Object.assign(p,{fuel:3.2,pw:0,ch:false,lock:false,ai:{},held:true});if(p.ss>0&&s.turn>1)p.ss--;if(p.shot===2&&p.ss>0)p.shot=0;if(!(p.items>>(p.item-1)&1))p.item=0}
 say(s,'turn',s.all?-1:s.on[0])
}
function shell(s,p,sh,ang,pw){
 const a=ang*Math.PI/180,[x,y]=muzzle({...p,ang}),v=pw*VMAX;return {type:'peluru',x,y,vx:p.dir*Math.cos(a)*v,vy:Math.sin(a)*v,i:p.i,k:sh.k,im:{dmg:sh.dmg,r:sh.r,dig:sh.dig||1,b:sh.b||0,each:sh.each||0,split:sh.split||0,g:sh.g||1,home:sh.home||0,bolt:sh.bolt||0,age:0}}
}
function fire(s,p){
 const sh=rides[p.mob].s[p.shot],times=p.item===1?2:1
 if(p.item===3)s.im.push({t:0,o:shell(s,p,{...sh,k:'pindah',dmg:0,r:.1},p.ang,p.pw)})
 else for(let j=0;j<times;j++)for(let i=0;i<sh.m;i++)s.im.push({late:sh.seq&&i>0||j>0&&!i,t:j*(.75+(sh.seq||0)*sh.m)+(sh.seq||0)*i,o:shell(s,p,sh,p.ang+(sh.gap?(i-(sh.m-1)/2)*sh.gap:0),p.pw)})
 if(p.item===2){const v=Math.min(HP-p.hp,35);p.hp+=v;say(s,'heal',p.i,{v:Math.round(v),x:p.x,y:p.y})}
 p.delay+=cost[p.shot]+cargoCost[p.item]+s.clock*4;if(p.item)p.items&=~(1<<p.item-1);if(p.shot===2)p.ss=SSWAIT
 p.last=p.pw;p.ch=false;s.shooter=p.i;say(s,'shoot',p.i,{v:p.shot,p:+p.pw.toFixed(2),x:p.x,y:p.y})
}
function hurt(s,q,v,by,x,y,direct){
 v=Math.round(v*(s.hot?1.6:1));if(v<1||q.hp<=0)return
 const own=by>=0&&s.p[by]&&(by===q.i||s.duo&&by%2===q.i%2);q.hp=Math.max(0,q.hp-v);q.hit=.45;q.by=by
 if(by>=0&&!own){s.p[by].score+=v;s.p[by].dmgd+=v}
 say(s,'hurt',q.i,{j:by,v,d:direct?1:0,x:q.x,y:q.y});if(!q.hp)die(s,q,by,own)
}
function die(s,q,by,own){
 if(q.out)return;q.out=true;q.hp=0;const killer=s.p[by];if(killer&&!own&&by!==q.i){killer.score+=25;killer.kills++}
 say(s,q.y<SINK+2?'sink':'dead',q.i,{j:by,x:q.x,y:Math.max(-2,q.y)})
}
// The crater is a shallow bowl, much smaller than the blast that hurts. The last bit of ground is hard rock and wears away slower still.
export const crater=(r,dig=1)=>[r*.78*dig**.25,r*.27*dig]
function blast(s,o){
 const {x,y}=o,m=o.im||o,r=m.r,[R,full]=crater(r,m.dig),deep=full*(s.all?.75:1),B=baseOf(s.land)
 for(let i=col(x-R);i<=col(x+R);i++){const d=X(i)-x;if(Math.abs(d)>=R||s.buf[i]<=0)continue;if(y-r>=B[i]+s.buf[i])continue;const cut=deep*Math.sqrt(1-d*d/R/R),soft=Math.max(0,s.buf[i]-ROCK);s.buf[i]=cut<=soft?s.buf[i]-cut:Math.min(s.buf[i],ROCK)-(cut-soft)*.6;if(s.buf[i]<.14)s.buf[i]=0}
 s.map=enc(s.buf)
 for(const q of alive(s)){const d=Math.hypot(q.x-x,q.y+.55-y);if(d<r+.75){const near=clamp(1-(d-.55)/(r+.2),.12,1);hurt(s,q,m.dmg*near*(d<.85?1.15:1),o.i,x,y,d<.85);q.dx=clamp((q.x-x)*1.6,-2.2,2.2)*(r>2?1.4:1);q.vy=Math.max(q.vy,1.6)}}
 say(s,'blast',o.i,{x,y,v:+r.toFixed(1),q:o.k})
}
function land(s,o,direct){
 const m=o.im
 if(o.k==='pindah'){const p=s.p[o.i];if(p.hp>0){const y=top(s,o.x);if(y>-50){say(s,'warp',p.i,{x:p.x,y:p.y});p.x=o.x;p.y=y+.4;p.vy=0}}o.dead=true;return}
 if(m.b>0&&!direct){
  if(m.each)blast(s,o)
  const l=top(s,o.x-.3),r=top(s,o.x+.3),sl=l>-50&&r>-50?clamp((r-l)/.6,-1.2,1.2):0,L=Math.hypot(1,sl),nx=-sl/L,ny=1/L,d=o.vx*nx+o.vy*ny
  o.vx=(o.vx-1.65*d*nx)*.86;o.vy=Math.max((o.vy-1.65*d*ny)*.86,4.6);o.y=Math.max(o.y,top(s,o.x))+.12;m.b--;say(s,'boing',o.i,{x:o.x,y:o.y})
  if(m.split){for(let i=0;i<m.split;i++)s.o.push({...o,im:{...m,split:0,b:0},vx:o.vx+(i-1)*2.6,vy:o.vy+(i%2)*1.2});o.dead=true}return
 }
 blast(s,o);o.dead=true
 for(let i=0;i<m.bolt;i++)s.bolts.push({t:.5+i*.26,x:o.x+(m.bolt>1?(i-(m.bolt-1)/2)*(m.bolt>2?1.7:1.5):0),i:o.i,dmg:m.bolt>2?17:18})
 if(m.zap)s.bolts.push({t:.45,x:o.x,i:o.i,dmg:14})
}
function fly(s,o,dt){
 const h=dt/3;for(let k=0;k<3&&!o.dead;k++){
  o.im.age+=h;const was=o.x
  if(o.im.home&&o.vy<0){const q=foes(s,s.p[o.i]).sort((a,b)=>Math.abs(a.x-o.x)-Math.abs(b.x-o.x))[0];if(q&&Math.abs(q.x-o.x)<7)o.vx+=clamp((q.x-o.x)*7-o.vx*1.4,-16,16)*h}
  o.vx+=s.wind*.21*h;o.vy-=G*o.im.g*h;o.x+=o.vx*h;o.y+=o.vy*h
  for(const c of s.sky)if((was-c.x)*(o.x-c.x)<=0&&!(o.im.c===c.k)&&o.k!=='pindah'){o.im.c=c.k;if(c.k==='puyuh'){o.vx*=.72;o.vy=Math.abs(o.vy)*.6+6.5}if(c.k==='api'){o.im.dmg*=1.5;o.im.r*=1.15;o.hot=1}if(c.k==='petir')o.im.zap=1;say(s,'cross',o.i,{v:c.k,x:o.x,y:o.y})}
  if(o.y<SINK||Math.abs(o.x)>W/2+8){o.dead=true;say(s,'plop',o.i,{x:o.x,y:SINK});break}
  const q=o.k==='pindah'?null:alive(s).find(q=>(q.i!==o.i||o.im.age>.35)&&Math.hypot(q.x-o.x,q.y+.55-o.y)<.78);if(q){land(s,o,true);break}
  const i=col(o.x),b=baseOf(s.land)[i];if(Math.abs(o.x)<W/2&&s.buf[i]>.12&&o.y<=b+s.buf[i]&&o.y>=b-.15)land(s,o,false)
 }
}
// A computer player tries shots in its head, then aims with a little human error.
function plan(s,p){
 const targets=foes(s,p);if(!targets.length)return
 let best=null;const shot=p.ss<=0&&Math.random()<.75?2:Math.random()<.45?1:0,g=rides[p.mob].s[shot].g||1
 for(let k=0;k<90;k++){
  const q=targets[k%targets.length],dir=q.x>p.x?1:-1,ang=20+Math.random()*62,pw=.25+Math.random()*.75
  let [x,y]=muzzle({...p,dir,ang});let vx=dir*Math.cos(ang*Math.PI/180)*pw*VMAX,vy=Math.sin(ang*Math.PI/180)*pw*VMAX,e=99
  for(let i=0;i<110;i++){const h=.04;vx+=s.wind*.21*h;vy-=G*g*h;x+=vx*h;y+=vy*h;for(const f of targets)e=Math.min(e,Math.hypot(f.x-x,f.y+.5-y));if(e<.5||y<SINK||Math.abs(x)<W/2&&s.buf[col(x)]>.12&&y<top(s,x)&&y>baseOf(s.land)[col(x)])break}
  if(targets.length<alive(s).length-1&&Math.abs(x-p.x)<2.5)e+=4;if(!best||e<best.e)best={e,dir,ang,pw}
 }
 const err=s.all?1.4:1;p.ai={...best,ang:clamp(best.ang+rng(3.8)*err,8,88),pw:clamp(best.pw+rng(.055)*err,.1,1),shot,item:p.hp<50&&p.items&2?2:p.items&1&&Math.random()<.18&&shot<2?1:0,t:.5+Math.random()*.6}
}
function bot(s,p,dt){
 const A=p.ai;if(A.pw==null){plan(s,p);return {}}
 if((A.t-=dt)>0)return {}
 const u={x:0,z:0};p.dir=A.dir;p.shot=A.shot;p.item=A.item;const d=A.ang-p.ang;if(Math.abs(d)>1.2){u.z=-Math.sign(d);return u}p.ang=A.ang;u.a=p.pw<A.pw;return u
}
export function stepMeriam(s,dt,inputs){
 s.left=Math.max(s.practice?CAP:1,CAP-s.t);s.wait-=dt;s.clock+=dt
 for(const p of s.p){p.hit-=dt;p.flash-=dt;p.cd-=dt}
 const read=p=>p.bot?bot(s,p,dt):inputs[p.id]||{}
 // Everyone may choose a ride at the same time.
 if(s.phase==='pick'){
  for(const p of s.p){if(p.bot)continue;const u=inputs[p.id]||{},x=u.x||0;if(u.goLeft||u.goRight||Math.abs(x)>.5&&!p.held||u.s1){if(!p.ok){p.mob=(p.mob+(x<0||u.goLeft?5:1))%6;say(s,'swap',p.i,{x:p.x,y:p.y})}}p.held=Math.abs(x)>.5;if((u.tap||u.jump)&&!p.ok&&s.wait<PICK-.4){p.ok=true;say(s,'ok',p.i,{x:p.x,y:p.y})}}
  if(s.wait<=0||s.p.every(p=>p.ok)&&s.wait<PICK-1.2){begin(s)}
 }
 else if(s.phase==='turn'){
  for(const i of s.on){
   const p=s.p[i];if(p.lock||p.hp<=0)continue
   const u=read(p),x=u.x||0,z=u.z||0;if(u.swing)u.swing=null
   if(!p.ch){
    if(Math.abs(x)>.35&&!p.bot){p.dir=Math.sign(x);if(p.fuel>0){const nx=clamp(p.x+x*2.4*dt,-W/2+.4,W/2-.4),y=top(s,nx),step=y-p.y;if(!(step>.55)&&!(y>-50&&step/Math.max(.02,Math.abs(nx-p.x))>2.6)){p.x=nx;p.fuel=Math.max(0,p.fuel-Math.abs(x)*2.4*dt)}}}
    p.run=Math.abs(x)>.35&&p.fuel>0
    if(u.s1){let k=(p.shot+1)%3;if(k===2&&p.ss>0)k=0;p.shot=k;say(s,'mode',i,{v:k})}
    if(u.s2){let k=p.item;do k=(k+1)%4;while(k&&!(p.items>>(k-1)&1));p.item=k;say(s,'mode',i,{v:k+3})}
   }
   if(u.rod!=null&&u.assist&&!z)p.ang+=clamp(6+u.rod*82-p.ang,-150*dt,150*dt);else p.ang=clamp(p.ang-z*(p.bot?95:Math.abs(z)>.9&&p.zt>.35?62:26)*dt,4,88)
   p.zt=Math.abs(z)>.2?(p.zt||0)+dt:0
   // The button must be let go once after the turn begins, so an old press never fires.
   const press=!!u.a||!!u.tap;if(p.held&&!press&&!p.bot)p.held=false
   if(p.bot||!p.held){if(press){if(!p.ch){p.ch=true;p.pw=.03;say(s,'charge',i)}p.pw=Math.min(1,p.pw+dt*.56)}if(p.ch&&(!press||p.pw>=1)&&p.pw>.06){p.lock=true;p.ch=false;if(!s.all)fire(s,p)}}
  }
  const wait=s.on.filter(i=>!s.p[i].lock&&s.p[i].hp>0)
  if(s.wait<=0&&!wait.some(i=>s.p[i].ch))for(const i of wait){s.p[i].lock=true;s.p[i].pw=0;s.p[i].delay+=60;say(s,'late',i,{x:s.p[i].x,y:s.p[i].y})}
  if(s.on.every(i=>s.p[i].lock||s.p[i].hp<=0)){if(s.all)for(const i of s.on)if(s.p[i].hp>0&&s.p[i].pw>0)fire(s,s.p[i]);s.phase='fly';s.wait=.55;for(const p of s.p)p.run=false}
 }
 else if(s.phase==='fly'){
  for(const q of s.im){q.t-=dt;if(q.t<=0){s.o.push(q.o);q.dead=true;if(q.late)say(s,'spit',q.o.i)}}s.im=s.im.filter(q=>!q.dead)
  for(const o of [...s.o])fly(s,o,dt);s.o=s.o.filter(o=>!o.dead)
  for(const b of s.bolts){b.t-=dt;if(b.t<=0){b.dead=true;const y=Math.max(top(s,b.x),-3);say(s,'bolt',b.i,{x:b.x,y});blast(s,{x:b.x,y,r:1.05,dmg:b.dmg,i:b.i,k:'setrum'})}}s.bolts=s.bolts.filter(b=>!b.dead)
  if(s.o.length||s.im.length||s.bolts.length||s.p.some(p=>p.hp>0&&p.fly))s.wait=.7
  else if(s.wait<=0){
   const on=alive(s),sides=new Set(on.map(p=>s.duo?p.i%2:p.i))
   if(s.practice){for(const p of s.p)if(p.hp<=0){p.hp=HP;p.out=false;p.x=rng(14);let k=0;while(top(s,p.x)<-50&&k++<60)p.x=rng(16);p.y=top(s,p.x)+5;p.vy=0}for(const p of s.p){p.items=7;p.ss=Math.min(p.ss,1)}if(s.buf.reduce((a,v)=>a+(v>0),0)<70){s.buf=Array.from({length:N},(_,i)=>Math.max(0,lands[s.land].h(X(i))));s.map=enc(s.buf)}begin(s)}
   else if(sides.size<2){s.phase='over';s.wait=3.6;for(const p of s.p)if(on.some(q=>s.duo?q.i%2===p.i%2:q===p)){p.score+=40;p.joy=1}say(s,'win',on[0]?on[0].i:-1)}
   else begin(s)
  }
 }
 else if(s.phase==='over'&&s.wait<=0){s.left=0;return}
 if(s.t>=CAP&&!s.practice)s.left=0
 // Bodies rest on the land, or not.
 for(const p of s.p){
  if(p.out&&p.y<SINK-3)continue
  if(p.dx){p.x=clamp(p.x+p.dx*dt,-W/2-1,W/2+1);p.dx*=Math.exp(-4*dt);if(Math.abs(p.dx)<.05)p.dx=0}
  const y=Math.max(top(s,p.x),(top(s,p.x-.25)+top(s,p.x+.25))/2)
  if(p.y>y+.02||y<-50||p.vy>0){p.vy-=16*dt;p.y+=p.vy*dt;p.fly=true;if(p.y<=y){p.y=y;p.vy=0;p.fly=false}}else{p.y=y;p.fly=false;p.vy=0}
  if(p.y<SINK&&p.hp>0){const by=p.by>=0&&p.by!==p.i?p.by:s.shooter;p.fly=false;die(s,p,by,by===p.i||s.duo&&by%2===p.i%2)}
 }
}
