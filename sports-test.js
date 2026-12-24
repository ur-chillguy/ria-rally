import {start,step} from './game.js'
import assert from 'node:assert/strict'
for(let g=6;g<=10;g++){
 let s=start(g,[{id:'a'},{id:'b'}]),p=s.p[0],input={a:{assist:true}},u=input.a
 if(g===6||g===7||g===8)Object.assign(s.ball,{x:p.x+.8,z:p.z,y:g===6?.4:1,vx:-5,lock:0})
 u.swing={power:.88,curve:.21}
 step(s,1/60,input)
 assert.equal(u.swing,null)
 if(g<=8)assert.ok(s.ball.vx>0)
 if(g===9)assert.ok(s.o.some(a=>a.type==='hoop'&&a.good))
 if(g===10)assert.ok(s.o.some(a=>a.type==='bowl'&&a.speed>8))
 for(let j=0;j<180;j++)step(s,1/60,input)
 assert.ok(!s.o.some(a=>a.type==='bowl'||a.type==='hoop'))
 console.log('Swing passed',g)
}
