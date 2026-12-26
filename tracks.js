// The circuits of Crazy Race as plain data, plus the questions physics, bots and drawing ask about them.
// A circuit is a loop of points [x, z, height, width]. Places on it are written as point numbers: 3.5 is halfway from point 3 to 4.
export const VOID=-99,SHOULDER=5
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,u)=>a+(b-a)*u
export const tracks={
 pantai:{name:'Pantai Ria',theme:'pantai',tag:'Lebar, cocok buat mulai',base:-1.1,edge:'open',
  pts:[[60,30,0,14],[60,0,0,14],[57,-30,0,14],[40,-53,0,14],[14,-56,1,13],[-6,-42,2.4,13],[-26,-32,2.4,13],[-48,-40,1.4,13],[-68,-28,.4,13],[-70,0,0,13],[-56,22,0,13],[-30,24,0,13],[-8,10,0,13],[13,13,0,13],[19,34,0,13],[2,51,0,13],[9,71,0,13],[34,74,0,14],[56,58,0,14]],
  edges:[[4.4,7.4,'rail','rail'],[10.7,12.2,'rail','rail']],
  ramps:[{p:11.55,len:7,h:1.35,gap:7}],kick:[{p:1.75,d:-3.6,w:4,len:5,h:1.25},{p:16.6,d:3.4,w:4,len:5,h:1.25}],
  // Across the sand and over the creek, for whoever has speed to spare.
  cuts:[{pts:[[17,40],[19.5,49],[22,58],[27,68]],w:6.4,surf:'pasir',from:14.25,to:16.75}],
  pads:[{p:.5,d:0},{p:5.6,d:3},{p:9.6,d:-3},{p:17.4,d:0}],
  boxes:[1.15,4.2,8.6,13.35,16.9],crates:[[2.7,3],[7.3,-3],[12.5,0],[15.4,3.4]],
  fruit:[[.8,-4,5],[3.2,-3.5,5],[6.2,0,5],[9.1,3.4,5],[11.3,0,4],[14.4,-3.4,4],[17.8,3.5,4]],
  hazards:[{k:'kepiting',p:2.3,a:4.6,w:1.15},{k:'kepiting',p:10.1,a:4.4,w:1.3,f:2},{k:'kepiting',p:15.6,a:4.2,w:1.2,f:4}]},
 kawah:{name:'Kawah Naga',theme:'kawah',tag:'Naik turun, awas batu guling',base:-3,edge:'rail',
  pts:[[-62,34,0,13],[-62,4,0,13],[-60,-26,0,13],[-42,-50,.5,13],[-14,-52,2,12],[10,-38,4,12],[34,-42,6,12],[60,-46,6,12],[75,-26,6,12],[66,-4,5,12],[42,2,4,12],[18,-6,4,12],[-8,-2,3.6,12],[-22,16,2,12],[-10,34,.6,12],[16,32,0,12],[42,26,0,12],[64,36,0,12],[64,60,0,12],[38,70,0,13],[4,64,0,13],[-32,68,0,13],[-56,58,0,13]],
  edges:[[4.6,6.6,'rail','drop'],[10.2,12.2,'drop','drop'],[15.2,16.7,'drop','drop']],
  ramps:[{p:11.2,len:8,h:1.7,gap:9},{p:20.3,len:7,h:1.4,gap:7}],kick:[{p:1.4,d:0,w:4.4,len:5,h:1.3}],
  cuts:[],pads:[{p:.45,d:0},{p:6.1,d:0},{p:10.45,d:0},{p:16.3,d:2.6},{p:19.7,d:0}],
  boxes:[2.2,5.4,9.3,14.3,18.3,21.4],crates:[[3.4,3],[7.6,-3],[13.3,2.6],[17.2,-3]],
  fruit:[[1.9,3.6,5],[4.3,-3,5],[6.7,3,5],[8.6,-3,4],[12.6,0,5],[15.4,0,5],[19.1,-3,4],[21.9,3,4]],
  hazards:[{k:'batu',p:8.4,q:5.2,d:-2.8,w:12},{k:'batu',p:8.4,q:5.2,d:2.8,w:12,f:6},{k:'semburan',p:13.6,d:-2.4,w:3.6},{k:'semburan',p:17.6,d:2.4,w:3.6,f:1.8}]},
 kota:{name:'Langit Kota',theme:'kota',tag:'Atap gedung, salah belok jatuh',base:-16,edge:'rail',
  pts:[[-34,66,0,13],[-4,66,0,13],[26,66,0,13],[54,56,0,13],[68,32,1,12],[56,8,2.6,12],[30,0,4.4,12],[4,-5,6.4,12],[-22,-10,7.2,12],[-50,-14,7.2,12],[-72,-30,6.6,12],[-66,-56,5.4,12],[-40,-66,4.4,12],[-16,-54,3,12],[-6,-30,1,12],[2,-5,0,12],[4,18,0,12],[-12,36,0,12],[-40,35,0,12],[-62,36,0,12],[-77,44,0,12],[-76,60,0,12],[-60,67,0,12]],
  edges:[[1.4,2.7,'drop','drop'],[7.6,9.4,'drop','drop'],[12.3,13.4,'rail','drop'],[17.7,18.9,'drop','drop']],
  ramps:[{p:2.05,len:8,h:1.6,gap:9},{p:8.55,len:8,h:1.7,gap:10},{p:18.25,len:7,h:1.4,gap:7}],kick:[{p:5.6,d:3.2,w:4,len:5,h:1.3}],
  cuts:[],pads:[{p:.55,d:0},{p:1.62,d:0},{p:7.9,d:0},{p:12.6,d:-2.6},{p:15.6,d:0}],
  boxes:[1.05,4.4,9.3,13.2,16.5,19.6],crates:[[3.3,3],[6.4,-3],[10.6,3],[14.5,2.8],[20.4,-3]],
  fruit:[[2.75,0,5],[5.1,-3,5],[7.2,3,4],[9.8,-3,4],[11.6,3,5],[14.9,-3,4],[17.3,3,4],[22.2,0,4]],
  hazards:[{k:'kereta',p:3.75,w:8.5},{k:'kereta',p:16.1,w:8.5,f:4.2},{k:'semburan',p:11.2,d:0,w:3.4}]},
}
export const order=['pantai','kawah','kota']
// A line sampled every metre: position, height, width, direction and bend. Positive bend turns left.
function lay(pts,closed,wide){
 const n=pts.length,P=i=>pts[closed?(i%n+n)%n:clamp(i,0,n-1)],fine=[],marks=[];let len=0,last=null
 for(let i=0;i<(closed?n:n-1);i++){
  marks.push(fine.length)
  for(let j=0;j<40;j++){const u=j/40,a=P(i-1),b=P(i),c=P(i+1),d=P(i+2),f=k=>{const [p,q,r,s]=[a,b,c,d].map(v=>v[k]??(k===3?wide:0));return .5*(2*q+(r-p)*u+(2*p-5*q+4*r-s)*u*u+(3*q-p-3*r+s)*u*u*u)};fine.push([f(0),f(1),f(2),f(3)])}
 }
 if(closed)fine.push(fine[0]);else fine.push([...P(n-1).slice(0,2),P(n-1)[2]||0,P(n-1)[3]||wide])
 const at=fine.map(p=>{if(last)len+=Math.hypot(p[0]-last[0],p[1]-last[1]);last=p;return len}),N=Math.round(len),o={n:N,closed,len:N,X:[],Z:[],Y:[],W:[],TX:[],TZ:[],K:[],marks:marks.map(i=>at[i]/len*N)}
 let k=0;for(let i=0;i<N+(closed?0:1);i++){const s=i/N*len;while(k<at.length-2&&at[k+1]<s)k++;const u=clamp((s-at[k])/(at[k+1]-at[k]||1),0,1),a=fine[k],b=fine[k+1];o.X.push(lerp(a[0],b[0],u));o.Z.push(lerp(a[1],b[1],u));o.Y.push(lerp(a[2],b[2],u));o.W.push(lerp(a[3],b[3],u))}
 const M=o.X.length,q=i=>closed?(i%M+M)%M:clamp(i,0,M-1)
 for(let i=0;i<M;i++){const a=q(i-1),b=q(i+1),x=o.X[b]-o.X[a],z=o.Z[b]-o.Z[a],l=Math.hypot(x,z)||1;o.TX.push(x/l);o.TZ.push(z/l)}
 for(let i=0;i<M;i++){const a=q(i-2),b=q(i+2);o.K.push(Math.asin(clamp(o.TZ[a]*o.TX[b]-o.TX[a]*o.TZ[b],-1,1))/4)}
 return o
}
const built={}
export function track(name){
 if(built[name])return built[name]
 const t=tracks[name]||tracks.pantai,m=lay(t.pts,true),n=t.pts.length
 // Point number to metres.
 m.spot=p=>{const i=Math.floor(p),a=m.marks[(i%n+n)%n],b=i%n===n-1?m.n:m.marks[(i+1)%n];return a+(b-a)*(p-i)}
 m.name=name;m.spec=t;m.L=[];m.R=[];for(let i=0;i<m.n;i++){m.L.push(t.edge);m.R.push(t.edge)}
 for(const [a,b,l,r] of t.edges)for(let i=Math.round(m.spot(a));i<=m.spot(b);i++){m.L[i%m.n]=l;m.R[i%m.n]=r}
 m.ramps=t.ramps.map(r=>({...r,s:Math.round(m.spot(r.p))}));m.kicks=t.kick.map(r=>({...r,s:Math.round(m.spot(r.p))}))
 m.pads=t.pads.map(p=>({...p,s:m.spot(p.p),len:4.6,w:3.6}))
 m.cuts=t.cuts.map(c=>{const o=lay(c.pts.map(p=>[...p,0,c.w]),false,c.w);o.a=m.spot(c.from);o.b=m.spot(c.to);o.surf=c.surf;return o})
 // Things to drive into: item boxes in rows of four, mango crates, and lines of single mangoes.
 m.things=[];const put=(k,s,d)=>{const q=place(m,s,d);m.things.push({k,s,d,x:q.x,z:q.z,y:q.y})}
 for(const p of t.boxes){const s=m.spot(p),w=at(m,s).w;for(let i=0;i<4;i++)put('kotak',s,(i-1.5)*(w-3.6)/3)}
 for(const [p,d] of t.crates)put('peti',m.spot(p),d)
 for(const [p,d,c] of t.fruit)for(let i=0;i<c;i++)put('mangga',m.spot(p)+(i-(c-1)/2)*2.6,d)
 for(const c of m.cuts)for(let i=0;i<4;i++){const s=c.n*(.3+i*.14),q=at(c,s);m.things.push({k:'mangga',s:lerp(c.a,c.b,s/c.n),d:0,x:q.x,z:q.z,y:q.y})}
 m.hazards=t.hazards.map(h=>({...h,s:m.spot(h.p),e:h.q!=null?m.spot(h.q):0}))
 return built[name]=m
}
const wrap=(o,s)=>o.closed?(s%o.n+o.n)%o.n:clamp(s,0,o.n)
export function at(o,s){
 s=wrap(o,s);const i=Math.floor(s),j=o.closed?(i+1)%o.n:Math.min(i+1,o.X.length-1),u=s-i
 return {x:lerp(o.X[i],o.X[j],u),z:lerp(o.Z[i],o.Z[j],u),y:lerp(o.Y[i],o.Y[j],u),w:lerp(o.W[i],o.W[j],u),tx:lerp(o.TX[i],o.TX[j],u),tz:lerp(o.TZ[i],o.TZ[j],u),k:lerp(o.K[i],o.K[j],u)}
}
export function place(o,s,d=0){const q=at(o,s);return {...q,x:q.x-q.tz*d,z:q.z+q.tx*d}}
// Where a point is on a line, looking only near the last known place, so crossings and neighbours never confuse it.
export function locate(o,x,z,near,reach=9){
 let best=1e9,s=near,d=0
 for(let k=-reach;k<=reach;k++){
  let i=Math.round(near)+k;if(o.closed)i=(i%o.n+o.n)%o.n;else if(i<0||i>=o.X.length-1)continue
  const j=o.closed?(i+1)%o.n:i+1,ax=o.X[i],az=o.Z[i],bx=o.X[j]-ax,bz=o.Z[j]-az,l=bx*bx+bz*bz||1,u=clamp(((x-ax)*bx+(z-az)*bz)/l,0,1),px=x-ax-bx*u,pz=z-az-bz*u,q=px*px+pz*pz
  if(q<best){best=q;s=i+u;const t=Math.sqrt(l);d=(px*-bz+pz*bx)/t}
 }
 return {s,d,far:Math.sqrt(best)}
}
// Metres from b forward to a on the loop, between minus half and plus half a lap.
export const ahead=(m,a,b)=>{let d=(a-b)%m.n;if(d>m.n/2)d-=m.n;if(d<-m.n/2)d+=m.n;return d}
// Height of the road. VOID over gaps and beyond an open edge.
export function height(m,s,d,cut){
 if(cut)return Math.abs(d)>cut.W[0]/2+1.2?VOID:at(cut,s).y
 s=wrap(m,s);const q=at(m,s),i=Math.floor(s);let y=q.y
 if(Math.abs(d)>q.w/2&&(d<0?m.L[i]:m.R[i])==='drop')return VOID
 for(const r of m.ramps){const e=ahead(m,s,r.s);if(e>0&&e<r.gap)return VOID;if(e<=0&&e>-r.len)y+=r.h*(1+e/r.len)**1.35}
 for(const r of m.kicks){const e=ahead(m,s,r.s);if(e<=0&&e>-r.len&&Math.abs(d-r.d)<r.w/2)y+=r.h*(1+e/r.len)**1.35}
 return y
}
// Moving dangers depend only on the clock, so every screen agrees without sending them.
export function hazard(m,h,t){
 const T=t+(h.f||0)
 if(h.k==='kepiting'){const u=T*h.w,d=Math.sin(u)*h.a,q=place(m,h.s,d);return {...q,on:true,r:1.25,d,roll:Math.cos(u)}}
 if(h.k==='batu'){const u=T/h.w%1,s=lerp(h.s,h.e,u),q=place(m,s,h.d);return {...q,on:u>.02&&u<.98,r:1.35,d:h.d,s,roll:T*7,y:q.y}}
 if(h.k==='semburan'){const u=T%h.w,q=place(m,h.s,h.d);return {...q,on:u<1.25,warn:u>h.w-.8,r:1.7,d:h.d,u}}
 const u=T%h.w,q=place(m,h.s,0),d=-46+92*u/3.4;return {...q,on:u<3.8,warn:u>h.w-1.6||u<1.6,r:0,d,u}
}
