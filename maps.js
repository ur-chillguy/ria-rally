// Stages of Battle Arena: islands at different heights, joined by bridges and stairs, with a long drop between them.
// Pure data and geometry. battle.js plays on it, models.js builds it.
export const VOID=-99
// A piece covers x0..x1, z0..z1 at height h. Stairs run from h at the low x or z side to h2 at the high side.
const isle=(x0,x1,z0,z1,h=0)=>({x0,x1,z0,z1,h}),bridge=(x0,x1,z0,z1,h=0)=>({x0,x1,z0,z1,h,k:'bridge'}),stairs=(x0,x1,z0,z1,h,h2,ax='z')=>({x0,x1,z0,z1,h,h2,ax,k:'stairs'})
const both=l=>l.flatMap(p=>[p,{...p,x0:-p.x1,x1:-p.x0}]),pair=l=>l.flatMap(([k,x,z])=>[[k,x,z],[k,-x,z]])
// Spots for things: kind (a choice when there are several), x, z.
export const maps={
 // A crater: a wide centre, a high terrace behind it and two outer islands. Upper and lower routes make a loop.
 kawah:{name:'Kawah Merah',
  land:[isle(-5.2,5.2,-3.2,5),isle(-5.2,5.2,-7.8,-3.2,1.2),stairs(-1.4,1.4,-3.2,-1.3,1.2,0),
   ...both([isle(7.2,13.4,-2.6,5.6),isle(7.2,12.4,-7.8,-4.4,1.2),bridge(5.2,7.2,.2,2.2),bridge(5.2,7.2,-6.9,-5.1,1.2),stairs(9,11.2,-4.4,-2.6,1.2,0)])],
  things:[['batu',-2.9,1.2],['batu',2.9,1.2],['guci',0,-7],...pair([['peti',4.2,3.9],['tong|peti',3.6,-2.4],['mesiu',3.4,-5.2],['peti|tong',8.3,4.4],['batu',10.6,1.4],['guci',12.5,-1.8],['tong|peti',12.3,4.6],['mesiu|peti',8.2,-6.9]])],
  spawn:[[-10,3.6],[10,3.6],[0,3.6],[0,-5.6],[-10.6,-6],[10.6,-6],[-8.6,-1],[8.6,-1]]},
 // A harbour: one long quay in front, a raft in the middle, a warehouse deck behind and a ship on each side.
 dermaga:{name:'Pelabuhan',
  land:[isle(-13.4,13.4,3,7),isle(-4.4,4.4,-3.4,1.2),isle(-5,5,-7.8,-3.4,1.2),stairs(-1.3,1.3,-3.4,-1.6,1.2,0),bridge(-1.2,1.2,1.2,3),
   ...both([isle(7.4,13.2,-7.4,.8,1.2),stairs(9.2,11.4,.8,3,1.2,0),bridge(5,7.4,-6.4,-4.6,1.2)])],
  things:[['peti',-1.8,5.9],['peti',1.8,5.9],['guci',0,-6.8],['mesiu',0,-.2],...pair([['tong|peti',5.4,5.7],['batu',7.6,4.2],['peti|tong',12.4,6],['tong',3.4,-2.4],['peti',3.6,-6.6],['batu',9.6,-3.4],['mesiu|peti',12.2,-6.2],['guci',8.4,-.2]])],
  spawn:[[-11,5],[11,5],[0,4.6],[0,-5],[-11,-3],[11,-3],[-3,-.4],[3,-.4]]},
 // A temple in the woods: three tiers with a river cutting the lowest one.
 hutan:{name:'Candi Kunang',
  land:[isle(-4.4,4.4,-1.4,6.6),isle(-9,9,-5.2,-1.4,1.2),isle(-3.6,3.6,-8.4,-5.2,2.4),stairs(-1.5,1.5,-1.4,.6,1.2,0),stairs(-1.2,1.2,-5.2,-3.3,2.4,1.2),
   ...both([isle(6.6,13.4,-1.4,6.6),bridge(4.4,6.6,2.4,4.4),stairs(9,11,-3.6,-1.4,1.2,0),isle(9,13,-7.4,-3.6,1.2),stairs(7.2,8.8,-1.4,.5,1.2,0)])],
  things:[['batu',0,3.6],['guci',0,-7.5],['peti|guci',-2.7,-7.5],['peti|guci',2.7,-7.5],...pair([['peti',3.6,5.7],['tong|peti',3.3,.6],['batu',9.4,3],['peti|tong',12.4,5.5],['mesiu|tong',12.4,.6],['tong',5.4,-2.5],['mesiu',7.8,-4.4],['guci',12,-6.5]])],
  spawn:[[-10.5,4.6],[10.5,4.6],[-2,5],[2,5],[-6,-3.4],[6,-3.4],[-11,-5],[11,-5]]},
 // Rooftops: five roofs with real gaps. Planks are the slow way, a jump is the quick one.
 kota:{name:'Atap Kota',
  land:[isle(-13.4,-5.8,-1,6.6),isle(-3.8,4,-.6,6.6),isle(6,13.4,-2,5.8),isle(-10,-1.2,-8,-3.1,1.2),isle(1,11,-8.2,-4.1,1.2),
   bridge(-5.8,-3.8,3.4,5.2),bridge(4,6,.8,2.6),bridge(-1.2,1,-6.6,-4.9,1.2),stairs(-8.8,-6.8,-3.1,-1,1.2,0),stairs(7.4,9.4,-4.1,-2,1.2,0)],
  things:[['batu',-9.6,2.8],['peti|tong',-12.4,5.6],['mesiu',-12.4,0],['guci',-6.7,5.8],['tong|peti',-7,1.2],['batu',.2,2.4],['peti',-2.9,.4],['peti|tong',3.2,5.6],['mesiu|peti',-.4,5.8],['batu',9.8,1.6],['tong',12.5,-1.1],['peti',12.4,4.9],['guci',7,4.9],['peti|tong',-9.1,-7],['mesiu|tong',-2.2,-7.2],['batu',-5.4,-5.8],['guci',10.1,-7.3],['peti',2,-7.3],['tong|peti',5.4,-5]],
  spawn:[[-10,4.8],[10,4.4],[1.8,4.4],[-4,-4.2],[8.4,-6.2],[-11,1.4],[11.4,0],[3.4,-6.4]]},
}
export const mapOf=k=>maps[k]||maps.kawah
export function ground(m,x,z){
 let h=VOID
 for(const p of m.land)if(x>=p.x0&&x<=p.x1&&z>=p.z0&&z<=p.z1){const u=p.k!=='stairs'?0:p.ax==='x'?(x-p.x0)/(p.x1-p.x0):(z-p.z0)/(p.z1-p.z0),v=p.k==='stairs'?p.h+(p.h2-p.h)*u:p.h;if(v>h)h=v}
 return h
}
/* ---------- Finding a way ---------- */
// One-metre cells. Steps: walk, drop down a ledge, jump up a ledge, jump a gap.
export const W=28,H=18
const cx=x=>Math.min(W-1,Math.max(0,Math.floor(x+W/2))),cz=z=>Math.min(H-1,Math.max(0,Math.floor(z+H/2)))
export const cell=(x,z)=>cz(z)*W+cx(x),middle=c=>[c%W-W/2+.5,Math.floor(c/W)-H/2+.5]
const pillars=m=>m.rocks??=m.things.filter(t=>t[0]==='batu').map(t=>[t[1],t[2]])
function grid(m){
 if(m.grid)return m.grid
 const h=Array.from({length:W*H},(_,c)=>ground(m,...middle(c))),to=h.map(()=>[])
 const at=(x,z)=>x<0||z<0||x>=W||z>=H?VOID:h[z*W+x]
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){const a=at(x,z);if(a===VOID)continue
  for(let dx=-1;dx<2;dx++)for(let dz=-1;dz<2;dz++){if(!dx&&!dz)continue
   const b=at(x+dx,z+dz),c=z*W+x,d=(z+dz)*W+x+dx,diag=dx&&dz,l=diag?1.42:1
   if(b!==VOID){if(diag&&[at(x+dx,z),at(x,z+dz)].some(v=>v===VOID||Math.abs(v-a)>.7))continue
    // The path is stored backwards, from where you want to be.
    if(Math.abs(b-a)<=.7)to[d].push([c,l,0]);else if(b<a)to[d].push([c,l+.6,0]);else if(b-a<1.45&&!diag)to[d].push([c,3,1])}
   else if(!diag)for(let k=2;k<4;k++){const e=at(x+dx*k,z+dz*k);if(e===VOID)continue;if(e-a<1.3&&(k<3||e-a<.3))to[(z+dz*k)*W+x+dx*k].push([c,2.5+k,1]);break}
  }}
 const slow=h.map((_,c)=>{const [x,z]=middle(c);return pillars(m).some(([a,b])=>Math.hypot(a-x,b-z)<1.15)?5:0});for(const l of to)for(const e of l)e[1]+=slow[e[0]]
 return m.grid={h,to,way:new Map}
}
// The cell that stands for this spot: on the same floor, even right beside a ledge.
function near(m,x,z){
 const g=grid(m).h,y=ground(m,x,z),c=cell(x,z);if(g[c]!==VOID&&(y===VOID||Math.abs(g[c]-y)<.7))return c
 let best=c,low=1e9;for(let i=-2;i<3;i++)for(let j=-2;j<3;j++){const d=cell(x+i,z+j);if(g[d]===VOID)continue;const [a,b]=middle(d),v=Math.hypot(a-x,b-z)+(y===VOID?0:Math.abs(g[d]-y)*4);if(v<low){low=v;best=d}}
 return best
}
// Every cell's next step towards cell c, worked out once per destination.
function field(m,c){
 const g=grid(m);if(g.way.has(c))return g.way.get(c)
 const cost=new Float32Array(W*H).fill(1e9),next=new Int16Array(W*H).fill(-1),hop=new Uint8Array(W*H),open=[c];cost[c]=0
 while(open.length){let b=0;for(let i=1;i<open.length;i++)if(cost[open[i]]<cost[open[b]])b=i;const a=open.splice(b,1)[0];for(const [d,l,j] of g.to[a])if(cost[a]+l<cost[d]-1e-4){if(!open.includes(d))open.push(d);cost[d]=cost[a]+l;next[d]=a;hop[d]=j}}
 const f={next,hop,cost};g.way.set(c,f);return f
}
// Closest spot with floor under it.
export function solid(m,x,z,edge=.5){
 if([[0,0],[edge,0],[-edge,0],[0,edge],[0,-edge]].every(([a,b])=>ground(m,x+a,z+b)!==VOID))return [x,z]
 const h=grid(m).h;let best=[0,0],low=1e9;for(let c=0;c<h.length;c++){if(h[c]===VOID)continue;const [a,b]=middle(c),d=(a-x)**2+(b-z)**2;if(d<low){low=d;best=[a,b]}}
 return best
}
// Where to head from here to there: the farthest point of the way that can be walked straight, or a landing spot to jump to.
export function steer(m,x,z,tx,tz){
 const f=field(m,near(m,...solid(m,tx,tz,0)));let c=near(m,x,z),to=null
 for(let k=0;k<7&&f.next[c]>=0;k++){const n=f.next[c],[nx,nz]=middle(n);if(f.hop[c])return to||{x:nx,z:nz,hop:true,far:f.cost[c]};if(k&&!clear(m,x,z,nx,nz))break;to={x:nx,z:nz,hop:false,far:f.cost[c]};c=n}
 return to
}
// Flat enough to walk in a straight line?
export function clear(m,x,z,tx,tz){
 const l=Math.hypot(tx-x,tz-z),n=Math.ceil(l/.45);for(const [a,b] of pillars(m)){const u=((a-x)*(tx-x)+(b-z)*(tz-z))/(l*l||1);if(u>0&&u<1&&Math.hypot(x+(tx-x)*u-a,z+(tz-z)*u-b)<1.1)return false}
 let h=ground(m,x,z);if(h===VOID)return false
 for(let i=1;i<=n;i++){const g=ground(m,x+(tx-x)*i/n,z+(tz-z)*i/n);if(g===VOID||g-h>.5||h-g>.5)return false;h=g}
 return true
}
