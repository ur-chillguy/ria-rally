// Small modelling kit. Every prop is built from tinted primitives and merged into one mesh per scene.
import * as T from 'three'
const flat=g=>{g=g.index?g.toNonIndexed():g;g.computeVertexNormals();return g}
const raw=g=>{g=g.index?g.toNonIndexed():g;return [g.attributes.position.array,g.attributes.normal.array]}
function chipped(detail,amount,seed){
 const g=new T.IcosahedronGeometry(.5,detail),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const n=1+amount*Math.sin(x*11.3+seed)*Math.sin(y*9.1+seed*2)*Math.cos(z*10.7+seed*3)
  p.setXYZ(i,x*n,y*n,z*n)
 }
 return flat(g)
}
function prism(){
 const a=[-.5,-.5,.5],b=[.5,-.5,.5],c=[.5,-.5,-.5],d=[-.5,-.5,-.5],e=[-.5,.5,0],f=[.5,.5,0]
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([a,b,f,a,f,e,c,d,e,c,e,f,d,a,e,b,c,f,a,d,c,a,c,b].flat(),3))
 return flat(g)
}
// A side profile, front towards +x, given depth. The upper edge can be drawn in, like sloped armour.
function armour(p,narrow=1){
 const w=y=>.5*(y>0?1-(1-narrow)*y*2:1),f=p.map(([x,y])=>[x,y,w(y)]),b=p.map(([x,y])=>[x,y,-w(y)]),t=[]
 for(let i=1;i<p.length-1;i++)t.push(f[0],f[i],f[i+1],b[0],b[i+1],b[i])
 for(let i=0;i<p.length;i++){const j=(i+1)%p.length;t.push(f[j],f[i],b[i],f[j],b[i],b[j])}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(t.flat(),3));return flat(g)
}
const shapes={
 hull:raw(armour([[-.5,0],[-.4,-.5],[.34,-.5],[.5,-.1],[.2,.5],[-.44,.5]],.76)),
 turret:raw(armour([[-.5,-.1],[-.42,-.5],[.36,-.5],[.5,-.16],[.16,.5],[-.34,.5]],.68)),
 belt:raw(armour([[-.5,.12],[-.36,-.5],[.36,-.5],[.5,.12],[.43,.42],[.36,.5],[-.36,.5],[-.43,.42]])),
 box:raw(new T.BoxGeometry()),
 ball:raw(new T.SphereGeometry(.5,14,10)),
 dome:raw(new T.SphereGeometry(.5,16,7,0,7,0,Math.PI/2)),
 rock:raw(chipped(1,.75,1)),rock2:raw(chipped(1,.8,4)),
 leaf:raw(chipped(1,.5,2)),puff:raw(new T.IcosahedronGeometry(.5,2)),
 dia:raw(flat(new T.OctahedronGeometry(.5))),
 cyl:raw(new T.CylinderGeometry(.5,.5,1,14)),disc:raw(new T.CylinderGeometry(.5,.5,1,48)),
 taper:raw(new T.CylinderGeometry(.36,.5,1,9)),cone:raw(new T.ConeGeometry(.5,1,14)),
 pyr:raw(flat(new T.ConeGeometry(Math.SQRT1_2,1,4).rotateY(Math.PI/4))),
 spike:raw(flat(new T.ConeGeometry(.5,1,6))),
 gable:raw(prism()),
 torus:raw(new T.TorusGeometry(.5,.1,7,22)),thin:raw(new T.TorusGeometry(.5,.025,6,32)),
}
export function seeded(a){return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
const lit=new T.MeshLambertMaterial({vertexColors:true}),glow=new T.MeshBasicMaterial({vertexColors:true,fog:true})
const col=new T.Color,m=new T.Matrix4,q=new T.Quaternion,e=new T.Euler,v=new T.Vector3,s=new T.Vector3,nm=new T.Matrix3
export class Kit{
 constructor(glowing=false){this.p=[];this.n=[];this.c=[];this.m=new T.Matrix4;this.glowing=glowing}
 // Runs fn with a local frame. Used to place a composite prop.
 at(x,y,z,ry,scale,fn){
  const keep=this.m;this.m=keep.clone().multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),new T.Vector3(scale,scale,scale)))
  fn(this);this.m=keep;return this
 }
 add(shape,color,x,y,z,w,h=w,d=w,o={}){
  const [pos,nor]=shapes[shape],shade=this.glowing?0:o.shade??.3
  m.compose(v.set(x,y,z),q.setFromEuler(e.set(o.rx||0,o.ry||0,o.rz||0,'YXZ')),s.set(w,h,d)).premultiply(this.m)
  nm.getNormalMatrix(m);col.set(color)
  const [r,g,b]=col.toArray()
  for(let i=0;i<pos.length;i+=3){
   v.set(pos[i],pos[i+1],pos[i+2]);const f=1-shade*(.5-v.y)
   v.applyMatrix4(m);this.p.push(v.x,v.y,v.z)
   v.set(nor[i],nor[i+1],nor[i+2]).applyMatrix3(nm).normalize();this.n.push(v.x,v.y,v.z)
   this.c.push(r*f,g*f,b*f)
  }
  return this
 }
 // A round beam between two points.
 beam(color,a,b,w,shape='cyl'){
  const from=new T.Vector3(...a),d=new T.Vector3(...b).sub(from),l=d.length()
  const r=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),'YXZ')
  from.addScaledVector(d,l/2)
  return this.add(shape,color,from.x,from.y,from.z,w,l,w,{rx:r.x,ry:r.y,rz:r.z,shade:.08})
 }
 geometry(){
  const g=new T.BufferGeometry()
  for(const [k,a] of [['position',this.p],['normal',this.n],['color',this.c]])g.setAttribute(k,new T.Float32BufferAttribute(a,3))
  return g
 }
 mesh(parent,shadow=true){
  const o=new T.Mesh(this.geometry(),this.glowing?glow:lit)
  o.castShadow=shadow&&!this.glowing;o.receiveShadow=!this.glowing;o.matrixAutoUpdate=true
  parent?.add(o);return o
 }
}
export {lit,glow}
const prefabs={}
export function prefab(name,build){
 const g=prefabs[name]??=(()=>{const k=new Kit;build(k);return k.geometry()})()
 const o=new T.Mesh(g,lit);o.castShadow=true;return o
}
// Tileable painted surfaces for the large flat areas.
const surfaces={}
export function surface(kind,rx=1,ry=rx){
 const key=[kind,rx,ry].join()
 if(surfaces[key])return surfaces[key]
 const el=document.createElement('canvas');el.width=el.height=512
 const c=el.getContext('2d'),r=seeded(kind.length*77+5)
 const speck=(n,a,b,w=4)=>{for(let i=0;i<n;i++){c.fillStyle=i%2?a:b;c.fillRect(r()*512,r()*512,1+r()*w,1+r()*w)}}
 const fill=f=>{c.fillStyle=f;c.fillRect(0,0,512,512)}
 if(kind==='planks'||kind==='planksDark'){
  const dark=kind!=='planks';fill(dark?'#4d3148':'#8f5a34')
  for(let i=0;i<8;i++){
   const cut=r()*512
   for(let j=-1;j<2;j++){
    const y=cut+j*512+3
    c.fillStyle=dark?`hsl(${300+r()*18},24%,${33+r()*8}%)`:`hsl(${26+r()*7},${50+r()*10}%,${57+r()*10}%)`
    c.beginPath();c.roundRect(i*64+2,y,60,506,5);c.fill()
    c.fillStyle='#0002';for(let n=0;n<5;n++)c.fillRect(i*64+8+r()*46,y+r()*300,1.5,80+r()*200)
    c.fillStyle='#0004';for(const [a,b] of [[14,12],[48,12],[14,494],[48,494]]){c.beginPath();c.arc(i*64+a,y+b,2.6,0,7);c.fill()}
   }
  }
 }else if(kind==='sand'){fill('#f3d59a');speck(9000,'#fff3c955','#c9955544',3);c.strokeStyle='#d8ab6a40';c.lineWidth=5;for(let i=0;i<9;i++){c.beginPath();for(let x=0;x<=512;x+=8)c.lineTo(x,i*57+20+Math.sin(x/512*6.283*2+i)*9);c.stroke()}}
 else if(kind==='grass'||kind==='grassNight'){
  const n=kind!=='grass';fill(n?'#2f6b62':'#74c04a')
  for(let i=0;i<90;i++){c.fillStyle=i%2?(n?'#3f866f33':'#9adb5a44'):(n?'#1c4a5333':'#4a9c3f38');c.beginPath();c.ellipse(r()*512,r()*512,30+r()*50,20+r()*36,r()*3,0,7);c.fill()}
  speck(5200,n?'#7fd6a822':'#e2f58a55',n?'#0d2f3f44':'#2f7f3a44',5)
 }else if(kind==='paving'||kind==='pavingNight'){
  const n=kind!=='paving';fill(n?'#3b2f5e':'#b98f68')
  for(let j=0;j<8;j++)for(let i=-1;i<5;i++){c.fillStyle=n?`hsl(${256+r()*22},28%,${37+r()*9}%)`:`hsl(${30+r()*10},${48+r()*12}%,${69+r()*10}%)`;c.beginPath();c.roundRect(i*128+(j%2)*64+3,j*64+3,122,58,12);c.fill()}
  speck(2600,'#fff2','#0001',3)
 }else if(kind==='basalt'){fill('#4b3340');for(let i=0;i<170;i++){c.fillStyle=`hsla(${335+r()*30},20%,${18+r()*20}%,.6)`;c.beginPath();c.ellipse(r()*512,r()*512,14+r()*40,10+r()*26,r()*3,0,7);c.fill()}speck(3000,'#ff9a5530','#0003',4)}
 else if(kind==='clay'){fill('#d9694e');speck(9000,'#ff9d7a3a','#9c3b3440',4)}
 else if(kind==='concrete'){fill('#9b8fa6');speck(9000,'#fff2','#453a5a33',4);c.strokeStyle='#5b507030';c.lineWidth=4;for(let i=0;i<4;i++){c.strokeRect(i*128,-9,128,600);c.strokeRect(-9,i*128,600,128)}}
 const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(rx,ry)
 return surfaces[key]=new T.MeshLambertMaterial({map})
}
export function slab(parent,kind,x,y,z,w,d,tile=6,round=false){
 const o=new T.Mesh(round?new T.CircleGeometry(.5,72):new T.PlaneGeometry(),surface(kind,w/tile,d/tile))
 o.rotation.x=-Math.PI/2;o.position.set(x,y,z);o.scale.set(w,d,1);o.receiveShadow=true;parent.add(o);return o
}
let caustic
function ripples(){
 if(caustic)return caustic
 const n=256,el=document.createElement('canvas');el.width=el.height=n
 const c=el.getContext('2d'),img=c.createImageData(n,n),r=seeded(9),cells=6,pts=[]
 for(let i=0;i<cells*cells;i++)pts.push([(i%cells+r())/cells*n,(Math.floor(i/cells)+r())/cells*n])
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  let a=1e9,b=1e9
  for(const [px,py] of pts){let dx=Math.abs(px-x),dy=Math.abs(py-y);dx=Math.min(dx,n-dx);dy=Math.min(dy,n-dy);const d=Math.hypot(dx,dy);if(d<a){b=a;a=d}else if(d<b)b=d}
  const line=Math.max(0,1-(b-a)/9),i=(y*n+x)*4
  img.data[i]=line*line*255;img.data[i+1]=Math.min(255,a*7);img.data[i+2]=0;img.data[i+3]=255
 }
 c.putImageData(img,0,0);caustic=new T.CanvasTexture(el);caustic.wrapS=caustic.wrapT=T.RepeatWrapping;caustic.generateMipmaps=true;caustic.anisotropy=4;return caustic
}
export const clock={value:0}
// Stylised sea. radius marks the shoreline of a round island so shallows and foam follow it.
export function sea(parent,{y=-1.5,deep='#0f79c4',shallow='#2fd0d6',foam='#ffffff',fog='#bfe9ff',far=150,radius=0,rx=1,rz=1,cx=0,cz=0,scale=.09,line=.42}={}){
 const u={map:{value:ripples()},t:clock,deep:{value:new T.Color(deep)},shallow:{value:new T.Color(shallow)},foam:{value:new T.Color(foam)},fogc:{value:new T.Color(fog)},far:{value:far},shore:{value:new T.Vector4(radius,rx,rz,0)},c:{value:new T.Vector2(cx,cz)},scale:{value:scale},line:{value:line}}
 const mat=new T.ShaderMaterial({uniforms:u,
  vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`varying vec3 w;uniform sampler2D map;uniform float t,far,scale,line;uniform vec3 deep,shallow,foam,fogc;uniform vec4 shore;uniform vec2 c;
  void main(){
   vec2 p=w.xz*scale;vec2 a=texture2D(map,p+vec2(t*.012,t*.02)).rg;vec2 b=texture2D(map,p*.83+vec2(.37-t*.017,t*.009)).rg;
   vec2 q=w.xz-c;float ang=atan(q.y,q.x);
   float d=shore.x>0.?(length(q/shore.yz)-1.)*min(shore.y,shore.z)+sin(ang*7.)*.5+sin(ang*13.+1.)*.3:18.;
   float s=1.-smoothstep(0.,16.,d);float dist=length(w-cameraPosition);
   vec3 k=mix(deep,shallow,clamp(s*.95+a.g*.22+.08,0.,1.));
   k=mix(k,foam,min(a.r+.15,b.r+.15)*line*1.5*(1.-smoothstep(25.,95.,dist)));
   float ring=smoothstep(.62,1.,sin(d*2.1-t*1.3+b.g*2.))*(1.-smoothstep(1.2,4.6,d));
   k=mix(k,foam,shore.x>0.?max(ring*.75,1.-smoothstep(.1,.7,d)):0.);
   k=mix(k,fogc,smoothstep(far*.28,far,dist));
   gl_FragColor=vec4(k,1.);
   #include <colorspace_fragment>
  }`})
 const o=new T.Mesh(new T.PlaneGeometry(far*2.6,far*2.6),mat);o.rotation.x=-Math.PI/2;o.position.y=y;parent.add(o);return o
}
export function sky(parent,{top='#1f8fe8',mid='#7ccbff',low='#dff5ff',sun='#fff6cf',dir=[-.5,.4,-1],stars=0}){
 const u={top:{value:new T.Color(top)},mid:{value:new T.Color(mid)},low:{value:new T.Color(low)},sun:{value:new T.Color(sun)},dir:{value:new T.Vector3(...dir).normalize()},stars:{value:stars},t:clock}
 const o=new T.Mesh(new T.SphereGeometry(170,24,16),new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform vec3 top,mid,low,sun,dir;uniform float stars,t;
  float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
  void main(){vec3 n=normalize(v);float y=max(n.y,0.);
   vec3 k=mix(low,mid,smoothstep(0.,.2,y));k=mix(k,top,smoothstep(.14,.72,y));
   float d=max(dot(n,dir),0.);k+=sun*(pow(d,14.)*.22);k=mix(k,sun,smoothstep(.9965,.9975,d));
   if(stars>0.){vec3 c=floor(n*95.);float r=h(c);k+=step(.991,r)*smoothstep(.55,.0,length(fract(n*95.)-.5))*stars*(.6+.4*sin(t*2.+r*900.))*smoothstep(.02,.25,y);}
   gl_FragColor=vec4(k,1.);
   #include <colorspace_fragment>
  }`}))
 o.renderOrder=-10;o.frustumCulled=false;parent.add(o);return o
}
