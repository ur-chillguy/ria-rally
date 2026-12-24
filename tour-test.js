import assert from 'node:assert/strict'
import {classify} from './tennis.js'
import {start,step} from './game.js'
import {pose} from './pose.js'
const court=(n=4)=>start(8,Array.from({length:n},(_,i)=>({id:'p'+i})))
const tick=(s,n,u={})=>{for(let k=0;k<n;k++)step(s,1/120,u)}
const swing=(stroke,curve=0,power=.85)=>({stroke,curve,power})
assert.equal(classify(.8,.01,.6,true),'fore')
assert.equal(classify(.8,0,.6,false),'back')
assert.equal(classify(-.7,0,.6,false),'fore')
assert.equal(classify(-.7,0,.6,true),'back')
assert.equal(classify(0,.7,.45,false),'lob')
assert.equal(classify(0,-.7,.85,false),'smash')
assert.notEqual(classify(0,-.7,.21,false),'smash')
for(const n of [2,4]){
 const s=court(n)
 for(let i=0;i<8;i++){
  const server=i%n
  assert.equal(s.phase,'serve')
  assert.equal(s.server,server)
  tick(s,1,{['p'+((server+1)%n)]:{swing:swing('smash')}})
  assert.equal(s.phase,'serve')
  tick(s,1,{['p'+server]:{swing:swing('fore')}})
  assert.equal(s.phase,'toss')
  tick(s,32)
  assert.equal(s.ball.kind,'serve')
  assert.equal(s.ball.striker,server)
  for(let j=0;j<540&&s.phase!=='serve';j++)tick(s,1)
  assert.equal(s.team[0]+s.team[1],i+1)
  for(const p of s.p)assert.equal(p.score,s.team[p.i%2])
 }
}
const serve=court()
tick(serve,650);assert.equal(serve.ball.kind,'serve')
const shots={}
for(const stroke of ['fore','back','smash','lob']){
 const s=court(2),p=s.p[0]
 s.phase='rally'
 Object.assign(s.ball,{x:p.x+.7,vx:-6,y:stroke==='smash'?2.8:1.4,vy:-2})
 tick(s,1,{p0:{swing:swing(stroke)}})
 assert.equal(s.ball.kind,stroke)
 const q=pose({...p,action:p.span*.69},8)
 shots[stroke]={speed:s.ball.vx,height:0,hand:q.palm.toArray().map(v=>v.toFixed(2)).join('/')}
 for(let i=0;i<300&&!s.ball.bounce;i++){tick(s,1);shots[stroke].height=Math.max(shots[stroke].height,s.ball.y)}
}
assert.equal(new Set(Object.values(shots).map(a=>a.hand)).size,4)
assert.ok(shots.lob.height>shots.fore.height+2)
assert.ok(shots.smash.speed>shots.fore.speed)
console.log(shots)
const lob=court(2)
lob.phase='rally'
Object.assign(lob.ball,{x:-5.7,vx:-7,y:1.2})
tick(lob,1,{p0:{swing:swing('lob')}})
let cue=false
for(let i=0;i<340;i++){
 tick(lob,1,{p1:{assist:true}})
 if(lob.smashFor===1)cue=true
 if(lob.ball.x>3.7&&lob.ball.y<4.4){
  tick(lob,1,{p1:{assist:true,swing:swing('smash')}})
  break
 }
}
assert.ok(cue);assert.equal(lob.ball.kind,'smash')
assert.equal(lob.ball.striker,1)
const win=court()
win.team[0]=6;win.phase='rally';Object.assign(win.ball,{striker:2,x:7.95,vx:8})
tick(win,1)
assert.equal(win.left,0)
assert.deepEqual(win.team,[7,0])
console.log('Serve rotation, team scoring, gesture mapping, animation poses and lob-to-smash passed')

