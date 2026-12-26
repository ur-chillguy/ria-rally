// Golf Target courses: land drawn as capsules, so height, lie and scenery all come from the same few numbers.
// The tee is at 0,0 and play goes towards -z. One unit is a metre.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)}
export const SEA=-1.4,CUP=.42
// land [x,z, x,z, radius, height]; fair the same without height; sand [x,z,r]; things [kind,x,z,size].
const raw={
 teluk:{name:'Teluk Bambu',tag:'Pulau tropis, angin santai',wind:5,holes:[
  {name:'Pulau Pertama',par:3,pin:[4,-92],green:[3,-93,11,1.2,.012,.02],land:[[0,6,0,-12,13,2],[2,-86,4,-98,19,1.2]],fair:[[0,4,0,-9,6.5],[2,-83,3,-88,8]],sand:[[-9,-83,4.6],[14,-86,3.8]],way:[],things:[['gapura',0,-22,1],['pohon',-15,-101,1],['pohon',18,-101,1]],trees:7,seed:3},
  {name:'Tikungan Kelapa',par:4,pin:[80,-190],green:[78,-191,12,3,-.018,.016],land:[[0,6,0,-118,17,1.6],[0,-118,72,-186,17,2],[72,-186,82,-194,21,3]],fair:[[0,4,0,-112,8],[0,-112,60,-172,8.5],[60,-172,66,-179,8]],sand:[[-10,-128,5.5],[17,-116,4.6],[90,-180,4.6],[66,-196,4.4]],way:[[2,-118],[34,-148]],things:[['pohon',26,-96,1.5],['pohon',33,-104,1.6],['pohon',22,-88,1.4],['pohon',38,-113,1.5],['pohon',30,-92,1.3],['balon',-30,-120,1]],islet:[[30,-98,12,1.6]],trees:16,seed:8},
  {name:'Gapura Raksasa',par:4,pin:[-14,-232],green:[-13,-233,12.5,4,.02,.014],land:[[0,6,0,-60,16,2],[0,-60,-4,-165,18,1.6],[-6,-176,-14,-236,20,4]],fair:[[0,4,0,-70,7.5],[0,-70,-4,-160,9],[-8,-184,-12,-216,8]],sand:[[-24,-224,5],[2,-226,4.6],[10,-128,5],[-15,-140,4.6]],way:[[-3,-138]],things:[['raksasa',0,-58,1],['pohon',-15,-60,1.2],['pohon',15,-60,1.2]],trees:18,seed:21},
 ]},
 kawah:{name:'Kawah Merah',tag:'Di atas lava, angin kencang',wind:9,holes:[
  {name:'Terjun ke Lava',par:3,pin:[-5,-118],green:[-4,-119,12,1.4,-.02,.018],land:[[0,6,0,-8,12,17],[-3,-112,-5,-124,20,1.4]],fair:[[0,4,0,-6,6],[-3,-106,-4,-112,8]],sand:[[9,-110,4.6],[-17,-120,4.4]],way:[],things:[['taring',-22,-60,1.6],['taring',19,-74,1.3],['taring',17,-128,1.1]],trees:5,seed:5},
  {name:'Dinding Candi',par:4,pin:[6,-196],green:[6,-197,12,3,.016,-.02],land:[[0,6,-6,-130,18,2],[-6,-130,6,-200,20,3]],fair:[[0,4,-5,-122,8.5],[-5,-122,0,-148,8.5]],sand:[[14,-132,5.4],[-18,-186,4.6],[19,-190,4.4]],way:[[-5,-126]],things:[['candi',-4.5,-172,1.1],['candi',-18,-165,1],['taring',21,-90,1.3],['taring',-24,-70,1.5]],trees:13,seed:12},
  {name:'Lompat Tiga Pulau',par:5,pin:[36,-318],green:[35,-319,13,5,-.016,-.018],land:[[0,6,0,-34,15,4],[-16,-118,-10,-150,20,2],[30,-206,34,-236,20,3],[33,-306,36,-324,22,5]],fair:[[0,4,0,-28,7.5],[-16,-114,-10,-152,10],[29,-204,34,-238,10],[33,-298,34,-306,9]],sand:[[-28,-132,5],[18,-222,5],[50,-314,5],[20,-318,4.4]],way:[[-14,-132],[31,-220]],things:[['taring',10,-78,1.8],['taring',-6,-182,2],['raksasa',14,-268,1.1],['taring',-34,-150,1.4]],trees:14,seed:33},
 ]},
}
export const courses=Object.keys(raw)
const seg=(x,z,a)=>{const dx=a[2]-a[0],dz=a[3]-a[1],l=dx*dx+dz*dz,t=l?clamp(((x-a[0])*dx+(z-a[1])*dz)/l,0,1):0;return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)-a[4]}
// Solid shapes per thing: round ones [x,z,r,y0,y1], square ones with half sizes.
const shape={pohon:(x,z,s)=>[{x,z,r:1.9*s,y0:-9,y1:9*s,soft:1}],taring:(x,z,s)=>[{x,z,r:2.6*s,y0:-9,y1:15*s}],candi:(x,z,s)=>[{x,z,w:6*s,d:4.4*s,y0:-9,y1:9*s},{x,z,w:3.6*s,d:2.8*s,y0:-9,y1:17*s}],
 gapura:(x,z,s)=>[-1,1].map(d=>({x:x+d*11*s,z,r:1.3*s,y0:-9,y1:9*s})),
 // A gate so tall that a normal drive hits it: go under, over or around.
 raksasa:(x,z,s)=>[{x,z,w:13*s,d:2.6*s,y0:7*s,y1:35*s},{x:x-10.6*s,z,w:2.6*s,d:2.6*s,y0:-9,y1:35*s},{x:x+10.6*s,z,w:2.6*s,d:2.6*s,y0:-9,y1:35*s}],balon:()=>[]}
