// Draws Meriam Ngamuk: land that crumbles, rides with barrels, shells, weather. Reads the match, never changes it.
import * as T from 'three'
import {pose} from './pose.js'
import {play} from './sfx.js'
import {burst,kick,mood,confetti} from './juice.js'
import {N,W,DX,X,SINK,VMAX,G,rides,cargo,baseOf,dec,alive,muzzle} from './meriam.js'
import {keep,listen,stand} from './pesta.js'
import {letus,blastFx,strike,bounceFx,warpFx,healFx,deadFx,muzzleFx,calm} from './letus.js'
const V=(x,y,z)=>new T.Vector3(x,y,z),clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp
const FRONT=1.5,BACK=-1.5
const looks={kawah:['#8bd17a','#6b4656','#4a2f3e','#ffb35e'],dermaga:['#8bdc62','#c98f63','#8a5a3a','#fbe3a6'],hutan:['#5fd0a0','#4d6a78','#33495a','#9fffe0'],kota:['#ffb45a','#9a6fae','#5d4488','#ffe08f']}
let ground,shown='',mat,high=null
// How steep the land is under a vehicle, from track to track.
const slope=x=>{const at=x=>{const i=Math.floor((x+W/2)/DX);return high&&i>=0&&i<N&&high[i]>-50?high[i]:null},a=at(x-.6),b=at(x+.6);return a==null||b==null?0:clamp(Math.atan2(b-a,1.2),-.5,.5)}
// Where the barrel ends, for smoke and sparks.
const tip=p=>{const a=p.ang*Math.PI/180;return [p.x+p.dir*(.13+Math.cos(a)*1.2),p.y+1.03+Math.sin(a)*1.2]}
const tall=x=>{const i=Math.floor((x+W/2)/DX);return high&&i>=0&&i<N?high[i]:-99}
// Rebuilt only when the land changes.
function shape(s,venue){
 const key=s.land+venue+s.map;if(key===shown)return;shown=key
 const H=dec(s.map),B=baseOf(s.land);high=H.map((h,i)=>h>.12?B[i]+h:-99);const [grass,soil,deep,edge]=(looks[venue]||looks.dermaga).map(c=>new T.Color(c)),P=[],C=[],Q=[]
 const quad=(a,b,c,d,n,c1,c2=c1)=>{for(const [p,k] of [[a,c1],[b,c1],[c,c2],[a,c1],[c,c2],[d,c2]]){P.push(...p);Q.push(...n);C.push(k.r,k.g,k.b)}}
 const on=i=>i>=0&&i<N&&H[i]>.12,top=i=>B[i]+H[i],y=(i,j)=>on(i)&&on(j)?(top(i)+top(j))/2:on(i)?top(i):top(j),low=(i,j)=>on(i)&&on(j)?(B[i]+B[j])/2:on(i)?B[i]:B[j]
 for(let i=0;i<N;i++){
  if(!on(i))continue
  const x0=X(i)-DX/2,x1=x0+DX,a=y(i,i-1),b=y(i,i+1),c=low(i,i-1),d=low(i,i+1),g=Math.min(.32,H[i]*.5),m=.55,sl=Math.atan2(b-a,DX),n=[-Math.sin(sl),Math.cos(sl),0]
  quad([x0,a,FRONT],[x1,b,FRONT],[x1,b,BACK],[x0,a,BACK],n,i%8<4?grass:grass.clone().offsetHSL(0,0,.025))
  quad([x0,a-g,FRONT],[x1,b-g,FRONT],[x1,b,FRONT],[x0,a,FRONT],[0,.2,1],edge,grass)
  const ma=lerp(c,a-g,m),mb=lerp(d,b-g,m);quad([x0,ma,FRONT],[x1,mb,FRONT],[x1,b-g,FRONT],[x0,a-g,FRONT],[0,0,1],soil);quad([x0,c,FRONT],[x1,d,FRONT],[x1,mb,FRONT],[x0,ma,FRONT],[0,-.2,1],deep,soil)
  quad([x0,c,BACK],[x1,d,BACK],[x1,d,FRONT],[x0,c,FRONT],[0,-1,0],deep)
  if(!on(i-1))quad([x0,c,BACK],[x0,c,FRONT],[x0,a,FRONT],[x0,a,BACK],[-1,0,0],soil);if(!on(i+1))quad([x1,d,FRONT],[x1,d,BACK],[x1,b,BACK],[x1,b,FRONT],[1,0,0],soil)
 }
 const g=ground.geometry;g.dispose();const n=new T.BufferGeometry();for(const [k,a] of [['position',P],['normal',Q],['color',C]])n.setAttribute(k,new T.Float32BufferAttribute(a,3));ground.geometry=n
}
export function warShot(s,aspect,me,own){
 const on=alive(s),tall=aspect<1.05,act=s.all?null:s.p[s.on[0]],shell=s.o.find(o=>o.k!=='pindah')||s.o[0],tan=Math.tan(20*Math.PI/180)
 const list=[];if(tall){const f=shell||(act&&act.hp>0?act:me&&me.hp>0?me:on[0])||{x:0,y:2};list.push([f.x-(f.dir?f.dir<0?7:2:4.5),f.y],[f.x+(f.dir?f.dir>0?7:2:4.5),f.y])}
 else{for(const p of on)list.push([p.x,p.y]);if(shell)list.push([clamp(shell.x,-W/2,W/2),Math.min(15,shell.y)]);if(!list.length)list.push([0,2])}
 let a=1e9,b=-1e9,c=1,d=6;for(const [x,y] of list){a=Math.min(a,x);b=Math.max(b,x);d=Math.max(d,y+2.6)}
 const mid=(a+b)/2,hw=Math.max(tall?4.6:12,(b-a)/2+(tall?0:2.8)),lo=tall?-2.8:-3.6,hh=Math.max(tall?6.6:5.4,(d-lo)/2),dist=Math.max(hw/(tan*aspect),hh/tan)+FRONT
 return [V(mid,lo+hh+dist*.12,dist),V(mid,lo+hh-.35,0),40]
}
const skyTint={puyuh:'#dff3ff',api:'#ff8a3a',petir:'#b08cff'}
export function war(K,scene,s,t,dt,viewer,venue){
 if(!ground){mat=new T.MeshLambertMaterial({vertexColors:true});ground=keep(scene,new T.Mesh(new T.BufferGeometry(),mat));ground.receiveShadow=ground.castShadow=true;ground.frustumCulled=false}
 ground.visible=true;shape(s,venue)
 for(const c of s.sky){
  if(c.k==='puyuh'){const m=K.model('puyuh',c.x,2,-.4,1.3);m.rotation.y=t*6;for(let i=0;i<6;i++){const u=(t*.7+i/6)%1;K.put('ball','#ffffff',c.x+Math.sin(t*8+i)*(.4+u),u*12,0,.18,undefined,undefined,.7*(1-u))}}
  else{K.put('box',skyTint[c.k],c.x,6.5,-.2,.5,18,.2,.28+.08*Math.sin(t*6));K.put('box','#ffffff',c.x,6.5,-.1,.1,18,.2,.4);for(let i=0;i<4;i++)K.put(c.k==='api'?'dia':'ball',skyTint[c.k],c.x+Math.sin(i*2+t*3)*.3,((t*2+i*3.7)%13)-1,.1,.34)}
 }
 for(const p of s.p){
  if(p.y<SINK-2)continue
  const ride=rides[p.mob],c=s.duo?K.colors[p.i%2]:K.colors[p.i],dead=p.hp<=0,act=(s.phase==='turn'||s.phase==='pick')&&(s.phase==='pick'||s.on.includes(p.i)&&!p.lock)&&!dead,mine=!p.bot
  const g=new T.Group;g.position.set(p.x,p.y+Math.abs(Math.sin(t*14))*(p.run?.06:0),0);g.scale.setScalar(1.05);const tilt=dead||p.fly?0:slope(p.x);g.rotation.z=dead?.5*p.dir:p.fly?Math.sin(t*9)*.12:tilt;K.dynamic.add(g)
  const f=new T.Group;f.scale.x=p.dir;if(p.hit>0)f.position.x=Math.sin(t*70)*.09;g.add(f);const body=K.model('ride'+p.mob,0,0,0,1,f);if(p.mob===4)body.position.y=.12+Math.sin(t*3+p.i)*.05
  const gun=K.model('laras'+p.mob,.12,.98,.02,1,f);gun.rotation.order='ZYX';gun.rotation.z=p.ang*Math.PI/180-tilt*p.dir;if(p.mob===5)gun.rotation.x=t*(p.ch?22:5);if(p.ch)gun.position.x=.12-.14*p.pw*Math.sin(t*60)*.5
  if(!dead){const po=pose({beat:t+p.i},p.joy?20:p.ch?25:24);po.jump*=.6;const o=K.actor(p,p.i,true);o.a.position.set(p.x-p.dir*.3*Math.cos(tilt)-Math.sin(tilt)*.76,p.y+.76-p.dir*.3*Math.sin(tilt),-.04);o.a.scale.setScalar(.66);o.b.rotation.set(0,p.dir>0?-Math.PI/2-.35:Math.PI/2+.35,0);o.b.position.y=po.jump;o.blob.visible=false;o.skin?.(t+p.i,false,po)}
  else for(let i=0;i<3;i++){const u=(t*.8+i/3)%1;K.put('ball','#5a5a7c',p.x+Math.sin(i*2+t)*.25,p.y+1+u*2,.3,.4+u*.5,undefined,undefined,.55*(1-u))}
  // Health, name, and whose turn it is.
  const y=p.y+3.05,k=clamp(K.eye.z*.042,1,1.9);if(!dead){K.put('box','#26305e',p.x,y,.9,1.5*k,.25*k,.06);K.put('box',p.hp>50?'#4be36a':p.hp>25?'#ffc531':'#ff4a3a',p.x-.7*k*(1-p.hp/100),y,.95,1.4*k*p.hp/100,.15*k,.06);const l=K.tag(p.bot?'CPU':p.name||'P'+(p.i+1),c);l.scale.set(2.5*k,.875*k,1);l.position.set(p.x,y+.62*k,.9);K.dynamic.add(l)}
  if(act&&s.phase==='turn'){const b=Math.sin(t*7)*.15,m=K.put('dia','#ffe27a',p.x,y+1.35*k+b,.9,.5*k,.62*k,.3);m.rotation.y=t*3}
  if(act&&s.phase==='pick'&&p.ok)K.put('ball','#4be36a',p.x,y+1.3*k,.9,.45)
  if(act&&s.phase==='turn'&&mine){
   // First stretch of the flight at the current power, or at the last one used.
   const a=p.ang*Math.PI/180,pw=p.ch?p.pw:p.last||.55,[mx,my]=muzzle(p);let vx=p.dir*Math.cos(a)*pw*VMAX,vy=Math.sin(a)*pw*VMAX,x=mx,yy=my;for(let i=0;i<11;i++){for(let j=0;j<2;j++){vx+=s.wind*.21*.03;vy-=G*.03;x+=vx*.03;yy+=vy*.03}K.put('ball',p.ch?'#ff8a3a':'#ffffff',x,yy,.6,.26-i*.012,undefined,undefined,1-i*.075)}
   if(p.ch){const w=2.6*k;K.put('box','#26305e',p.x,p.y-.55,1.7,w+.14,.42*k,.06);K.put('box',p.pw>.85?'#ff4a3a':'#ffc531',p.x-w/2*(1-p.pw),p.y-.55,1.75,w*p.pw,.3*k,.06);if(p.last)K.put('box','#ffffff',p.x-w/2+w*p.last,p.y-.55,1.8,.08,.5*k,.06)}
  }
 }
 for(const o of s.o){const m=K.model(o.k,o.x,o.y,.1,o.k==='besar'?.62:o.k==='misil'?.55:.6);m.rotation.z=['misil','bor','api'].includes(o.k)?Math.atan2(o.vy,o.vx):-t*9;if(o.hot)for(let i=1;i<5;i++)K.put('ball','#ff5a2b',o.x-o.vx*i*.016,o.y-o.vy*i*.016,0,.42-i*.055,undefined,undefined,.6-i*.1)
  if(o.y>14)K.put('dia','#ffe27a',o.x,13.6,.4,.5)}
 letus(scene,s,dt,s.p.map(tip),tall)
}
let match
export function warReact(s,ui,round,hue){
 if(match!==round){match=round;calm()}
 listen('meriam',s,round,e=>{const {x,y,k,i,v}=e,p=s.p[i],n=p?p.bot?'CPU':p.name:'',at=(txt,c,up=3)=>ui.pop(txt,x,y+up,.8,c)
  if(k==='turn'){play('bell');ui.banner(i<0?'SEMUA BIDIK!':'Giliran '+n,i<0?'#ffe27a':hue(i))}
  if(k==='shoot'){play('cannonFar');shake(.2+e.p*.2);muzzleFx(p.mob,...tip(p),p.ang*Math.PI/180,p.dir,e.p);if(v===2)ui.banner(rides[p.mob].s[2].n.toUpperCase()+'!','#ff8a3a')}
  if(k==='spit'){play('cannonFar',.6);muzzleFx(p.mob,...tip(p),p.ang*Math.PI/180,p.dir,.3)}
  if(k==='blast'){play('dirtBlast');shake(.25+v*.18);blastFx(e.q,x,y,v);burst(x,y,.6,['#8a5a3a','#6b4430'],Math.round(5+v*4),{v:3+v*1.4,up:5+v,size:.14+v*.05})}
  if(k==='hurt'){at('-'+v,e.d?'#ffe27a':'#ff8a7a');play('hurt');if(e.d)ui.pop('KENA TELAK!',x,y+4.1,.8,'#ffe27a')}
  if(k==='sink'){play('bigSplash');burst(x,-3.4,.6,['#ffffff','#bff4ff'],34,{v:4,up:10,size:.28});ui.banner(n+' KECEBUR!','#8fe8ff');play('cheer',.6);mood.cheer=1}
  if(k==='dead'){play('ko');shake(.7);deadFx(x,y);burst(x,y+.8,.6,['#443a6a','#ff8a2b','#fff'],30,{v:7,up:7,size:.26});ui.banner(n+' TUMBANG!','#ff8a3a');play('cheer',.6);mood.cheer=1}
  if(k==='wind'){play('gust');ui.banner('ANGIN '+(v?Math.abs(v)+(v>0?' →':' ←'):'MATI'),'#dff3ff')}if(k==='cloud'){play({puyuh:'whirl',api:'ignite',petir:'thunder'}[v]);ui.banner({puyuh:'PUTING BELIUNG!',api:'AWAN API, PELURU MAKIN SAKTI!',petir:'AWAN PETIR!'}[v],skyTint[v])}
  if(k==='hot'){play('siren');ui.banner('MODE PANAS, SAKITNYA 1,6×','#ff5a3a')}if(k==='heal'){play('heal');at('+'+v,'#7dffb0');healFx(x,y)}if(k==='warp'){play('warp');warpFx(x,y);warpFx(p.x,p.y)}
  if(k==='boing'){play('boing');bounceFx(x,y)}if(k==='cross')play('whirl');if(k==='plop'){play('splash');burst(x,-3.6,.5,['#fff','#bff4ff'],14,{v:2,up:7})}
  if(k==='bolt'){play('thunder');shake(.55);strike(x,y)}
  if(k==='mode'||k==='swap')play('pick');if(k==='ok')play('join');if(k==='late')at('Kehabisan waktu','#ffffff');if(k==='win'&&i>=0){play('win');mood.cheer=1;confetti(p.x,0,100,p.y+8,12)}
 })
}
function shake(v){kick.v=Math.max(kick.v,v)}
// The whole battlefield, small, for the corner of the screen.
export function strategy(e,s,colors,me=-1){
 const w=e.width,h=e.height,c=e.getContext('2d'),kx=w/(W+4),X0=x=>w/2+x*kx,Y=y=>h-10-(y+4.5)*kx;c.clearRect(0,0,w,h);c.fillStyle='#2f9fd6';c.fillRect(0,Y(-3),w,h)
 const H=dec(s.map),B=baseOf(s.land);c.fillStyle='#c9e88a';for(let i=0;i<N;i++)if(H[i]>.12)c.fillRect(X0(X(i)-DX/2),Y(B[i]+H[i]),kx*DX+.6,H[i]*kx)
 for(const q of s.sky){c.fillStyle=skyTint[q.k];c.globalAlpha=.6;c.fillRect(X0(q.x)-3,0,6,h);c.globalAlpha=1}
 for(const o of s.o){c.fillStyle='#fff';c.beginPath();c.arc(X0(o.x),Y(o.y),4,0,7);c.fill()}
 for(const p of s.p){if(p.hp<=0)continue;c.beginPath();c.arc(X0(p.x),Y(p.y+.8),p.i===me?8:6.5,0,7);c.fillStyle=colors[s.duo?p.i%2:p.i];c.fill();c.lineWidth=2.5;c.strokeStyle=p.i===me||s.on.includes(p.i)?'#ffffff':'#26305e';c.stroke()}
}
