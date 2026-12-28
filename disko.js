// Draws Ramein Beat: the dance floor in 3D, and one falling-note lane board per player on a flat canvas.
import * as T from 'three'
import {pose} from './pose.js'
import {play} from './sfx.js'
import {burst,mood,confetti} from './juice.js'
import {songs,arrange,upcoming,infoOf,LEAD,GRADES,levelNames} from './irama.js'
import {keep,listen,stand} from './pesta.js'
const V=(x,y,z)=>new T.Vector3(x,y,z),clamp=T.MathUtils.clamp
export const beatOf=(s,t)=>(()=>{const b=arrange(s.song).beats;let lo=0,hi=b.length-1;while(lo<hi){const m=lo+hi+1>>1;if(b[m].t<=t)lo=m;else hi=m-1}const n=b[lo+1]||{t:b[lo].t+.5};return lo+(t-b[lo].t)/(n.t-b[lo].t)})()
let floor
export function discoShot(s,aspect){
 const n=s.p.length,tall=aspect<1.05,sway=Math.sin(s.t*.3)*1.1,cols=Math.min(4,n),solo=!tall&&s.p.filter(p=>!p.bot).length===1,d=tall?11.5:Math.max(9.2,cols*2.3)+(solo?2.6:0);return [V(sway,tall?3.6:3.1,d),V(sway*.3,tall?.1:1.35,-1),44]
}
export function disco(K,scene,s,t,viewer){
 if(!floor){const g=new T.BoxGeometry(1.42,.2,1.42);floor=keep(scene,new T.InstancedMesh(g,new T.MeshBasicMaterial(),96));floor.frustumCulled=false}
 floor.visible=true;const beat=beatOf(s,Math.max(0,s.t)),pulse=1-beat%1,b=Math.floor(beat),d=new T.Object3D,c=new T.Color,snow=infoOf(s.song).secret,set=snow?['#9fe4ff','#ffffff','#ff5a6a','#3fc98a']:['#ff4f9a','#ffc531','#30d5c8','#7a5cff']
 if(snow)for(let i=0;i<90;i++){const u=(t*(.07+i%5*.012)+i*.618)%1;K.put('ball','#ffffff',((i*7.3)%20)-10+Math.sin(t*.8+i)*.5,9.5*(1-u),((i*3.7)%11)-8,.07+i%4*.03)}
 for(let i=0;i<96;i++){const x=i%12,z=Math.floor(i/12),k=set[(x+z+b)%4];d.position.set((x-5.5)*1.5,-.11,(z-4.6)*1.5);d.updateMatrix();floor.setMatrixAt(i,d.matrix);floor.setColorAt(i,c.set(k).multiplyScalar((x+z+b)%2?.35+.65*pulse:.3))}
 floor.instanceMatrix.needsUpdate=true;floor.instanceColor.needsUpdate=true
 for(const e of [-1,1]){const q=K.model('speaker',e*7.6,0,-3.6,1+.05*pulse);q.rotation.y=-e*.4;const q2=K.model('speaker',e*9.3,0,-1.6,.9+.05*pulse);q2.rotation.y=-e*.6
  for(let i=0;i<3;i++){const a=Math.sin(t*(.7+i*.2)+i*2)*e*.5,m=K.put('box',set[(b+i)%4],e*(6-i*1.7),5,-5,.5+.3*pulse,13,.05,.16);m.rotation.z=a}}
 const n=s.p.length,row=n>4?Math.ceil(n/2):n
 s.p.forEach((p,i)=>{
  const r=Math.floor(i/row),k=i%row,m=r?n-row:row,x=(k-(m-1)/2)*(m>3?2.35:2.8),z=.4-r*2.5,hot=p.cb>=30,lost=p.weak||s.t-p.ga<.7&&p.g===3
  const po=lost?pose({beat:t},25):s.t<LEAD-.4?pose({beat:t+i},21):pose({beat:beat*Math.PI/5+(hot?0:0)},hot&&b%8<4?20:22);if(!lost&&hot&&b%8<4)po.jump=.42*Math.abs(Math.sin(beat*Math.PI))
  stand(K,p,{x,y:0,z,ry:Math.PI+(lost?0:Math.sin(beat*Math.PI/2)*.32),pose:po,t,mine:i===viewer&&!p.bot})
  if(p.beam&&p.g<2)K.ring(p.g?'#8fe8ff':'#ffe27a',x,.08,z,1.6+(s.t-p.ga)*6,clamp(1-(s.t-p.ga)*4,0,1))
  if(p.cb>=50)for(let j=0;j<4;j++){const u=(t*1.4+j*.25)%1;K.put('dia',set[j],x+Math.sin(j*2.2+t*3)*.7,.2+u*2.2,z+Math.cos(j*2.7+t*2)*.5,.26*(1-u))}
  p.sx=undefined
 })
}
export function discoReact(s,ui,round,hue,mine){
 listen('irama',s,round,e=>{const p=s.p[e.i];if(!p||p.bot&&e.k!=='jam')return
  if(e.k==='jam'&&!p.bot&&e.v%2===0){ui.banner('JAM '+e.v+'!',hue(e.i));play('cheer',.25);mood.cheer=1}
  if(e.k==='weak')ui.banner('LEMAS! '+p.name,'#ff8a7a');if(e.k==='back')ui.banner(p.name+' BANGKIT!','#7dffb0')
 })
}
/* ---------- Lane boards ---------- */
const hues7=['#f3f6ff','#58b4ff','#f3f6ff','#ffc531','#f3f6ff','#58b4ff','#f3f6ff'],hues4=['#ff6f9c','#58b4ff','#7be36a','#ffc531'],shine=['#ffe27a','#7dffb0','#8fb8ff','#ff7a7a']
// Phones hear about the match thirty times a second; the notes glide in between.
let glide={t:0,at:0,id:''}
export function songTime(s,now,round){
 const id=round+'/'+s.song;if(glide.id!==id||Math.abs(s.t-glide.t)>.16){glide={id,t:s.t,at:now};return s.t}
 glide.t+=Math.min(.1,(now-glide.at)/1000);glide.at=now;glide.t+=(s.t-glide.t)*.12;return glide.t
}
export function board2d(e,s,p,T0,{keys=[],color='#fff',small=false,name='',touch=false}={}){
 const r=Math.min(2,devicePixelRatio||1),W=e.clientWidth,H=e.clientHeight;if(!W||!H)return;if(e.width!==Math.round(W*r)||e.height!==Math.round(H*r)){e.width=Math.round(W*r);e.height=Math.round(H*r)}
 const c=e.getContext('2d');c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,W,H)
 const n=p.k,hue=n===7?hues7:hues4,side=small?7:12,x0=side,w=(W-side*2)/n,cap=touch?Math.min(110,H*.2):small?26:46,line=H-cap-6,span=1.35/(s.sp||1),Y=t=>line-(t-T0)/span*line,now=s.t
 const shape=(x,y,w,h,q)=>{c.beginPath();c.roundRect(x,y,w,h,q)}
 c.fillStyle='#120c33d9';shape(0,0,W,H,14);c.fill();c.save();shape(0,0,W,H,14);c.clip()
 for(let i=0;i<n;i++){c.fillStyle=i%2?'#ffffff0a':'#ffffff14';c.fillRect(x0+i*w,0,w,line);if(p.dn>>i&1||p.beam>>i&1){const g=c.createLinearGradient(0,line,0,line-H*.45);g.addColorStop(0,hue[i]+'bb');g.addColorStop(1,hue[i]+'00');c.fillStyle=g;c.fillRect(x0+i*w,line-H*.45,w,H*.45)}}
 c.fillStyle='#ffffff30';for(let i=1;i<n;i++)c.fillRect(x0+i*w-.5,0,1,line)
 if(s.song>=0)for(const b of arrange(s.song).beats){if(b.t<T0||b.t>T0+span)continue;c.fillStyle=b.bar?'#ffffff55':'#ffffff1c';c.fillRect(x0,Y(b.t),W-side*2,b.bar?2:1)}
 // Notes, long ones first so heads stay on top.
 const nh=Math.max(9,Math.min(20,w*.36)),list=upcoming(s,n,span),gone=i=>i<p.ix||p.gone.includes(i)
 for(const [i,t,k,l] of list){if(!l)continue;const held=p.ln.some(q=>q.l===k&&Math.abs(q.e-t-l)<.02);if(gone(i)&&!held)continue;const y0=held?line:Math.min(line,Y(t)),y1=Y(t+l);if(y1>=y0)continue;c.fillStyle=hue[k]+(held?'ee':'88');shape(x0+k*w+w*.16,y1,w*.68,y0-y1,5);c.fill()}
 for(const [i,t,k] of list){if(gone(i))continue;const y=Y(t);if(y>line+nh*2||y<-nh)continue;const g=c.createLinearGradient(0,y-nh,0,y);g.addColorStop(0,'#ffffff');g.addColorStop(.35,hue[k]);c.fillStyle=g;shape(x0+k*w+2,y-nh/2,w-4,nh,Math.min(6,nh/2));c.fill();c.lineWidth=1.5;c.strokeStyle='#120c33';c.stroke()}
 c.fillStyle='#ffffff';c.fillRect(x0,line-1.5,W-side*2,3);c.fillStyle=color+'66';c.fillRect(x0,line+2,W-side*2,5)
 // Sparks on the line for the last hit.
 const age=now-p.ga;if(p.g>=0&&p.g<2&&age<.22&&p.gl!=null){const x=x0+(p.gl+.5)*w,q=age/.22;c.strokeStyle=shine[p.g];c.globalAlpha=1-q;c.lineWidth=5*(1-q)+1;c.beginPath();c.arc(x,line,w*(.35+q*.7),0,7);c.stroke();for(let j=0;j<6;j++){const a=j*1.05+p.ga*9;c.beginPath();c.moveTo(x+Math.cos(a)*w*.3*(1+q),line+Math.sin(a)*w*.3*(1+q));c.lineTo(x+Math.cos(a)*w*.55*(1+q*1.6),line+Math.sin(a)*w*.55*(1+q*1.6));c.stroke()}c.globalAlpha=1}
 for(let i=0;i<n;i++){const on=p.dn>>i&1;c.fillStyle=on?hue[i]:'#2b1d63';shape(x0+i*w+2,line+8,w-4,H-line-12,8);c.fill();c.fillStyle=on?'#1a1244':hue[i];c.font='800 '+(small?13:touch?26:17)+'px Baloo,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(keys[i]||'',x0+(i+.5)*w,line+8+(H-line-12)/2+1)}
 // Life on the edge, pills on the other edge.
 c.fillStyle='#ffffff22';c.fillRect(2,0,side-4,line);c.fillStyle=p.weak?'#ff5a5a':p.hp>300?'#4be36a':'#ffc531';c.fillRect(2,line*(1-p.hp/1000),side-4,line*p.hp/1000)
 for(let i=0;i<5;i++){c.fillStyle=i<p.pill?'#ffe27a':'#ffffff22';shape(W-side+2,line-12-i*16,side-4,12,3);c.fill()}
 c.textAlign='center'
 if(p.g>=0&&age<.6){const q=clamp(age*9,0,1),z=(small?21:34)*(1.35-.35*q);c.globalAlpha=clamp((.6-age)*4,0,1);c.font='400 '+z+'px Titan,sans-serif';c.lineWidth=6;c.strokeStyle='#120c33';const y=line*.62;c.strokeText(GRADES[p.g],W/2,y);c.fillStyle=shine[p.g];c.fillText(GRADES[p.g],W/2,y);if(p.g&&p.g<3&&!small){c.font='800 13px Baloo,sans-serif';c.fillStyle='#ffffff';c.fillText(p.ge>0?'telat dikit':'kecepetan',W/2,y+z*.72)}c.globalAlpha=1}
 if(p.cb>2){const z=small?26:46;c.font='400 '+z+'px Titan,sans-serif';c.lineWidth=7;c.strokeStyle='#120c33';c.strokeText(p.cb,W/2,line*.4);c.fillStyle=p.cb>=50?'#ffe27a':'#ffffff';c.fillText(p.cb,W/2,line*.4);c.font='800 '+(small?10:14)+'px Baloo,sans-serif';c.fillStyle='#ffffffcc';c.fillText('KOMBO'+(p.jam?' · JAM '+p.jam:''),W/2,line*.4+z*.68)}
 c.restore();c.textAlign='left';c.textBaseline='alphabetic'
 c.font='800 '+(small?13:17)+'px Baloo,sans-serif';c.fillStyle=color;shape(8+side,8,W-16-side*2,small?22:30,9);c.fill();c.fillStyle='#fff';c.fillText(name.slice(0,small?6:11),16+side,small?24:29);c.textAlign='right';c.fillText(Math.round(p.score).toLocaleString('id'),W-side-16,small?24:29)
}
export {songs,levelNames,infoOf}