function build(course,i){
 const c=raw[course],o=c.holes[i],lands=[...o.land,...(o.islet||[]).map(([x,z,r,y])=>[x,z,x,z,r,y])],[gx,gz,gr,gy,sx,sz]=o.green
 const H={...o,course,i,wind:c.wind,lands,g:{x:gx,z:gz,r:gr,y:gy,sx,sz},px:o.pin[0],pz:o.pin[1]}
 // Height: the highest capsule wins; edges slope into the sea. The green is a tilted disc.
 H.height=(x,z)=>{
  let h=-6
  for(const a of lands){const d=seg(x,z,a);if(d>6)continue;const y=d<=0?a[5]:a[5]-(a[5]+6)*smooth(d/6);if(y>h)h=y}
  if(h<=SEA)return h
  let k=1
  const d=Math.hypot(x-gx,z-gz)-gr;if(d<5){const t=gy+(x-gx)*sx+(z-gz)*sz,u=smooth(d/5);if(d<0)return t;h=t+(h-t)*u;k=u}
  for(const s of o.sand){const e=Math.hypot(x-s[0],z-s[1])/s[2];if(e<1)h-=.55*(1-e*e)*k}
  return h+k*(.32*Math.sin(x*.13+o.seed)*Math.cos(z*.11+o.seed*2)+.32)*(1-smooth(-z<8&&z<9?1:0))
 }
 H.lie=(x,z)=>{
  if(H.height(x,z)<=SEA)return 'air'
  if(Math.hypot(x-gx,z-gz)<=gr)return 'green'
  for(const s of o.sand)if(Math.hypot(x-s[0],z-s[1])<s[2])return 'pasir'
  for(const a of o.fair)if(seg(x,z,a)<=0)return 'fair'
  return Math.hypot(x-gx,z-gz)<=gr+2.2?'fair':'rough'
 }
 // Scatter trees on the rough, always the same ones, never on a line of play.
 const stops=[[0,0],...o.way,o.pin],lines=stops.slice(1).map((b,i)=>[...stops[i],...b,i?6.5:9])
 let q=o.seed*7919;const rnd=()=>(q=q*16807%2147483647)/2147483647,things=o.things.map(([k,x,z,s])=>({k,x,z,s}))
 for(let n=0,t=0;n<o.trees&&t<900;t++){
  const a=lands[Math.floor(rnd()*o.land.length)],u=rnd(),e=rnd()*6.283,x=a[0]+(a[2]-a[0])*u+Math.cos(e)*a[4]*.93,z=a[1]+(a[3]-a[1])*u+Math.sin(e)*a[4]*.93
  if(H.lie(x,z)!=='rough'||H.height(x,z)<.4||o.fair.some(f=>seg(x,z,f)<3.2)||Math.hypot(x-gx,z-gz)<gr+4||things.some(b=>Math.hypot(b.x-x,b.z-z)<5.5)||lines.some(l=>seg(x,z,l)<0)||Math.hypot(x,z)<13)continue
  things.push({k:'pohon',x,z,s:.8+rnd()*.45});n++
 }
 H.things=things.map(t=>({...t,y:Math.max(H.height(t.x,t.z),t.k==='pohon'?-6:-2)}))
 H.solids=H.things.flatMap(t=>shape[t.k](t.x,t.z,t.s).map(b=>({...b,y0:b.y0+Math.max(0,t.y),y1:b.y1+Math.max(0,t.y)})))
 H.box={x0:Math.min(...lands.map(a=>Math.min(a[0],a[2])-a[4]))-9,x1:Math.max(...lands.map(a=>Math.max(a[0],a[2])+a[4]))+9,z0:Math.min(...lands.map(a=>Math.min(a[1],a[3])-a[4]))-9,z1:Math.max(...lands.map(a=>Math.max(a[1],a[3])+a[4]))+9}
 H.length=Math.round(o.way.concat([o.pin]).reduce((a,w)=>[a[0]+Math.hypot(w[0]-a[1],w[1]-a[2]),w[0],w[1]],[0,0,0])[0])
 return H
}
const made={}
export const hole=(course,i)=>made[course+i]??=build(course,i)
export const count=course=>raw[course].holes.length
export const info=course=>({name:raw[course].name,tag:raw[course].tag})
export const slope=(H,x,z,e=.2)=>[(H.height(x+e,z)-H.height(x-e,z))/(2*e),(H.height(x,z+e)-H.height(x,z-e))/(2*e)]
