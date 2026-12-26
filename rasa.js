// What a character feels, read from the match state alone. Returns the name of a face from wajah.js.
const near=(a,b,r)=>Math.hypot((a.x||0)-(b.x||0),(a.z||0)-(b.z||0))<r
// Short states that show at once and leave as soon as they end.
function now(s,p){
 const st=p.st,g=s.g
 if(g===0){
  if(st==='ko'||st==='out')return 'pusing';if(st==='stun')return 'pusing';if(st==='ice')return 'kaget'
  if(st==='hurt'||st==='air'||st==='down'||st==='rise')return 'sakit';if(st==='atk')return 'marah';if(st==='guard'||st==='dash')return 'fokus'
  return p.hp>0&&p.hp<26?'takut':null
 }
 if(p.out)return 'pusing'
 if(p.ice>0||p.slip>0)return 'kaget'
 if(p.fall>0||st==='fall')return 'kaget'
 if(p.hit>0||st==='hurt')return 'sakit'
 if(p.stun>0||st==='stun')return 'pusing'
 if(p.joy>0||p.done&&p.rank===1)return 'menang'
 if(g===1)return st==='stall'?'sedih':st==='blast'?'gosong':st==='spin'?'pusing':p.res>0?'senang':p.lv>0||p.sd?'fokus':null
 if(g===2){const b=s.bombs?.find(b=>b.i===p.i);return b?b.t<3?'kaget':'takut':st==='dive'?'marah':null}
 if(g===3)return s.turn===p.i&&p.ch?'fokus':null
 if(g===6)return p.run&&s.ball?.striker===p.i?'fokus':null
 if(g===9)return st==='hang'?'senang':st==='dunk'?'marah':st==='shot'||st==='drive'||st==='steal'?'fokus':null
 if(g===14)return st==='bar'||st==='swing'?'fokus':st==='wet'?'sedih':null
 if(g===15)return st==='bite'?'kaget':st==='fight'||st==='land'?'fokus':st==='got'?'senang':st==='lost'?'sedih':null
 if(g===16||g===5||g===4)return null
 return p.action>0?'marah':null
}
const team=g=>g===6||g===7||g===8||g===9
// m: this character's memory. t: seconds on any steady clock.
export function rasa(m,p,v,t,i=0){
 if(v.mode==='podium'){const r=v.rank?.find(r=>r.p.id===p.id);if(!r)return 'biasa';return r.place===0?'menang':v.rank.length>2&&r.place===v.rank.length-1?'sedih':'senang'}
 const blink=(t+i*1.37)%(3.4+i%3*.7)<.13
 if(v.mode!=='match'||!v.state)return v.hop?.[p.id]>t?'senang':blink?'kedip':'biasa'
 const s=v.state,score=p.score||0,all=team(s.g)?(s.team||[]).join():''
 if(m.g!==s.g||m.r!==v.round||s.t<(m.t||0)-1)Object.assign(m,{g:s.g,r:v.round,score,hp:p.hp,evn:s.evn||0,st:p.st,all,until:-99,mood:'',boom:null})
 const set=(mood,d)=>{m.mood=mood;m.until=s.t+d}
 // A blast right beside you leaves soot on your face for a while.
 for(const e of s.ev||[])if(e.n>m.evn&&(e.k==='boom'||e.k==='blast')&&(e.k==='blast'?e.i===p.i:near(e,p,(+e.v||2)+1.2)))m.boom=s.t
 if(s.evn!=null)m.evn=s.evn
 const sore=p.hp<m.hp-.5||p.st!==m.st&&['hurt','air','blast','out'].includes(p.st)
 if(sore&&m.boom!=null&&s.t-m.boom<.35&&s.t>=m.boom||p.hp<m.hp-.5&&s.g===3)set('gosong',2.4)
 else if(p.hp<m.hp-.5&&s.g!==0)set('sakit',s.g===16?.5:.9)
 else if(all!==m.all){const [a,b]=all.split(',').map(Number),[c,d]=(m.all||'0,0').split(',').map(Number),won=a>c?0:b>d?1:-1;if(won>=0)set(p.i%2===won?'senang':'sedih',2)}
 else if(s.g!==16&&s.g!==1&&s.g!==11&&s.g!==0&&score>m.score+.9&&!(m.until>s.t))set('senang',score-m.score>=10?1.8:.9)
 m.score=score;m.hp=p.hp;m.st=p.st;m.all=all;m.t=s.t
 if(m.until>s.t&&m.mood==='gosong')return blink?'kedip':'gosong'
 const n=now(s,p);if(n)return n
 if(m.until>s.t)return m.mood
 if(s.g===16&&p.cb>=25)return 'senang'
 return blink?'kedip':s.t<0&&s.t>-1.2?'fokus':'biasa'
}
