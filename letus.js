// Weapon effects for Meriam Ngamuk: lightning, fire, smoke, shockwaves. Everything is one mesh of flat cards
// facing the camera, drawn in one call. It only draws; the match never depends on it.
import * as T from 'three'
import {keep} from './pesta.js'
const MAX=1600,TAU=Math.PI*2,R=(a=1,b=0)=>b+Math.random()*(a-b),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k
const GLOW=0,PUFF=1,RING=2,STREAK=3,FLAME=4
let mesh,place,paint,extra,gloom=0,n=0,parts=[],shows=[],now=0
const tint={},rgb=c=>tint[c]??=new T.Color(c).toArray()
function build(){
 const g=new T.InstancedBufferGeometry,q=new T.PlaneGeometry(2,2);g.index=q.index;g.setAttribute('position',q.attributes.position)
 const attr=(name,size)=>{const a=new T.InstancedBufferAttribute(new Float32Array(MAX*size),size);a.setUsage(T.DynamicDrawUsage);g.setAttribute(name,a);return a}
 place=[attr('aAt',4),attr('aTurn',2)];paint=attr('aTint',4);extra=attr('aMore',3)
 mesh=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,toneMapped:false,
  vertexShader:`attribute vec4 aAt;attribute vec2 aTurn;attribute vec4 aTint;attribute vec3 aMore;varying vec2 vUv;varying vec4 vTint;varying vec3 vMore;
void main(){vUv=position.xy;vTint=aTint;vMore=aMore;vec2 p=position.xy*aAt.zw;float c=cos(aTurn.x),s=sin(aTurn.x);gl_Position=projectionMatrix*viewMatrix*vec4(aAt.x+p.x*c-p.y*s,aAt.y+p.x*s+p.y*c,aTurn.y,1.);}`,
  fragmentShader:`varying vec2 vUv;varying vec4 vTint;varying vec3 vMore;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float k=vMore.x,seed=vMore.z,d=length(vUv),a;vec3 c=vTint.rgb;
 if(k<.5)a=pow(max(0.,1.-d),2.);
 else if(k<1.5){d+=(noise(vUv*2.6+seed)-.5)*.5;a=smoothstep(.98,.66,d);c*=.74+.34*smoothstep(-.7,.5,vUv.y-.35*noise(vUv*3.+seed));}
 else if(k<2.5)a=smoothstep(.16,.02,abs(d-.82));
 else if(k<3.5)a=pow(max(0.,1.-abs(vUv.y)),1.4)*smoothstep(1.,.72,abs(vUv.x));
 else{float up=vUv.y*.5+.5,w=(1.-up)*.78*smoothstep(0.,.22,up)+.05;float x=vUv.x+(noise(vec2(up*3.-seed,seed))-.5)*.75*up;a=smoothstep(w,w*.62,abs(x))*smoothstep(1.,.86,up);c=mix(vec3(1.,.93,.6),c,smoothstep(.1,.75,abs(x)/max(w,.02)*.8+up*.45));}
 a*=vTint.a;if(a<.004)discard;gl_FragColor=vec4(c,a);
 #include <colorspace_fragment>
 gl_FragColor=vec4(gl_FragColor.rgb*a,a*(1.-vMore.y));}`}))
 mesh.frustumCulled=false;mesh.renderOrder=8;return mesh
}
// One card. add 0 covers what is behind it, 1 only lightens it.
function card(kind,c,x,y,z,w,h,turn,a,add=0,seed=0){
 if(n>=MAX||a<=0)return
 const k=rgb(c);place[0].setXYZW(n,x,y,w,h);place[1].setXY(n,turn,z);paint.setXYZW(n,k[0],k[1],k[2],Math.min(1,a));extra.setXYZ(n,kind,add,seed);n++
}
const glow=(c,x,y,r,a,z=2,add=.8)=>card(GLOW,c,x,y,z,r,r,0,a,add),ring=(c,x,y,r,a,flat=1,z=2.1)=>card(RING,c,x,y,z,r,r*flat,0,a,.3)
function line(c,x0,y0,x1,y1,w,a,z=2.2,add=.2){const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy);card(STREAK,c,(x0+x1)/2,(y0+y1)/2,z,l/2*1.12,w,Math.atan2(dy,dx),a,add)}
// A jagged path, the same for the same seed.
function crooked(x0,y0,x1,y1,rough,seed,steps){
 const at=[[x0,y0]],l=Math.hypot(x1-x0,y1-y0)||1,nx=-(y1-y0)/l,ny=(x1-x0)/l,r=i=>{const v=Math.sin(seed*91.7+i*47.3)*43758.5;return (v-Math.floor(v))*2-1}
 for(let i=1;i<steps;i++){const u=i/steps,o=r(i)*rough;at.push([mix(x0,x1,u)+nx*o,mix(y0,y1,u)+ny*o])}at.push([x1,y1]);return at
}
function zap(x0,y0,x1,y1,w,a,seed,{rough=.5,steps=8,c='#4fb8ff',edge='#2457d6'}={}){
 const p=crooked(x0,y0,x1,y1,rough,seed,steps)
 for(let i=1;i<p.length;i++)line(edge,...p[i-1],...p[i],w*3.4,a*.5,2.15,.1)
 for(let i=1;i<p.length;i++)line(c,...p[i-1],...p[i],w*1.7,a,2.2,.2)
 for(let i=1;i<p.length;i++)line('#ffffff',...p[i-1],...p[i],w*.75,a,2.25,0)
 return p
}
/* ---------- Loose particles ---------- */
function spit(kind,c,x,y,o={}){
 if(parts.length>1000)parts.shift()
 parts.push({kind,c,x,y,vx:0,vy:0,g:0,drag:0,s0:.3,s1:.3,a:1,add:0,l:.6,z:2,age:0,turn:R(TAU),spin:0,seed:R(40),to:null,long:0,...o})
}
const around=(count,f)=>{for(let i=0;i<count;i++)f(i,R(TAU))}
const smoke=(x,y,count,r,cs=['#6a6078','#8b8296','#4d465e'],rise=1.6,l=1.3)=>around(count,(i,a)=>spit(PUFF,cs[i%cs.length],x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.35,{vx:Math.cos(a)*r*.9,vy:rise*R(1.2,.4)+Math.sin(a)*.4,drag:2,s0:r*.3,s1:r*R(.75,.5),a:.82,l:l*R(1.15,.7),z:1.9,spin:R(1,-1)}))
const fire=(x,y,count,r,cs=['#ffd24a','#ff8a2b','#ff4d2b'])=>around(count,(i,a)=>spit(PUFF,cs[i%cs.length],x,y,{vx:Math.cos(a)*r*R(4.2,1.4),vy:Math.sin(a)*r*R(4,1.4)+r*.8,drag:6.5,s0:r*.24,s1:r*R(.62,.4),a:1,l:R(.52,.3),z:2.05,to:'#7d5a5c',add:.05}))
const sparks=(x,y,count,v,cs,{g=9,l=.6,w=.055,up=0,long=.055}={})=>around(count,(i,a)=>{const s=v*R(1,.45);spit(STREAK,cs[i%cs.length],x,y,{vx:Math.cos(a)*s,vy:Math.sin(a)*s+up,g,drag:1.2,s0:w,s1:w*.4,l:l*R(1.1,.6),long,z:2.3,add:.2})})
const dirt=(x,y,count,v,cs=['#8a5a3a','#6b4430','#b9845a'])=>around(count,i=>spit(PUFF,cs[i%cs.length],x+R(.4,-.4),y,{vx:R(v*.55,-v*.55),vy:v*R(1.25,.5),g:14,s0:R(.24,.1),s1:.05,l:R(1,.6),z:2.15,spin:R(8,-8)}))
const show=(life,draw)=>{if(shows.length>70)shows.shift();shows.push({at:now,life,draw,seed:R(100)})}
const wave=(c,x,y,r,life=.45,flat=1,a=.95)=>show(life,u=>ring(c,x,y,r*(.25+1.1*(1-(1-u)**3)),a*(1-u)**1.2,flat))
const flash=(c,x,y,r,life=.16)=>show(life,u=>{glow(c,x,y,r*(1.5-.4*u),1-u,2.4);glow('#ffffff',x,y,r*(.8-.4*u),1-u,2.45,.4)})
const burn=(c,x,y,r,life=1.5)=>show(life,u=>glow(c,x,y,r,.6*(1-u),1.75))
/* ---------- Impacts, one look per shell ---------- */
const impact={
 bola(x,y,r){flash('#ffb347',x,y,r*1.7);fire(x,y,12,r);smoke(x,y,7,r);wave('#fff3c4',x,y,r*1.25);dirt(x,y,10,6);sparks(x,y,10,9,['#ffe27a','#ffffff'])},
 besar(x,y,r){
  flash('#ff9a3a',x,y,r*2.4,.3);fire(x,y,26,r*1.05);dirt(x,y,26,9.5);sparks(x,y,24,14,['#ffe27a','#ff8a2b','#ffffff'],{l:.8,w:.08});wave('#ffffff',x,y,r*1.5,.5);wave('#ffb347',x,y,r*2.1,.75);wave('#ffe9c4',x,y-.2,r*2.6,.7,.22)
  // A mushroom: a stalk of smoke with a cap that keeps rolling upwards.
  for(let i=0;i<9;i++)spit(PUFF,i%2?'#a497a8':'#ff9a55',x+R(.3,-.3),y+i*.3,{vy:3.4+i*.22,drag:1.3,s0:.35,s1:.75,l:1.15,a:.85,z:1.92,to:'#b9b0c0'})
  around(13,(i,a)=>spit(PUFF,i%3?'#b3a8b8':'#ffb060',x+Math.cos(a)*.6,y+1.5,{vx:Math.cos(a)*2,vy:3.4+Math.sin(a)*.8,drag:1.4,s0:.5,s1:1.05,l:1.35,a:.85,z:1.95,to:'#cfc8d4'}))
 },
 granat(x,y,r){
  flash('#b8ff5a',x,y,r*1.8);wave('#d9ff8a',x,y,r*1.35,.4);wave('#4fe07a',x,y,r*1.8,.6)
  show(.42,(u,seed)=>{for(let i=0;i<9;i++){const a=i/9*TAU+seed,l=r*(.5+1.5*u)*(i%2?1:.7);line(i%2?'#b8ff5a':'#ffffff',x+Math.cos(a)*l*.35,y+Math.sin(a)*l*.35,x+Math.cos(a)*l,y+Math.sin(a)*l,.13*(1-u),1-u*u)}})
  around(9,(i,a)=>spit(PUFF,['#8dff6a','#2fae5e','#e6ffb0'][i%3],x,y,{vx:Math.cos(a)*r*3,vy:Math.sin(a)*r*3,drag:5,s0:r*.2,s1:r*.42,l:R(.55,.35),to:'#1f6b44'}));sparks(x,y,16,11,['#d9ff8a','#58ff8a','#ffffff'],{l:.7});dirt(x,y,7,5.5)
 },
 misil(x,y,r){flash('#ff8a4a',x,y,r*1.9,.13);fire(x,y,10,r*1.15);smoke(x,y,5,r*1.05,['#e9e4ea','#b9b0c0','#8b8296'],1.9,1.1);wave('#ffe9c4',x,y,r*1.4,.32);sparks(x,y,12,12,['#ff6a3a','#ffe27a'],{l:.45});dirt(x,y,6,5.5)},
 api(x,y,r){
  flash('#ff6a2b',x,y,r*1.9,.2);fire(x,y,14,r*1.1);wave('#ffc04a',x,y,r*1.4);burn('#ff5a1f',x,y,r*1.7,1.8);sparks(x,y,14,7,['#ffd24a','#ff8a2b'],{g:-2,l:1.2,w:.05,up:3})
  // The ground keeps burning for a while.
  show(1.7,(u,seed)=>{for(let i=0;i<7;i++){const k=(i-3)/3,s=(1-Math.abs(k)*.45)*r*(u<.15?u/.15:1-Math.max(0,u-.45)/.55)*(.85+.2*Math.sin(now*19+i*2.3));card(FLAME,i%2?'#ff5a1f':'#ff9a2b',x+k*r*.85,y+s*.62-.35,2.12+i*.004,s*.5,s,0,.95,.05,seed+i*3+now*4.5)}});smoke(x,y+.4,4,r*.8,['#4d465e','#6a6078'],2.4,1.6)
 },
 setrum(x,y,r){
  flash('#7fd8ff',x,y,r*2);wave('#c4f1ff',x,y,r*1.5,.4);burn('#3f9dff',x,y,r*1.6,1.1)
  show(.75,(u,seed)=>{const f=Math.floor(now*22);for(let i=0;i<7;i++){if((f+i*3)%4===0)continue;const a=i/7*TAU+seed+f*.7,l=r*(1+.6*Math.sin(f*1.7+i*5));zap(x,y,x+Math.cos(a)*l,y+Math.sin(a)*l*.8,.05,(1-u)*.95,f+i*9+seed,{rough:.26,steps:4})}glow('#8fe0ff',x,y,r*(1.3-.5*u),.8*(1-u),2.05)})
  sparks(x,y,12,8,['#8fe8ff','#ffffff','#ffe27a'],{l:.5});dirt(x,y,5,5)
 },
 bor(x,y,r){
  flash('#c9a3ff',x,y,r*1.4,.14);dirt(x,y,Math.round(20+r*10),7+r*1.8);smoke(x,y-.1,8,r*.95,['#a9805f','#8a6248','#c7a07a'],1.1,1.5);wave('#d9b8ff',x,y,r*1.2,.4);wave('#e8c9a0',x,y+.1,r*1.9,.6,.2)
  // Glowing cracks run down through the soil and out to the sides.
  show(1.25,(u,seed)=>{const grow=clamp(u*5),a=u<.35?1:1-(u-.35)/.65;for(let i=0;i<7;i++){const w=-Math.PI*(.06+.88*i/6),l=r*(.85+.5*Math.sin(seed+i*4))*grow,p=crooked(x,y,x+Math.cos(w)*l*1.25,y+Math.sin(w)*l,.22,seed+i*7,5);for(let j=1;j<p.length;j++){line('#2b1440',...p[j-1],...p[j],.15*(1-j*.13),a,1.78,0);line('#d58aff',...p[j-1],...p[j],.065*(1-j*.13),a,1.8,.2)}}})
  show(.5,u=>{for(let i=0;i<10;i++){const a=i*.9+u*16,h=u*r*2.6*(i/10+.3),w=r*.55*(1-i/14);line(i%2?'#c9a3ff':'#f2e6ff',x+Math.cos(a)*w,y+h,x+Math.cos(a+.7)*w,y+h+.16,.07,1-u)}})
 },
}
export function blastFx(k,x,y,r){(impact[k]||impact.bola)(x,y,r)}
// Straight from the clouds into the ground, with side branches, flickering a few times.
export function strike(x,y){
 const top=y+17,s=R(1000)
 show(.62,u=>{const f=Math.floor(u*9),a=(u<.12?1:(f%2?.35:1)*(1-u)**.7),p=zap(x+Math.sin(s)*2.2,top,x,y,.24*(1-u*.45),a,s+(f>4?31:0),{rough:.85,steps:13})
  for(const [j,q] of [[4,1],[6,-1],[8,1],[10,-1]]){const [bx,by]=p[j];zap(bx,by,bx+q*(1.5+j*.14),by-2.2,.1*(1-u*.7),a*.9,s+j,{rough:.4,steps:5})}
  glow('#6fc4ff',x,y+.3,3.4*(1-u*.4),a*.95,2.3);glow('#ffffff',x,y+.2,1.3*(1-u*.5),a,2.42,.3)
  card(GLOW,'#8fd4ff',x,y+7,1.7,2.2,11,0,a*.5,.7)})
 // The sky goes dark behind the bolt, so it stands out on a sunny day too.
 show(.8,u=>{gloom=Math.max(gloom,.86*(1-u**2))})
 wave('#d9f6ff',x,y+.1,2.7,.5,.25);wave('#8fe0ff',x,y,2,.4);sparks(x,y+.2,20,11,['#ffffff','#8fe8ff','#ffe27a'],{l:.7,w:.06,up:3})
}
export function bounceFx(x,y){wave('#b8ff5a',x,y,1.1,.35,.4);wave('#ffffff',x,y,.6,.25);sparks(x,y,9,6,['#d9ff8a','#58ff8a'],{l:.4,up:2})}
export function warpFx(x,y){show(.8,(u,seed)=>{for(let i=0;i<4;i++){const v=(u*1.6+i/4)%1;ring(i%2?'#ff8ad8':'#ffffff',x,y+.2+v*2.4,1.1*(1-v*.5),1-u,.32)}for(let i=0;i<8;i++){const a=i/8*TAU+u*9+seed;line('#ff8ad8',x+Math.cos(a)*1,y+u*2.4+Math.sin(i)*.5,x+Math.cos(a+.5)*1,y+u*2.4+.2+Math.sin(i)*.5,.06,1-u)}glow('#ff6ac8',x,y+1,2,.8*(1-u))})}
export function healFx(x,y){around(14,i=>spit(GLOW,i%2?'#7dffb0':'#ffffff',x+R(.9,-.9),y+R(.8),{vy:R(2.6,1.2),s0:.22,s1:.05,l:R(1.1,.6),add:.4,z:2.4}));wave('#7dffb0',x,y+.7,1.3,.5)}
export function deadFx(x,y){impact.besar(x,y+.5,1.5)}
// What leaves the barrel: smoke for guns, a rocket's back blast, a jet of flame, a crackle, a cloud of dust.
export function muzzleFx(mob,x,y,a,dir,p=.6){
 const cx=Math.cos(a)*dir,cy=Math.sin(a),out=(kind,cs,count,v,o)=>around(count,i=>{const w=R(.28,-.28),s=v*R(1,.4);spit(kind,cs[i%cs.length],x,y,{vx:cx*s-cy*w*s,vy:cy*s+cx*w*s,drag:4.5,s0:.16,s1:.42,l:R(.6,.3),z:2.2,...o})}),big=.8+p*.6
 if(mob===0){flash('#ffd24a',x,y,1.5*big,.14);out(PUFF,['#ffd24a','#ff8a2b'],7,8*big,{to:'#5a5068',l:.32});out(PUFF,['#d9d4de','#a9a2b4'],9,5*big,{s1:.6,l:.9,a:.85});show(.12,u=>card(FLAME,'#ff9a2b',x+cx*.9,y+cy*.9,2.4,.42*big,1.2*big,Math.atan2(cy,cx)-Math.PI/2,1-u,.1))}
 if(mob===1){flash('#b8ff5a',x,y,1.3*big,.14);out(PUFF,['#d9ff8a','#8dff6a','#e9f5e0'],10,6*big,{l:.5});show(.3,u=>ring('#b8ff5a',x+cx*u*1.2,y+cy*u*1.2,.35+u*.7,1-u))}
 if(mob===2){flash('#ff8a4a',x,y,1.2*big,.12);out(PUFF,['#ffffff','#d9d4de','#b9b0c0'],12,4,{s1:.7,l:1,a:.85});around(9,()=>spit(PUFF,'#ece7ee',x-cx*2.1,y-cy*2.1,{vx:-cx*R(6,2)+R(1,-1),vy:-cy*R(5,1)+R(.8,-.2),drag:4,s0:.2,s1:.75,l:R(.9,.5),a:.85,z:1.9}))}
 if(mob===3){flash('#ff5a1f',x,y,1.6*big,.18);out(PUFF,['#ffe27a','#ff9a2b','#ff4d2b'],18,11*big,{l:.42,to:'#4a2f3e',s1:.5});show(.3,(u,seed)=>card(FLAME,'#ff5a1f',x+cx*1.1,y+cy*1.1,2.4,.6*big,1.6*big,Math.atan2(cy,cx)-Math.PI/2,1-u,.1,seed+now*6))}
 if(mob===4){flash('#7fd8ff',x,y,1.6*big,.16);show(.32,(u,seed)=>{const f=Math.floor(now*24);for(let i=0;i<4;i++){const w=(i-1.5)*.45;zap(x,y,x+(cx-cy*w)*1.8,y+(cy+cx*w)*1.8,.05,1-u,seed+f+i*5,{rough:.25,steps:4})}});sparks(x,y,9,8,['#8fe8ff','#ffffff'],{l:.35})}
 if(mob===5){flash('#c9a3ff',x,y,1.1*big,.12);out(PUFF,['#c7a07a','#a9805f','#e0c39a'],12,5*big,{s1:.6,l:.8,a:.9});show(.3,u=>{for(const k of [0,.35,.7])ring('#d9b8ff',x+cx*(k+u*1.4),y+cy*(k+u*1.4),.5-k*.3,1-u)})}
}
const aura=['#5fe3ff','#b8ff5a','#ffb35a','#ff6a2b','#7fd8ff','#c98aff']
/* ---------- Every frame ---------- */
const fresh=(o,dt,every,f)=>{const v=Math.hypot(o.vx,o.vy),m=Math.min(6,Math.max(1,Math.round(v*dt/every)));for(let i=0;i<m;i++)f(o.x-o.vx*dt*i/m,o.y-o.vy*dt*i/m)}
const flight={
 bola(o,dt){glow('#5fe3ff',o.x,o.y,.95,.7);fresh(o,dt,.22,(x,y)=>spit(PUFF,'#e4e9f5',x,y,{s0:.17,s1:.34,l:.45,a:.6,z:-.1}))},
 besar(o,dt){glow('#ff8a2b',o.x,o.y,2.1+.3*Math.sin(now*30),.95);fresh(o,dt,.16,(x,y)=>{spit(PUFF,'#ff9a3a',x+R(.15,-.15),y+R(.15,-.15),{s0:.42,s1:.12,l:.36,z:-.1,to:'#a08a94'});spit(PUFF,'#9a91a4',x,y,{s0:.25,s1:.55,l:.7,a:.6,z:-.2,vy:.5})})},
 granat(o,dt){glow('#8dff4a',o.x,o.y,1.15,.85);fresh(o,dt,.14,(x,y)=>spit(GLOW,'#8dff4a',x,y,{s0:.42,s1:.08,l:.5,a:.9,add:.4,z:-.1}));if(Math.random()<dt*30)sparks(o.x,o.y,1,3,['#d9ff8a'],{l:.4})},
 misil(o,dt){const v=Math.hypot(o.vx,o.vy)||1,bx=-o.vx/v,by=-o.vy/v;card(FLAME,'#ff8a2b',o.x+bx*.7,o.y+by*.7,.2,.24,.62,Math.atan2(by,bx)-Math.PI/2,1,.1,now*9);glow('#ffb35a',o.x+bx*.5,o.y+by*.5,.7,.9);fresh(o,dt,.16,(x,y)=>spit(PUFF,'#f4f0f4',x+bx*.8,y+by*.8,{vx:bx*1.5+R(.3,-.3),vy:by*1.5+R(.3,-.3),drag:3,s0:.13,s1:.4,l:.85,a:.8,z:-.2}))},
 api(o,dt){glow('#ff6a1f',o.x,o.y,1.7,.95);fresh(o,dt,.11,(x,y)=>spit(PUFF,Math.random()<.4?'#ffd24a':'#ff6a2b',x+R(.12,-.12),y+R(.12,-.12),{vy:R(1.4,.2),s0:.4,s1:.06,l:R(.6,.3),z:-.1,to:'#a8261c',add:.1}));if(Math.random()<dt*40)sparks(o.x,o.y,1,2,['#ffd24a'],{g:2,l:.6})},
 setrum(o,dt){const f=Math.floor(now*26);glow('#4fb8ff',o.x,o.y,1.8,.95);for(let i=0;i<4;i++){const a=f*2.4+i*1.7;zap(o.x,o.y,o.x+Math.cos(a)*.95,o.y+Math.sin(a)*.95,.035,.95,f+i*7,{rough:.2,steps:4})}const v=Math.hypot(o.vx,o.vy)||1;zap(o.x,o.y,o.x-o.vx/v*2.4,o.y-o.vy/v*2.4,.06,.85,f*3,{rough:.3,steps:6});fresh(o,dt,.2,(x,y)=>spit(GLOW,'#6fc4ff',x,y,{s0:.45,s1:.05,l:.4,add:.5,z:-.1}))},
 bor(o,dt){const v=Math.hypot(o.vx,o.vy)||1,ux=o.vx/v,uy=o.vy/v;glow('#a05aff',o.x,o.y,1.2,.8);for(let i=0;i<9;i++){const b=.35+i*.2,w=Math.sin(now*34-i*.95)*.34,w2=Math.sin(now*34-(i+1)*.95)*.34;line(i%2?'#e2c9ff':'#a05aff',o.x-ux*b-uy*w,o.y-uy*b+ux*w,o.x-ux*(b+.2)-uy*w2,o.y-uy*(b+.2)+ux*w2,.075*(1-i/11),1-i/10,.2)}},
 pindah(o,dt){glow('#ff6ac8',o.x,o.y,1.4,.9);for(let i=0;i<3;i++)ring('#ff8ad8',o.x,o.y,.45+.35*((now*2+i/3)%1),1-(now*2+i/3)%1,1,.3);fresh(o,dt,.2,(x,y)=>spit(GLOW,'#ff8ad8',x,y,{s0:.4,s1:.05,l:.6,add:.4,z:-.1}))},
}
// s: the match. tips: where each barrel ends, [x, y] by player. ground(x): height of the land there.
export function letus(scene,s,dt,tips,ground){
 if(!mesh)keep(scene,build());mesh.visible=true;n=0;now+=Math.min(dt,.1);dt=Math.min(dt,.05)
 if(gloom>.01)card(GLOW,'#141a48',0,5,-1.9,90,70,0,gloom);gloom=0
 for(const o of s.o)flight[o.k]?.(o,dt)
 for(const p of s.p){const at=tips[p.i];if(!at||!p.ch||p.hp<=0)continue
  // Power gathers in the barrel.
  const c=aura[p.mob],k=p.pw;glow(c,at[0],at[1],.6+k*1.5+.12*Math.sin(now*40),.55+.4*k);glow('#ffffff',at[0],at[1],.25+k*.5,.9,2.4,.3);for(let i=0;i<7;i++){const u=(now*2.2+i/7)%1,a=i*2.4+Math.floor(now*2.2+i/7)*1.3,d=(1-u)*(1+k*.9);line(c,at[0]+Math.cos(a)*d,at[1]+Math.sin(a)*d,at[0]+Math.cos(a)*(d+.3),at[1]+Math.sin(a)*(d+.3),.045,u)}
  if(p.mob===4){const f=Math.floor(now*22);for(let i=0;i<3;i++)zap(at[0],at[1],at[0]+Math.cos(f+i*2)*(.5+k),at[1]+Math.sin(f+i*2)*(.5+k),.035,.9,f+i*4,{rough:.2,steps:4})}}
 // Where lightning is about to land: a dark cloud above, a shrinking ring and flickers below.
 for(const b of s.bolts||[]){if(b.t>.75)continue;const u=clamp(1-b.t/.75);gloom=Math.max(gloom,.7*u);const y=Math.max(ground(b.x),-3),f=Math.floor(now*20);for(let i=0;i<5;i++)card(PUFF,i%2?'#4a4f78':'#363a5e',b.x+(i-2)*.75,y+9.4+Math.sin(i*2)*.25,1.5,.95,.62,0,.92*u,0,i*5);glow('#8fd4ff',b.x,y+9,1.6,(f%3?.25:.9)*u,1.9);ring('#8fe8ff',b.x,y+.12,2.1-1.5*u,.95*u,.28);card(STREAK,'#bfeaff',b.x,y+4.5,1.6,4.6,.06+.16*u,Math.PI/2,.5*u,.4);if(f%2)zap(b.x+Math.sin(f)*.7,y,b.x-Math.sin(f*2)*.6,y+.9,.03,u,f,{rough:.2,steps:4})}
 shows=shows.filter(e=>now-e.at<e.life);for(const e of shows)e.draw((now-e.at)/e.life,e.seed)
 let j=0;for(const p of parts){
  p.age+=dt;if(p.age>=p.l)continue;parts[j++]=p;const u=p.age/p.l,q=Math.exp(-p.drag*dt);p.vx*=q;p.vy=p.vy*q-p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.turn+=p.spin*dt
  const size=mix(p.s0,p.s1,1-(1-u)**2),a=p.a*(u>.55?1-(u-.55)/.45:1),c=p.to&&u>.42?p.to:p.c
  if(p.kind===STREAK)line(p.c,p.x-p.vx*p.long,p.y-p.vy*p.long,p.x,p.y,size,a,p.z,p.add);else card(p.kind,c,p.x,p.y,p.z,size,size,p.kind===GLOW?0:p.turn,a,p.add,p.seed)
 }parts.length=j
 mesh.geometry.instanceCount=n;for(const a of [...place,paint,extra]){a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}
}
export function calm(){parts=[];shows=[]}
export const load=()=>({cards:n,parts:parts.length,shows:shows.length})
