// Mini Futsal: a pause after every goal, a ball that can fly, and boxes with one-shot tricks (jurus).
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rng=n=>(Math.random()*2-1)*n,side=i=>i%2?1:-1
export const TIME=100,GOAL=2.8,READY=2.6
// key: name, what it does. Order is the order of the pictures.
export const jurus={
 raksasa:['Badan Raksasa','Badanmu jadi besar, lawan yang ketabrak mental'],
 kecil:['Lawan Kecil','Semua lawan menciut, larinya pelan'],
 pisang:['Kulit Pisang','Tebar 3 kulit pisang di lapangan'],
 api:['Bola Api','Tendangan berikutnya tidak bisa ditangkis'],
 pagar:['Pagar Gawang','Bola menggelinding mental, bola melayang tetap masuk'],
 es:['Es Batu','Dua lawan terdekat beku'],
 kilat:['Sepatu Kilat','Satu tim lari lebih kencang'],
 magnet:['Kaki Magnet','Bola nempel di kakimu'],
 angin:['Angin Ribut','Lawan dan bola terdorong ke gawang mereka'],
}
export const kinds=Object.keys(jurus)
const say=(s,k,i,o)=>{s.ev.push({n:++s.evn,k,i,...o});if(s.ev.length>12)s.ev.shift()}
const post=(p,n)=>[side(p.i)*4,(Math.floor(p.i/2)-(Math.ceil(n/2)-1)/2)*2.4]
const put=s=>{s.ball={type:'ball',x:0,z:0,y:.42,vx:0,vy:0,vz:0,lock:0,fire:0,striker:-1}}
export function resetFutsal(s){
 Object.assign(s,{ev:[],evn:0,phase:'play',wait:0,held:0,own:-1,free:0,kp:[0,1].map(()=>({z:0,y:0,s:1,t:0})),fence:[0,0],drop:3,last:'',gold:false})
 put(s)
 for(const p of s.p)Object.assign(p,{jr:'',sz:1,big:0,tiny:0,fast:0,mag:0,hot:false,ice:0,slip:0,joy:0,kicks:0,goals:0,angle:-side(p.i)*Math.PI/2,ai:{}})
}
const sizeOf=p=>p.big>0?1.65:p.tiny>0?.58:1
const near=(p,b)=>Math.hypot(p.x-b.x,p.z-b.z)
// Blue (even seats) attacks towards +x.
function use(s,p){
 const k=p.jr;if(!k||s.phase!=='play')return;p.jr=''
 const foes=s.p.filter(q=>q.i%2!==p.i%2),d=-side(p.i)
 if(k==='raksasa'){p.big=8;p.tiny=0}
 if(k==='kecil')for(const q of foes){q.tiny=7;q.big=0}
 if(k==='pisang')for(let i=0;i<3;i++)s.o.push({type:'pisang',x:clamp(p.x+d*(1.3+i*.9)+rng(.5),-6.9,6.9),z:clamp(p.z+(i-1)*1.35+rng(.4),-4.6,4.6),t:.35})
 if(k==='api')p.hot=true
 if(k==='pagar')s.fence[p.i%2]=13
 if(k==='es')foes.sort((a,b)=>near(p,a)-near(p,b)).slice(0,2).forEach(q=>{q.ice=2.3;q.vx=q.vz=0;say(s,'ice',q.i,{x:q.x,z:q.z})})
 if(k==='kilat')for(const q of s.p)if(q.i%2===p.i%2)q.fast=6
 if(k==='magnet')p.mag=5
 if(k==='angin'){for(const q of foes){q.vx+=d*15;q.vz+=rng(3);q.stun=Math.max(q.stun,.35)}s.ball.vx=clamp(s.ball.vx+d*10,-15,15);s.ball.vy=Math.max(s.ball.vy,2.4)}
 say(s,'jurus',p.i,{v:kinds.indexOf(k),x:p.x,z:p.z})
}
function kick(s,p,power,aim,chip){
 const b=s.ball,d=-side(p.i),far=8-d*b.x,hot=p.hot
 let v=hot?19:chip?6.2+power*3.6:7.5+power*12
 const T=far/v,wild=(.3+far*.15)*(p.bot?1.2:1),goal=clamp(aim*1.7+rng(Math.abs(aim)<.2?wild:wild*.6),-3.4,3.4)
 b.vx=d*v;b.vz=clamp((goal-b.z)/T,-9,9);b.vy=hot?1.2:chip?Math.max(5.4,4.5*T+1.1):power>.68?2.6:.7
 b.y=Math.max(b.y,.44);b.striker=p.i;b.lock=.24;b.fire=hot?2.6:0;p.hot=false;p.mag=0;p.kicks++;p.power=power
 say(s,hot?'fire':chip?'chip':'kick',p.i,{v:+power.toFixed(2),x:b.x,z:b.z})
}
function bot(s,p,dt){
 const b=s.ball,A=p.ai,d=-side(p.i),mates=s.p.filter(q=>q.i%2===p.i%2&&!(q.slip>0||q.ice>0)),lead=mates.reduce((a,q)=>!a||near(q,b)<near(a,b)?q:a,null)
 let x,z;const u={x:0,z:0}
 A.t=(A.t??Math.random())-dt
 const box=p.jr?null:s.o.filter(o=>o.type==='kotak').sort((a,c)=>near(p,a)-near(p,c))[0]
 if(p===lead||s.p.length<=2){x=b.x+b.vx*.12-d*.55;z=b.z+b.vz*.12+(d*(b.x-p.x)<0?(p.z>b.z?.9:-.9):0)}
 else{const slot=mates.indexOf(p);if(slot%2===0){x=-d*6.4;z=clamp(b.z*.4,-1.5,1.5)}else{x=clamp(b.x-d*2.2,-6,6);z=b.z>0?-2.2:2.2}}
 if(box&&near(p,box)<(p===lead?1.7:4.5)){x=box.x;z=box.z}
 u.x=(x-p.x)*2.2;u.z=(z-p.z)*2.2
 if(A.t<=0){
  A.t=.16+Math.random()*.2
  const shut=s.fence[1-p.i%2]>0,block=s.p.some(q=>q.i%2!==p.i%2&&d*(q.x-p.x)>0&&d*(q.x-p.x)<2.4&&Math.abs(q.z-p.z)<.8)
  if(near(p,b)<1.5*p.sz&&d*(b.x-p.x)>-.5){const chip=(shut||block&&Math.random()<.4)&&!p.hot;u.kick=[.25+Math.random()*.5,rng(1),chip];A.t=.7+Math.random()*.6}
  const k=p.jr,mine=d*b.x<0;if(k&&Math.random()<({api:near(p,b)<2.4?.7:0,magnet:near(p,b)<1.6?.7:0,pagar:mine?.5:.05,angin:mine?.4:.12,es:.15,raksasa:.15,kecil:.15,kilat:.15,pisang:.15}[k]))u.s1=true
 }
 return u
}
export function stepFutsal(s,dt,inputs){
 const b=s.ball,ps=s.p,n=ps.length
 if(s.phase!=='play')s.held+=dt
 const left=TIME-(s.t-s.held);s.left=s.practice?TIME:Math.max(0,left)
 // A draw goes on until the next goal, for thirty seconds at most.
 if(!s.left&&s.phase==='play'&&s.team[0]===s.team[1]&&!s.gold){s.gold=true;s.held+=30;s.left=30;say(s,'gold',-1)}
 b.lock-=dt;b.fire=Math.max(0,b.fire-dt);s.fence=s.fence.map(v=>Math.max(0,s.phase==='play'?v-dt:v));s.free-=dt
 if(s.phase==='goal'&&(s.wait-=dt)<=0){
  if(s.gold){s.left=0;return}
  s.phase='ready';s.wait=READY;put(s);s.o=s.o.filter(o=>o.type==='kotak');for(const p of ps)Object.assign(p,{joy:0,slip:0,ice:0,stun:0,vx:0,vz:0})
 }
 else if(s.phase==='ready'&&(s.wait-=dt)<=0){s.phase='play';s.free=1.6;say(s,'start',-1)}
 if(s.phase==='play'){
  if((s.drop-=dt)<=0){s.drop=(s.practice?2.5:3.6)+Math.random()*2.4;if(s.o.filter(o=>o.type==='kotak').length<3){const o={type:'kotak',x:rng(5.6),z:rng(4.1)};s.o.push(o);say(s,'box',-1,{x:o.x,z:o.z})}}
 }
 for(const o of s.o)if(o.t>0)o.t-=dt
 for(const p of ps){
  const sd=side(p.i),live=s.phase==='play'
  p.action=Math.max(0,p.action-dt);p.cd-=dt;p.flash-=dt;p.stun-=dt;p.hit-=dt;for(const k of ['big','tiny','fast','mag','ice','slip','joy'])p[k]=Math.max(0,p[k]-dt)
  p.sz+=(sizeOf(p)-p.sz)*(1-Math.exp(-9*dt))
  const u=p.bot?bot(s,p,dt):inputs[p.id]||{},swing=u.swing;if(swing)u.swing=null
  let x=u.x||0,z=u.z||0
  if(!live){
   const [hx,hz]=post(p,n);x=s.phase==='ready'?(hx-p.x)*2:0;z=s.phase==='ready'?(hz-p.z)*2:0
  }else if(u.assist&&!x&&!z){
   const box=p.jr?null:s.o.find(o=>o.type==='kotak'&&near(p,o)<2.6),row=(Math.floor(p.i/2)-(Math.ceil(n/2)-1)/2)*.77
   x=((box?box.x:b.x+sd*.85)-p.x)*2.7;z=((box?box.z:b.z+row)-p.z)*3
  }
  const l=Math.max(1,Math.hypot(x,z));x/=l;z/=l
  const stuck=p.stun>0||p.slip>0||p.ice>0
  if(stuck)x=z=0
  p.run=!stuck&&Math.abs(x)+Math.abs(z)>.1;if(p.run)p.angle=Math.atan2(-x,-z);else if(live&&!stuck)p.angle=sd*1.57
  if(p.action>0)p.angle=sd*1.57;else p.lefty=!!u.left
  const v=5.9*(p.big>0?.92:p.tiny>0?.7:1)*(p.fast>0?1.45:1)
  p.x+=(x*v+p.vx)*dt;p.z+=(z*v+p.vz)*dt;const drag=Math.exp(-(p.slip>0?1.6:3.7)*dt);p.vx*=drag;p.vz*=drag
  p.x=clamp(p.x,-7.55,7.55);p.z=clamp(p.z,-5,5)
  if(!live)continue
  if(u.s1)use(s,p)
  if(!stuck)for(const o of s.o){const d=near(p,o)
   if(o.type==='kotak'&&!p.jr&&d<.85*Math.max(.8,p.sz)){o.dead=true;let k;do k=kinds[Math.floor(Math.random()*kinds.length)];while(k===s.last);s.last=p.jr=k;say(s,'pick',p.i,{v:kinds.indexOf(k),x:o.x,z:o.z})}
   if(o.type==='pisang'&&!(o.t>0)&&d<.5){o.dead=true;p.slip=1.25;p.mag=0;p.vx=x*7||rng(4);p.vz=z*7||rng(4);say(s,'slip',p.i,{x:p.x,z:p.z})}
  }
  if(stuck)continue
  const shot=p.bot?u.kick:swing?[swing.power,clamp((z||0)+swing.curve*.9,-1,1),swing.stroke==='lob']:u.tap||u.s2?[.62,z,!!u.s2]:null
  if(!shot||p.cd>0)continue
  p.power=shot[0];p.motion=!!swing;if(swing)p.lefty=!!swing.left;p.span=.61-.25*shot[0];p.action=p.span;p.cd=Math.max(.32,p.span*.68);p.flash=.2;p.angle=sd*1.57
  if(near(p,b)<1.45+.5*p.sz&&b.lock<=0&&b.y<1.1+1.1*p.sz&&!(s.free>0&&s.own>=0&&s.own!==p.i%2))kick(s,p,shot[0],shot[1],shot[2])
 }
 s.o=s.o.filter(o=>!o.dead)
 // Bodies: nobody stands inside somebody else, and giants send people flying.
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
  const p=ps[i],q=ps[j],r=.42*(p.sz+q.sz),d=near(p,q)||.01;if(d>=r)continue
  const nx=(q.x-p.x)/d,nz=(q.z-p.z)/d,w=q.sz/(p.sz+q.sz),o=r-d;p.x-=nx*o*w;p.z-=nz*o*w;q.x+=nx*o*(1-w);q.z+=nz*o*(1-w)
  if(p.i%2===q.i%2||s.phase!=='play')continue
  const [big,low,k]=p.sz>q.sz?[p,q,1]:[q,p,-1];if(big.sz>1.35&&big.sz/low.sz>1.4&&!(low.hit>0)){low.hit=.9;low.stun=.65;low.vx=nx*k*11;low.vz=nz*k*11;say(s,'bump',low.i,{x:low.x,z:low.z})}
 }
 // Ball.
 if(s.phase==='goal'){const k=b.x>0?1:-1;b.vx*=Math.exp(-6*dt);b.vz*=Math.exp(-6*dt);b.vy-=16*dt;b.x=clamp(b.x+b.vx*dt,-8.8,8.8);b.z=clamp(b.z+b.vz*dt,-1.8,1.8);b.y+=b.vy*dt;if(b.y<.42){b.y=.42;b.vy*=-.4}return}
 if(s.phase!=='play')return
 const live=b.fire>0
 for(const p of ps){
  if(p.slip>0||p.ice>0||p.stun>0||s.free>0&&s.own>=0&&s.own!==p.i%2)continue
  const d=near(p,b),r=.52+.46*p.sz
  if(b.y>.3+1.35*p.sz||b.lock>0)continue
  if(p.mag>0&&d<1.5){const a=p.run?p.angle:-side(p.i)*-Math.PI/2,fx=-Math.sin(a),fz=-Math.cos(a);b.vx=(p.x+fx*.75-b.x)*16;b.vz=(p.z+fz*.75-b.z)*16;b.striker=p.i;b.fire=0;continue}
  if(d>=r)continue
  if(live&&ps[b.striker]&&b.striker%2!==p.i%2){p.hit=.5;p.stun=1.1;p.vx=b.vx*.55;p.vz=rng(5);say(s,'burn',p.i,{x:p.x,z:p.z});continue}
  if(live)continue
  const fast=Math.hypot(b.vx,b.vz)
  if(fast>10.5&&b.striker%2!==p.i%2){b.vx*=-.28;b.vz=(b.z-p.z)*6+rng(2);b.vy=Math.max(b.vy,2.6);b.lock=.16;b.striker=p.i;say(s,'block',p.i,{x:b.x,z:b.z});continue}
  if(p.run&&!inputs[p.id]?.assist||p.bot){b.vx=(b.x-p.x)*6.5;b.vz=(b.z-p.z)*6.5}else if(fast>2){b.vx*=.4;b.vz*=.4}
 }
 const px=b.x,air=b.y>.46;b.vx*=Math.exp(-(live?.1:air?.12:.62)*dt);b.vz*=Math.exp(-(live?.1:air?.12:.62)*dt)
 b.vy-=9*dt;b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt
 if(b.y<.42){b.y=.42;if(b.vy<-2){b.vy*=-.52;say(s,'bounce',-1,{x:b.x,z:b.z})}else b.vy=0}
 if(Math.abs(b.z)>5.1){b.z=clamp(b.z,-5.1,5.1);b.vz*=-.9}
 if(Math.abs(b.z)>4.8&&Math.abs(b.vz)<.3)b.vz=-Math.sign(b.z)*1.5
 for(const k of [0,1])if(s.fence[k]>0){const e=k?7.3:-7.3;if((px-e)*(b.x-e)<=0&&(k?b.vx>0:b.vx<0)&&Math.abs(b.z)<2.45&&b.y<1){
  if(b.fire>0){s.fence[k]=0;say(s,'melt',k,{x:e,z:b.z})}else{b.x=e-(k?.1:-.1);b.vx*=-.62;say(s,'fence',k,{x:e,z:b.z})}}}
 // Each goal has a keeper who follows the ball. Corners, chips and tricks beat them; fire burns them.
 s.kp.forEach((q,k)=>{
  const e=k?7.45:-7.45,come=k?b.vx>1:b.vx<-1,far=Math.abs(e-b.x),tiny=s.p.some(p=>p.i%2===k&&p.tiny>0);q.s+=((tiny?.6:1)-q.s)*.1;q.t=Math.max(0,q.t-dt);q.x=e;if(q.t>.9)return
  const want=clamp(come&&far<6?b.z+b.vz*Math.min(.5,far/Math.max(4,Math.abs(b.vx)))*.75:b.z*.42,-1.5,1.5),v=(come&&far<6?4.1:2.4)*(tiny?.65:1)*dt;q.z+=clamp(want-q.z,-v,v)
  if(b.lock>.12||far>.42||Math.abs(b.z-q.z)>.68*q.s+.12||b.y>1.55*q.s)return
  if(b.fire>0){q.t=1.7;say(s,'roast',k,{x:e,z:q.z});return}
  if(!come)return
  if(Math.random()<clamp((Math.abs(b.vx)-10)*.045,0,.4)){q.t=1;say(s,'slipby',k,{x:e,z:q.z});return}
  b.vx=(k?-1:1)*(4+Math.random()*5);b.vz=(b.z-q.z)*7+rng(4);b.vy=2+Math.random()*2.5;b.lock=.2;q.t=.5;b.striker=-1;say(s,'save',k,{x:e,z:q.z})
 })
 if(Math.abs(b.x)>7.8){
  if(Math.abs(b.z)<2&&b.y<2){if(Math.abs(b.x)>7.95){
   const w=b.x>0?0:1,p=ps[b.striker],good=p&&p.i%2===w;s.team[w]++;if(good)p.goals++;s.phase='goal';s.wait=GOAL;s.own=1-w;for(const q of ps)if(q.i%2===w)q.joy=GOAL
   say(s,'goal',good?p.i:-1,{v:w,x:b.x,z:b.z})}}
  else{if(b.y>1.9&&b.y<2.5&&Math.abs(b.z)<2.2)say(s,'bar',-1,{x:b.x,z:b.z});b.x=clamp(b.x,-7.8,7.8);b.vx*=-.8}
 }
 for(const p of ps)p.score=s.team[p.i%2]
}
