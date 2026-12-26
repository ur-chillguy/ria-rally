// Where a sound lands: which speaker, and how loud. Listens through the cameras of the last frame,
// so a fight beyond the edge of the screen is still heard, softly, from its own side.
let now=[],next=[]
export const turnEars=()=>{if(next.length)now=next;next=[]}
// focus: distance to what the camera looks at. at/wide: the part of the screen this camera fills.
export function addEar(cam,focus,at=.5,wide=1){next.push({m:[...cam.matrixWorldInverse.elements],t:Math.tan(cam.fov*Math.PI/360),a:cam.aspect,focus:Math.max(4,focus),at,wide})}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export function hear(x,y,z,ears=now){
 let best=null
 for(const {m,t,a,focus,at,wide} of ears){
  const X=m[0]*x+m[4]*y+m[8]*z+m[12],Y=m[1]*x+m[5]*y+m[9]*z+m[13],Z=-(m[2]*x+m[6]*y+m[10]*z+m[14]),d=Math.hypot(X,Y,Z)||.01,near=Math.min(1,1.3*focus/d)
  let pan,vol,out
  if(Z>.3){const u=X/(Z*t*a),v=Y/(Z*t);out=Math.max(0,Math.abs(u)-1,Math.abs(v)-1);pan=clamp(u*.62,-1,1);if(Math.abs(u)>1)pan=Math.sign(u)*clamp(.62+(Math.abs(u)-1)*.5,0,.95);vol=near/(1+2.4*out)}
  else{out=1.5;pan=clamp(X/d*1.2,-.95,.95);vol=near*.34}
  pan=clamp((at-.5)*1.5+pan*(wide<1?.45:1),-.95,.95)
  if(!best||vol>best.vol)best={pan,vol:Math.max(vol,.045*near),out}
 }
 return best
}
