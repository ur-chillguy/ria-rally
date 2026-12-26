import {games,start,step,limit,duration} from './game.js'
import assert from 'node:assert/strict'
let seed=47
Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
for(const n of process.argv[2]?[+process.argv[2]]:[2,3,4,5,6,7,8]){
 for(let i=0;i<games.length;i++){
 if(n>limit(i))continue
 const s=start(i,Array.from({length:n},(_,k)=>({id:'p'+k,bot:true})))
 // Several games end when they are decided, not at a set time.
 const open=[2,3,6,9,12,14,16].includes(i)
 for(let frame=0;frame<=(open?500:duration(i))*60+1&&(!open||s.left>0);frame++){
  step(s,1/60,{})
  for(const p of s.p)assert.ok([p.x,p.z,p.y,p.score].every(Number.isFinite))
  assert.ok(s.o.length<160)
 }
 assert.equal(s.left,0)
 console.log(n,games[i][0],s.p.map(p=>Math.floor(p.score)).join(' '))
 }
}
