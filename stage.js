// Renderer, cameras and characters. One canvas serves the island, lobby, matches and podium.
import * as T from 'three'
import {pose} from './pose.js'
import {arena,island,landmarks,venue,fixed,roomy} from './worlds.js'
import {Kit,clock} from './kit.js'
import {board,thing} from './models.js'
import {paint} from './props.js'
import {loadHeroes,dress,dressed,custom} from './wardrobe.js'
import {colors,lane,isTeam,isCourt,teamed} from './game.js'
import {strip} from './runner.js'
import {ideal as sling,edge,fishAt,red} from './fishing.js'
import {SX,Y0,Y1} from './buru.js'
import {circuit} from './road.js'
import {links,golfers,golfReact,golfCam,golfCrew,only,labels} from './fairway.js'
import {guests,service,carried,serviceReact,warungShot} from './warung.js'
import {racer,racers,things as raceThings,raceReact,chase,panes,crew,park} from './kart.js'
import {frame as local,person,relay,warmup} from './life.js'
import {fighter,objects as arenaThings,show as spar,react,tickFx,untint} from './brawl.js'
import {persist,bombs,bombShot,bombReact,futsal,futsalReact,hoops,ringShot,ringReact,hunt,buruShot,huntReact} from './pesta.js'
import {war,warShot,warReact} from './medan.js'
import {disco,discoShot,discoReact} from './disko.js'
import {rasa} from './rasa.js'
import {turnEars,addEar} from './telinga.js'
import {particles,animate,watch,forget,confetti,kick,mood} from './juice.js'
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
const lerp=T.MathUtils.lerp,clamp=T.MathUtils.clamp,V=(x,y,z)=>new T.Vector3(x,y,z),smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)}
let r,host,ui={pop(){},banner(){}}
const scene=new T.Scene,cam=new T.PerspectiveCamera(42,1,.15,420),hemi=new T.HemisphereLight,sun=new T.DirectionalLight,cast=new T.Group,dynamic=new T.Group,podium=new T.Group
scene.add(hemi,sun,sun.target,cast,dynamic,podium)
sun.castShadow=true;sun.shadow.normalBias=.05;sun.shadow.bias=-.0004
// Graphics quality. Auto steps down when frames run long.
const tiers=[{name:'Rendah',ratio:.8,shadow:0},{name:'Sedang',ratio:1.2,shadow:1024},{name:'Tinggi',ratio:2,shadow:2048}]
const coarse=matchMedia('(pointer:coarse)').matches
let choice='auto',tier=coarse?1:2,slow=0
try{choice=localStorage.getItem('rally.gfx')||'auto';if(choice!=='auto')tier=clamp(+choice||0,0,2)}catch{}
function applyTier(){
 if(!r)return
 const q=tiers[tier];r.setPixelRatio(Math.min(devicePixelRatio,q.ratio));sun.castShadow=q.shadow>0
 if(q.shadow&&sun.shadow.mapSize.x!==q.shadow){sun.shadow.mapSize.set(q.shadow,q.shadow);sun.shadow.map?.dispose();sun.shadow.map=null}
 size.x=0
}
export function quality(next){
 if(next){const order=['auto','2','1','0'];choice=order[(order.indexOf(choice)+1)%4];tier=choice==='auto'?(coarse?1:2):+choice;slow=0;try{localStorage.setItem('rally.gfx',choice)}catch{};applyTier()}
 return (choice==='auto'?'Auto · ':'')+tiers[tier].name
}
export function mount(el,callbacks){
 host=el;ui=callbacks
 r=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;host.append(r.domElement);applyTier();particles(scene)
}
let loading
export function ready(){return loading??=loadHeroes().then(()=>{actors.clear();cast.clear()})}
// Characters are kept between scenes so clothes do not need decoding again.
const actors=new Map()
let showing={}
const plain={}
function avatar(p,i){
 const a=new T.Group,b=new T.Group;a.add(b)
 const skin=custom(p,b)
 if(!skin){const g=plain[i%8]??=(()=>{const k=new Kit;k.add('ball',colors[i%8],0,.75,0,.85,1.1,.7);k.add('ball',paint.cream,0,1.5,0,.85);return k})();g.mesh(b)}
 const blob=new T.Mesh(new T.CircleGeometry(.5,20),shade);blob.rotation.x=-Math.PI/2;blob.position.y=.03;a.add(blob)
 return {a,b,skin,blob}
}
const shade=new T.MeshBasicMaterial({color:'#1a1440',transparent:true,opacity:.26,depthWrite:false})
function actor(p,i,sport){
 if(!dressed(p.look)&&loading)dress(p.look)?.catch(()=>{})
 const key=[p.id,p.look,!!p.wings,!!p.blade&&!sport,dressed(p.look)].join()
 let o=actors.get(key)
 if(!o){o=avatar(sport?{...p,blade:false}:p,i);actors.set(key,o)}
 actors.delete(key);actors.set(key,o)
 if(actors.size>30){const [k,old]=actors.entries().next().value;actors.delete(k);old.b.traverse(x=>{if(x.isMesh&&x.material.map){x.geometry.dispose();if(!x.material.userData.shared)x.material.map.dispose();x.material.dispose()}})}
 if(o.a.parent!==cast)cast.add(o.a)
 if(o.tint!=null)untint(o);o.a.rotation.set(0,0,0,'XYZ');o.b.position.set(0,0,0);o.b.visible=true;o.seen=frame;if(o.skin?.face)o.skin.face(rasa(o.mind??={},p,showing,clock.value,i));return o
}
export function invalidate(){for(const [k,o] of actors)if(k.startsWith('host,')){cast.remove(o.a);actors.delete(k)}}
const tags={}
function tag(text,color){
 const key=text+color
 if(!tags[key]){
  const c=document.createElement('canvas');c.width=320;c.height=112;const x=c.getContext('2d')
  x.font='800 50px Baloo, sans-serif';const w=Math.min(300,x.measureText(text).width+44)
  x.fillStyle=color;x.strokeStyle='#fff6e0';x.lineWidth=6;x.beginPath();x.roundRect(160-w/2,6,w,68,30);x.fill();x.stroke()
  x.beginPath();x.moveTo(142,76);x.lineTo(178,76);x.lineTo(160,102);x.closePath();x.fillStyle='#fff6e0';x.fill()
  x.fillStyle='#fff';x.textAlign='center';x.fillText(text,160,58,270)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  tags[key]=new T.SpriteMaterial({map,depthTest:false,depthWrite:false,fog:false})
  const all=Object.keys(tags);if(all.length>60){tags[all[0]].map.dispose();delete tags[all[0]]}
 }
 const s=new T.Sprite(tags[key]);s.renderOrder=20;return s
}
const mats={},geo={dia:new T.OctahedronGeometry(.5),ring:new T.TorusGeometry(.48,.03,6,40),disc:new T.CircleGeometry(.5,36),ball:new T.SphereGeometry(.5,12,8),box:new T.BoxGeometry()}
const flat=(c,o=1)=>mats[c+o]??=new T.MeshBasicMaterial({color:c,transparent:o<1,opacity:o,depthWrite:o===1})
function put(g,c,x,y,z,w,h=w,d=w,o=1){const m=new T.Mesh(geo[g],flat(c,o));m.position.set(x,y,z);m.scale.set(w,h,d);dynamic.add(m);return m}
const ring=(c,x,y,z,w,o=1)=>{const m=put('ring',c,x,y,z,w,w,w,o);m.rotation.x=Math.PI/2;return m}
const disc=(c,x,y,z,w,o=1)=>{const m=put('disc',c,x,y,z,w,w,w,o);m.rotation.x=-Math.PI/2;return m}
function model(name,x,y,z,s=1,parent=dynamic){const m=thing(name);m.position.set(x,y,z);m.scale.setScalar(s);parent.add(m);return m}
// World and board switching.
let world,ground,size={x:0,y:0},frame=0,stamp=0,from='',eye=V(0,20,50),aim=V(0,0,0),fov=42,shift=0
function enter(w,key){
 if(world!==w){
  if(world)scene.remove(world.root);world=w;scene.add(w.root)
  sun.castShadow=tiers[tier].shadow>0;sun.target.position.set(0,0,0)
  const L=w.spec;hemi.color.set(L.hemi[0]);hemi.groundColor.set(L.hemi[1]);hemi.intensity=L.hemi[2];sun.color.set(L.sun[0]);sun.intensity=L.sun[1]
  scene.fog=new T.Fog(...L.fog)
  const S=w===island()?41:w.dome?30:23;sun.position.set(...L.sun[2]).multiplyScalar(3.2);Object.assign(sun.shadow.camera,{left:-S,right:S,top:S,bottom:-S,near:1,far:150});sun.shadow.camera.updateProjectionMatrix()
 }
 const next=key===null?null:board(...key)
 if(ground!==next){if(ground)scene.remove(ground);ground=next;if(next)scene.add(next)}
}
function look(p,l,f,rate,dt,sh=0){
 if(!rate){eye.copy(p);aim.copy(l);fov=f;shift=sh;return}
 const k=1-Math.exp(-rate*dt);eye.lerp(p,k);aim.lerp(l,k);fov=lerp(fov,f,k);shift=lerp(shift,sh,k)
}
const project=(x,y,z)=>{const v=V(x,y,z).project(cam);return [(v.x+1)/2*size.x,(1-v.y)/2*size.y,v.z<1]}
const screenUi={pop(text,x,y,z,c){const [a,b,on]=project(x,y,z);if(on)ui.pop(text,a,b,c)},banner:(...a)=>ui.banner(...a),combo:(...a)=>ui.combo?.(...a)}
// Framing for the overview games: elevation in degrees, then minimum half width and depth of the shot.
const shots=[[44,6.4,4.4],[0],[45,6.6,4],[46,7.6,4.6],[46,7.6,4.6],[49,8.1,4.9],[41,7.2,4.2],[37,8,4.4],[0],[31,6.2,4],[34,5.4,4.6]]
let focus=0
function overview(s,aspect){
 if(s.g===15){const tall=aspect<1.05,k=tall?1:Math.max(1,(s.p.length*3.5+3)/(aspect*9)),x=tall?s.p[focus]?.x||0:0;return [V(tall?x:0,4.5+1.2*k,3.4+4.5*k),V(tall?lerp(x,s.spot.x,.12):s.spot.x*.12,-.6,tall?-12:-9.5),tall?62:48]}
 if(s.g===11){
  const n=s.p.length,narrow=aspect<1.05,x=narrow?strip(focus,n)*.92:0,k=narrow?1:Math.max(1,(n*4.05+2)/(aspect*10.6)),q=s.p[focus]
  return [V(x+(q&&narrow?q.lx*.5:0),4.3+1.5*k,7.9+5.8*k),V(x,.7,-5.5),narrow?56:46]
 }
 if(s.g===13){const c=(s.p[0].x+s.p[1].x)/2,k=Math.max(1,1.3/aspect),gap=Math.abs(s.p[0].x-s.p[1].x);return [V(c*.35,2.7+k,(8.6+gap*.35)*k),V(c*.55,1.15,0),40]}
 if(s.g===0)return brawlShot(s,aspect)
 const me=own||aspect<1.05?s.p[focus]:null,view={2:bombShot,3:warShot,9:ringShot,12:buruShot,16:discoShot}[s.g];if(view)return view(s,aspect,me)
 if(s.g===5)return warungShot(s,aspect,s.p[focus])
 const [el,hw,hd]=shots[s.g],pts=s.p.filter(p=>!(p.fall>0)).map(p=>[p.x,p.z])
 if(s.ball)pts.push([s.ball.x,s.ball.z])
 if(s.g===10)pts.push([lane(0,s.p.length)-1.6,-4.6],[lane(s.p.length-1,s.p.length)+1.6,4.6])
 let [a,b,c,d]=[1e9,-1e9,1e9,-1e9];for(const [x,z] of pts){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,z);d=Math.max(d,z)}
 if(!pts.length)[a,b,c,d]=[-3,3,-3,3]
 const w=Math.max(hw,(b-a)/2+2.3),h=Math.max(hd,(d-c)/2+1.9),e=el*Math.PI/180,tan=Math.tan(20*Math.PI/180)
 const dist=Math.min(48,Math.max(w/(tan*aspect),(h*Math.sin(e)+1.3)/tan)+h*Math.cos(e)*.8)
 const x=(a+b)/2*.75,z=(c+d)/2*.75
 return [V(x,dist*Math.sin(e),z+dist*Math.cos(e)),V(x,.7,z),40]
}
// Close and low, so punches read. Follows the people playing on this screen and whoever is near them;
// with nobody playing here it shows everyone.
let own=false
function brawlShot(s,aspect){
 const me=s.p[focus],tall=aspect<1,on=s.p.filter(p=>p.st!=='ko'&&p.st!=='out'),mine=own&&me?[me]:s.p.filter(p=>!p.bot),lead=mine.length?(tall&&me?[me]:mine):s.p,reach=tall?4.6:7.5
 let [a,b,c,d]=[1e9,-1e9,1e9,-1e9],lo=1e9,hi=0;const add=(x,y,z)=>{a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,z);d=Math.max(d,z);lo=Math.min(lo,y);hi=Math.max(hi,y)}
 for(const p of on){const l=lead.includes(p);if(!l&&!lead.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<reach))continue;add(p.x,p.st==='drop'?0:clamp(p.y,-1,4),p.z)}
 // While you are down the camera stays where it happened.
 if(a>b){const q=lead[0]||{x:0,z:0};add(clamp(q.x,-12,12),0,clamp(q.z,-7,6))}
 // A look at the ground ahead of a lone player.
 if(lead.length===1&&b-a<9){const p=lead[0];add(p.x-(tall?1.2:2.6),lo,p.z-1.6);add(p.x+(tall?1.2:2.6),lo,p.z+1)}
 const e=(tall?42:34)*Math.PI/180,tan=Math.tan(20*Math.PI/180),w=Math.max(tall?2.7:4.4,(b-a)/2*1.1+(tall?1.3:2.3)),h=Math.max(1.8,(d-c)/2+1.3),dist=clamp(Math.max(w/(tan*aspect),(h*Math.sin(e)+1.5+(hi-lo)*.35)/tan)+h*Math.cos(e)*.6,tall?10.5:9.5,tall?25:32),x=(a+b)/2,z=(c+d)/2,y=(lo+hi)/2
 return [V(x,y*.8+dist*Math.sin(e)+.5,z+dist*Math.cos(e)),V(x,1+y*.8,z),40]
}
function baseline(s,viewer,aspect){
 const f=s.p[viewer]||s.p[0],dir=f.i%2?-1:1,wide=s.p.length>2,b=s.ball
 const depth=12.7+Math.max(-1,Math.abs(f.x)-5.3)*.93
 const p=V(-dir*depth,wide?6:5.1,f.z*(wide?.6:.82)),l=V(0,.75+(b.kind==='lob'?Math.max(0,b.y-2)*.4:0),f.z*.4+b.z*(aspect<1?.29:.105))
 return [p,l,clamp(2*Math.atan((wide?.74:.64)/aspect)*180/Math.PI,wide?56:50,81)]
}
export function draw(v,now){
 if(!r)return
 const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return
 if(w!==size.x||h!==size.y){size={x:w,y:h};r.setSize(w,h)}
 const raw=stamp?now-stamp:16,dt=Math.min(.1,raw/1000);stamp=now;frame++
 if(choice==='auto'&&!document.hidden&&raw<400){slow=slow*.98+(raw>27?1:0)*.02;if(slow>.75&&tier){tier--;slow=0;applyTier();ui.quality?.()}}
 clock.value=now/1000
 const t=clock.value,aspect=w/h,scenic=v.mode+(v.g??'')+(v.venue||'')+(v.mode==='match'?v.round:''),cut=from!==scenic&&!(v.mode==='home'&&from.startsWith('home'))
 from=scenic
 showing=v;turnEars();dynamic.clear();podium.visible=v.mode==='podium'
 const people=v.mode==='match'||v.mode==='podium'?v.state.p:v.people
 if(v.mode==='home')enter(island(),null)
 else if(v.g===1&&v.mode==='match')enter(circuit(v.state.map),[1,0])
 else if(v.g===14&&v.mode==='match'){const w=links(v.state.map,v.state.no);v.fresh=w!==world;enter(w,null)}
 else{const wide=roomy(v.g)&&v.mode==='match';enter(arena(v.g===1&&v.mode==='lobby'&&aspect<1?'sirkuit':v.venue,v.g,wide),[v.g===13&&v.mode!=='match'?14:v.g,wide?v.g?0:v.state.map:people.length])}
 world.root.position.y=v.g===0&&v.mode!=='podium'?(v.venue==='kawah'?-1.2:v.mode==='match'?0:-2.3):0
 for(const o of persist)o.visible=false
 world.front.visible=v.mode==='match'&&isCourt(v.g);if(v.g===5&&v.mode!=='home'){diners=guests(scene);diners.visible=v.mode==='match'}else if(diners)diners.visible=false
 if(cut){forget();if(v.mode==='podium')for(let i=0;i<3;i++)setTimeout(()=>confetti(0,0,70,6,9),i*650)}
 if(ground)ground.visible=v.mode!=='podium'||v.g>12
 if(v.mode==='home')homeScene(v,t,dt,aspect,cut)
 else if(v.mode==='lobby')lobbyScene(v,t,aspect)
 else if(v.mode==='podium')podiumScene(v,t,aspect)
 else if(v.g===1)raceScene(v,t,dt,cut)
 else if(v.g===14)golfScene(v,t,dt)
 else matchScene(v,t,dt,aspect,cut)
 world.tick(t,dt,{cheer:v.mode==='podium'?1:mood.cheer,state:v.mode==='match'?v.state:null})
 for(const o of actors.values())o.a.visible=o.seen===frame
 animate(dt);tickFx(scene,dt,v.mode==='match'&&(v.g<4||[6,9,12,14,16].includes(v.g)))
 if(v.g===1&&v.mode==='match'){racePanes(v.state,dt,now,cut);return}
 if(v.g===14&&v.mode==='match'){golfPanes(v.state,dt,now,cut||v.fresh);return}
 cam.aspect=aspect;cam.fov=fov;cam.position.copy(eye)
 if(!calm&&kick.v>.01){cam.position.x+=Math.sin(now*.071)*kick.v*.34;cam.position.y+=Math.sin(now*.093)*kick.v*.3}
 cam.lookAt(aim)
 if(Math.abs(shift)>.002)cam.setViewOffset(w,h,-shift*w,0,w,h);else cam.clearViewOffset()
 cam.updateProjectionMatrix();r.render(scene,cam);addEar(cam,eye.distanceTo(aim))
}
function homeScene(v,t,dt,aspect,cut){
 const tall=aspect<1,k=tall?1.55:Math.max(1,1.65/aspect)
 if(v.spot==='map'){
  const s=Math.sin(t*.12)*1.2;look(V(s,tall?66:40,tall?64:47),V(0,0,tall?4:3),tall?48:44,cut?0:2.6,dt)
 }else if(v.spot==null){
  const s=Math.sin(t*.16)*2.4
  look(V(-9+s,10.2*k,49+(k-1)*34),V(tall?-6:3,tall?-1:3.2,4),tall?52:44,cut?0:2.2,dt,tall?0:.13)
 }else{
  const m=landmarks[v.spot],s=Math.sin(t*.3)*1.1,a=V(...m.at),f=V(...m.from).sub(a).multiplyScalar(tall?1.35:1.08).add(a)
  f.x+=s;look(f,a,46,cut?0:2.4,dt,tall?0:-.0)
 }
 // The players kick a ball around on the beach.
 const team=v.people.slice(0,4),n=team.length;if(n<2)return
 if(circle?.n!==n){const crew=team.map((_,i)=>person(1,i*1.3));circle={n,crew,go:relay(local(0,0,0),crew,{T:.95,g:6,emote:true,at:k=>{const a=(k%n)/n*Math.PI*2+.6+(n>3?Math.floor(k/n)%2*.3:0);return [Math.cos(a)*2.05,Math.sin(a)*1.05]},how:k=>({y:.3,arc:k%3?.9:1.7,fwd:.5})})}}
 const big=v.spot==null?1.45:1.25,ox=tall?-2:4.4,oz=23.6,ball=circle.go(t,dt)
 const bx=ox+ball.x*big,by=ball.y*big-.56,bz=oz+ball.z*big;model('football',bx,by,bz,.62*big).rotation.set(t*7,0,t*5);disc('#1a1440',bx,-.53,bz,.6*big,.3)
 team.forEach((p,i)=>{const {a,b,skin,blob}=actor(p,i),q=circle.crew[i];a.position.set(ox+q.x*big,-.56,oz+q.z*big);a.scale.setScalar(big);a.rotation.set(0,0,0);b.position.y=q.y;b.rotation.set(0,q.ry,0);blob.visible=true;skin?.(q.clock,q.run,q.pose||undefined)})
}
let circle
/* ---------- Crazy Race: one chase camera per person on this screen ---------- */
let views=[],diners
function raceScene(v,t,dt,cut){
 const s=v.state;kitbag.dt=dt;views=v.own?[v.viewer||0]:crew(s)
 watch(s,screenUi);raceReact(s,views,v.round)
 for(const q of s.p)racer(kitbag,s,q,t,dt);raceThings(kitbag,s,t)
}
function racePanes(s,dt,now,cut){
 const W=size.x,H=size.y,list=panes(views.length===3?4:views.length,W,H),many=list.length>1,sharp=tiers[tier].shadow>0&&list.length<3
 // With a free quarter, it follows whoever leads.
 const who=views.length===3?[...views,s.p.reduce((a,p)=>p.pos<a.pos?p:a).i]:views
 if(sun.castShadow!==sharp)sun.castShadow=sharp
 r.setScissorTest(many)
 list.forEach((a,i)=>{
  const p=s.p[who[i]],c=chase(s,i<views.length?p:{...p,id:'lead',done:1},a.w/a.h,dt,cut,calm);cam.aspect=a.w/a.h;cam.fov=c.fov;cam.position.copy(c.eye)
  if(!calm&&kick.v>.01){cam.position.x+=Math.sin(now*.071)*kick.v*.2;cam.position.y+=Math.sin(now*.093)*kick.v*.18}
  cam.lookAt(c.aim);cam.clearViewOffset();cam.updateProjectionMatrix();world.dome.position.copy(cam.position);eye.copy(c.eye);aim.copy(c.aim)
  const f=c.aim.clone().sub(c.eye).setY(0).normalize().multiplyScalar(13).add(V(p.x,p.y,p.z));sun.target.position.set(Math.round(f.x*2)/2,Math.round(f.y),Math.round(f.z*2)/2);sun.position.set(...world.spec.sun[2]).multiplyScalar(3.2).add(sun.target.position)
  for(const n of racers.list){const d=Math.hypot(n.x-c.eye.x,n.z-c.eye.z);n.o.visible=(n.i!==p.i||i>=views.length)&&d<42;n.o.scale.setScalar(1);const k=clamp(d*.085,.2,3.2);n.o.scale.set(k*2,k*.7,1)}
  if(many){r.setViewport(a.x,H-a.y-a.h,a.w,a.h);r.setScissor(a.x,H-a.y-a.h,a.w,a.h)}
  r.render(scene,cam);addEar(cam,eye.distanceTo(aim)+4,many?(a.x+a.w/2)/W:.5,a.w/W)
 })
 if(many){r.setScissorTest(false);r.setViewport(0,0,W,H)}
}
/* ---------- Golf Target: one camera per golfer on this screen ---------- */
function golfScene(v,t,dt){
 const s=v.state;views=v.own?[v.viewer||0]:golfCrew(s);if(views.length>4)views=views.slice(0,4)
 watch(s,screenUi);golfReact(s,views,v.round);golfers(kitbag,s,t,dt,views)
}
function golfPanes(s,dt,now,cut){
 const W=size.x,H=size.y,list=panes(views.length===3?4:views.length,W,H),many=list.length>1,sharp=tiers[tier].shadow>0&&list.length<3
 if(sun.castShadow!==sharp)sun.castShadow=sharp
 r.setScissorTest(many)
 // With a free quarter, it watches the green.
 list.forEach((a,i)=>{
  const p=i<views.length?s.p[views[i]]:{...s.p[views[0]],id:'lead',i:-1,st:'done',b:undefined},c=golfCam(s,p,a.w/a.h,dt,cut,calm);cam.aspect=a.w/a.h;cam.fov=c.fov;cam.position.copy(c.eye)
  if(!calm&&kick.v>.01){cam.position.x+=Math.sin(now*.071)*kick.v*.2;cam.position.y+=Math.sin(now*.093)*kick.v*.18}
  cam.lookAt(c.aim);cam.clearViewOffset();cam.updateProjectionMatrix();world.dome.position.copy(cam.position);eye.copy(c.eye);aim.copy(c.aim)
  const f=c.aim.clone().sub(c.eye).setY(0).normalize().multiplyScalar(16).add(c.eye);sun.target.position.set(Math.round(f.x*2)/2,Math.round(c.aim.y/4)*4,Math.round(f.z*2)/2);sun.position.set(...world.spec.sun[2]).multiplyScalar(3.2).add(sun.target.position)
  for(const n of only)n.o.visible=i<views.length&&n.i===views[i]
  for(const n of labels){const d=Math.hypot(n.x-c.eye.x,n.z-c.eye.z),k=clamp(d*.075,.2,30)*n.k;if(n.i>=0)n.o.visible=n.i!==views[i]&&d>3&&d<120;n.o.scale.set(k*2,k*.7,1)}
  if(many){r.setViewport(a.x,H-a.y-a.h,a.w,a.h);r.setScissor(a.x,H-a.y-a.h,a.w,a.h)}
  r.render(scene,cam);addEar(cam,eye.distanceTo(aim)+4,many?(a.x+a.w/2)/W:.5,a.w/W)
 })
 if(many){r.setScissorTest(false);r.setViewport(0,0,W,H)}
}
const caster=new T.Raycaster,floorPlane=new T.Plane(V(0,1,0),-.03)
function lobbyScene(v,t,aspect){
 const tall=aspect<1,sway=Math.sin(t*.25)*.35
 look(V(sway,tall?1.7:3.3,17),V(sway*.4,tall?-2.1:2.5,0),40,0,0);cam.aspect=aspect;cam.fov=40;cam.position.copy(eye);cam.lookAt(aim);cam.clearViewOffset();cam.updateProjectionMatrix();cam.updateMatrixWorld()
 const hit=V(0,0,0),up=V(0,0,0)
 v.people.forEach((p,i)=>{
  const slot=v.slots[i];if(!slot||!slot.h)return
  const x=(slot.x+slot.w/2)/size.x*2-1,y=1-(slot.y+slot.h)/size.y*2,y2=1-slot.y/size.y*2
  caster.setFromCamera({x,y},cam);if(!caster.ray.intersectPlane(floorPlane,hit))return
  up.copy(hit).project(cam);const top=V(x,y2,up.z).unproject(cam);const tallness=Math.min(top.distanceTo(hit),slot.w/size.x*2*cam.position.distanceTo(hit)*Math.tan(cam.fov*Math.PI/360)*aspect*1.25)
  const o=actor(p,i,v.g>=6||v.g===0),{a,b,skin,blob}=o,s=tallness/2.35
  a.position.copy(hit);a.scale.setScalar(s);a.rotation.set(0,0,0)
  if(v.g===0){b.position.y=v.hop?.[p.id]>t?Math.abs(Math.sin((v.hop[p.id]-t)*9))*.35:0;b.rotation.set(0,Math.PI+.42-(hit.x-eye.x)*.03,0);blob.visible=true;spar(kitbag,o,p,i,t);floorMark(v,i,hit,s);return}
  if(v.g===1){const y=v.hop?.[p.id]>t?Math.abs(Math.sin((v.hop[p.id]-t)*9))*.35:0;park(kitbag,o,p,i,t,Math.PI+.62-(hit.x-eye.x)*.03,V(hit.x,hit.y+y,hit.z),s);floorMark(v,i,hit,s);return}
  const act=warmup(v.g,i,t),face=Math.PI+Math.sin(t*.8+i)*.16-(hit.x-eye.x)*.03-(act.item&&!act.ball?.35:0)
  b.position.y=(act.y||0)+(act.pose?.jump||0)+(v.hop?.[p.id]>t?Math.abs(Math.sin((v.hop[p.id]-t)*9))*.35:0);b.rotation.set(0,face,0);blob.visible=true;skin?.(t+i*.6,act.run,act.pose)
  if(act.item&&!act.gone){const arm=new T.Group,grip=new T.Group;arm.position.set(hit.x,hit.y+b.position.y*s,hit.z);arm.rotation.y=face;arm.scale.setScalar(s);dynamic.add(arm);arm.add(grip);grip.position.copy(act.pose.palm);if(!act.ball)grip.quaternion.setFromUnitVectors(V(0,1,0),act.pose.shaft);model(act.item,act.ball?-act.pose.side*.2:0,0,act.ball?-.1:0,act.ball?.64:1,grip)}
  floorMark(v,i,hit,s)
 })
}
const floorMark=(v,i,hit,s)=>{const c=colors[v.team?i%2:i];disc(c,hit.x,hit.y+.012,hit.z,s*1.5,.55);ring('#fff6e0',hit.x,hit.y+.02,hit.z,s*1.6)}
let steps=''
function podiumScene(v,t,aspect){
 const rank=v.rank,tall=aspect<1,key=rank.map(x=>x.place).join()+rank.map(x=>x.color).join()
 if(steps!==key){steps=key;podium.clear();const k=new Kit;rank.forEach(({place,x,color})=>{const h=[1.7,1.05,.6][place]??.18;k.add('box',color,x,h/2,0,1.9,h,1.9,{shade:.35});k.add('box',paint.cream,x,h+.04,0,2.04,.12,2.04);for(let i=0;i<3-place;i++)k.add('dia',paint.yellow,x+(i-(2-place)/2)*.4,h*.55,.97,.34,.42,.12)});k.add('disc','#4a2f8f',0,.03,0,rank.length*2.1+4,.12,8);k.add('disc',paint.yellow,0,.02,0,rank.length*2.1+4.4,.1,8.4);k.mesh(podium)}
 const wide=Math.max(rank.length*1.1+2.2,4.4),d=Math.max(9.5,wide/(Math.tan(20*Math.PI/180)*aspect*(tall?1:.66)))
 look(V(Math.sin(t*.22)*3,3.4+(tall?1.5:0),d),V(0,tall?.2:1.75,0),40,0,0,tall?0:-.16)
 rank.forEach(({p,place,x},i)=>{
  const {a,b,skin,blob}=actor(p,p.i,true),h=([1.7,1.05,.6][place]??.18)+.1,win=place===0
  const c=(t*.95+i*.23)%1,act={...p,action:win?1-c:0,span:1,power:.75,lefty:i%2>0},po=pose(act,7)
  a.position.set(x,h,0);a.scale.setScalar(1.12);b.rotation.set(0,Math.PI+Math.sin(t*2+i)*(win?.4:.12),0);b.position.y=win?po.jump:0;blob.visible=true;skin?.(t+i*.4,false,win?po:undefined)
  if(win)model('crown',x,h+2.75+po.jump*1.1+Math.sin(t*3)*.06,0,1.1).rotation.y=t*1.5
 })
}
function matchScene(v,t,dt,aspect,cut){
 const s=v.state,g=s.g,T0=s.t,viewer=v.viewer||0;focus=viewer;own=!!v.own
 const [p,l,f]=isCourt(g)?baseline(s,viewer,aspect):overview(s,aspect)
 if(T0<0){
  // Establishing shot settles into the play camera during the countdown.
  const k=calm?1:smooth((T0+3)/2.3),side=isCourt(g)?-(s.p[viewer]?.i%2?-1:1):-1
  const a=isCourt(g)?V(side*4,9,17):g===1||g===11?V(-13,4,3):g===13?V(-9,3,11):g>13?V(-12,8,-6):V(-15,6.5,13)
  look(a.lerp(p,k),V(0,1.2,g===1||g===11?-6:g>13?-14:0).lerp(l,k),lerp(52,f,k),0,0)
 }else look(p,l,f,cut?0:isCourt(g)?8.5:g>13?1.8:4.2,dt,v.shift||0)
 watch(s,screenUi);const round=v.round||0,hue=i=>colors[i<0?0:teamed(s)?i%2:i]
 if(g===2)bombReact(s,screenUi,round,hue);if(g===3)warReact(s,screenUi,round,hue);if(g===6)futsalReact(s,screenUi,round,i=>colors[i]);if(g===9)ringReact(s,screenUi,round,hue);if(g===12)huntReact(s,screenUi,round,hue,viewer);if(g===16)discoReact(s,screenUi,round,hue)
 if(g===0)react(s,screenUi,v.round);if(g===5){serviceReact(s,screenUi,v.round);service(kitbag,s,t,dt,own?viewer:null)}
 if(g===11){const far=s.p.reduce((a,p)=>a+p.d,0)/s.p.length;s.p.forEach((p,i)=>{p.show=2-clamp((p.d-far)*.14,-2.2,3);if(ground.userData.strips[i])ground.userData.strips[i].offset.y=(p.d-p.show)/8%1})}
 if(g===0){kitbag.dt=dt;for(const q of s.p)fighter(kitbag,s,q,t,dt,viewer);arenaThings(kitbag,s,t)}else if(g===2)bombs(kitbag,scene,s,t,dt,viewer);else if(g===3)war(kitbag,scene,s,t,dt,viewer,v.venue);else if(g===9)hoops(kitbag,s,t,viewer);else if(g===12)hunt(kitbag,scene,s,t,dt,viewer,aspect);else if(g===16)disco(kitbag,scene,s,t,viewer)
 else{for(const q of s.p)player(s,q,t,viewer);if(g===6)futsal(kitbag,s,t);else objects(s,t)}
 for(const x of s.fx){const m=ring(x.c,x.x,.08,x.z,.5+(.36-x.t)*6,.75);m.scale.z=.5}
}
const held=new Set,release=new Map
function player(s,q,t,viewer){
 const g=s.g,p=g===11?{...q,z:q.show}:q,{a,b,skin,blob}=actor(p,p.i,g>=6),team=isTeam(g),c=colors[team?p.i%2:p.i]
 if(p.i===0){held.clear();release.clear()}
 a.position.set(p.x,0,p.z);const down=g===6&&p.slip>0;a.scale.setScalar(g===6?p.sz:1);b.rotation.y=p.angle;b.position.y=p.y+.03+(p.run&&!p.y?.07*Math.abs(Math.sin(t*12)):0)+(g===13?.02:0)
 blob.visible=p.y>-.1
 const slide=g===11&&p.duck>0&&!p.y,sport=g===5?p.h.length||p.tix.length?pose({beat:t+p.i},28):p.action>0?pose({beat:t},25):null:g===15&&p.st==='got'||g===6&&p.joy>0?pose({...p,action:0,beat:t+p.i},20):g===6&&p.ice>0?pose({beat:0},21):g>=6&&g!==11?pose(p,g):null
 b.rotation.z=p.hit>0?.4:p.fall>0?p.fall*7:0
 b.rotation.x=slide?1.12:g===11&&p.y>0?-.22:down?-1.45:!sport&&p.flash>0&&g!==11?-.3:0;if(down)b.position.y=.22;if(slide){b.position.y=.22;a.position.z-=.75}
 if(g===5&&(p.h.length||p.tix.length)){const hold=new T.Group;hold.position.set(p.x,b.position.y,p.z);hold.rotation.y=p.angle;dynamic.add(hold);carried(kitbag,p,t,hold)}
 if(sport&&g!==5){
  b.position.y+=sport.jump
  const arm=new T.Group;arm.position.set(p.x,b.position.y,p.z);arm.rotation.y=p.angle;dynamic.add(arm)
  const grip=new T.Group;grip.position.copy(sport.palm);arm.add(grip)
  if(g===15)tackle(s,p,t,b.position.y,sport,grip)
  else if(isCourt(g)||g>12){
   // In the duel the held bamboo mirrors the roll of the phone.
   if(g===13&&!p.action)grip.quaternion.setFromUnitVectors(V(0,1,0),V(Math.sin(p.blade)*(p.i?-1:1),Math.cos(p.blade),-.32).normalize());else grip.quaternion.setFromUnitVectors(V(0,1,0),sport.shaft)
   model(g===8?'racket':g===13?'bambu'+p.i:'club',0,0,0,1,grip)
  }
  arm.updateMatrixWorld(true)
  // The contact point follows the animated limb while physics responds immediately.
  if(s.ball?.striker===p.i&&s.ball.kind!=='serve'&&s.ball.lock>0&&g!==6&&p.action>0&&sport.t>.12&&sport.t<.47){
   const q=g===6?sport.foot.clone():sport.palm.clone();if(g===8)q.addScaledVector(sport.shaft,.94);q.z-=g===8?.1:.25
   release.set(s.ball,[arm.localToWorld(q),Math.sin(Math.PI*(sport.t-.12)/.35)**2])
  }
  if(g===10){
   const shot=s.o.find(q=>q.i===p.i&&q.type==='bowl'),at=V(sport.side*.13,-.14,-.1)
   if(shot&&sport.t>=.25&&sport.t<.44)release.set(shot,[grip.localToWorld(at.clone()),(.44-sport.t)/.19])
   if(!shot||p.action>0&&sport.t<.25){if(shot)held.add(shot);model('bowl'+p.i,at.x,at.y,at.z,.64,grip)}
  }
  if(p.action>0&&sport.t<.55)for(let i=0;i<6;i++){const u=sport.t-i*.03;if(u<0)continue;const m=new T.Mesh(geo.ball,flat(p.power>.72?'#ffb35a':'#ffffff',.5-i*.07));m.scale.setScalar(.2-i*.025);m.position.copy(sport.palm).addScaledVector(sport.shaft,isCourt(g)||g>12?1:.2);m.position.x+=sport.side*i*.13;arm.add(m)}
 }
 skin?.(g===11?(p.d||0)/6.4+p.i*.3:Math.max(0,s.t)+p.i*.3,p.run&&!p.fall&&!slide,sport||undefined)
 if(p.fall>0)return
 const mine=p.i===viewer&&!p.bot
 disc(c,p.x,.045,p.z,1.5,.34);ring(c,p.x,.055,p.z,1.55);if(mine)ring('#fff6e0',p.x,.05,p.z,1.75+.06*Math.sin(t*5))
 if(isCourt(g)&&(s.phase==='serve'&&s.server===p.i||s.smashFor===p.i))ring(s.smashFor===p.i?'#ff8938':'#f7ff46',p.x,.07,p.z,2.05+.22*Math.sin(t*8))
 const jump=(sport?.jump||0)+Math.max(0,p.y),label=tag(p.bot?'CPU':(p.name||'P'+(p.i+1)),c),far=eye.distanceTo(a.position)
 const k=clamp(far*.105,1.15,3.1);label.scale.set(k,k*.35,1);label.position.set(p.x,2.55*(g===6?p.sz:1)+(g===15&&p.st==='got'?1.75:jump)+k*.13,p.z);dynamic.add(label)
 if(g===13&&p.guard){const m=put('ring',c,p.x-(p.i?1:-1)*.55,1.35,p.z,1.9,1.9,1,.5);m.rotation.y=Math.PI/2.6*(p.i?1:-1)}
 if(g===13&&p.wind>0){const s=put('ball','#fff6e0',p.x,3.35,p.z,.95,.95,.2);s.position.z+=.2;put('box','#ff5a3a',p.x,3.35,p.z+.36,p.want==='h'?.66:.15,p.want==='h'?.15:.66,.05);for(const d of [-1,1]){const m=put('ball','#ff5a3a',p.x+(p.want==='h'?d*.31:0),3.35+(p.want==='h'?0:d*.31),p.z+.36,.24,.24,.06)}}
 if(g===13&&p.stun>.2)for(let i=0;i<3;i++)put('ball','#ffe27a',p.x+Math.cos(t*6+i*2.1)*.6,2.6,p.z+Math.sin(t*6+i*2.1)*.6,.18)
 if(g===11&&mine&&p.pace<.25&&s.t>1&&!p.done&&p.stun<=0)ring('#ffe27a',p.x,.07,p.z,2+.2*Math.sin(t*9))
 if(g===10&&!s.o.some(o=>o.type==='bowl'&&o.i===p.i))for(let i=1;i<9;i++)disc(i>6?'#ffe27a':'#ffffff',p.x+p.aim*i*.19,.05,p.z-i*.61,.2+(i===8?.16:0),.85)
}
// What the arena's own drawing code may use.
const kitbag={put:(...a)=>put(...a),ring:(...a)=>ring(...a),disc:(...a)=>disc(...a),flat:(...a)=>flat(...a),model:(...a)=>model(...a),tag:(...a)=>tag(...a),actor:(...a)=>actor(...a),ready:l=>dressed(l),hide:o=>{o.seen=0},dynamic,eye,colors,get frame(){return frame}}
const Y=V(0,1,0),seg=(c,a,b,w,o)=>{const d=b.clone().sub(a),l=d.length()||.001,m=put('box',c,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,w,l,w,o);m.quaternion.setFromUnitVectors(Y,d.divideScalar(l));return m}
const water=-.95
// Rod, line, float and fish of one angler. The rod's angle is the phone's angle.
function tackle(s,p,t,y0,sport,grip){
 const fight=p.st==='fight'||p.st==='land',base=V(p.x,y0,p.z).add(sport.palm)
 if(p.st==='got'){
  const u=smooth((2.1-p.tm)/.4),m=model('ikan'+p.f,lerp(p.x*.8,p.x,u),lerp(water,3.02,u)+Math.sin(u*Math.PI)*1.6,lerp(edge-1.2,p.z,u),1.25);m.rotation.set(0,Math.sin(t*2.2)*.5,Math.sin(t*15)*.13);return
 }
 let e=lerp(.08,1.32,p.lift);if(p.action>0){const u=sport.t;e=u<.3?lerp(e,2.4,smooth(u/.3)):u<.6?lerp(2.4,.25,smooth((u-.3)/.3)):lerp(.25,e,smooth((u-.6)/.4))}
 const side=Math.sin(p.lean*.8),dir=V(side*Math.cos(e)+side*.35,Math.sin(e),-Math.cos(e)).normalize()
 grip.quaternion.setFromUnitVectors(Y,dir);model('joran',0,0,0,1,grip)
 // Where the hook end is.
 const out=p.st==='fly'&&p.tm<=0||p.st==='idle'||p.st==='lost',end=V(p.bx,water,p.bz)
 if(fight){end.z=fishAt(p);end.x=lerp(p.x*.85,p.bx,clamp(p.d/(p.d0||1),0,1))+Math.sin(t*2.1+p.i)*(.25+p.wild*.9);end.y=water-.12}
 else if(p.st==='wait')end.y+=Math.sin(t*2.4+p.i)*.05
 else if(p.st==='nibble')end.y-=.16*Math.abs(Math.sin(t*16))
 else if(p.st==='bite'){end.y-=.34+.1*Math.sin(t*22);end.x+=Math.sin(t*31)*.08}
 const pull=fight?p.T:.05,to=end.clone().sub(base).normalize(),L=2.75,at=u=>base.clone().addScaledVector(dir,L*u).addScaledVector(to,pull*u*u*.95)
 let a=at(.15);for(let i=1;i<=6;i++){const b=at(.15+.85*i/6);seg(i<3?'#ffc531':i<5?'#ffe9a8':'#ffffff',a,b,.075-i*.007);a=b}
 const tip=a
 if(out){const hang=tip.clone();hang.y-=.8;hang.x+=Math.sin(t*2+p.i)*.06;seg('#ffffff',tip,hang,.022);model('pelampung',hang.x,hang.y-.1,hang.z,.62)}
 else{
  if(p.st==='fly'){const u=clamp(p.tm/p.T0,0,1);end.set(lerp(tip.x,p.bx,u),lerp(tip.y,water,u)+4*u*(1-u)*(1.4+p.last*2.4),lerp(tip.z,p.bz,u))}
  const hot=fight&&p.T>red,c=hot?(Math.sin(t*40)>0?'#ff3b30':'#ffffff'):fight&&p.T>.8?'#ffb03a':'#ffffff',sag=fight?Math.max(0,.55-p.T)*1.6:.7,q=u=>{const v=tip.clone().lerp(end,u);v.y-=4*u*(1-u)*sag;v.y=Math.max(v.y,water);if(hot)v.x+=Math.sin(t*90+u*20)*.03;return v}
  let b=q(0);for(let i=1;i<=9;i++){const n=q(i/9);seg(c,b,n,fight?.055:.036);b=n}
  if(!fight)model('pelampung',end.x,end.y,end.z,p.st==='fly'?1:1.7)
 }
 if(p.st==='wait'||p.st==='nibble'||p.st==='bite'){const f=p.st==='bite'?3.2:p.st==='nibble'?1.8:.5,u=t*f%1;ring('#ffffff',end.x,water+.02,end.z,.4+u*(p.st==='bite'?2.6:1.3),.7*(1-u))}
 if(p.st==='bite'){const k=1+.18*Math.sin(t*20);put('box','#f0483e',p.x,3.95,p.z,.26*k,.85*k,.2);put('ball','#f0483e',p.x,3.25,p.z,.32*k)}
 if(fight){
  const big=[.9,1,1.3,1.5,1.6,2,2.3,2.7][p.f],leap=p.wild>.55?Math.sin(t*4.6+p.i)*(.55+big*.35):-1
  disc('#12406e',end.x,water+.01,end.z,big*1.1,.42).scale.y=big*.5
  if(leap>0||p.st==='land'){const m=model('ikan'+p.f,end.x,water+Math.max(.1,leap),end.z,1.65);m.rotation.set(0,Math.sin(t*1.7)*.8+(p.i%2?Math.PI:0),Math.cos(t*4.6+p.i)*.8)}
  else{const m=put('box','#2c5f9a',end.x,water+.1,end.z,.4*big,.22,.05);m.rotation.y=Math.sin(t*3)*.5}
  const u=t*2.2%1;ring('#ffffff',end.x,water+.02,end.z,.5+u*(1+p.wild*1.8),.7*(1-u))
 }
 if(p.st==='idle'){const y=3.75,x0=p.x-1,want=sling(s.spot.z);put('box','#26305e',p.x,y,p.z,2.16,.36,.08);put('box','#77ff46',x0+2*want,y,p.z+.05,.34,.3,.06);const f=p.charge;if(f)put('box','#ffc531',x0+f,y-.02,p.z+.09,2*f,.13,.05)}
}
// The shoal everyone aims for.
function shoal(s,t){
 const {x,z}=s.spot,pulse=1+.05*Math.sin(t*4);ring('#ffe27a',x,water+.03,z,4.9*pulse,.95);disc('#ffe27a',x,water+.01,z,4.7*pulse,.16)
 for(let i=0;i<7;i++){const a=t*(.7+i%3*.18)*(i%2?1:-1)+i*.9,R=.6+i%4*.42,m=disc('#12406e',x+Math.cos(a)*R,water+.02,z+Math.sin(a)*R,.62+i%3*.2,.45);m.scale.y=.26;m.rotation.z=-a+(i%2?-Math.PI/2:Math.PI/2);const u=(t*.9+i*.37)%1;put('ball','#ffffff',x+Math.sin(i*2.4)*1.7,water+u*.35,z+Math.cos(i*3.1)*1.7,.16*(1-u),undefined,undefined,.8)}
}
function objects(s,t){
 const g=s.g
 if(g===15)return shoal(s,t)
 if(g===11){
  s.p.forEach((p,i)=>{
   const x=strip(i,s.p.length)
   for(const o of s.o){const gap=o.d-p.d;if(gap<-7||gap>44)continue;const z=p.show-gap;if(o.kind==='block')for(const l of o.l)model('block',x+l*1.25,0,z);else model(o.kind==='low'?'hurdle':'gate',x,0,z)}
   const end=s.goal-p.d;if(end<44&&end>-7)model('finish',x,0,p.show-end)
  });return
 }
 if(g===8){
  const b=s.ball
  if(s.phase==='rally'&&b.rally&&b.lock<.15){const c=b.kind==='lob'?'#67ffff':b.kind==='smash'?'#ff5037':b.drive>.74?'#ffac24':'#eaffa0';for(let j=1;j<=9;j++){const d=j*.013;put('ball',c,b.x-b.vx*d,Math.max(.2,b.y-b.vy*d-4.5*d*d),b.z-b.vz*d,.36-j*.033,undefined,undefined,.62-j*.06)}}
  if(s.phase==='rally'&&!b.bounce){const eta=(b.vy+Math.sqrt(Math.max(0,b.vy*b.vy+18*(b.y-.32))))/9,x=b.x+b.vx*eta,z=b.z+b.vz*eta;if(Math.abs(x)<7.9&&Math.abs(z)<5.3){ring('#eeff70',x,.06,z,.8+Math.min(1,eta)*.8);disc('#eeff70',x,.05,z,.7,.35)}}
 }
 if(g===7&&s.ball){const b=s.ball,eta=(b.vy+Math.sqrt(Math.max(0,b.vy*b.vy+18*(b.y-.32))))/9;ring('#ff5d8a',clamp(b.x+b.vx*eta,-7.9,7.9),.06,clamp(b.z+b.vz*eta,-5.1,5.1),1+Math.min(1,eta)*.9)}
 for(const o of [...s.o,...(s.ball?[s.ball]:[])]){
  if(held.has(o))continue
  let {type,x,z,y}=o
  if(release.has(o)){const [v,w]=release.get(o);x+=(v.x-x)*w;z+=(v.z-z)*w;y=lerp(y||.39,Math.max(.36,v.y),w)}
  if(type==='gem'){model('gem',x,.8+Math.sin(t*4+x)*.14,z).rotation.y=t*2.4+x;disc('#ffe27a',x,.04,z,1.1,.4)}
  if(type==='pin')model('pin',x,0,z)
  if(['ball','bowl'].includes(type)){
   const name=type==='bowl'?'bowl'+o.i:g===7?'volley':'tennis',d=g===8?.42:.84
   disc('#1a1440',x,.04,z,d*1.05,.32);const m=model(name,x,y||.42,z,d)
   m.rotation.set(-(o.vz??-6)*t*.6%6.28,0,-(o.vx||0)*t*.6%6.28)
  }
 }
}
// Where a point on the page lands in the shooting window of Buru Monster, from -1 to 1 on both axes.
export function aimAt(x,y){
 if(!size.x)return null;const v=V(x/size.x*2-1,1-y/size.y*2,.5).unproject(cam).sub(cam.position),k=-cam.position.z/v.z;if(!(k>0))return null
 return [clamp((cam.position.x+v.x*k)/SX,-1,1),clamp((cam.position.y+v.y*k-Y0)/(Y1-Y0)*2-1,-1,1)]
}
export {venue,fixed,project,panes,crew,golfCrew}
export const spots=()=>landmarks.map(l=>project(l.at[0],l.at[1]+2.4,l.at[2]))
