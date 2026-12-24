export const games=[
['Battle Arena','Dorong rival keluar dari pulau. Dekati lalu pukul.','Pukul','💥','ff765c'],
['Crazy Race','Lari otomatis. Geser kiri atau kanan untuk menghindar. Lompat melewati palang.','Lompat','🏁','ffbd39'],
['Bomb Party','Dekati lawan dan oper sebelum meledak. Setiap detik tanpa bom memberi poin.','Oper','💣','b198ff'],
['Monster Survival','Bidik otomatis ke monster terdekat. Tembak dan hindari serbuan.','Tembak','👾','65db9d'],
['Treasure Rush','Rebut kristal emas sebelum lawan. Gunakan dash untuk melesat.','Dash','💎','53d9fa'],
['Kitchen Chaos','Kerja tim! Ambil bahan sesuai pesanan di kiri, masak di tengah, sajikan di kanan.','Proses','🍳','ff907b'],
['Mini Futsal','Biru serang ke kanan, merah ke kiri. Dekati bola dan tendang ke gawang.','Tendang','⚽','68db90'],
['Beach Volley','Jaga area tim. Dekati bayangan bola dan smes saat bola turun.','Smes','🏐','ffb855'],
['Pocket Tennis','Ayun ke kiri atau kanan untuk membidik. Pukul sebelum pantulan kedua.','Pukul','🎾','c5ec62'],
['Hoop Shot','Pindah ke titik tembak bercahaya. Tembak saat indikator hijau.','Lempar','🏀','ff8451'],
['Neon Bowling','Geser kiri atau kanan lalu lempar saat panah mengarah ke pin.','Lempar','🎳','be98ff']
]
export const colors=['#128cff','#ff516b','#8c57ec','#ff9e12','#0ab79b','#db429f','#4956bc','#8c671a']
export const limit=g=>g<=6?8:4
const clamp=(x,l,h)=>Math.min(h,Math.max(l,x)),dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z),rng=n=>(Math.random()*2-1)*n
const ring=(i,n,r)=>({x:r*Math.cos(i*6.283/n),z:r*Math.sin(i*6.283/n)})
function closest(p,arr){return arr.reduce((a,b)=>!a||dist(p,b)<dist(p,a)?b:a,null)}
const side=i=>i%2?1:-1
export function start(g,people){
 const n=people.length,s={g,t:0,left:45,p:[],o:[],fx:[],team:[0,0],fuse:6,bomb:0,order:0,next:0,ball:null}
 people.forEach((u,i)=>{
 const p={...u,...ring(i,n,3.4),i,y:0,vx:0,vz:0,angle:Math.PI,run:false,score:0,hp:3,cd:0,flash:0,stun:0,carry:0,action:0,power:.55,lefty:false,motion:false,progress:0,aim:0,hit:0}
 if(g===1)Object.assign(p,{angle:0,x:(i-(n-1)/2)*2,z:3})
 if(g===5)Object.assign(p,{x:-3,z:(i-(n-1)/2)*Math.min(1.5,8/n)})
 if(g>=6)Object.assign(p,{x:side(i)*4,z:(Math.floor(i/2)-(Math.ceil(n/2)-1)/2)*2.4})
 if(g===8)Object.assign(p,{angle:side(i)*Math.PI/2,x:side(i)*5.4,z:n>2?(i<2?-2:2):0})
 if(g===9)Object.assign(p,{x:(i-(n-1)/2)*3,z:2})
 if(g===10)Object.assign(p,{angle:0,x:lane(i,n),z:4})
 s.p.push(p)
 })
 if(g===4)for(let i=0;i<12;i++)s.o.push(gem())
 if(g===5)s.order=Math.floor(Math.random()*3)
 if(g>=6&&g<=8)serve(s,1)
 if(g===9)for(let i=0;i<n;i++)s.o.push({type:'spot',i,x:s.p[i].x,z:1})
 if(g===10)s.p.forEach(p=>rack(s,p))
 return s
}
function gem(){return {type:'gem',x:rng(7),z:rng(4.6)}}
export const lane=(i,n)=>(i-(n-1)/2)*4
function rack(s,p){
 for(let j=0;j<3;j++)for(let k=0;k<=j;k++)s.o.push({type:'pin',i:p.i,x:lane(p.i,s.p.length)+(k-j/2)*.81,z:-2.5-j*.85})
}
function serve(s,d){
 s.ball={type:'ball',x:0,z:0,y:s.g===6?.42:3,vx:s.g===6?0:d*4.5,vz:rng(2),vy:1,bounce:0,lock:.3}
}
function fx(s,p,c){s.fx.push({x:p.x,z:p.z,c,t:.36})}
function bot(s,p){
 let {g,ball:b,o,p:ps,t}=s,q=closest(p,ps.filter(a=>a!==p&&a.stun<=0))||p,act=true,x=q.x,z=q.z
 if(g===0)act=dist(p,q)<1.55
 if(g===1){const near=closest(p,o.filter(a=>a.z<p.z&&a.z>p.z-4&&Math.abs(a.x-p.x)<1.45));x=clamp((p.i-1)*2+Math.sin(t)*2,-6,6);z=p.z;act=near&&near.z>p.z-2.1}
 if(g===2){if(p.i===s.bomb)act=dist(p,q)<2;else{x=-ps[s.bomb].x*.7+Math.sin(t+p.i)*2;z=-ps[s.bomb].z*.7+Math.cos(t)*2}}
 if(g===3){let a=closest(p,o.filter(e=>e.type==='mob'));x=a?-a.x*.55:0;z=a?-a.z*.55:0}
 if(g===4){let a=closest(p,o);if(a){x=a.x;z=a.z}}
 if(g===5){if(p.carry===4&&p.progress!==s.order)p.carry=0;x=p.carry===4?6:p.carry?0:-6;z=p.carry?0:(s.order-1)*3}
 if(g===6){x=b.x+side(p.i)*.45;z=b.z;act=dist(p,b)<1.45}
 if(g===7){x=b.vx*side(p.i)>0?clamp(b.x+b.vx*.27,-7,7):side(p.i)*4;z=b.z+b.vz*.25;act=dist(p,b)<1.75&&b.y<2.15&&b.vy<0&&Math.sin(t*1.71+p.i)>.0}
 if(g===9){let a=o.find(e=>e.type==='spot'&&e.i===p.i);x=a.x;z=a.z;act=Math.abs(p.aim)<.16}
 if(g===10){x=lane(p.i,ps.length);z=4;act=Math.abs(p.aim)<.22}
 if(g===8){
  x=side(p.i)*5.45
  z=b.vx*side(p.i)>0?b.z+b.vz*.2:Math.sin(t)*1.7
  act=b.vx*side(p.i)>0&&dist(p,b)<1.45&&b.y<2.5&&Math.sin(t*1.9+p.i)>-.75
 }
 return {x:(x-p.x)*2,z:(z-p.z)*2,a:act&&Math.random()<.42}
}
export function step(s,dt,inputs){
 const {g,p:ps,ball:b}=s,n=ps.length
 s.t+=dt;const t=s.t;s.left=Math.max(0,45-s.t);s.next-=dt
 for(let f of s.fx)f.t-=dt;s.fx=s.fx.filter(f=>f.t>0)
 if(g===1&&s.next<=0){s.next=.93;let gap=rng(5);for(let x=-7;x<=7;x+=2)if(Math.abs(x-gap)>1.8)s.o.push({type:'bar',x,z:-6})}
 if(g===3&&s.next<=0){s.next=.8/(1+s.t*.025);s.o.push({type:'mob',x:rng(7),z:Math.sign(rng(1))*5.45})}
 if(g===2&&(s.fuse-=dt)<=0){let p=ps[s.bomb];p.score=Math.max(0,p.score-4);p.stun=1;fx(s,p,'#ff381d');s.bomb=(s.bomb+1)%n;s.fuse=6}
 if(b)b.lock-=dt
 for(let p of ps){
  let i=p.i,sd=side(i);p.action=Math.max(0,p.action-dt);p.cd-=dt;p.flash-=dt;p.stun-=dt;p.hit-=dt;p.aim=Math.sin(s.t*3.7+i)
  const u=p.bot?bot(s,p):inputs[p.id]||{}
  let x=u.x||0,z=g===1||g===10?0:u.z||0
  // The TV looks down +X. A mirrored guest on the far team looks down -X.
  const view=g===8&&u.pov&&sd===1?-1:1,aimSide=x*view
  if(g===8&&!p.bot)[x,z]=[-z*view,aimSide]
  if(g>=6&&g<=9&&u.assist&&!x&&!z){
   let tx,tz
   if(g===6){tx=b.x+sd*.85;tz=b.z+(Math.floor(i/2)-(Math.ceil(n/2)-1)/2)*.77}
   if(g===7){tx=sd*4.9;tz=b.z+b.vz*.21+(n>2?(i<2?-.55:.55):0)}
   if(g===8){
    const incoming=b.vx*sd>0
    tx=sd*5.35
    tz=incoming?clamp(b.z+b.vz*.26,-4.9,4.9):0
    if(n>2)tz=i<2?Math.min(-.42,tz):Math.max(.42,tz)
   }
   if(g===9){const spot=s.o.find(a=>a.type==='spot'&&a.i===i);tx=spot.x;tz=spot.z}
   x=(tx-p.x)*2.7;z=(tz-p.z)*3
  }
  let d=Math.max(1,Math.hypot(x,z));x/=d;z/=d
  if(p.stun>0){p.run=false;continue}
  if(g===6&&Math.abs(b.z)>4.94&&Math.abs(b.vz)<.3)b.vz=-Math.sign(b.z)*1.5
  p.run=!!(Math.abs(x)+Math.abs(z)>.1||g===1)
  if(p.run)p.angle=Math.atan2(-x,g===1?1:-z)
  if(g===7||g===8||g===6&&p.action)p.angle=sd*1.57
  if(!p.action)p.lefty=!!u.left
  if(g===9)p.angle=Math.atan2(p.x,p.z+4)
  p.x+=(x*5.9+p.vx)*dt;p.z+=(z*5.9+p.vz)*dt
  p.vx*=Math.exp(-3.7*dt);p.vz*=Math.exp(-3.7*dt)
  if(g===0&&Math.hypot(p.x,p.z)>5.65){
   fx(s,p,'#fff');if(p.by!=null)ps[p.by].score+=2;else p.score=Math.max(0,p.score-1)
   Object.assign(p,{...ring(i,n,1.7),vx:0,vz:0,stun:.65,by:null});continue
  }
  if(g!==0){p.x=clamp(p.x,-7.55,7.55);p.z=clamp(p.z,-5,5)}
  if(g===7||g===8)p.x=sd*clamp(p.x*sd,.6,7.5)
  if(g===10){let m=lane(i,n);p.x=clamp(p.x,m-1.32,m+1.32);p.angle=0}
  if(g===1){p.y=Math.max(0,Math.sin((.69-p.cd)*4.55)*1.8)*(p.cd>0?1:0);p.score+=dt*6}
  if(g===2&&s.bomb!==i)p.score+=dt
  if(g===4){for(let a of s.o)if(dist(p,a)<.88){p.score++;fx(s,a,'#fff377');Object.assign(a,gem())}}
  const swing=g>=6&&u.swing
  if(swing)u.swing=null
  if(g===8){
   if(u.a||swing){
    const aim=swing?swing.curve*(swing.pov&&sd===1?-1:1):p.bot?Math.sin(t*3)*.89:aimSide
    if(p.cd<=0){
     p.power=swing?swing.power:p.bot?.42+Math.abs(Math.sin(t))*.38:.55
     p.shot=clamp(aim,-1,1);p.motion=!!swing;p.lefty=!!(swing?swing.left:u.left)
     p.span=.59-.22*p.power;p.action=p.span;p.cd=.33;p.window=.14
    }
   }
   // A small timing window lets an early stroke connect as the ball arrives.
   if(p.window>0){
    p.window-=dt
    if(dist(p,b)<2.05&&b.lock<=0&&b.vx*sd>0&&b.y<2.88&&sd*(b.x-p.x)<1.15){
     p.window=0
     const target=clamp(b.z*.18+p.shot*4.75,-4.78,4.78)
     const speed=6.65+7.95*p.power
     const flight=clamp(Math.abs(-sd*(4.65+p.power*1.9)-b.x)/speed,.53,1.8)
     b.vx=-sd*speed;b.vz=(target-b.z)/flight;b.y=1.33
     b.vy=Math.max(.95,4.5*flight-(b.y-.32)/flight)
     b.bounce=0;b.striker=i;b.lock=.26;b.drive=p.power
     b.rally=(b.rally||0)+1;s.lastHit={i,aim:p.shot,power:p.power,time:t,rally:b.rally}
     fx(s,b,p.power>.78?'#ffac36':'#d4ffff')
    }
   }
   continue
  }
  if(!(u.a||swing)||p.cd>0)continue
  const power=swing?swing.power:.55,curve=swing?swing.curve:0
  if(swing)fx(s,p,'#fff081')
  let q=closest(p,ps.filter(a=>a!==p&&a.stun<=0))
  p.cd=.33;p.flash=.2
  if(g>=6){
   if(g===10&&s.o.some(a=>a.type==='bowl'&&a.i===i))continue
   p.power=power;p.motion=!!swing;p.lefty=swing?!!swing.left:!!u.left
   p.span=.61-.25*power;p.action=p.span;p.cd=Math.max(.32,p.span*.68)
   if(g===6)p.angle=sd*1.57
  }
  if(g===0){p.cd=.48;fx(s,p,colors[i]);if(q&&dist(p,q)<2.25){p.angle=Math.atan2(p.x-q.x,p.z-q.z);const l=Math.max(.01,dist(p,q));q.vx=(q.x-p.x)/l*17;q.vz=(q.z-p.z)/l*17;q.by=i;q.hit=.23;q.stun=.13;p.score++}}
  if(g===1)p.cd=.69
  if(g===2&&i===s.bomb&&q&&dist(p,q)<2.35){s.bomb=q.i;q.cd=.82;p.score+=2;fx(s,q,'#fa0')}
  if(g===3){const a=closest(p,s.o.filter(a=>a.type==='mob'));if(a){let d=dist(a,p)||1;s.o.push({type:'shot',x:p.x,z:p.z,vx:(a.x-p.x)/d*15,vz:(a.z-p.z)/d*15,i});p.cd=.26}}
  if(g===4){p.vx=-Math.sin(p.angle)*12;p.vz=-Math.cos(p.angle)*12;p.cd=1.2;fx(s,p,colors[i])}
  if(g===5){
   if(p.x<-4.4){p.carry=clamp(Math.round(p.z/3),-1,1)+2}
   else if(dist(p,{x:0,z:0})<1.85&&p.carry){if(p.carry===s.order+1){p.carry=4;p.progress=s.order}else if(p.carry!==4)p.carry=0}
   else if(dist(p,{x:6,z:0})<1.9&&p.carry===4){if(p.progress===s.order){p.score+=5;s.order=(s.order+1+Math.floor(Math.random()*2))%3;fx(s,p,'#66ffa1')}p.carry=0}
  }
  if(g===6&&dist(p,b)<1.95&&b.lock<=0){b.vx=-sd*(7.5+power*13);b.vz=clamp(-b.z*1.55+z*4+curve*3,-8,8);b.striker=i;b.lock=.24;fx(s,b,'white')}
  if(g===7&&dist(p,b)<2.1&&b.y<2.8&&b.lock<=0&&b.vx*sd>0){
   b.vx=-sd*(4.65+power*4.2);b.vz=clamp(z*3.5-b.z*.85+curve*3,-4,4);b.y=1.45;b.vy=8.45-power*3.4;b.bounce=0;b.striker=i;b.lock=.26;fx(s,b,'white')
  }
  if(g===9){
   let a=s.o.find(a=>a.type==='spot'&&a.i===i)
   if(dist(p,a)<1.05){let good=swing?Math.abs(p.aim)<.19+power*.65:Math.abs(p.aim)<.28;p.cd=.85;s.o.push({type:'hoop',x:p.x,z:p.z,ox:p.x,oz:p.z,i,good,miss:good?0:Math.sign(p.aim)*1.75,force:power,t:0});if(good){a.x=rng(6);a.z=2+rng(2.5)}}
  }
  if(g===10&& !s.o.some(a=>a.type==='bowl'&&a.i===i)){s.o.push({type:'bowl',x:p.x,z:3.6,i,vx:swing?curve*1.9+p.aim*.65:p.aim*2.6,speed:4.8+power*8,radius:.55+.42*power});p.cd=1.32}
 }
 if(g===1){for(let a of s.o){a.z+=dt*(6+s.t*.065);for(let p of ps)if(p.stun<=0)if(Math.abs(a.x-p.x)<1.37&&Math.abs(a.z-p.z)<.55&&p.y<.68){p.stun=.5;p.score=Math.max(0,p.score-6);p.hit=.38}}s.o=s.o.filter(a=>a.z<6)}
 if(g===3){
 for(let a of s.o){
 if(a.type==='mob'){let p=closest(a,ps),d=dist(a,p)||1,k=(1.55+s.t*.034)*dt/d;a.x+=(p.x-a.x)*k;a.z+=(p.z-a.z)*k;if(d<.88&&!a.dead){a.dead=true;p.hp--;p.hit=.38;if(!p.hp){p.stun=1.3;p.hp=3;p.score-=3}}}
 else{a.x+=a.vx*dt;a.z+=a.vz*dt;let q=closest(a,s.o.filter(b=>b.type==='mob'&&!b.dead));if(q&&dist(a,q)<.76){q.dead=a.dead=true;ps[a.i].score+=2;fx(s,q,'#cafa51')}}
 }s.o=s.o.filter(a=>!a.dead&&Math.abs(a.x)<10&&Math.abs(a.z)<7)}
 if(g===6){
 for(let p of ps)if(!inputs[p.id]?.assist&&dist(p,b)<.98&&b.lock<=0){b.vx=(b.x-p.x)*6;b.vz=(b.z-p.z)*6}
 b.vx*=Math.exp(-.58*dt);b.vz*=Math.exp(-.58*dt)
 }
 if(b){
 b.x+=dt*b.vx;b.z+=dt*b.vz
 if(Math.abs(b.z)>5.1){b.z=clamp(b.z,-5.1,5.1);b.vz*=-1}
 if(g!==6){b.vy-=dt*9;b.y+=b.vy*dt;if(b.y<.32){b.y=.32;b.vy=g===8?3.8:4.7;b.bounce++}}
 if(g===6&&Math.abs(b.x)>7.7&&Math.abs(b.z)>2){b.vx*=-1;b.x=clamp(b.x,-7.7,7.7)}
 if(Math.abs(b.x)>7.9||b.bounce>=(g===7?1:2)){let w=b.x>0?0:1;s.team[w]++;fx(s,b,colors[w]);serve(s,b.x>0?-1:1);if(g===6){ps.forEach(p=>{p.x=side(p.i)*4;p.z=(Math.floor(p.i/2)-(Math.ceil(n/2)-1)/2)*2.4});s.ball.vx=b.x>0?2:-2}}
 ps.forEach(p=>p.score=s.team[p.i%2])
 }
 if(g===9||g===10){
 for(let a of [...s.o]){
 if(a.type==='hoop'){a.t+=dt*(.91+.78*a.force);a.x=a.ox*(1-a.t)+a.miss*a.t;a.z=a.oz*(1-a.t)-4*a.t;a.y=1+a.t*1.5+Math.sin(a.t*Math.PI)*(2.1+1.65*a.force);if(a.t>=1){a.dead=true;if(a.good){ps[a.i].score+=3;fx(s,a,'#ffff33')}}}
 if(a.type==='bowl'){a.z-=dt*a.speed;a.x+=a.vx*dt;for(let pin of s.o)if(pin.type==='pin'&&pin.i===a.i&&!pin.dead&&dist(a,pin)<a.radius){pin.dead=true;ps[a.i].score++;fx(s,pin,'white')}
 if(a.z<-5.55){s.o=s.o.filter(q=>q.i!==a.i);rack(s,ps[a.i])}}
 }s.o=s.o.filter(a=>!a.dead)}
}

