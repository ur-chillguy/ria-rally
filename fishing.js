// Mancing Mania: cast, wait for the bite, lift to hook, then play the fish without snapping the line.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export const post=(i,n)=>(i-(n-1)/2)*3.5
export const edge=-4.6,reach=k=>6+k*18,ideal=z=>clamp((edge-z-6)/18,.05,1)
// name, points, strength, weight range in kg. Ordered from small to large.
export const fishes=[['Sandal jepit',2,.05,.2,.4],['Kembung',10,.18,.2,.6],['Kakap merah',20,.34,1.5,4],['Kerapu',25,.42,3,8],['Tongkol',35,.54,4,9],['Barakuda',50,.68,8,18],['Tuna',70,.84,30,80],['Marlin',100,1,90,190]]
export const green=[.36,.8],red=.9
// Where the fish is on the water while it is being played.
export const fishAt=p=>edge-1.3+(p.bz-edge+1.3)*p.d/(p.d0||1)
export const metres=p=>Math.max(0,edge-(p.st==='fight'||p.st==='land'?fishAt(p):p.bz))
// Every discrete moment bumps p.n, so sound, particles and phone vibration all follow the same signal.
const say=(p,k)=>{p.n++;p.k=k}
function shoal(s){s.move=(s.move||0)+1;s.spot={x:Math.sin(s.move*2.3)*3.2,z:edge-reach([.55,.85,.3,.7,.95,.42][s.move%6])}}
const idle=p=>Object.assign(p,{st:'idle',tm:0,charge:0,grow:1,held:false,T:0,ch:0,d:0,strain:0,slack:0,wild:0})
export function resetFishing(s){s.move=0;shoal(s);for(const p of s.p){Object.assign(p,{x:post(p.i,s.p.length),z:-3.1,angle:0,n:0,k:'',lift:.35,lean:0,bx:0,bz:0,f:0,kg:0,last:0,haul:0,best:0,action:0,span:.62,down:false,nib:0,tries:0});idle(p)}}
function pick(k,near){
 // Longer casts and a cast into the shoal reach bigger fish.
 const top=1.1+k*3.4+(near?2.3:0),r=Math.random();if(r<.06)return 0
 return clamp(Math.round(top*(.35+.65*Math.sqrt(Math.random()))+(Math.random()-.5)*1.4),1,7)
}
function cast(s,p,power,left){
 const k=clamp(power,.05,1),z=edge-reach(k),miss=Math.abs(z-s.spot.z)
 p.power=p.last=k;p.lefty=left;p.action=p.span;p.near=miss<2.4
 // Every line heads for the shoal, so distance is the only thing to judge.
 p.bx=s.spot.x+p.x*.2;p.bz=z;p.st='fly';p.tm=-.2;p.T0=.55+k*.55;p.charge=0;p.grow=1;say(p,'cast')
}
function wait(p){p.st='wait';p.nib=Math.random()<.55?1:0;p.tm=(p.near?1:2.1)+Math.random()*(p.near?1.6:2.4);p.nibAt=.75+Math.random()*.4}
function lose(p,why){say(p,why);p.st='lost';p.tm=1.25;p.T=0}
function bot(s,p,dt){
 p.think=(p.think??Math.random()*1.4)-dt;const u={}
 if(p.st==='idle'&&p.think<=0){u.swing={power:clamp(ideal(s.spot.z)+(Math.random()-.5)*.42,.1,1),stroke:'smash'};p.think=.3+Math.random()*.45}
 else if(p.st==='bite'){if(p.think<=0)u.swing={power:.6,stroke:'lob'}}
 else if(p.st==='land'){if(p.tm<1)u.swing={power:.6,stroke:'lob'}}
 else if(p.st==='fight'){const want=p.wild>.35?.28-.2*fishes[p.f][2]:.86;p.aimLift=(p.aimLift??.5)+(want-(p.aimLift??.5))*(1-Math.exp(-dt*2.6));u.rod=p.aimLift+Math.sin(s.t*3+p.i)*.1}
 else if(p.st!=='idle')p.think=.25+Math.random()*.6
 return u
}
export function stepFishing(s,dt,inputs){
 const busy=s.p.some(p=>['fly','wait','nibble','bite'].includes(p.st)&&p.near)
 if(s.t>s.move*16&&!busy||s.t>s.move*16+8)shoal(s)
 for(const p of s.p){
  const u=p.bot?bot(s,p,dt):inputs[p.id]||{},swing=u.swing;if(swing)u.swing=null
  p.action=Math.max(0,p.action-dt);p.run=false
  // A lift is an upward swing or a fresh press. Phones without a gyroscope cannot tell directions, so any swing counts.
  const press=!!u.a&&!p.down;p.down=!!u.a
  const up=press||!!swing&&swing.stroke!=='smash',sling=!!swing&&swing.stroke!=='lob'
  const want=Number.isFinite(u.rod)?Math.max(u.rod,u.a?1:0):u.a?1:p.st==='fight'?0:.35
  p.lift+=(clamp(want,0,1)-p.lift)*(1-Math.exp(-dt*(Number.isFinite(u.rod)?26:7)));p.lean+=((u.lean||0)-p.lean)*(1-Math.exp(-dt*20))
  if(p.st==='idle'){
   if(p.tm>0){p.tm-=dt;p.held=false;continue}
   if(sling){cast(s,p,swing.power,!!(swing.left??u.left));continue}
   // Without motion, hold to fill the meter and let go at the marker.
   if(press)p.held=true
   if(p.held&&u.a){p.charge+=dt*.8*p.grow;if(p.charge>=1){p.charge=1;p.grow=-1}if(p.charge<=0){p.charge=0;p.grow=1}}
   else if(p.held){p.held=false;cast(s,p,Math.max(.08,p.charge),!!u.left)}
   continue
  }
  p.tm+=p.st==='fly'?dt:-dt
  if(p.st==='fly'){if(p.tm>=p.T0){say(p,'plop');wait(p)}}
  else if(p.st==='wait'){
   if(p.nib&&p.tm<p.nibAt){p.nib=0;p.st='nibble';p.tm=.4;say(p,'nibble')}
   else if(p.tm<=0){p.f=pick(p.last,p.near);const [,,,a,b]=fishes[p.f];p.kg=Math.round((a+(b-a)*Math.random())*10)/10;p.st='bite';p.tm=1.35;say(p,'bite')}
  }else if(p.st==='nibble'){
   if(up){say(p,'early');p.st='wait';p.tm=2+Math.random()*1.2}
   else if(p.tm<=0){p.st='wait';p.tm=.5+Math.random()*1.1}
  }else if(p.st==='bite'){
   if(up){
    const quick=clamp((p.tm-.3)/.8,0,1),k=fishes[p.f][2]
    const d=clamp((edge-p.bz)/24,.35,1);Object.assign(p,{st:'fight',tm:0,d,d0:d,T:.45,ch:.32+.2*quick-.14*k,strain:0,slack:0,wild:0,phase:.9+Math.random()*.6,rage:false,tries:0});say(p,quick>.6?'perfect':'hook')
   }else if(p.tm<=0)lose(p,'late')
  }else if(p.st==='fight')fight(p,dt)
  else if(p.st==='land'){
   p.T+=(.6-p.T)*dt*4
   if(up||p.tm<=0){
    // The chance gauge is the real probability. Waiting out the prompt costs some of it.
    if(Math.random()<p.ch-(up?0:.2)){p.score+=fishes[p.f][1];p.haul++;if(fishes[p.f][1]>fishes[p.best][1])p.best=p.f;p.st='got';p.tm=2.1;say(p,'got')}
    else if(p.tries++)lose(p,'slip')
    else{p.st='fight';p.d=.42;p.rage=true;p.phase=1;p.ch=clamp(p.ch+.08,0,1);say(p,'jump')}
   }
  }else if(p.tm<=0){idle(p);p.tm=.35}
 }
}
function fight(p,dt){
 const k=fishes[p.f][2]
 // The fish alternates between resting and running. Ease off when it runs, pull when it rests.
 p.phase-=dt;if(p.phase<=0){p.rage=!p.rage;p.phase=p.rage?.7+k*.9+Math.random()*.4:1.4+(1-k)*.8+Math.random()*.8;if(p.rage)say(p,'run')}
 p.wild+=((p.rage?1:0)-p.wild)*(1-Math.exp(-dt*5))
 const aim=.06+p.lift*.66+p.wild*(.2+.42*k)
 p.T+=(aim-p.T)*(1-Math.exp(-dt*6))
 const good=p.T>=green[0]&&p.T<=green[1]
 p.ch=clamp(p.ch+dt*(good?.095-.035*k:p.T>red?-.32:-.12),.05,1)
 p.d+=dt*(p.wild*k*.09*(1.1-p.lift)-(p.T>.25?p.lift*(.3-.14*k)*(1-p.wild*.75):0));p.d=clamp(p.d,0,1)
 p.strain=clamp(p.strain+dt*(p.T>red?1.15+(p.T-red)*3:-.9),0,1);p.slack=clamp(p.slack+dt*(p.T<.17?.5:-.8),0,1)
 if(p.strain>=1)lose(p,'snap');else if(p.slack>=1)lose(p,'off');else if(p.d<=0){p.st='land';p.tm=2;say(p,'land')}
}
