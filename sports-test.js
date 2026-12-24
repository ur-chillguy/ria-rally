import {start,step} from './game.js'
import assert from 'node:assert/strict'
for(let g=6;g<=10;g++){
 let s=start(g,[{id:'a'},{id:'b'}]),p=s.p[0],input={a:{assist:true}},u=input.a
 if(g===8)s.phase='rally'
 if(g===6||g===7||g===8)Object.assign(s.ball,{x:p.x+.8,z:p.z,y:g===6?.4:1,vx:-5,lock:0})
 u.swing={power:.88,curve:.21}
 step(s,1/60,input)
 assert.equal(u.swing,null)
 if(g<=8)assert.ok(s.ball.vx>0)
 if(g===9)assert.ok(s.o.some(a=>a.type==='hoop'&&a.good))
 if(g===10)assert.ok(s.o.some(a=>a.type==='bowl'&&a.speed>8))
 for(let j=0;j<180;j++)step(s,1/60,input)
 assert.ok(!s.o.some(a=>a.type==='bowl'||a.type==='hoop'))
 function measure(power){
  const trial=start(g,[{id:'a'},{id:'b'}]),q=trial.p[0]
  if(g===8)trial.phase='rally'
  if(g<=8)Object.assign(trial.ball,{x:q.x+.8,z:q.z,y:g===6?.4:1,vx:-5,lock:0})
  step(trial,1/60,{a:{assist:true,swing:{power,curve:0,left:true}}})
  assert.ok(q.lefty&&q.motion&&q.action>0)
  return [q.span,g<=8?trial.ball.vx:g===9?trial.o.find(o=>o.type==='hoop').t:trial.o.find(o=>o.type==='bowl').speed]
 }
 const slow=measure(.15),fast=measure(.95)
 assert.ok(slow[0]>fast[0]&&slow[1]<fast[1])
 console.log('Swing passed',g,slow,fast)
}
for(const idx of [0,1])for(const pov of [false,true])for(const curve of [-1,0,1])for(const power of [.17,.98]){
 const s=start(8,[{id:'a'},{id:'b'}]),p=s.p[idx],sd=idx?1:-1
 s.phase='rally'
 Object.assign(s.ball,{x:p.x-sd*.84,z:0,y:1,vx:sd*6,vz:0,lock:0})
 step(s,1/60,{[p.id]:{swing:{curve,power,pov}}})
 assert.equal(s.ball.striker,idx)
 assert.ok(s.ball.vx*sd<0)
 const view=pov&&idx?-1:1
 assert.ok(Math.abs(Math.sign(s.ball.vz)*view-curve)<.0001)
 for(let n=0;n<240&&!s.ball.bounce;n++)step(s,1/120,{})
 assert.equal(s.ball.bounce,1)
 assert.ok(Math.abs(s.ball.z*view-curve*4.75)<.2)
 assert.ok(Math.abs(s.ball.x)<7.1&&s.ball.x*sd<0)
}
console.log('Tennis: 24 mirrored and shared-screen placement tests passed')
