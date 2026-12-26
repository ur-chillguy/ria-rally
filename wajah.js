// Faces. Costumes share three base head textures; the eyes, brows and mouth are drawn here, so every
// character has its own ordinary eyes and only pulls a big face when something happens to it.
import * as T from 'three'
// Where the face sits on each base texture (128 units): centre, eye line, half eye distance, mouth, area to clear.
const spots={M_face_big_base:{x:64.5,y:69,e:22,m:97,box:[22,43,86,62]},W_face_big_base:{x:54,y:66,e:22,m:94,box:[12,37,86,64]},W_face_cutie_base:{x:54,y:65,e:22.5,m:94,box:[13,36,88,64]}}
const pics=new Map
// clothes: the wardrobe table of heroes.json. Its pictures are the same strings the kits carry.
export const learn=clothes=>{for(const k in spots)if(clothes[k])pics.set(clothes[k][0][0],k)}
export const isFace=pic=>pics.has(pic)
const styles=['oval','kalem','titik','galak','bulat','ngantuk','sendu','sipit'],irises=['#7a4526','#2f62ad','#8f3422','#3d7f46','#6c7d8b','#b57416','#1e8789','#5b4a8c']
// The arena heroes get eyes that suit them; everyone else is dealt one by number.
const cast={69:['galak','#8f3422'],100:['kalem','#2f62ad'],53:['sipit','#7a4526'],38:['galak','#6c7d8b'],42:['ngantuk','#7a4526'],71:['sendu','#1e8789'],0:['kalem','#7a4526'],1:['bulat','#2f62ad'],2:['oval','#7a4526'],3:['titik','#7a4526']}
export const eyesOf=id=>{id=Math.floor(id)||0;if(cast[id])return cast[id];const n=id*37+(id>>1)*11+(id>>3)*5;return [styles[n%8],irises[(id*13+(id>>2)*3)%8]]}
const INK='#2c1b2b',LINE='#4a2d33'
function face(c,k,[style,iris],mood){
 const {x:X,y:Y,e:E,m:M}=spots[k],girl=k[0]==='W'
 const line=(w,col=INK)=>{c.lineWidth=w;c.strokeStyle=col;c.lineCap=c.lineJoin='round'}
 const oval=(x,y,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill()}
 const path=(f,fill)=>{c.beginPath();f();fill?(c.fillStyle=fill,c.fill()):c.stroke()}
 // Both eyes are drawn as the right one: +x points to the ear. s says which side it really is.
 const eyes=f=>{for(const s of [-1,1]){c.save();c.translate(X+s*E,Y);c.scale(s*1.22,1.22);f(s);c.restore()}}
 // Brows: height above the eye, lift of the inner end, lift of the outer end.
 const brow=(up,inn,out,w=2.6,bend=2)=>eyes(()=>{line(w,LINE);path(()=>{c.moveTo(-8,-up-inn);c.quadraticCurveTo(0,-up-bend-(inn+out)/2,8.5,-up-out)})})
 const lash=(x,y)=>{if(girl){line(1.7);path(()=>{c.moveTo(x-1.5,y-2);c.lineTo(x+3,y-4.6);c.moveTo(x,y+1);c.lineTo(x+4,y-.8)})}}
 const curve=(w,h,lw=2.2,y=0)=>{line(lw,LINE);path(()=>{c.moveTo(X-w,M+y);c.quadraticCurveTo(X,M+y+h*2,X+w,M+y)})}
 const open=(w,h,teeth)=>{c.save();c.beginPath();c.moveTo(X-w,M-2);c.quadraticCurveTo(X,M-4,X+w,M-2);c.quadraticCurveTo(X+w*.8,M+h,X,M+h);c.quadraticCurveTo(X-w*.8,M+h,X-w,M-2);c.closePath();c.fillStyle='#7d2433';c.fill();c.clip();oval(X,M+h,w*.7,h*.5,'#f07f86');if(teeth){c.fillStyle='#fff';c.fillRect(X-w,M-4,w*2,4.2)}c.restore();line(2);path(()=>{c.moveTo(X-w,M-2);c.quadraticCurveTo(X,M-4,X+w,M-2);c.quadraticCurveTo(X+w*.8,M+h,X,M+h);c.quadraticCurveTo(X-w*.8,M+h,X-w,M-2);c.closePath()})}
 const wave=(w,a)=>{line(2.2,LINE);path(()=>{c.moveTo(X-w,M);for(let i=1;i<=12;i++)c.lineTo(X-w+w*i/6,M+Math.sin(i*Math.PI/2)*a)})}
 const blush=(a=.5,col='#ff8f86')=>eyes(()=>{c.globalAlpha=a;oval(5,17,6.5,3.6,col)})
 // An eye with a white, an iris and a heavy upper lid. in/out: lid height at the two ends, top/low: how far it opens.
 const lidded=(inn,out,top,low,r=5.4,look=0)=>eyes(s=>{
  const shape=()=>{c.moveTo(-9,inn);c.bezierCurveTo(-5,inn-top,4,out-top,9.5,out);c.bezierCurveTo(6,out+low,-5,inn+low,-9,inn)}
  c.save();c.beginPath();shape();c.fillStyle='#fffaf5';c.fill();c.clip();oval(-.6+look*s,(inn+out)/2-top*.18,r,r*1.35,iris);oval(-.6+look*s,(inn+out)/2-top*.18,r*.48,r*.75,INK);oval(-.6+look*s-1.8*s,(inn+out)/2-top*.18-r*.6,1.5,1.7,'#fff');c.restore()
  line(3.1);path(()=>{c.moveTo(-9,inn);c.bezierCurveTo(-5,inn-top,4,out-top,9.5,out)});line(1.1,LINE);path(()=>{c.moveTo(-6,inn+low*.62);c.quadraticCurveTo(1,(inn+out)/2+low*.86,7,out+low*.5)});lash(8.5,out)
 })
 const plain=()=>({
  oval(){eyes(s=>{oval(0,0,5.6,9.6,INK);oval(-1.6*s,-4.6,1.9,2.4,'#fff');lash(4.6,-5)})},
  titik(){eyes(s=>{oval(0,1,4.4,5,INK);oval(-1.3*s,-.8,1.2,1.3,'#fff');lash(3.4,-1.6)})},
  bulat(){eyes(s=>{oval(0,0,8,9.8,INK);oval(0,.8,6.5,7.9,iris);oval(0,.4,3.4,4.6,INK);oval(-2.6*s,-4,2.1,2.4,'#fff');lash(6.6,-5)})},
  kalem(){lidded(2,-1.5,11,9)},
  galak(){lidded(4,-3.5,7.5,8,4.9)},
  ngantuk(){eyes(s=>{c.save();c.beginPath();c.rect(-12,-1.6,24,16);c.clip();oval(0,0,8.4,8.4,'#fffaf5');oval(0,1,5.2,6,iris);oval(0,1,2.5,3.2,INK);oval(-2*s,.4,1.3,1.3,'#fff');line(1.1,LINE);path(()=>c.ellipse(0,0,8.4,8.4,0,0,Math.PI));c.restore();line(3);path(()=>{c.moveTo(-9,-1.6);c.lineTo(9.5,-1)});line(1.2,LINE);path(()=>{c.moveTo(-6,-6);c.quadraticCurveTo(0,-8,7,-5.4)});lash(8.6,-1)})},
  sendu(){lidded(-3,2.5,11,9.5,5.6)},
  sipit(){lidded(1,-.5,6.4,5.6,4.4)},
 })[style]()
 const calmBrow={oval:[15,0,0],titik:[12,1,0],bulat:[16,0,-1],kalem:[14,-1.5,1.5,3],galak:[10.5,-5,4,3.8,.5],ngantuk:[12,0,0,2.4,.8],sendu:[14,4,-1.5],sipit:[11,-1,1.5]}[style]
 const calmMouth={oval:()=>curve(5,1.6),titik(){oval(X,M,2.8,3.4,'#7d2433')},bulat:()=>curve(6,2.2),kalem(){line(2.2,LINE);path(()=>{c.moveTo(X-5,M+.6);c.quadraticCurveTo(X+1,M+2.6,X+6,M-2)})},galak:()=>curve(5,-1.5),ngantuk(){line(2.2,LINE);path(()=>{c.moveTo(X-4.5,M);c.lineTo(X+4.5,M)})},sendu:()=>curve(4,-1.2),sipit:()=>curve(6.5,2.4)}[style]
 const wide=(p,py=0)=>eyes(s=>{oval(0,0,10,11.6,INK);oval(0,0,8.4,10,'#fff');oval(0,py,p,p*1.15,INK);oval(-p*.35*s,py-p*.4,p*.28,p*.3,'#fff')})
 const drop=(x,y,r)=>{c.fillStyle='#59c3f2';c.beginPath();c.moveTo(x,y-r*2.1);c.quadraticCurveTo(x+r*1.3,y-r*.2,x+r*.9,y+r*.4);c.arc(x,y+r*.4,r*.9,0,Math.PI);c.quadraticCurveTo(x-r*1.3,y-r*.2,x,y-r*2.1);c.fill();oval(x-r*.3,y+r*.4,r*.25,r*.4,'#e2f7ff')}
 const act={
  biasa(){if(girl)blush(.34);plain();brow(...calmBrow);calmMouth()},
  kedip(){if(girl)blush(.34);eyes(()=>{line(3);path(()=>{c.moveTo(-8.5,1);c.quadraticCurveTo(0,4.4,8.5,.6)});lash(8,.4)});brow(...calmBrow);calmMouth()},
  fokus(){plain();brow(Math.max(9,calmBrow[0]-3),-4,2.5,3.2,.4);line(2.4,LINE);path(()=>{c.moveTo(X-5,M);c.lineTo(X+5,M-.6)})},
  senang(){blush(.55);eyes(()=>{line(3.8);path(()=>{c.moveTo(-8.5,3.5);c.quadraticCurveTo(0,-11,8.5,3.5)});lash(8,2.5)});brow(15,1,0);open(8.5,8.5,true)},
  // The one face with the big shining eyes.
  menang(){blush(.7);eyes(s=>{oval(0,0,13.4,14.6,INK);const g=c.createLinearGradient(0,-14,0,14);g.addColorStop(0,'#2b1840');g.addColorStop(.55,iris);g.addColorStop(1,'#ffd98a');c.fillStyle=g;c.beginPath();c.ellipse(0,.6,11.6,12.8,0,0,7);c.fill();oval(-3.4*s,-5,5.4,5.2,'#fff');oval(4*s,5,3.1,3.3,'#fff');oval(-4*s,6.4,1.5,1.6,'#fff');lash(11,-7)});brow(19,2,0);open(10,10.5,true)},
  sakit(){eyes(()=>{line(4);path(()=>{c.moveTo(8,-7);c.lineTo(-6,0);c.lineTo(8,7)})});brow(12,-3,2,3,0);line(2);c.fillStyle='#fff';c.beginPath();c.roundRect(X-7.5,M-3.6,15,7,2.6);c.fill();c.stroke();line(1.3);path(()=>{c.moveTo(X-7.5,M);c.lineTo(X+7.5,M);for(const d of [-3.6,0,3.6]){c.moveTo(X+d,M-3.4);c.lineTo(X+d,M+3.2)}})},
  pusing(){eyes(()=>{oval(0,0,10,10.6,'#fffaf5');line(2.5);path(()=>{for(let i=0;i<=46;i++){const a=i*.36,r=i*.215;c[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}})});brow(15,3,-2);wave(8,2.4)},
  kaget(){wide(2.9);brow(18,2,1);oval(X,M+1.5,4.4,6.2,INK);oval(X,M+3,3.1,4.2,'#a23446')},
  marah(){eyes(s=>{c.save();c.beginPath();c.moveTo(-12,-1);c.lineTo(12,-8.5);c.lineTo(12,14);c.lineTo(-12,14);c.closePath();c.clip();oval(0,1,9,9.4,'#fffaf5');oval(-1,1.4,4.4,5.6,iris);oval(-1,1.4,2.1,3,INK);c.restore();line(3.8);path(()=>{c.moveTo(-9.5,-1.6);c.lineTo(9.5,-7.6)});lash(9,-7)});brow(10,-6,4,4.2,0);open(7.5,7,true)},
  takut(){wide(2.3,1);brow(16,5,-3);wave(7,1.8);drop(X+E+15,Y-14,3.6)},
  sedih(){eyes(s=>{oval(0,1,7.4,8.6,INK);oval(0,1.8,5.8,6.8,iris);oval(0,1.6,2.8,3.8,INK);oval(-2.2*s,-2.6,2.2,2.2,'#fff');oval(1.8*s,5,1.6,1.3,'#dff3ff');line(2.6);path(()=>{c.moveTo(-8.5,-6.5);c.quadraticCurveTo(1,-8.6,9,-1.6)})});brow(15,5,-3);curve(5.5,-2.6,2.4,1.5);drop(X+E+7.5,Y+14,3.1)},
  // Too close to a bomb: soot, white eyes, a puff.
  gosong(){c.globalAlpha=.78;for(const [x,y,a,b] of [[-20,14,17,9],[17,-13,19,9],[3,29,15,7],[-26,-13,9,6],[27,14,9,6]])oval(X+x,Y+y,a,b,'#3b3238');c.globalAlpha=1;eyes(()=>{oval(0,0,10,11,'#2a2226');oval(0,0,8.2,9.2,'#fff');oval(0,0,1.8,2,INK)});brow(16,4,-2);oval(X,M,3.8,3.4,'#2a2226');c.globalAlpha=.8;oval(X+9,M-1,3.4,2.8,'#cfc8cc');oval(X+14,M-4,2.4,2,'#e2dcdf');c.globalAlpha=1},
 }
 c.save();(act[mood]||act.biasa)();c.restore()
}
export const moods=['biasa','kedip','fokus','senang','menang','sakit','pusing','kaget','marah','takut','sedih','gosong']
const SIZE=256
// The base picture with its old eyes painted over in its own skin colour, and the wanted face on top.
export function paintFace(img,pic,id,mood='biasa'){
 const k=pics.get(pic),c=document.createElement('canvas');c.width=c.height=SIZE;const g=c.getContext('2d');g.drawImage(img,0,0,SIZE,SIZE);g.scale(SIZE/128,SIZE/128)
 const [x,y,w,h]=spots[k].box;g.fillStyle='#fed1b1';g.beginPath();g.roundRect(x,y,w,h,8);g.fill()
 face(g,k,eyesOf(id),mood);return c
}
const base=new Map,maps=new Map
const load=pic=>{let i=base.get(pic);if(!i){i=new Image;i.src='data:image/webp;base64,'+pic;base.set(pic,i)}return i}
// Shared texture for one face. Never dispose it: other characters may be wearing it.
export function faceMap(pic,id,mood='biasa'){
 const key=pics.get(pic)+eyesOf(id)+mood;let m=maps.get(key)
 if(!m){
  const i=load(pic);m=new T.Texture;m.colorSpace=T.SRGBColorSpace;m.flipY=false;m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=4;maps.set(key,m)
  const go=()=>{m.image=paintFace(i,pic,id,mood);m.needsUpdate=true};i.complete&&i.naturalWidth?go():i.addEventListener('load',go,{once:true})
 }
 return m
}
