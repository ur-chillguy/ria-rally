import QR from 'qrcode'
import {stars,verbs,hues,menu} from './kitchen.js'
import {start,step,games,colors,limit,isTeam,isCourt,order,teamed} from './game.js'
import {arenas,ROUNDS} from './bomb.js'
import {jurus} from './futsal.js'
import {roles,SHOT} from './ring.js'
import {waveInfo,WAVES} from './buru.js'
import {rides,cargo,lands,landNames} from './meriam.js'
import {songs,openSongs,addSong,LEAD,levelNames,infoOf,arrange} from './irama.js'
import {board2d,songTime} from './disko.js'
import {strategy} from './medan.js'
import {names,strokes} from './tennis.js'
import {heroes,validDeck,randomDeck,SWAP} from './battle.js'
import {fishes,green,red,metres,edge} from './fishing.js'
import {gallery,newLook,savedLook,validLook} from './closet.js'
import {mount as closetFiles,apply} from './wardrobe.js'
import {mount,draw,ready as assets,invalidate,quality,spots,venue,fixed,panes,crew,golfCrew,aimAt} from './stage.js'
import {themes,stages,roomy} from './worlds.js'
import {maps} from './maps.js'
import {tracks,track,order as circuits} from './tracks.js'
import {items,revUp,BURN,GOOD,PERFECT,FULL} from './race.js'
import {clubs,shots,spins,lies,zone,LATE,relPar,pinDist,now as holeNow} from './golf.js'
import {courses as fields,info as fieldInfo,hole as holeOf,count as holeCount} from './holes.js'
import {pack,unpack} from './barang.js'
import {icons} from './models.js'
import {connect,lan} from './net.js'
import {webcam} from './kamera.js'
import {sensor,options,setOption} from './motion.js'
import {guides,drills,acts} from './guides.js'
import {tuneOf} from './musik.js'
import {play as sound,music,prepare,hurry,ambience,toggle,audible,engines,songPlay,songStop,decode} from './sfx.js'
const $=s=>document.getElementById(s),body=document.body,ls={get:k=>{try{return localStorage.getItem('rally.'+k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem('rally.'+k,v)}catch{}}}
// On a phone the game runs in a frame that always lies sideways, see docs/layar.js.
const layar=(()=>{try{return parent!==window&&parent.layar||null}catch{return null}})()
if(layar){addEventListener('focusin',e=>e.target.matches?.('input:not([type=checkbox]):not([type=file])')&&layar.type(true));addEventListener('focusout',()=>layar.type(false));addEventListener('click',e=>{if(e.target.closest?.('button')&&e.target.id!=='full')layar.lock()},true)}
const random=(n,set)=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>set[v%set.length]).join('')
const newCode=()=>random(4,'ABCDEFGHJKLMNPRSTUVWXYZ'),codeOk=c=>/^[A-Z]{4}$/.test(c)
const clean=s=>String(s||'').replace(/[^\p{L}\p{N} _-]/gu,'').trim().slice(0,13)||'Tamu'
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0&&innerWidth<=900
const narrow=()=>innerWidth<=860||innerHeight>innerWidth
const h=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
let screen='boot',game=order[0],state=null,playing=false,ended=false,paused=false,round=0,practicing=false
let toastTimer
function toast(t,ms=3600){$('toast').hidden=false;$('toast').textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,ms)}
const modal=$('modal');let modalKind=''
function dialog(kind,html){modalKind=kind;$('content').innerHTML=html;if(!modal.open)modal.showModal()}
$('close').onclick=()=>modal.close()
modal.addEventListener('close',()=>{if(modalKind==='pause')paused=false;modalKind=''})
/* ---------- People ---------- */
const id=random(10,'ABCDEFGHJKLMNPQRSTUVWXYZ23456789')
const me={id:'host',name:clean(ls.get('name')||'Kamu'),look:savedLook(),wings:ls.get('wings')==='1',blade:ls.get('blade')==='1',deck:validDeck(ls.get('deck'))?ls.get('deck'):'012'},two={id:'two',name:'Pemain 2',look:newLook([me.look]),deck:'345'}
let enabled=true,extra=false,chosen=false,seating=[]
const remote=new Map(),size={},wins={}
const fill=[4,4,6,4,4,2,4,2,2,4,2,4,3,2,4,4,4]
const cpuNames=['Lumi','Mochi','Kiko','Rio','Nara','Bimo','Tara'],cpu=cpuNames.map((name,i)=>({id:'bot'+i,name,bot:true,look:0}))
;{const used=[me.look,two.look];for(const c of cpu){c.look=newLook(used);used.push(c.look);c.deck=randomDeck()}}
const humans=()=>[...(enabled?[me]:[]),...(extra?[two]:[]),...Array.from(remote.values(),r=>r.user)]
const step2=g=>g===8||g===7?[2,4]:g===9?[2,4,6]:isTeam(g)?[2,4,6,8]:null
function line(g=game){
 const cap=limit(g),list=humans().slice(0,cap);let n=Math.min(cap,Math.max(size[g]??fill[g],list.length,2))
 const allowed=step2(g);if(allowed)n=allowed.find(v=>v>=n)||cap
 for(let i=0;list.length<n;i++)list.push(cpu[i])
 const at=p=>{const i=seating.indexOf(p.id);return i<0?99:i};return list.map((p,i)=>[p,i]).sort((a,b)=>at(a[0])-at(b[0])||a[1]-b[1]).map(a=>a[0])
}
// Meriam Ngamuk can be played as two teams.
const duo=(g=game)=>g===3&&(state&&screen!=='lobby'?!!state.duo:war.duo&&line(3).length>3&&line(3).length%2===0)
const hue=(g,i)=>colors[isTeam(g)||duo(g)?i%2:i]
/* ---------- Settings per game ---------- */
const place={},chill={8:true},war={land:'',all:null,duo:false},beat={song:+(ls.get('song')||0)||0,level:0,speed:1}
// One song is hidden: seven taps on the game's icon in its room, or typing NATAL there.
const homeOnly=/^(localhost|127\.0\.0\.1)$/.test(location.hostname),songCount=()=>ls.get('salju')?songs.length:openSongs
if(beat.song<0||beat.song>=songCount())beat.song=0
// A song kept beside the local server, never part of the site. Its sound is only handed to this computer.
if(lan)fetch('lokal/lagu.json').then(r=>r.ok?r.json():null).then(S=>{if(!S)return;addSong(S);if(screen==='lobby'&&game===16)renderRules()}).catch(()=>{})
let tape={lv:-1,buffer:null}
function tapeOf(lv){if(tape.lv!==lv){const t=tape={lv,buffer:null};fetch('lokal/lagu-'+lv+'.data').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(decode).then(b=>{if(!b)throw 0;t.buffer=b}).catch(()=>{setTimeout(()=>t.lv=-1,3000)})}return tape.buffer}
let knocks=[],typed=''
function findSong(){
 if(screen!=='lobby'||game!==16||guest)return
 const first=!ls.get('salju');ls.set('salju',1);beat.song=openSongs;ls.set('song',beat.song);knocks=[];typed='';sound('cheer',.4);buzz([40,40,40,40,120]);toast((first?'Lagu rahasia kebuka! ':'')+'❄ '+songs[beat.song].n+' ❄',5000);renderRules()
}
$('lobbyIcon').addEventListener('click',()=>{const now=performance.now();knocks=[...knocks.filter(t=>now-t<4000),now];if(knocks.length>=7)findSong()})
// Games on the shared key set: move, one main key, and up to three extra actions.
const trio=g=>[2,3,6,9,12,14].includes(g),fresh=g=>[2,3,6,9,12].includes(g)
const optOf=g=>g===3?{land:war.land,all:war.all??line().length>4,duo:duo(3)}:g===16?{song:beat.song,level:beat.level,speed:beat.speed}:{}
const place3d=g=>fixed(g)?venue[g]:g>1&&guest&&state?.place?state.place:g<2&&guest&&state?.map?state.map:place[g]||venue[g]
const fieldOf=()=>fields.includes(place[14])?place[14]:fields[0]
const motionGames=[0,11,8,15,12,13,14,7,6,9,10,1,2,3]
/* ---------- Screens ---------- */
// Which tune and which surroundings belong to what is on screen. Checked every frame, so changing game or map in the room is enough.
const around={kawah:'kawah',pantai:'pantai',dermaga:'pantai',kota:'kota',stadion:'stadion',pasar:'pasar',sirkuit:'kota',hutan:'hutan',teluk:'danau'},own3d={3:'langit',5:'dapur',7:'pantai',8:'stadion',9:'stadion',12:'malam',13:'malam',14:'hutan',15:'danau'}
function soundscape(){
 const s=screen==='intro'?reel?.now.s:state,on=screen==='match'||screen==='intro'
 if(on){
  music(tuneOf[game]);ambience(game===16?null:own3d[game]||around[game<2&&s?.map||place3d(game)]||null,.6)
  const last=s&&s.t>0&&!s.practice&&screen==='match'&&(game===1?crew(s).some(i=>s.p[i].lap>=s.laps&&!s.p[i].done):game!==14&&s.left<10);hurry(last?1.1:1)
 }
 else if(screen==='podium'){music('podium');ambience('stadion',.5)}
 else if(screen==='pad'){music(null);ambience(null)}
 else if(screen==='lobby'){music('kumpul');ambience('pantai',.7);prepare(tuneOf[game])}
 else{music('pulau');ambience('pantai',1);if(screen==='map'){prepare('kumpul');prepare('podium')}}
}
function show(next){
 screen=next;body.dataset.screen=next
 body.classList.toggle('solo',next==='match'&&touch&&!guest&&enabled)
 soundscape()
 $('pops').replaceChildren();$('combo').className='';$('arts').replaceChildren();$('scores').classList.remove('many');layout()
}
let zoom=null,picked=null,cardAt=0
function openMap(){zoom=null;picked=null;show('map');filterPins();if(narrow())focusCard(order.indexOf(game))}
$('start').onclick=()=>{sound('tap');openMap()}
$('mapBack').onclick=()=>{sound('tap');show('title')}
$('lobbyBack').onclick=()=>{sound('tap');openMap()}
// The map: one pin per game, placed over its landmark.
let filter=0,pins={}
const passes=g=>filter===0||filter===1&&motionGames.includes(g)||filter===2&&(g===1||g>=6&&g!==12&&g!==16)||filter===3&&(g<6||g===12||g===16)
const tags=g=>'<div class="tags">'+(motionGames.includes(g)?'<span class="move">Gerak HP</span>':'')+'<span>1–'+limit(g)+' pemain</span><span>'+(isTeam(g)?'Tim':g===5?'Kerja sama':'Rebutan')+'</span></div>'
function buildMap(art){
 for(const g of order){
  const b=h('button','pin','<img alt="" src="'+art[g]+'"><span>'+games[g][0]+'</span>');b.style.setProperty('--c','#'+games[g][4]);b.setAttribute('aria-label',games[g][0])
  b.onclick=()=>{if(narrow())focusCard(visible().indexOf(g),true);else choose(g)}
  b.onpointerenter=b.onfocus=()=>peek(g);b.onpointerleave=()=>{if(picked===g&&!narrow())peek(null)}
  pins[g]=b;$('pins').append(b)
  const c=h('div','gamecard','<img alt="" src="'+art[g]+'"><b>'+games[g][0]+'</b><p>'+games[g][1]+'</p>'+tags(g));c.style.setProperty('--c','#'+games[g][4]);c.dataset.g=g
  const go=h('button','go','Pilih');go.onclick=()=>choose(g);c.append(go);$('strip').append(c)
 }
}
const visible=()=>order.filter(passes)
function filterPins(){for(const g of order){pins[g]?.classList.toggle('off',!passes(g));const c=$('strip').querySelector('[data-g="'+g+'"]');if(c)c.hidden=!passes(g)}peek(null)}
Array.from($('filters').children).forEach((b,i)=>b.onclick=()=>{sound('tap');filter=i;for(const x of $('filters').children)x.setAttribute('aria-pressed',x===b);filterPins();if(narrow())focusCard(0)})
function peek(g){
 picked=g;for(const k of order)pins[k]?.classList.toggle('on',k===g)
 $('peek').hidden=false;$('peek').innerHTML=g==null?'<p>Pilih satu tempat di pulau untuk mulai</p>':'<b>'+games[g][0]+'</b><p>'+games[g][1]+'</p>'+tags(g)
}
function focusCard(i,smooth){const g=visible()[Math.max(0,i)]??visible()[0];cardAt=i;peek(g);requestAnimationFrame(()=>$('strip').querySelector('[data-g="'+g+'"]')?.scrollIntoView({inline:'center',block:'nearest',behavior:smooth?'smooth':'instant'}))}
$('strip').onscroll=()=>{if(screen!=='map'||!narrow())return;const mid=innerWidth/2;let best=null,d=1e9;for(const c of $('strip').children){if(c.hidden)continue;const r=c.getBoundingClientRect(),v=Math.abs(r.left+r.width/2-mid);if(v<d){d=v;best=+c.dataset.g}}if(best!=null&&best!==picked)peek(best)}
let going
function choose(g){
 if(zoom!=null)return
 sound('pick');game=g;zoom=g;clearTimeout(going);$('pins').style.display='none'
 openReel(g);going=setTimeout(openIntro,matchMedia('(prefers-reduced-motion:reduce)').matches?0:620)
}
function placePins(now){
 if(screen!=='map'||zoom!=null)return
 const small=narrow(),at=spots(),list=order.map(g=>{const b=pins[g];b.w||=0;if(!b.w||b.small!==small){b.w=b.offsetWidth;b.hh=b.offsetHeight;b.small=small}return {b,x:at[g][0],y:at[g][1]-(small?0:26),w:b.w,h:b.hh}})
 if(!small)for(let n=0;n<14;n++)for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
  const p=list[i],q=list[j],ox=(p.w+q.w)/2+6-Math.abs(p.x-q.x),oy=(p.h+q.h)/2+5-Math.abs(p.y-q.y);if(ox<=0||oy<=0)continue
  if(oy<ox){const d=oy/2*(p.y<q.y?-1:1);p.y+=d;q.y-=d}else{const d=ox/2*(p.x<q.x?-1:1);p.x+=d;q.x-=d}
 }
 for(const p of list){const x=Math.max(p.w/2+8,Math.min(innerWidth-p.w/2-8,p.x)),y=Math.max(small?90:84,Math.min(innerHeight-(small?250:120),p.y));p.b.style.transform='translate('+(x-p.w/2).toFixed(1)+'px,'+(y-p.h/2).toFixed(1)+'px)'}
}
/* ---------- Gameplay clip before the room: the real game, played by CPUs ---------- */
// Per game: players, seconds of play skipped so a clip opens on the action, seconds shown, and whether the camera stays with one player.
const reels={0:[4,8,14,1],1:[6,14,14,1],2:[6,4,14],3:[4,13,20],4:[4,4,11],5:[4,24,15],6:[4,6,15],7:[2,3,14],8:[2,3,14],9:[4,6,15],10:[2,2,14],11:[4,4,14],12:[3,8,14],13:[2,3,13],14:[3,2,16,1],15:[3,5,15],16:[4,0,45]}
let reel=null,introAt=0
function clip(g,n){
 const [size,,,close]=reels[g],all=g===0?stages:g===1?circuits:g===14?fields:null,first=g===14?fieldOf():place3d(g),map=all?all[(all.indexOf(first)+n)%all.length]:first
 const people=cpu.slice(0,size).map(p=>({...p,deck:randomDeck()})),s=start(g,people,{chill:!!chill[g],map,opt:g===3?{land:'',all:false,duo:false}:optOf(g)})
 return {g,n,s,map,close,hero:0,ran:0}
}
// Plays the opening unseen, a little per frame, so nothing stutters.
function warm(c,ms){const end=performance.now()+ms,skip=reels[c.g][1];while(c.ran<skip&&performance.now()<end){if(c.s.left<=0){Object.assign(c,clip(c.g,c.n));return}step(c.s,1/60,{});c.ran+=1/60}return c.ran>=skip}
function lead(c){const l=c.s.p;if(c.g===0){const near=p=>Math.min(...l.filter(q=>q!==p&&q.st!=='ko').map(q=>Math.hypot(p.x-q.x,p.z-q.z)+Math.abs(p.y-q.y)*3)),up=l.filter(p=>p.st!=='ko'&&p.st!=='out');return (up.length?up:l).reduce((a,p)=>near(p)<near(a)?p:a).i}return c.g===1?(l.find(p=>p.pos===3)||l[0]).i:0}
function openReel(g){reel={g,now:clip(g,0),next:null,shown:0,cut:0}}
function openIntro(){
 const g=game,list=touch&&guides[g].touch||guides[g].motion;state=null;playing=ended=false;$('pins').style.display='';zoom=null;introAt=0
 $('introName').textContent=games[g][0];$('introDesc').textContent=games[g][1];$('introTags').innerHTML=tags(g);$('introSteps').innerHTML=list.slice(0,4).map(k=>'<li><b>'+k[0]+'</b>'+k[1]+'</li>').join('');$('introLanes').hidden=g!==16;$('introCut').className='on'
 show('intro');$('introGo').focus({preventScroll:true})
}
function closeIntro(){reel=null;songStop()}
$('introGo').onclick=()=>{sound('pick');closeIntro();openLobby()};$('introBack').onclick=()=>{sound('tap');closeIntro();openMap()}
function playReel(now,dt){
 const q=reel,c=q.now,s=c.s;if(!q.on){if(!warm(c,14))return;q.on=true;c.hero=lead(c);$('introCut').className=''}
 for(let d=Math.min(.1,dt);d>0&&s.left>0;d-=1/60)step(s,Math.min(d,1/60),{})
 q.shown+=dt;const long=reels[c.g][2]
 if(c.g===0&&(s.p[c.hero].st==='ko'||s.p[c.hero].st==='out')){if((c.lost=(c.lost||0)+dt)>1.2){c.hero=lead(c);c.lost=0}}
 if(!q.next&&q.shown>long*.4)q.next=clip(c.g,c.n+1);const ready=q.next&&warm(q.next,3)
 if(!q.cut&&(ready&&q.shown>long||s.left<=0)){q.cut=now;$('introCut').className='on'}
 if(q.cut&&now-q.cut>240&&ready){q.now=q.next;q.next=null;q.shown=q.cut=0;q.now.hero=lead(q.now);$('introCut').className=''}
 // The tips take turns.
 const l=$('introSteps').children,i=Math.floor((introAt+=dt)/3.2)%Math.max(1,l.length);for(let j=0;j<l.length;j++)if(l[j].classList.contains('on')!==(i===j))l[j].classList.toggle('on',i===j)
 const id='reel'+q.now.n,shown=q.now
 draw({mode:'match',venue:fixed(shown.g)?venue[shown.g]:shown.map||venue[shown.g],g:shown.g,state:shown.s,viewer:shown.hero,round:id,own:!!shown.close},now)
 if(shown.g===16){beatSound(shown.s,id);const e=$('introLanes');board2d(e,shown.s,shown.s.p[0],songTime(shown.s,now,id),{color:colors[0],name:shown.s.p[0].name})}
}
/* ---------- Room ---------- */
let art=[],code='',net,online=false,address='',guest=false,guideTab=touch?0:null
function openLobby(){
 playing=ended=false;state=null;practicing=false;feel={};myRod='';body.classList.remove('bite','reeling');touchHost();for(const r of remote.values())r.ready=false
 show('lobby');if(!net)openRoom();renderLobby();syncMotion()
}
function status(ok){online=ok;const e=$('linkState');e.textContent=ok?(lan?'Terhubung di Wi-Fi ini':'Online, siap discan'):'Menyambungkan…';e.className=ok?'ok':'';if(guest&&!ok)$('route').textContent='Menyambung…'}
async function openRoom(){
 code=ls.get('code');if(!codeOk(code))code=newCode()
 const go=()=>{ls.set('code',code);status(false);net=connect(code,receive,status,null,()=>{net.stop();net=null;remote.clear();code=newCode();go();drawInvite()})}
 go();drawInvite()
}
async function drawInvite(){
 if(lan&&!address&&['localhost','127.0.0.1','[::1]'].includes(location.hostname))try{const r=await fetch('address');address=r.ok?(await r.text()).trim():''}catch{}
 const base=/^https:\/\/[\d.]+:\d+$/.test(address)?address+'/':(layar?parent:window).location.href.split('#')[0],url=base+'#'+code
 $('code').textContent=code;$('invite').dataset.url=url
 try{await QR.toCanvas($('qr'),url,{width:236,margin:1,color:{dark:'#26305e',light:'#ffffff'}})}catch{}
}
$('copy').onclick=async()=>{const url=$('invite').dataset.url;try{if(touch&&navigator.share)await navigator.share({title:'Ramein!',url});else{await navigator.clipboard.writeText(url);toast('Link room tersalin')}}catch(e){if(e.name!=='AbortError')prompt('Link room',url)}}
let seatKey=''
function renderLobby(){
 if(screen!=='lobby')return
 const g=game,cap=limit(g),list=line(),many=cap>4&&!narrow(),team=isTeam(g)||duo(g),full=list.length>=cap
 $('lobbyIcon').src=art[g]||'';$('lobbyName').textContent=games[g][0];$('lobbyDesc').textContent=games[g][1]
 const seats=$('seats');seats.replaceChildren();seats.classList.toggle('many',list.length>5&&!narrow())
 list.forEach((p,i)=>{
  const s=h('div','seat'),r=remote.get(p.id),state=p.bot?'CPU':r?(r.ready?'Siap!':'HP tersambung'):p.id==='two'?g<2?'Panah + Enter Shift /':g===16?'J K L ;':trio(g)?'Panah + Enter / .':'Panah + Enter':touch?'HP ini':p.id==='host'&&camLive()?'Kamera':'Keyboard'
  s.style.setProperty('--c',hue(g,i))
  s.append(h('div','slot'),h('div','plate','<b>'+clean(p.name)+'</b><small class="'+(r?.ready?'ok':'')+'">'+(team?(i%2?'Merah':'Biru')+', ':'')+state+(wins[p.id]?', '+wins[p.id]+'× juara':'')+'</small><div></div>'))
  const row=s.querySelector('.plate div'),btn=(t,label,f)=>{const b=h('button','',t);b.setAttribute('aria-label',label+' '+clean(p.name));b.title=label;b.onclick=()=>{sound('tap');f();renderLobby()};row.append(b)}
  if(p.id==='host')btn('Kostum','Ganti kostum',()=>styleDialog())
  if(team&&list.length>1)btn('Tukar','Tukar tim',()=>{const ids=list.map(p=>p.id),j=(i+1)%ids.length;[ids[i],ids[j]]=[ids[j],ids[i]];seating=ids})
  if(!p.bot)btn('Lepas','Keluarkan',()=>{if(p.id==='host'){enabled=false;extra=false;chosen=true;camDock()}else if(p.id==='two')extra=false;else{net.send({k:'deny',id:p.id,why:'kick'});remote.delete(p.id);net.drop(p.id)}})
  else if(list.length>Math.max(2,humans().length))btn('Hapus','Hapus CPU',()=>{const a=step2(g);size[g]=a?a.filter(v=>v<list.length).at(-1)||2:list.length-1})
  seats.append(s)
 })
 if(!full||!enabled||!extra){
  const s=h('div','seat empty'),pl=h('div','plate','<div></div>'),row=pl.firstChild,btn=(t,f)=>{const b=h('button','',t);b.onclick=()=>{sound('pick');f();renderLobby()};row.append(b)}
  if(!full)btn('+ CPU',()=>{const a=step2(g);size[g]=a?a.find(v=>v>list.length)||cap:list.length+1})
  if(!enabled&&humans().length<cap)btn(touch?'+ HP ini':'+ Keyboard',()=>{enabled=chosen=true})
  else if(enabled&&!extra&&!touch&&humans().length<cap)btn('+ Keyboard 2',()=>{extra=true})
  if(row.children.length){s.append(pl);seats.append(s)}
 }
 seats.style.setProperty('--n',Math.min(4,seats.children.length))
 renderRules();renderGuide()
 const n=humans().length;$('play').disabled=!n;$('practice').disabled=!n
 $('note').textContent=!n?'Scan QR pakai HP untuk ikut main':n>cap?'Maks '+cap+' pemain. '+(n-cap)+' orang nonton dulu.':remote.size?(Array.from(remote.values()).every(r=>r.ready)?'Semua siap!':'Mulai otomatis kalau semua HP menekan Siap'):''
 layout();lastBeat=0
}
function renderRules(){
 const g=game,box=$('rules');box.replaceChildren()
 const rule=(label,value,go)=>{const r=h('div','rule','<label>'+label+'</label>'),prev=h('button','','‹'),next=h('button','','›');prev.setAttribute('aria-label',label+' sebelumnya');next.setAttribute('aria-label',label+' berikutnya');prev.onclick=()=>{sound('tap');go(-1);renderLobby()};next.onclick=()=>{sound('tap');go(1);renderLobby()};r.append(prev,h('b','',value),next);box.append(r)}
 if(g===1){const now=place3d(g),e=h('canvas','peta');rule('Sirkuit',tracks[now].name,d=>{place[g]=circuits[(circuits.indexOf(now)+d+circuits.length)%circuits.length]});e.width=300;e.height=190;course(e,now);box.append(e,h('p','hint',tracks[now].tag+'. '+Math.round(track(now).n)+' meter, 3 putaran.'))}
 else if(g===14){const now=fieldOf(),e=h('canvas','peta');rule('Lapangan',fieldInfo(now).name,d=>{place[g]=fields[(fields.indexOf(now)+d+fields.length)%fields.length]});e.width=300;e.height=190;const c=e.getContext('2d'),n=holeCount(now);for(let i=0;i<n;i++){const q=h('canvas');q.width=300/n;q.height=190;fairway(q,now,i);c.drawImage(q,300/n*i,0)}let m=0,par=0;for(let i=0;i<n;i++){const H=holeOf(now,i);par+=H.par;m+=H.length}box.append(e,h('p','hint',fieldInfo(now).tag+'. '+n+' hole, par '+par+', '+Math.round(m)+' meter.'))}
 else if(!fixed(g)){const all=roomy(g)?stages:Object.keys(themes).filter(k=>!['sirkuit','teluk'].includes(k)),now=place3d(g);rule(g===0?'Arena':'Tempat',g===0?maps[now].name:themes[now].name,d=>{place[g]=all[(all.indexOf(now)+d+all.length)%all.length]});if(g===0){const e=h('canvas','peta');e.width=300;e.height=190;sketch(e,now);box.append(e)}}
 if(g===0){
  if(enabled&&!touch&&!extra)rule('Tombol',warnet?'Panah + A S D':'WASD + J K',()=>{warnet=!warnet;ls.set('keys',warnet?'warnet':'wasd')})
  for(const p of [enabled&&me,extra&&two])if(p){const d=h('div','deck');deckPicker(d,p,extra?'Hero '+clean(p.name):'Pilih 3 hero');box.append(d)}
 }
 if(g===3){
  const all=['',...landNames];rule('Medan',war.land?lands[war.land].name:'Acak',d=>{war.land=all[(all.indexOf(war.land)+d+all.length)%all.length]})
  rule('Giliran',war.all??line().length>4?'Barengan':'Gantian',()=>{war.all=!(war.all??line().length>4)})
  if(line().length>3&&line().length%2===0)rule('Tim',war.duo?'2 tim':'Bebas',()=>{war.duo=!war.duo})
 }
 if(g===11&&enabled&&!touch){
  rule('Kontrol '+clean(me.name).slice(0,9),cam.on?'Kamera':'Keyboard',()=>{if(cam.on)cam.stop();else{guideTab=1;cam.start()}})
  box.append(h('p','hint',cam.on?'Gambar kamera hanya diolah di laptop ini, tidak direkam atau dikirim.':'Bisa main tanpa HP: ganti ke Kamera, gerakmu dibaca lewat webcam.'))
 }
 if(g===16){
  const now=infoOf(beat.song);rule('Lagu',now.n,d=>{beat.song=(beat.song+d+songCount())%songCount();ls.set('song',beat.song)})
  rule('Level',levelNames[beat.level],d=>{beat.level=(beat.level+d+3)%3});rule('Kecepatan',String(beat.speed).replace('.',',')+'×',d=>{const a=[.75,1,1.25,1.5,2];beat.speed=a[(a.indexOf(beat.speed)+d+a.length)%a.length]})
  if(!touch&&enabled&&!extra)rule('Tombol',lanes()===7?'7 (S D F Spasi J K L)':'4 (D F J K)',()=>ls.set('lanes',lanes()===7?4:7))
  box.append(h('p','hint',now.by+', '+now.bpm+' BPM'));if(now.local&&homeOnly)tapeOf(beat.level)
 }
 if(isCourt(g))rule('Bola',chill[g]?'Santai':'Normal',()=>chill[g]=!chill[g])
 if(step2(g)){const n=line().length;rule('Tim',n/2+' lawan '+n/2,d=>{const a=step2(g),m=a.filter(v=>v>=humans().length||v===a.at(-1));size[g]=m[(m.indexOf(n)+d+m.length)%m.length]})}
}
// Three heroes in order; the first one enters the arena wearing the player's own costume.
function deckPicker(box,p,title){
 box.innerHTML='<b>'+title+'</b><div></div>'
 heroes.forEach((o,i)=>{const at=p.deck.indexOf(i),b=h('button','','<i style="background-position:'+(o.look%10*100/9)+'% '+(Math.floor(o.look/10)*100/12)+'%"></i><b>'+o.name+'</b><small>'+o.role+'</small>'+(at>=0?'<em>'+(at+1)+'</em>':''))
  b.setAttribute('aria-pressed',at>=0);b.setAttribute('aria-label',o.name+', '+o.role+(at>=0?', urutan '+(at+1):''))
  // A chosen hero moves to the front, a new one takes the last place.
  b.onclick=()=>{sound('tap');const d=at>=0?[i,...[...p.deck].map(Number).filter(v=>v!==i)]:[...[...p.deck].map(Number).slice(0,2),i];p.deck=d.join('');if(p===me)ls.set('deck',p.deck);if(guest){deckLook(true);transmit(true)}else renderLobby()}
  box.lastChild.append(b)})
}
function deckLook(force){
 const on=guest&&game===0&&!!hosting&&(!playing||ended),box=$('padDeck');if(box.hidden!==!on){box.hidden=!on;body.classList.toggle('picking',on);force=true}
 if(on&&force)deckPicker(box,me,'Pilih 3 hero, yang nomor 1 masuk duluan')
}
const arenaKeys=()=>{const m=layoutOf('host'),n=a=>keyName(m[a][0]);return [['Bergerak',warnet&&!extra?'Panah':'W A S D'],['Kombo','Ketuk '+n('tap')+' berkali-kali'],['Hantam','Tahan '+n('tap')],['Dash','Ketuk arah dua kali, lalu '+n('tap')+' untuk lontar'],['Loncat',n('jump')+', lalu '+n('tap')+' di udara'],['Barang','Pukul peti atau tong biar mental ke lawan'],['Tangkis','Tahan '+n('guard')],['Jurus',n('s1')+' dan '+n('s2')],['Ganti hero',n('swap')]]}
const arenaTouch=[['Bergerak','Stik kiri, sentak dua kali untuk dash'],['Kombo','Ketuk Pukul berkali-kali'],['Hantam','Tahan Pukul'],['Lontar','Dash lalu Pukul'],['Loncat','Naik teras atau lompat celah'],['Barang','Pukul peti atau tong ke lawan'],['Jurus','Dua tombol jurus'],['Ganti hero','Tombol Ganti']]
const golfTouch=[['Bidik','Stik kiri dan kanan. Atas dan bawah ganti stik golf'],['Pukul','Ketuk tombol besar 3 kali: mulai, tenaga di bendera, pas di garis putih'],['Jurus','Tombol Jurus, makan 1 gauge'],['Efek','Backspin, topspin, dan curve']]
const raceTouch=[['Setir','Geser stik kiri dan kanan, atau aktifkan gerak HP'],['Drift','Tahan Drift sambil belok'],['Turbo','Ketuk pas meteran merah, 3 kali per drift'],['Loncat','Ketuk Drift, paling enak di ujung tanjakan'],['Barang','Ketuk untuk pakai, usap ke bawah untuk ke belakang'],['Start','Tahan Turbo saat hitungan']]
function renderGuide(){
 const tab=guideTab??(remote.size?0:1),box=$('guide');box.replaceChildren()
 const bar=h('div','chips');['Pakai HP',touch?'Layar sentuh':camLive()?'Kamera':'Keyboard'].forEach((t,i)=>{const b=h('button','',t);b.setAttribute('aria-pressed',i===tab);b.onclick=()=>{guideTab=i;renderGuide()};bar.append(b)})
 const data=camLive()&&tab===1?camGuide:tab===0?guides[game].motion:acts[game]?touch?guides[game].touch:keysOf(game):game===0?touch?arenaTouch:arenaKeys():touch&&game===1?raceTouch:touch&&game===14?golfTouch:touch&&game===5?guides[5].motion:touch?[['Bergerak','Stik kiri'],[games[game][2],'Tombol kuning']]:guides[game].keys
 box.append(bar,h('ul','',data.map(([a,b])=>'<li><b>'+a+'</b><span>'+b+'</span></li>').join('')))
}
// Key names for the shared set, for one person or for two at one keyboard.
const keysOf=g=>acts[g].map(([t,k,pre=''])=>[t,(pre?pre+' ':'')+(g===16?extra?'A S D F / J K L ;':lanes()===7?'S D F Spasi J K L':'D F J K':k==='move'?extra?'W A S D / panah':'W A S D':k==='lr'?extra?'A D / ← →':'A D':k==='ud'?extra?'W S / ↑ ↓':'W S':k==='aim'?extra?'Mouse / panah':'Mouse, atau W A S D':k==='shoot'?extra?'Klik / Enter':'Klik, atau Spasi':keyName(tees.host[k][0])+(extra?' / '+keyName(tees.two[k][0]):''))])
const lanes=()=>{const v=+ls.get('lanes');return v===4||v===7?v:touch?4:7}
let slots=[]
function layout(){slots=[...document.querySelectorAll('#seats .slot')].map(e=>{const r=e.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}});for(const g in pins)pins[g].w=0}
addEventListener('resize',()=>{layout();requestAnimationFrame(layout)})
document.fonts?.ready.then(layout)
/* ---------- Dialogs ---------- */
function styleDialog(join=''){
 dialog('style','<h2>'+(join?'Gabung room '+join:'Kostum')+'</h2><label>Nama<input id="nick" maxlength="13" autocomplete="off"></label><section id="closet"></section><div class="row"><label><input type="checkbox" id="wing"> Sayap</label><label><input type="checkbox" id="sword"> Pedang</label></div><div id="local"></div><button class="go" id="save">'+(join?'Masuk':'Pakai')+'</button>')
 const take=gallery($('closet'),me.look)
 $('nick').value=join?ls.get('name')||'Tamu '+id.slice(0,2):me.name;$('wing').checked=me.wings;$('sword').checked=me.blade
 if(!join)closetFiles()
 $('save').onclick=async()=>{
  if(join)motion.start()
  Object.assign(me,{name:clean($('nick').value),look:take(),wings:$('wing').checked,blade:$('sword').checked});ls.set('name',me.name);ls.set('wings',me.wings?1:0);ls.set('blade',me.blade?1:0)
  if(!join)try{await apply()}catch{toast('Model itu tidak bisa dipakai. Coba kostum lain.');return}
  sound('pick');modal.close();invalidate();if(join)joinRoom(join);else renderLobby()
 }
}
$('outfit').onclick=()=>{sound('tap');styleDialog()}
$('direct').onclick=()=>{
 sound('tap');dialog('join','<h2>Gabung room</h2><label>Kode 4 huruf<input id="joinCode" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><button class="go" id="joinGo">Gabung</button><p class="hint" id="joinNote" style="margin:12px 0 0">Kodenya ada di layar host, di bawah QR.</p>')
 const go=()=>{const c=$('joinCode').value.trim().toUpperCase();if(codeOk(c))location.hash=c;else $('joinNote').textContent='Kodenya 4 huruf, tanpa angka.'}
 $('joinGo').onclick=go;$('joinCode').onkeydown=e=>{if(e.key==='Enter')go()};$('joinCode').focus()
}
addEventListener('hashchange',()=>location.reload())
/* ---------- Motion and pad input, shared by phones and a touch host ---------- */
const input={x:0,z:0,a:false,duck:false,guard:false},keys=new Set
// Arena key sets: beside WASD, the internet-cafe layout, and the second player.
const layouts={
 wasd:{l:'KeyA',r:'KeyD',u:'KeyW',d:'KeyS',tap:['KeyJ'],jump:['Space','KeyK'],guard:['ShiftLeft','ShiftRight','KeyL'],s1:['KeyU'],s2:['KeyI'],swap:['KeyO']},
 warnet:{l:'ArrowLeft',r:'ArrowRight',u:'ArrowUp',d:'ArrowDown',tap:['KeyD'],jump:['Space','KeyA'],guard:['ShiftLeft','ShiftRight','KeyS'],s1:['KeyQ'],s2:['KeyW'],swap:['KeyE']},
 two:{l:'ArrowLeft',r:'ArrowRight',u:'ArrowUp',d:'ArrowDown',tap:['Enter','Numpad1'],jump:['Slash','Numpad2'],guard:['ShiftRight','Numpad3'],s1:['Period','Numpad4'],s2:['Comma','Numpad5'],swap:['KeyM','Numpad6']}}
// Karts. The arrows steer as well while nobody else needs them.
const wheels={host:{l:['KeyA'],r:['KeyD'],u:['KeyW'],d:['KeyS'],jump:['Space'],s1:['KeyJ','KeyE'],s2:['KeyK','KeyQ']},two:{l:['ArrowLeft'],r:['ArrowRight'],u:['ArrowUp'],d:['ArrowDown'],jump:['ShiftRight','Numpad0'],s1:['Enter','Numpad1'],s2:['Slash','Numpad2']}}
wheels.alone=Object.fromEntries(Object.entries(wheels.host).map(([k,v])=>[k,'lrud'.includes(k)?[...v,...wheels.two[k]]:k==='jump'?[...v,'ShiftLeft','ShiftRight']:v]))
const wheelOf=who=>who==='two'?wheels.two:extra?wheels.host:wheels.alone
// Golf keys, shared between two people the same way.
const tees={host:{l:['KeyA'],r:['KeyD'],u:['KeyW'],d:['KeyS'],tap:['Space'],s1:['KeyJ','KeyE'],s2:['KeyK','KeyQ'],swap:['KeyL','KeyO']},two:{l:['ArrowLeft'],r:['ArrowRight'],u:['ArrowUp'],d:['ArrowDown'],tap:['Enter','Numpad0'],s1:['Slash','Numpad1'],s2:['Period','Numpad2'],swap:['Comma','Numpad3']}}
tees.alone=Object.fromEntries(Object.entries(tees.host).map(([k,v])=>[k,'lrud'.includes(k)||k==='tap'?[...v,...tees.two[k]]:v]))
const caddy=who=>who==='two'?tees.two:extra?tees.host:tees.alone
const beatKeys=who=>who==='two'?['KeyJ','KeyK','KeyL','Semicolon']:extra?['KeyA','KeyS','KeyD','KeyF']:lanes()===7?['KeyS','KeyD','KeyF','Space','KeyJ','KeyK','KeyL']:['KeyD','KeyF','KeyJ','KeyK']
let warnet=ls.get('keys')==='warnet'
const layoutOf=who=>who==='two'?layouts.two:warnet&&!extra?layouts.warnet:layouts.wasd
const keyName=c=>({Space:'Spasi',Enter:'Enter',ShiftLeft:'Shift',ShiftRight:'Shift',Slash:'/',Period:'.',Comma:',',Semicolon:';'}[c]||c.replace(/^Key/,''))
const flick={}
// Two quick taps in the same direction are a dash.
function doubleTap(who,dir){const t=performance.now(),f=flick[who];flick[who]={dir,t};if(f&&f.dir===dir&&t-f.t<270){flick[who]=null;return true}return false}
let events=[],serial=0,lastDial=0
const motionMode=g=>g===11?'run':g===1?'wheel':g===13?'blade':g===14?'golf':g===15||g===3?'rod':g===12?'aim':'swing'
const motion=sensor(e=>{
 if(game===3||game===12||game===16)return
 if(game===15&&e.type==='swing'){const lift=e.stroke==='lob';if(['idle','bite','land'].includes(myRod)&&lift!==(myRod==='idle'))dial(lift?'Angkat!':'Lempar!',lift?'':Math.round(e.power*100)+'%');emit(['swing',+e.power.toFixed(2),0,e.stroke,'v',0]);return}
 const p=e.power!=null?Math.round(e.power*100)+'%':''
 const arrow=e.curve<-.12?' ←':e.curve>.12?' →':''
 dial(e.type==='swing'?(game===0?({lob:'Lontar!',smash:'Hantam!'}[e.stroke]||'Pukul!'):isCourt(game)?names[e.stroke]+arrow:game===13?(e.cut==='v'?'Tebas tegak':'Tebas datar'):game===2?(e.stroke==='lob'?'Loncat!':'Terjang!'):game===6&&e.stroke==='lob'?'Cungkil!':e.power<.35?'Pelan':e.power<.7?'Sedang':'Kencang'):({jump:'Loncat!',duck:'Menunduk',left:'Geser kiri',right:'Geser kanan',stand:''})[e.type],p)
 if(e.type==='stand')return
 emit(e.type==='swing'?['swing',+e.power.toFixed(2),+e.curve.toFixed(2),e.stroke,e.cut,e.fix?1:0]:[e.type==='left'?'goLeft':e.type==='right'?'goRight':e.type])
},s=>{
 const say={insecure:'Sensor butuh alamat HTTPS. Pakai link dari QR.',missing:'Browser ini tidak punya sensor gerak. Pakai tombol, ya.',denied:'Izin sensor ditolak. Buka pengaturan situs di browser, izinkan Sensor gerak.',silent:'Sensor tidak mengirim data. Pakai tombol, ya.'}[s]
 if(say)toast(say,6000)
 if(s==='ready')dial('Siap!','Coba gerakkan');if(s==='warming')dial('Sebentar…','Pegang HP santai');if(s==='off')dial('','')
 padLook()
})
function dial(t,sub=''){$('dialText').textContent=t;$('dialSub').textContent=sub;lastDial=performance.now();if(t){$('dial').classList.remove('hit');void $('dial').offsetWidth;$('dial').classList.add('hit')}}
function emit(ev){
 events.push([++serial,performance.now(),...ev]);if(events.length>16)events.shift()
 if(guest){if(ev[0]!=='tap'&&game!==15&&!(ev[0]==='hit'&&!ev[2]))navigator.vibrate?.(12);transmit(true)}else applyEvent(mine,ev,false)
}
const packet=()=>{
 const m=motion.ready,run=game===11,k=c=>+keys.has(c)
 const p={x:input.x||k('KeyD')-k('KeyA'),z:input.z||k('KeyS')-k('KeyW'),a:input.a||keys.has('Space'),left:options.left,assist:m,duck:input.duck||m&&run&&motion.duck}
 if(m&&run)p.run=+motion.run.toFixed(2)
 if(m&&game===1&&!input.x)p.x=+motion.tilt.toFixed(2)
 if(m&&game===15){p.rod=+motion.rod.toFixed(2);p.lean=+motion.bank.toFixed(2)}
 if(m&&game===3)p.rod=+motion.rod.toFixed(2)
 if(game===12){const q=mouse||m&&motion.aim;if(q){p.px=+q[0].toFixed(3);p.py=+q[1].toFixed(3)}}
 if(game===16)p.k2=lanes()
 if(game<2)p.guard=input.guard
 if(m&&game===13){p.blade=+Math.abs(motion.blade).toFixed(2);p.guard=p.a;p.a=false}
 return p
}
// One-shot actions wait here until a physics step has seen them.
const mine={}
function applyEvent(u,ev,pov){
 const [type,...d]=ev
 if(type==='swing'){const [power,curve,stroke,cut,fix]=d;if(!Number.isFinite(power)||!Number.isFinite(curve))return;if(game===2&&stroke==='lob'){u.tap=true;return}u.swing={power:Math.min(1,Math.max(0,power)),curve:Math.min(1,Math.max(-1,curve)),stroke:strokes.includes(stroke)?stroke:'fore',cut:cut==='v'?'v':'h',fix:!!fix,pov};if(game===4||game===5)u.tap=true}
 else if(type==='jump'){u.jump=true;if(game!==11&&game)u.tap=true}
 else if(type==='goLeft'||type==='goRight')u[type]=true
 else if(type==='hit'){if(game===16&&Number.isInteger(d[0])&&(u.hits??=[]).length<24)u.hits.push([d[0],d[1]?1:0])}
 else if(type==='aim'){if(game===12&&Number.isFinite(d[0])&&Number.isFinite(d[1])){u.at=[num(d[0]),num(d[1])];u.tap=true}}
 else if((game<2||trio(game))&&['s1','s2','swap','dash'].includes(type)){u[type]=true;if(game===1&&type==='s2')u.aim=d[0]===1?1:d[0]===-1?-1:0}
 else if(type==='duck')u.crouch=performance.now()+420
 else if(type==='tap')u.tap=true
}
const merge=(held,once,pov)=>{const u={...held,pov,swing:once.swing&&{...once.swing,left:!!held.left,pov},jump:once.jump,goLeft:once.goLeft,goRight:once.goRight};u.a=!!held.a||!!once.tap;u.duck=!!held.duck||once.crouch>performance.now();if(game===13&&u.guard)u.swing=null;if(game<2){u.a=!!held.a;for(const k of ['tap','s1','s2','swap','dash'])u[k]=!!once[k];u.aim=once.aim||0}if(fresh(game)){u.a=!!held.a;for(const k of ['tap','s1','s2','swap','dash'])u[k]=!!once[k];if(once.at)u.at=once.at}if(game===16){u.hits=once.hits;u.a=false}if(game===5)u.a=!!once.tap;if(game===14){u.a=!!once.tap;u.s1=!!once.s1;u.s2=!!once.s2}return u}
const spend=u=>{u.swing=null;u.jump=u.goLeft=u.goRight=u.tap=u.s1=u.s2=u.swap=u.dash=false;u.aim=0;u.at=u.hits=null}
function control(el,fn,end){el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);fn(e,true)};el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))fn(e,false)};el.onlostpointercapture=end;el.oncontextmenu=e=>e.preventDefault()}
// Stick to the edge twice in the same direction: dash.
let stickOut=false
function stickFlick(){
 if(game!==0)return
 const l=Math.hypot(input.x,input.z);if(l<.45){stickOut=false;return}if(l<.85||stickOut)return
 stickOut=true;const t=performance.now(),a=Math.atan2(input.z,input.x),f=flick.stick;flick.stick={t,a}
 if(f&&t-f.t<360&&Math.cos(a-f.a)>.6){flick.stick=null;emit(['dash'])}
}
control($('stick'),e=>{const b=$('stick').getBoundingClientRect(),x=e.clientX-b.left-b.width/2,z=e.clientY-b.top-b.height/2,k=Math.max(b.width*.31,Math.hypot(x,z));input.x=Math.round(x/k*20)/20;input.z=Math.round(z/k*20)/20;$('stick').firstChild.style.transform='translate('+input.x*57+'%,'+input.z*57+'%)';stickFlick();if(guest)transmit()},()=>{stickOut=false;input.x=input.z=0;$('stick').firstChild.style.transform='';if(guest)transmit()})
control($('fire'),(e,first)=>{if(first){input.a=true;$('fire').classList.add('down');if(motion.ready&&game===12&&!input.x&&!input.z&&!mouse)emit(['aim',...motion.steady()]);else if(!(motion.ready&&game===13))emit(['tap']);else if(guest)transmit(true)}},()=>{input.a=false;$('fire').classList.remove('down');if(guest)transmit(true)})
for(const b of $('cross').children)control(b,(e,first)=>{if(first){if(b.dataset.e==='duck')input.duck=true;emit([b.dataset.e])}},()=>{if(b.dataset.e==='duck'){input.duck=false;if(guest)transmit(true)}})
let guardAt=0,grab=null
for(const b of $('moves').children){const m=b.dataset.m;control(b,(e,first)=>{
 // In a race the item button also takes a swipe: down throws behind, up throws ahead.
 if(game===1&&m==='s2'){if(first){grab=e.clientY;b.classList.add('down')}else if(grab!=null&&Math.abs(e.clientY-grab)>26){emit(['s2',e.clientY>grab?1:-1]);grab=null}return}
 if(!first)return;b.classList.add('down');if(game===12&&m==='s2'){motion.centre();mouse=null;return}if(game===1&&m==='s1'){emit(['s1']);input.guard=true;if(guest)transmit(true)}else if(m==='guard'){guardAt=performance.now();input.guard=true;if(guest)transmit(true)}else emit([m])},()=>{b.classList.remove('down');
 if(game===1){if(m==='s1'){input.guard=false;if(guest)transmit(true)}if(m==='s2'&&grab!=null){grab=null;emit(['s2'])}return}
 // Even the shortest tap raises the guard for a moment.
 if(m==='guard'){const at=guardAt;setTimeout(()=>{if(at===guardAt){input.guard=false;if(guest)transmit(true)}},Math.max(0,220-performance.now()+at))}})}
// Buru Monster is aimed with the mouse, or by touching the monster itself.
let mouse=null
const hunting=()=>game===12&&playing&&!ended&&!paused&&!modal.open&&(guest?mirror:screen==='match'&&enabled)
addEventListener('pointermove',e=>{if(hunting()&&(e.pointerType==='mouse'||e.buttons)&&!e.target.closest?.('#pad button,#stick'))mouse=aimAt(e.clientX,e.clientY)||mouse})
addEventListener('pointerdown',e=>{if(!hunting()||e.button||e.target.closest?.('button,a,dialog,#stick'))return;const q=aimAt(e.clientX,e.clientY);if(!q)return;e.preventDefault();mouse=q;input.a=true;emit(['aim',+q[0].toFixed(3),+q[1].toFixed(3)])})
for(const k of ['pointerup','pointercancel'])addEventListener(k,e=>{if(game===12&&input.a&&!e.target.closest?.('#fire')){input.a=false;if(guest)transmit(true)}})
// Ramein Beat on a touch screen: every finger holds a lane.
const fingers=new Map
$('lanes').onpointerdown=e=>{e.preventDefault();const r=$('lanes').getBoundingClientRect(),n=lanes(),k=Math.floor((e.clientX-r.left-12)/(r.width-24)*n),l=Math.min(n-1,Math.max(0,k));try{$('lanes').setPointerCapture(e.pointerId)}catch{}fingers.set(e.pointerId,l);emit(['hit',l,1])}
$('lanes').onlostpointercapture=$('lanes').onpointercancel=$('lanes').onpointerup=e=>{const l=fingers.get(e.pointerId);if(l==null)return;fingers.delete(e.pointerId);emit(['hit',l,0])}
$('lanes').oncontextmenu=e=>e.preventDefault()
$('arm').onclick=()=>motion.start()
addEventListener('pointerdown',e=>{if(e.target.closest?.('#ready,#arm,#padSet,#view,#motionDone,#play,#practice,#again,#save'))motion.watch()},true)
$('padSet').onclick=()=>{
 dialog('motion','<h2>Atur gerakan</h2><label>Tangan yang pegang HP<select id="hand"><option value="R">Kanan</option><option value="L">Kiri</option></select></label><label>Kepekaan ayunan<select id="level"><option value="0">Peka, ayunan pelan terbaca</option><option value="1">Normal</option><option value="2">Kalem, harus ayun kencang</option></select></label><label><input type="checkbox" id="flip"> Balik kiri dan kanan</label><label>Jalur Ramein Beat<select id="laneSet"><option value="4">4 jalur</option><option value="7">7 jalur, kayak di keyboard</option></select></label><p class="hint" id="diag"></p><button class="go" id="motionDone">Simpan</button>'+(motion.armed?'<p style="margin:14px 0 0"><button id="motionOff" class="small">Matikan sensor</button></p>':''))
 $('hand').value=options.left?'L':'R';$('level').value=options.level;$('flip').checked=options.flip
 $('laneSet').value=lanes();$('laneSet').onchange=()=>ls.set('lanes',$('laneSet').value)
 $('hand').onchange=()=>setOption('left',$('hand').value==='L');$('level').onchange=()=>setOption('level',+$('level').value);$('flip').onchange=()=>setOption('flip',$('flip').checked)
 $('motionDone').onclick=()=>modal.close();if($('motionOff'))$('motionOff').onclick=()=>{motion.stop();modal.close()}
 const tell=()=>{if(!$('diag'))return;$('diag').textContent=(motion.ready?'Sensor '+(motion.hz||'…')+' kali per detik, giroskop '+(motion.gyro?'ada':'tidak ada. Geser pakai miringkan HP, menunduk pakai tombol')+'. ':'Sensor belum aktif. ')+(net?.rtt()?'Bolak-balik ke layar '+net.rtt()+' ms.':'');if(modal.open)setTimeout(tell,500)};tell()
}
let wake
const awake=async()=>{try{wake=await navigator.wakeLock?.request('screen')}catch{}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(guest||playing))awake()})
/* ---------- Webcam control for Lari Rintang, for the player at the big screen ---------- */
const camText={ask:'Izinkan kamera di browser',load:'Memuat pembaca gerak, pertama kali agak lama…',find:'Mundur sekitar 2 meter sampai kepala dan pinggang kelihatan, lalu diam sebentar',ready:'Siap! Angkat dua tangan buat mulai'}
const camFail={insecure:'Kamera butuh alamat HTTPS atau localhost.',missing:'Kameranya tidak ketemu. Colok webcam, lalu coba lagi.',denied:'Izin kamera ditolak. Klik ikon di sebelah alamat situs, izinkan Kamera, lalu coba lagi.',busy:'Kameranya sedang dipakai aplikasi lain. Tutup dulu, lalu coba lagi.',unplugged:'Kameranya terputus. Main lanjut pakai keyboard.',failed:'Pembaca geraknya gagal dimuat. Coba nyalakan lagi, atau pakai keyboard.'}
const camSay={jump:'Loncat!',duck:'Menunduk!'}
const cam=webcam(e=>{
 if(e==='hands'){if(camLive()&&(screen==='lobby'||screen==='podium')&&!modal.open){sound('pick');play()}return}
 camNote(camSay[e],700);if(e==='jump'&&screen==='match')applyEvent(mine,['jump'])
},s=>{if(camFail[s])toast(camFail[s],7000);if(screen==='lobby')renderLobby();camDock()})
const camBox=h('div','cam'),camLine=h('p');cam.view.setAttribute('role','img');cam.view.setAttribute('aria-label','Cermin kamera');camBox.append(cam.view,camLine)
const camLive=()=>cam.on&&game===11&&enabled&&!guest
let camUntil=0
function camNote(t,ms){camLine.textContent=t;camUntil=performance.now()+ms}
// The mirror sits with the room options, then moves to a corner during the match.
function camDock(){
 if(cam.on&&(game!==11||guest||!enabled||!['lobby','match','podium'].includes(screen))){cam.stop();return}
 const live=camLive(),spot=!live?null:screen==='lobby'?$('rules'):$(screen);body.classList.toggle('camera',live)
 if(!spot)camBox.remove();else if(camBox.parentNode!==spot)spot.append(camBox)
 if(live&&performance.now()>camUntil){const t=screen==='match'?'':camText[cam.state]||'';if(camLine.textContent!==t)camLine.textContent=t}
}
setInterval(camDock,200)
const camGuide=[['Mulai','Angkat dua tangan di atas kepala'],['Lari','Otomatis. Lari di tempat biar lebih kencang'],['Loncat','Loncat beneran'],['Menunduk','Jongkok atau bungkukkan badan'],['Geser','Melangkah ke kiri atau kanan. Balik ke tengah untuk jalur tengah']]
function syncMotion(){motion.mode(motionMode(game));padLook()}
function touchHost(){input.x=input.z=0;input.a=input.duck=input.guard=false}
function padLook(){
 const live=motion.ready;body.classList.toggle('runner',game===11&&!live);body.classList.toggle('wide',!trio(game)&&game!==16&&(live&&game!==10&&game>=6||game>14)||game===13&&live)
 const arena=game===0,race=game===1;body.classList.toggle('arena',arena);body.classList.toggle('race',race);body.classList.toggle('golf',game===14);body.classList.toggle('trio',trio(game));body.classList.toggle('hoop',game===9);body.classList.toggle('fun',fresh(game));body.classList.toggle('beat',game===16);body.classList.toggle('hunt',game===12);body.classList.toggle('serve',game===5);$('moves').hidden=!arena&&!race&&!trio(game);if(game===14)padGolf(null);if(fresh(game))padTrio(null);if(game!==16)$('lanes').hidden=true;if(!arena)$('vital').hidden=true;deckLook();if(race)padRace(null)
 body.classList.toggle('armed',live);$('arm').hidden=motion.armed||game===16;$('dial').style.visibility=motion.armed?'':'hidden'
 $('fire').textContent=live&&game===13?'Tahan untuk tangkis':live&&game===11?'Loncat':game===15?'Lempar':games[game][2];if(fresh(game))padTrio(state?.p?.[guest?seat:state.p.findIndex(p=>p.id==='host')])
}
/* ---------- Phone as controller ---------- */
let mirror=false,seen=0,seat=-1,hosting='',iAmReady=false,lastSent='',sentAt=0,helloAt=0,moveSeq=0,feel={}
function joinRoom(c){
 code=c;guest=true;show('pad');syncMotion();awake();$('padTitle').textContent='Mencari layar host…';$('padText').textContent='Pastikan room '+c+' masih terbuka.';seen=Date.now()
 net=connect(c,receive,status,id);deckLook()
}
function transmit(now=false){
 if(seat<0&&!hosting)return
 const m={k:'move',id,pov:mirror,ready:iAmReady,deck:me.deck,...packet(),ev:events.filter(e=>performance.now()-e[1]<260).map(([n,,...d])=>[n,...d])},str=JSON.stringify(m),t=performance.now()
 if(!now&&(str===lastSent?t-sentAt<(playing?400:900):t-sentAt<(net.rate()?15:80)))return
 net.send({...m,seq:++moveSeq});lastSent=str;sentAt=t
}
$('ready').onclick=()=>{iAmReady=!iAmReady;sound('pick');readyLook();transmit(true)}
function readyLook(){deckLook();$('ready').hidden=playing&&!ended;$('ready').classList.toggle('on',iAmReady);$('ready').textContent=iAmReady?'Siap! Tunggu yang lain':ended?'Main lagi':'Siap'}
$('view').onclick=()=>{mirror=!mirror;body.classList.toggle('mirror',mirror);$('view').textContent=mirror?'Kontroler saja':'Lihat arena di HP';if(mirror){begin3d();if(!playing)toast('Arena muncul begitu ronde mulai')}}
function asGuest(m){
 if(m.k==='deny'&&m.id===id){net.stop();$('padTitle').textContent=m.why==='kick'?'Kamu dikeluarkan dari room':'Room penuh';$('padText').textContent='Muat ulang halaman untuk coba lagi.';seat=-1;hosting='';return}
 if(m.k!=='frame'||!games[m.g]||!Array.isArray(m.users))return
 seen=Date.now()
 const was=[playing,game,ended,seat,hosting].join();seat=m.users.findIndex(u=>u.id===id);hosting=m.in?.includes(id)?'yes':'';if(seat<0&&!hosting)return
 if(playing!==m.playing||ended!==m.end)iAmReady=false
 game=m.g;playing=m.playing;ended=m.end;state=m.s||null;if(state?.b)state.b=unpack(state.b)
 if(playing&&!ended&&!state)playing=false
 if([playing,game,ended,seat,hosting].join()!==was){
  syncMotion();readyLook();body.style.setProperty('--c',seat<0?'#5d668f':hue(game,seat));$('padWho').textContent=clean(me.name)+(seat<0?'':isTeam(game)||duo()?' · Tim '+(seat%2?'merah':'biru'):' · P'+(seat+1))
  $('padTitle').textContent=games[game][0];feel={}
  $('padText').textContent=seat<0?'Ronde lagi jalan. Kamu ikut di ronde berikutnya.':games[game][1]
 }
 $('route').textContent=net.label();if(!playing||ended||game!==0||seat<0)$('vital').hidden=true
 if(ended)$('padTitle').textContent=result(state)
 if(playing&&!ended&&state&&seat>=0)sense(state);else if(!$('tackle').hidden||body.classList.contains('bite'))reelIn(null)
}
// Vibration. iPhone browsers have no vibration API; older iOS ticks when a switch is flipped, and a loud buzz covers the rest.
const shake=!!navigator.vibrate;let tick
function buzz(v){
 if(shake){navigator.vibrate(v);return}
 if(!tick){tick=h('label','tickle','<input type="checkbox" switch tabindex="-1">');tick.setAttribute('aria-hidden','true');body.append(tick)}
 let at=0;[].concat(v).forEach((d,i)=>{if(i%2===0)for(let q=0;q<d;q+=70)setTimeout(()=>tick.click(),at+q);at+=d})
}
/* ---------- Fishing: gauges, cue lines and the feel of the rod ---------- */
let myRod='',rodPulse=0
const lostWhy={late:'Telat, ikannya kabur',snap:'Senar putus! Terlalu kencang',off:'Lepas, senarnya kendor',slip:'Yah, lepas di ujung'}
function rodCue(p,own){
 const m=motion.ready,st=p.st
 if(st==='idle')return own?m?'Ayun HP ke depan buat lempar':touch?'Tahan tombol, lepas di kotak hijau':'Tahan Spasi, lepas di kotak hijau':'Siap lempar'
 if(st==='fly')return 'Meluncur…';if(st==='wait')return 'Tunggu umpan digigit…';if(st==='nibble')return 'Baru nyolek, tahan dulu…'
 if(st==='bite')return 'ANGKAT!';if(st==='land')return 'ANGKAT IKANNYA!'
 if(st==='got')return fishes[p.f][0]+' '+String(p.kg).replace('.',',')+' kg, +'+fishes[p.f][1]
 if(st==='lost')return lostWhy[p.k]||'Lepas'
 const key=touch?'tombol':'Spasi',[down,up]=own&&!m?['Lepas '+key,'Tahan '+key]:['Turunkan joran','Naikkan joran']
 return p.T>red?'Mau putus! '+down:p.wild>.35?'Berontak! '+down:p.T<green[0]?'Tarik! '+up:'Bagus, tahan di hijau'
}
function rodCard(e,p,own,mine=own){
 if(e.who!==p.id){e.who=p.id;e.innerHTML='<div class="cap"><b></b><span></span></div><div class="bars"><label>Tegangan</label><i class="ten"><u></u></i><em></em><label>Jarak</label><i class="far"><u></u></i><em></em><label>Peluang</label><i class="odd"><u></u></i><em></em></div>';e.name=e.querySelector('b');e.say=e.querySelector('span');[e.ten,e.far,e.odd]=e.querySelectorAll('u');[e.tenN,e.farN,e.oddN]=e.querySelectorAll('em');e.name.textContent=own?'':clean(p.name);e.style.setProperty('--c',colors[p.i])}
 const set=(n,v)=>{if(n.v!==v){n.v=v;n.textContent=v}},fight=p.st==='fight'||p.st==='land',hot=p.T>red,cls='rod '+p.st+(fight&&hot?' hot':'')+(p.wild>.35?' wild':'')+(own?' own':'')
 if(e.className!==cls)e.className=cls;set(e.say,rodCue(p,mine))
 if(!fight)return
 const far=1-p.d/Math.max(p.d,p.d0||1)
 e.ten.style.left=Math.min(100,p.T/1.2*100)+'%';set(e.tenN,hot?'Awas!':p.T>=green[0]&&p.T<=green[1]?'Pas':p.T<green[0]?'Kendor':'Kencang')
 e.far.style.width=far*100+'%';set(e.farN,Math.round(metres(p))+' m');e.odd.style.width=p.ch*100+'%';e.odd.style.background=p.ch<.4?'#f0483e':p.ch<.7?'#ffc531':'#2fc46b';set(e.oddN,Math.round(p.ch*100)+'%')
}
function rodCards(s){
 const box=$('gauges'),on=s?.g===15&&s.t>=0,solo=body.classList.contains('solo')||guest,list=on?solo?[s.p[guest?Math.max(0,seat):s.p.findIndex(p=>p.id==='host')]].filter(Boolean):s.p:[]
 while(box.children.length>list.length)box.lastChild.remove();while(box.children.length<list.length)box.append(h('div','rod'))
 list.forEach((p,i)=>{const e=box.children[i];rodCard(e,p,solo,solo||p.id==='host');const w=Math.min(solo?340:310,innerWidth/list.length-14),x=solo?innerWidth/2:innerWidth/2+(i-(list.length-1)/2)*(w+Math.min(60,innerWidth/list.length-w));e.style.width=w+'px';e.style.left=Math.max(8,Math.min(innerWidth-w-8,x-w/2))+'px'})
}
// The phone in your hand: long buzz on a bite, pulses while the line is about to snap.
function reelIn(p,host){
 const st=p?.st||'',f=feel;myRod=st
 const alarm=st==='bite'||st==='land';if(body.classList.contains('bite')!==alarm)body.classList.toggle('bite',alarm)
 const card=!host&&!!p&&st!=='idle'&&st!=='wait'&&st!=='fly'&&st!=='nibble';$('tackle').hidden=!card;body.classList.toggle('reeling',card)
 if(!p)return
 if(card)rodCard($('tackle'),p,true)
 const say=st==='idle'?'Lempar':alarm?'ANGKAT!':st==='fight'?'Tahan: tarik':'Tunggu…';if($('fire').textContent!==say)$('fire').textContent=say
 if(f.n!=null&&p.n!==f.n){
  const v={plop:20,nibble:45,early:[30,50,30],bite:[260,50,260,50,260,50,260,50,260],hook:[90,40,60],perfect:[90,40,140],run:[70,40,70,40,70],land:[160,70,160,70,160],jump:[120,40,200],snap:420,off:160,late:160,slip:200,got:[80,60,80,60,300]}[p.k]
  if(v)buzz(v)
  if(!host){if(p.k==='bite'){sound('bite');sound('buzz')}else if(p.k==='got')sound('coin');else if(p.k==='snap')sound('snap');else if(p.k==='land')sound('bell')}
 }else if(st==='fight'&&p.T>red-.04&&performance.now()-rodPulse>170){rodPulse=performance.now();buzz(80);if(!shake&&!host)sound('buzz')}
 f.n=p.n
}
// Haptics and a cue line derived from the match state.
function sense(s){
 const p=s.p[seat],f=feel;if(!p)return
 if(game===0){fightFeel(s,seat);padArts(p);vital(s,p);const c=fightCue(s,p);if($('padText').textContent!==c)$('padText').textContent=c;return}
 if(game===1){raceFeel(s,seat);padRace(p);const c=raceCue(s,p);if($('padText').textContent!==c)$('padText').textContent=c;return}
 if(game===14){golfFeel(s,seat);padGolf(p);const c=golfCue(s,p);if($('padText').textContent!==c)$('padText').textContent=c;return}
 if(game===16){beatFeel(s,seat);return}
 if(fresh(game)){trioFeel(s,seat);padTrio(p);const c=trioCue(s,p);if($('padText').textContent!==c)$('padText').textContent=c;return}
 if(game===5){serveFeel(s,seat);padServe(p);const c=serveCue(s,p);if($('padText').textContent!==c)$('padText').textContent=c;return}
 if(game===15){reelIn(p);const c=s.t<0?'Siap-siap…':rodCue(p,true);if($('padText').textContent!==c)$('padText').textContent=c;return}
 if(f.t!=null){
  if(p.hit>0&&!(f.hit>0)){buzz([70,30,70]);sound('hurt')}
  if(s.lastHit&&s.lastHit.time!==f.at&&s.lastHit.i===seat){buzz(45);sound(s.lastHit.kind==='smash'?'smash':'hit',s.lastHit.power)}
  if(Math.floor(p.score)>f.score&&game!==11&&game!==1&&game!==2){buzz(90);sound('coin')}
 }
 Object.assign(f,{t:s.t,hit:p.hit,at:s.lastHit?.time,score:Math.floor(p.score)})
 const cue=s.t<0?'Siap-siap…':isCourt(game)?(s.phase==='serve'&&s.server===seat?'Giliranmu servis. Ayun!':s.smashFor===seat?'SMASH! Ayun ke bawah':s.team.join(' – ')):game===11?(p.done?'Finis #'+p.rank+'!':Math.round(Math.min(s.goal,p.d)/s.goal*100)+'% jalan'):game===13?s.p.map(q=>q.score).join(' – '):Math.floor(p.score)+' poin, sisa '+Math.ceil(s.left)+' detik'
 if($('padText').textContent!==cue)$('padText').textContent=cue
}
/* ---------- Host side of the network ---------- */
let lastBeat=0
const hop={},num=n=>Number.isFinite(n)?Math.min(1,Math.max(-1,n)):0
function receive(m){
 if(!m||typeof m!=='object')return
 if(guest)return asGuest(m)
 if(typeof m.id!=='string'||!/^[A-Z2-9]{10}$/.test(m.id))return
 let r=remote.get(m.id)
 if(!r&&m.k==='hi'){
  if(remote.size>=8){net.send({k:'deny',id:m.id});return}
  r={user:{id:m.id,name:clean(m.name),look:validLook(m.look)?m.look:0,wings:!!m.wings,blade:!!m.blade,deck:validDeck(m.deck)?m.deck:'012'},held:{},once:{},seq:0,last:0,at:Date.now()};remote.set(m.id,r);net.link(m.id);lastBeat=0;sound('join')
  if(enabled&&!chosen&&!playing&&!touch){enabled=false;extra=false;toast(r.user.name+' masuk pakai HP. Klik + Keyboard kalau kamu mau ikut main.',5200)}else toast(r.user.name+' masuk room')
  hop[m.id]=performance.now()/1000+1;renderLobby()
 }
 if(!r)return
 r.at=Date.now()
 if(m.k!=='move')return
 // Each packet repeats recent actions, so a lost packet does not lose a swing.
 if(Array.isArray(m.ev))for(const e of m.ev.slice(0,16))if(Array.isArray(e)&&e[0]>r.last){r.last=e[0];if(playing&&!ended&&state.t>=0)applyEvent(r.once,e.slice(1),m.pov===true);else if(e[1]!=='tap'&&e[1]!=='aim')hop[m.id]=performance.now()/1000+.7}
 if(m.seq<=r.seq)return
 if(validDeck(m.deck)&&m.deck!==r.user.deck){r.user.deck=m.deck;if(screen==='lobby')renderLobby()}
 r.seq=m.seq;r.held={x:num(m.x),z:num(m.z),a:m.a===true,left:m.left===true,assist:m.assist===true,duck:m.duck===true,guard:m.guard===true,pov:m.pov===true}
 if(Number.isFinite(m.run))r.held.run=Math.min(1,Math.max(0,m.run))
 if(Number.isFinite(m.px)&&Number.isFinite(m.py)){r.held.px=num(m.px);r.held.py=num(m.py)}
 if(m.k2===4||m.k2===7)r.held.k=m.k2
 if(Number.isFinite(m.rod)){r.held.rod=Math.min(1,Math.max(0,m.rod));r.held.lean=num(m.lean)}
 if(Number.isFinite(m.blade))r.held.blade=Math.min(1.6,Math.max(0,m.blade))
 if(!!m.ready!==!!r.ready){r.ready=!!m.ready;if(r.ready)sound('pick');if(screen==='lobby')renderLobby();if(screen==='podium')podiumNote()}
}
let autoAt=0
setInterval(()=>{
 const now=Date.now()
 if(guest){
  if(now-seen>5000){$('padTitle').textContent='Sinyal host hilang';$('padText').textContent='Cek layar host dan Wi-Fi. HP ini mencoba lagi sendiri.';seat=-1;hosting='';playing=false}
  if(seat<0&&!hosting){if(now-helloAt>900){helloAt=now;net?.send({k:'hi',id,name:me.name,look:me.look,wings:me.wings,blade:me.blade,deck:me.deck})}return}
  transmit();return
 }
 if(!net)return
 for(const [k,r] of remote)if(now-r.at>(playing?20000:7000)){remote.delete(k);net.drop(k);toast(r.user.name+' terputus');renderLobby()}
 const crew=Array.from(remote.values()),all=crew.length>0&&crew.every(r=>r.ready)&&(screen==='lobby'||screen==='podium')&&!modal.open
 if(!all)autoAt=0;else if(!autoAt){autoAt=now+1500;toast('Semua siap, mulai!',1500)}else if(now>autoAt){autoAt=0;play()}
 if(!remote.size||now-lastBeat<(playing&&!ended?(net.fast()?30:115):600))return
 lastBeat=now
 const m={k:'frame',users:(playing?state.p:line()).map(p=>({id:p.id})),in:[...remote.keys()],g:game,playing,end:ended,s:playing?state:null}
 net.send(JSON.parse(JSON.stringify(m,(k,v)=>k==='ai'||k==='buf'||k==='helped'||k==='im'||k==='bump'?undefined:k==='b'&&Array.isArray(v)?pack(v):typeof v==='number'?Math.round(v*100)/100:v)))
},8)
/* ---------- Keyboard ---------- */
addEventListener('keydown',e=>{
 if(modal.open)return
 if(screen==='lobby'&&game===16&&!e.repeat&&/^[a-z]$/i.test(e.key)&&!/INPUT|TEXTAREA/.test(e.target.tagName)){typed=(typed+e.key.toLowerCase()).slice(-5);if(typed==='natal')findSong()}
 if(e.code==='Escape'&&screen==='intro'){e.preventDefault();$('introBack').click();return}
 if(e.code==='Escape'&&screen==='match'){e.preventDefault();pause();return}
 if(screen==='map'&&!narrow()&&['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.code)){const l=visible(),i=l.indexOf(picked),n=l[(i+(e.code==='ArrowRight'||e.code==='ArrowDown'?1:-1)+l.length)%l.length];pins[n].focus();e.preventDefault();return}
 if(!playing||ended||guest)return
 if(['Space','Enter','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault()
 if((game<2||trio(game))&&e.code==='Slash')e.preventDefault()
 if(e.repeat)return
 keys.add(e.code)
 if(game===0){
  for(const [who,u,on] of [['host',mine,enabled],['two',second,extra]]){if(!on)continue
   const m=layoutOf(who),act=['tap','jump','s1','s2','swap'].find(a=>m[a].includes(e.code)),dir=['l','r','u','d'].find(a=>m[a]===e.code)
   if(act)applyEvent(u,[act]);if(dir&&doubleTap(who,dir))applyEvent(u,['dash'])
  }
  return
 }
 if(game===1){for(const [who,u,on] of [['host',mine,enabled],['two',second,extra]]){if(!on)continue;const m=wheelOf(who),act=['jump','s1','s2'].find(a=>m[a].includes(e.code));if(act)applyEvent(u,[act])}return}
 if(trio(game)){for(const [who,u,on] of [['host',mine,enabled],['two',second,extra]]){if(!on)continue;const m=caddy(who),act=['tap','s1','s2','swap'].find(a=>m[a]?.includes(e.code));if(act)applyEvent(u,[act]);if(who==='host'&&['l','r','u','d'].some(a=>m[a].includes(e.code)))mouse=null}return}
 if(game===16){beatKey(e.code,1);return}
 const one={KeyA:'goLeft',KeyD:'goRight',KeyW:'jump',Space:'tap'}[e.code],b={ArrowLeft:'goLeft',ArrowRight:'goRight',ArrowUp:'jump',Enter:'tap'}[e.code]
 if(one&&enabled){if(game===11&&one==='tap')applyEvent(mine,['jump']);else if(one!=='jump'||game===11)applyEvent(mine,[one])}
 if(b&&extra){if(game===11&&b==='tap')applyEvent(second,['jump']);else if(b!=='jump'||game===11)applyEvent(second,[b])}
})
const beatKey=(c,on)=>{for(const [who,u,ok] of [['host',mine,enabled],['two',second,extra]]){const i=ok?beatKeys(who).indexOf(c):-1;if(i>=0)applyEvent(u,['hit',i,on])}}
addEventListener('keyup',e=>{if(keys.delete(e.code)&&game===16&&playing&&!guest)beatKey(e.code,0)})
addEventListener('blur',()=>{keys.clear();input.a=input.duck=input.guard=false;input.x=input.z=0})
const second={}
// The lane the camera last steered to. Keys still work in between.
let camLane=0
function inputs(){
 const k=c=>+keys.has(c),all={},flip=view()%2===1&&isCourt(game)
 if(game===0){
  for(const [who,once,on] of [['host',mine,enabled],['two',second,extra]]){if(!on)continue
   const m=layoutOf(who),any=l=>l.some(c=>keys.has(c)&&!(extra&&who==='host'&&c==='ShiftRight')),p={x:k(m.r)-k(m.l),z:k(m.d)-k(m.u),a:any(m.tap),guard:any(m.guard)}
   if(who==='host'){p.x=input.x||p.x;p.z=input.z||p.z;p.a||=input.a;p.guard||=input.guard;p.assist=motion.ready;p.left=options.left}
   all[who]=merge(p,once,false)
  }
  for(const [rid,r] of remote)all[rid]=Date.now()-r.at>900?{}:merge(r.held,r.once,false)
  return all
 }
 if(trio(game)){
  for(const [who,once,on] of [['host',mine,enabled],['two',second,extra]]){if(!on)continue
   const m=caddy(who),any=l=>+l.some(c=>keys.has(c)),p={x:any(m.r)-any(m.l),z:any(m.d)-any(m.u),a:!!any(m.tap)}
   if(who==='host'){p.x=input.x||p.x;p.z=input.z||p.z;p.a||=input.a;p.assist=motion.ready;p.left=options.left;if(game===3&&motion.ready)p.rod=motion.rod;if(game===12){const q=mouse||motion.ready&&motion.aim;if(q)[p.px,p.py]=q}}
   all[who]=merge(p,once,false)
  }
  for(const [rid,r] of remote)all[rid]=Date.now()-r.at>900?{}:merge(r.held,r.once,false)
  return all
 }
 if(game===1){
  for(const [who,once,on] of [['host',mine,enabled],['two',second,extra]]){if(!on)continue
   const m=wheelOf(who),any=l=>+l.some(c=>keys.has(c)),p={x:any(m.r)-any(m.l),z:any(m.d)-any(m.u),a:!!any(m.jump),guard:!!any(m.s1)}
   if(who==='host'){p.x=input.x||(motion.ready&&!p.x?motion.tilt:p.x);p.z=input.z||p.z;p.a||=input.a;p.guard||=input.guard}
   all[who]=merge(p,once,false)
  }
  for(const [rid,r] of remote)all[rid]=Date.now()-r.at>900?{}:merge(r.held,r.once,false)
  return all
 }
 if(game===16){for(const [who,once,on] of [['host',mine,enabled],['two',second,extra]])if(on)all[who]=merge({k:extra?4:lanes()},once,false);for(const [rid,r] of remote)all[rid]=Date.now()-r.at>900?{}:merge(r.held,r.once,false);return all}
 if(enabled){const p=packet();if(game===11)p.duck||=!!k('KeyS');p.stroke=k('KeyQ')?'lob':k('KeyE')?'smash':null;if(p.stroke&&(isCourt(game)||game===13)&&p.stroke)p.a=p.a||isCourt(game);all.host=merge(p,mine,flip)
  if(camLive()&&cam.ready){
   const u=all.host,at=state?.p.find(q=>q.id==='host');u.run=cam.run;u.duck||=cam.duck
   if(at&&cam.lane!==camLane){if(cam.lane===at.lane)camLane=cam.lane;else if(!u.goLeft&&!u.goRight)u[cam.lane>at.lane?'goRight':'goLeft']=true}
  }}
 if(extra){const p={x:k('ArrowRight')-k('ArrowLeft'),z:k('ArrowDown')-k('ArrowUp'),a:!!k('Enter'),duck:game===11&&!!k('ArrowDown'),stroke:k('KeyK')?'lob':k('KeyL')?'smash':null};if(p.stroke&&isCourt(game))p.a=true;all.two=merge(p,second,flip)}
 for(const [rid,r] of remote)all[rid]=Date.now()-r.at>900?{}:merge(r.held,r.once,flip||r.held.pov)
 return all
}
/* ---------- Match ---------- */
// The court camera sits behind the first human, on whichever side they play.
function view(){if(!state)return 0;if(guest)return Math.max(0,seat);const h=state.p.filter(p=>!p.bot);return (h.find(p=>p.i%2===0)||h[0]||state.p[0]).i}
let drill={},camHold=0
function play(practice=false){
 const list=line();if(!humans().length)return
 if(modal.open)modal.close()
 practicing=practice===true;for(const c of cpu)c.deck=randomDeck();state=start(game,list.map(p=>({...p})),{practice:practicing,chill:!!chill[game],map:game===14?fieldOf():place3d(game),opt:optOf(game)});state.place=place3d(game);mouse=null;state.t=practicing?-1.2:-3;round++;ended=paused=false;playing=true;keys.clear();spend(mine);spend(second);drill={};touchHost();camLane=camHold=0;if(camLive())cam.recentre()
 for(const r of remote.values()){r.ready=false;spend(r.once)}
 stamp=performance.now();syncMotion();show('match');awake();hudKey='';lastBeat=0
 $('pause').textContent=practicing?'Selesai latihan':'Jeda'
}
$('play').onclick=()=>{sound('pick');play()};$('practice').onclick=()=>{sound('pick');play(true)}
function pause(){
 if(practicing){openLobby();return}
 paused=true;dialog('pause','<h2>Jeda</h2><div class="row"><button id="quit">Keluar ke room</button><button id="resume" class="go" style="margin:0">Lanjut main</button></div>')
 $('resume').onclick=()=>modal.close();$('quit').onclick=()=>{modal.close();openLobby()}
}
$('pause').onclick=pause
function ranking(s){
 const team=isTeam(s.g),coop=s.g===5,last=p=>(p.hp>0?1e5+Math.round(p.hp)*100:0)+p.score,val=p=>team?s.team[p.i%2]:s.g!==3?Math.floor(p.score):s.duo?s.p.reduce((a,q)=>a+(q.i%2===p.i%2?last(q):0),0):last(p),sorted=[...s.p].sort((a,b)=>val(b)-val(a)||a.i-b.i)
 return sorted.map(p=>({p,score:s.g===3?Math.floor(p.score):val(p),place:coop?0:sorted.filter(q=>val(q)>val(p)).length}))
}
function result(s){
 if(!s)return ''
 if(s.g===5)return ['Warung keteteran, coba lagi!','Lumayan, 1 bintang!','Mantap, 2 bintang!','Warung legendaris, 3 bintang!'][stars(s)]
 if(isTeam(s.g))return s.team[0]===s.team[1]?'Seri!':'Tim '+(s.team[0]>s.team[1]?'biru':'merah')+' menang!'
 const w=ranking(s).filter(r=>!r.place);if(s.duo)return new Set(w.map(r=>r.p.i%2)).size>1?'Seri!':'Tim '+(w[0].p.i%2?'merah':'biru')+' menang!';return w.length>1?'Seri!':clean(w[0].p.name)+' menang!'
}
let rank=[]
function finish(){
 ended=true;sound('whistle');lastBeat=0;if(!guest)setTimeout(()=>{if(ended&&playing&&screen==='match')podium()},1300)
}
function podium(){
 const r=ranking(state),spread=[0,-2.3,2.3,-4.6,4.6,-6.9,6.9,9.2],firsts=r.filter(a=>!a.place).length
 rank=r.map((a,i)=>({...a,x:firsts===2&&r.length===2?(i?1.2:-1.2):teamed(state)||firsts>1&&r.length%2===0?(Math.floor(i/2)*2.2+1.1)*(i%2?1:-1):spread[i],place:Math.min(a.place,3)===0?0:teamed(state)?1:a.place,color:hue(state.g,a.p.i)}))
 if(firsts<r.length)for(const a of r)if(!a.place)wins[a.p.id]=(wins[a.p.id]||0)+1
 body.classList.remove('bite');show('podium');sound('win');$('winner').textContent=result(state);$('shiftNote').innerHTML=state.g===5?'<p>'+starRow(state)+'</p><small>'+state.pts.toLocaleString('id')+' poin, '+state.fed+' meja puas'+(state.gone?', '+state.gone+' kabur':'')+'. Pelayan terbaik: '+clean(r[0].p.name)+'</small>':''
 $('board').innerHTML=r.map(a=>'<li style="--c:'+hue(state.g,a.p.i)+'"><em>'+(state.g===5?r.indexOf(a)+1:a.place+1)+'</em><span>'+clean(a.p.name)+(a.p.bot?' (CPU)':'')+'</span><b>'+(state.g===1?a.p.done?lapTime(a.p.done):'—':state.g===14?'<small>'+relPar(a.p.tot)+'</small> '+a.score:state.g===16?'<small>'+precise(a.p)+'%</small> '+a.score.toLocaleString('id'):a.score)+'</b></li>').join('')
 podiumNote()
}
const podiumNote=()=>{$('againNote').textContent=remote.size?Array.from(remote.values()).filter(r=>r.ready).length+' dari '+remote.size+' HP siap main lagi':''}
$('again').onclick=()=>{sound('pick');play()};$('other').onclick=()=>{sound('tap');playing=ended=false;state=null;openMap()}
const seekText=()=>state?.t<0&&camLive()&&!cam.ready&&camHold<15?camText[cam.state]||'':''
let hudKey=''
const put=(el,key,html)=>{if(el.key!==key){el.key=key;el.innerHTML=html}}
const precise=p=>{const n=p.cnt.reduce((a,v)=>a+v,0);return n?Math.round((p.cnt[0]+p.cnt[1]*.7+p.cnt[2]*.3)/n*100):0}
function hud(s){
 $('plan').hidden=s.g>1&&s.g!==14&&s.g!==3;$('decks').hidden=s.g!==16;$('panel').hidden=!fresh(s.g);if(s.g===16){for(const k of ['race','links','sheet','shift'])$(k).hidden=true;return beatHud(s)}$('links').hidden=s.g!==14;$('sheet').hidden=s.g!==14;if(s.g===14){$('race').hidden=true;return golfHud(s)}
 $('shift').hidden=s.g!==5;if(s.g===5){$('race').hidden=true;return kitchenHud(s)}
 $('race').hidden=s.g!==1;if(s.g===1)return raceHud(s)
 if(s.g===0)return arenaHud(s)
 const g=s.g,team=isTeam(g),sec=Math.max(0,Math.ceil(s.left)),time=s.practice?'∞':Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')
 const clock='<div id="clock" class="'+(sec<=10&&!s.practice?'hot':'')+'">'+time+'</div>'
 let chips
 if(team||g===13){const val=k=>team?s.team[k]:s.p[k].score,label=k=>team?(k?'Merah':'Biru'):clean(s.p[k].name);chips=[0,1].map(k=>'<div class="score team" style="--c:'+colors[k]+'">'+(k?'<b>'+val(k)+'</b>'+label(k):label(k)+'<b>'+val(k)+'</b>')+'</div>');chips.splice(1,0,clock)}
 else{const top=Math.max(...s.p.map(p=>Math.floor(p.score)));chips=s.p.map(p=>'<div class="score '+(top>0&&Math.floor(p.score)===top?'lead':'')+(g===2&&p.out||g===3&&p.hp<=0?' out':'')+'" style="--c:'+hue(g,p.i)+'">'+clean(p.name).slice(0,s.p.length>4?6:10)+'<b>'+(g===11?Math.round(Math.min(s.goal,p.d)/s.goal*100)+'%':Math.floor(p.score))+'</b>'+'</div>');chips.splice(Math.ceil(chips.length/2),0,clock)}
 put($('scores'),chips.join(''),chips.join(''))
 const who=i=>clean(s.p[i].name)
 const text=s.t<0?seekText()||games[g][1]:isCourt(g)?(s.phase==='serve'?'Servis: '+who(s.server)+(s.wait>3?', otomatis dalam '+Math.ceil(5-s.wait):''):s.smashFor>=0&&!s.p[s.smashFor].bot?who(s.smashFor)+', smash!':''):fresh(g)?missionOf(s):s.t<4?games[g][1]:g===15?'Kawanan ikan di '+Math.round(edge-s.spot.z)+' m, ikan besar ada di situ':''
 put($('mission'),text,text)
 const n=seekText()?'':ended?'Selesai!':s.t<0?String(Math.ceil(-s.t)):s.t<.7?'Mulai!':'';put($('count'),n,n?'<span>'+n+'</span>':'')
 const help=enabled&&!touch?(camLive()?camGuide.slice(1):acts[g]?keysOf(g):guides[g].keys).filter(k=>k[0]!=='Baca lawan').map(k=>'<b>'+k[0]+'</b> '+k[1]).join(''):'';put($('keys'),help,help)
 $('keys').hidden=s.t>12&&!s.practice
 rodCards(s);if(!guest&&g===15&&touch&&enabled)reelIn(s.t<0?null:s.p.find(p=>p.id==='host'),true)
 if(fresh(g))panel(s)
 $('drill').hidden=!s.practice||!drills[g];if(s.practice&&drills[g])practiceStep(s,g)
}
/* ---------- Arena: the stage from above ---------- */
const plans={}
const planSize=(e,w,h)=>{if(e.width!==w||e.height!==h){e.width=w;e.height=h}}
function sketch(e,name,s,me=-1){
 const m=maps[name],W=e.width,H=e.height,k=Math.min(W/29,H/18),X=x=>W/2+x*k,Z=z=>H/2+(z+.5)*k,key=name+W
 const land=plans[key]??=(()=>{const o=document.createElement('canvas');o.width=W;o.height=H;const c=o.getContext('2d'),tone=h=>h>1.8?'#fff6e0':h>.6?'#ffd98a':'#b9a7f0'
  for(const p of m.land){c.fillStyle=p.k==='stairs'?'#ff9d6c':p.k==='bridge'?'#8f7fd6':tone(p.h);c.beginPath();c.roundRect(X(p.x0),Z(p.z0),(p.x1-p.x0)*k,(p.z1-p.z0)*k,p.k?0:k*.5);c.fill()}
  c.fillStyle='#4a3a86';for(const [t,x,z] of m.things)if(t==='batu'){c.beginPath();c.arc(X(x),Z(z),k*.75,0,7);c.fill()}return o})()
 const c=e.getContext('2d');c.clearRect(0,0,W,H);c.drawImage(land,0,0);if(!s)return
 const dot=(x,z,r,f,o)=>{c.beginPath();c.arc(X(x),Z(z),r,0,7);c.fillStyle=f;c.fill();if(o){c.lineWidth=k*.32;c.strokeStyle=o;c.stroke()}}
 for(const b of s.b)if(b.k==='mesiu'&&b.st!=='gone')dot(b.x,b.z,k*.5,'#f0483e')
 for(const o of s.o)if(o.type==='orb')dot(o.x,o.z,k*.75,o.v==='cd'?'#2c9bff':'#25c46a','#ffffff')
 for(const p of s.p)if(p.st!=='ko'&&p.st!=='out')dot(p.x,p.z,k*(p.i===me?1.15:.9),colors[p.i],p.i===me?'#ffffff':'#26305e')
}
/* ---------- Crazy Race: circuit map, dashboard per pane, and the feel in your hand ---------- */
const courses={}
function course(e,name,s,me=-1){
 const m=track(name),W=e.width,H=e.height,x0=Math.min(...m.X)-9,x1=Math.max(...m.X)+9,z0=Math.min(...m.Z)-9,z1=Math.max(...m.Z)+9,k=Math.min(W/(x1-x0),H/(z1-z0)),X=x=>W/2+(x-(x0+x1)/2)*k,Z=z=>H/2+(z-(z0+z1)/2)*k
 const base=courses[name+W]??=(()=>{const o=document.createElement('canvas');o.width=W;o.height=H;const c=o.getContext('2d');c.lineJoin=c.lineCap='round'
  const line=(o,a,b,w,f)=>{c.beginPath();for(let i=a;i<=b;i++){const j=o.closed?i%o.n:Math.min(i,o.X.length-1);c[i===a?'moveTo':'lineTo'](X(o.X[j]),Z(o.Z[j]))}c.lineWidth=w;c.strokeStyle=f;c.stroke()}
  for(const q of m.cuts){c.setLineDash([k*3,k*3]);line(q,0,q.X.length-1,k*5,'#e2b673');c.setLineDash([])}
  // Drawn by height, so a bridge crosses over the road below.
  const parts=[];for(let i=0;i<m.n;i+=12)parts.push([i,m.Y[i]]);parts.sort((a,b)=>a[1]-b[1]);for(const [i] of parts)line(m,i,i+13,k*15,'#26305e');for(const [i,y] of parts){if(y>3){c.lineCap='butt';line(m,i,i+13,k*15,'#26305e');c.lineCap='round'}line(m,i,i+13,k*9.5,'#fff6e0')}
  for(const r of m.ramps){c.lineCap='butt';line(m,r.s,r.s+r.gap,k*10,'#ff8a2b');c.lineCap='round'}
  c.save();c.translate(X(m.X[0]),Z(m.Z[0]));c.rotate(Math.atan2(m.TZ[0],m.TX[0]));for(let i=0;i<4;i++)for(let j=0;j<2;j++){c.fillStyle=(i+j)%2?'#fff':'#f0483e';c.fillRect((j-1)*k*3,(i-2)*k*3,k*3,k*3)}c.restore();return o})()
 const c=e.getContext('2d');c.clearRect(0,0,W,H);c.drawImage(base,0,0);if(!s)return
 for(const p of [...s.p].sort((a,b)=>(a.bot?0:1)-(b.bot?0:1)||b.pos-a.pos)){const r=k*(p.i===me||!p.bot?6.4:4.8);c.beginPath();c.arc(X(p.x),Z(p.z),r,0,7);c.fillStyle=colors[p.i];c.fill();c.lineWidth=k*(p.bot?1.2:2.2);c.strokeStyle=p.bot?'#26305e':'#ffffff';c.stroke()}
}
const lapTime=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')+'.'+Math.floor(t*10%10)
// What an event means to one driver: [text, colour, weight].
function raceNote(s,e,i){
 const got=e.i===i,who=n=>s.p[n]?s.p[n].bot?'CPU':clean(s.p[n].name):'';if(!got)return (e.k==='blast'||e.k==='spin')&&e.j===i?['Kena '+who(e.i)+'!','#ffe27a',4]:null
 return ({start:[e.v>1?'START SEMPURNA!':'Start bagus!','#ffe27a',5],stall:['Mesin ngadat, kelamaan geber!','#ff9a8a',5],turbo:e.v>1?['Turbo sempurna!','#ff8a5a',2]:['Turbo!','#ffe27a',1],triple:['TURBO 3×!','#7dffb0',3],early:['Kecepetan','#ffffff',1],burn:['Kepanasan!','#ff9a8a',3],
  land:[['Loncat bagus!','Loncat mantap!','TERBANG!'][e.v-1],'#8fe8ff',2],lap:e.v===s.laps?['PUTARAN TERAKHIR!','#ffe27a',5]:['Putaran '+e.v,'#ffffff',4],finish:['FINIS #'+e.v+'!','#ffe27a',9],full:['10 mangga, barangmu sakti!','#7dffb0',4],head:['Loncat 4× buat ngelepas!','#ff9a8a',6],shed:['Lepas!','#7dffb0',4],guard:['Tameng nahan!','#8fd8ff',4],
  fall:['Jatuh!','#ffffff',4],blast:[s.p[e.j]&&e.j!==i?'Diledakin '+who(e.j)+'!':'DUAR!','#ff9a8a',4],spin:[s.p[e.j]&&e.j!==i?'Disikat '+who(e.j)+'!':'Kepleset!','#ff9a8a',4],use:null})[e.k]
}
function raceHud(s){
 if(!art.items)try{art=icons()}catch{art.items=[]}
 const box=$('race'),own=guest?[Math.max(0,seat)]:crew(s),n=own.length,W=innerWidth,H=innerHeight,grid=panes(n===3?4:n,W,H),n1=n===1
 box.dataset.n=n
 while(box.children.length>n)box.lastChild.remove()
 while(box.children.length<n){const e=h('div','lane','<div class="pos"><b></b><span></span></div><div class="slot3"><img alt=""><em></em><i></i></div><div class="fruit"><img alt="" src="'+(art.mango||'')+'"><b></b></div><div class="note"></div><div class="warn"></div><div class="boost"><u><q></q></u><p><i></i><i></i><i></i></p><small></small></div><div class="tag"></div>');Object.assign(e,{q1:e.querySelector('.pos b'),q2:e.querySelector('.pos span'),bay:e.querySelector('.slot3'),img:e.querySelector('.slot3 img'),cnt:e.querySelector('.slot3 em'),nm:e.querySelector('.slot3 i'),fr:e.querySelector('.fruit b'),fb:e.querySelector('.fruit'),note:e.querySelector('.note'),warn:e.querySelector('.warn'),bar:e.querySelector('.boost'),fill:e.querySelector('q'),dots:[...e.querySelectorAll('.boost p i')],tip:e.querySelector('.boost small'),tag:e.querySelector('.tag')});box.append(e)}
 const set=(e,v)=>{if(e.v!==v){e.v=v;e.textContent=v}},cls=(e,c)=>{if(e.c!==c){e.c=c;e.className=c}}
 own.forEach((i,j)=>{
  const e=box.children[j],p=s.p[i],g=grid[j];if(!p)return
  const at=[g.x,g.y,g.w,g.h].map(Math.round).join('px,');if(e.at!==at){e.at=at;Object.assign(e.style,{left:g.x+'px',top:g.y+'px',width:g.w+'px',height:g.h+'px'})}
  e.style.setProperty('--c',colors[i]);set(e.q1,'#'+p.pos);set(e.q2,s.practice?'Putaran '+p.lap:'Putaran '+p.lap+'/'+s.laps);set(e.tag,n1?'':clean(p.name))
  const roll=p.roll>0,it=roll?Math.floor(performance.now()/90)%items.length:p.it,big=p.fr>=FULL;cls(e.bay,'slot3'+(it>=0?' on':'')+(roll?' roll':'')+(big&&it>=0&&!roll?' big':''));const src=it>=0?art.items?.[it]||'':'';if(e.src!==src){e.src=src;if(src)e.img.src=src}
  set(e.cnt,!roll&&p.cnt>1?'×'+p.cnt:'');set(e.nm,!roll&&p.it>=0?items[p.it].n:'');set(e.fr,String(p.fr));cls(e.fb,'fruit'+(big?' big':''))
  const rev=s.t<0,on=(rev||p.sd&&p.c<3&&p.st==='ok')&&!p.done,v=rev?p.rev/1.25:p.m/BURN,zone=rev?p.rev>1?3:p.rev>.8?2:p.rev>.55?1:0:p.m>=PERFECT?2:p.m>=GOOD?1:0
  cls(e.bar,'boost'+(on?' on':'')+(rev?' rev':'')+' z'+zone);e.fill.style.width=Math.min(100,v*100)+'%';e.dots.forEach((d,q)=>cls(d,q<p.c?'on':''));set(e.tip,rev?(zone===3?'Kelebihan!':zone?'Pas!':'Tahan Turbo buat geber'):zone===2?'TURBO!':'')
  const rocket=s.o.find(o=>o.k==='roket'&&o.to===i),warn=p.wrong>.7?'Salah arah!':p.tnt>0?'Loncat! '+Math.max(0,4-p.hops)+'×':rocket&&Math.hypot(rocket.x-p.x,rocket.z-p.z)<40?'Awas petasan!':s.t>0&&!p.sd&&p.slow>0?'Dilambatin kentongan':'';set(e.warn,warn)
  const id=round+'/'+i;if(e.run!==id||s.evn<e.heard){e.run=id;e.heard=s.evn;e.note.textContent='';e.rank=0}
  let best=null;for(const ev of s.ev){if(ev.n<=e.heard)continue;const m=raceNote(s,ev,i);if(m&&(!best||m[2]>=best[2]))best=m}e.heard=s.evn
  const now=performance.now();if(best&&(now>(e.till||0)||best[2]>=(e.rank||0))){e.rank=best[2];e.till=now+(best[2]>3?1300:650);const m=h('div','note',best[0]);m.style.color=best[1];e.note.replaceWith(m);e.note=m}
 })
 // The running order, for a screen that is not split.
 const order=n1&&!guest||n===3?[...s.p].sort((a,b)=>a.pos-b.pos):[],html=order.map(p=>'<div class="rank'+(p.bot?'':' me')+'" style="--c:'+colors[p.i]+'"><b>'+p.pos+'</b><span>'+clean(p.name).slice(0,9)+'</span>'+(p.done?'<em>'+lapTime(p.done)+'</em>':p.it>=0&&!p.roll&&art.items?'<img alt="" src="'+art.items[p.it]+'">':'')+'</div>').join('')
 if($('scores').key!==html){$('scores').key=html;$('scores').innerHTML=html}$('scores').classList.toggle('many',false)
 const count=ended?'Selesai!':s.t<0?String(Math.ceil(-s.t)):s.t<.7?'Gas!':'';put($('count'),count,count?'<span>'+count+'</span>':'')
 const last=s.first&&!ended&&own.every(i=>!s.p[i].done)?Math.max(0,Math.ceil(45-(s.t-s.first))):0,text=last?'Sudah ada yang finis, sisa '+last+' detik':'';put($('mission'),text,text)
 const help=enabled&&!touch?guides[1].keys.slice(0,5).map(k=>'<b>'+k[0]+'</b> '+k[1]).join(''):'';put($('keys'),help,help);$('keys').hidden=s.t>14&&!s.practice||n>2
 $('gauges').replaceChildren();$('arts').replaceChildren();planSize($('plan'),300,190);course($('plan'),s.map,s,own[0])
 $('drill').hidden=!s.practice;if(s.practice)practiceStep(s,1)
 if(!guest&&touch&&enabled){const p=s.p.find(p=>p.id==='host');if(p){padRace(p);raceFeel(s,p.i,true)}}
}
// The two round buttons on the phone: turbo fills with the slide, the other shows the item.
function padRace(p){
 const [a,b]=padSlots,t=a.lastChild,u=b.lastChild;if(t.textContent!=='Turbo')t.textContent='Turbo'
 const rev=p&&state?.t<0,v=!p?0:rev?p.rev/1.25:p.sd&&p.c<3?p.m/BURN:0,z=!p?0:rev?(p.rev>1?3:p.rev>.8?2:p.rev>.55?1:0):v?(p.m>=PERFECT?2:p.m>=GOOD?1:0):0
 a.style.setProperty('--m',Math.min(1,v).toFixed(2));if(a.z!==z){a.z=z;a.dataset.z=z}
 const it=p&&p.it>=0&&!p.roll?p.it:-1,key=it+'/'+(p?.cnt||0)+(p?.fr>=FULL)+(p?.roll>0);if(b.key!==key){b.key=key;u.textContent=p?.roll>0?'…':it<0?'Barang':items[it].n+(p.cnt>1?' ×'+p.cnt:'');b.classList.toggle('full',it>=0);b.classList.toggle('big',it>=0&&p.fr>=FULL)}
}
const raceCue=(s,p)=>s.t<0?'Tahan Turbo, lepas sebelum lewat zona merah':p.done?'Finis #'+p.rank+'! '+lapTime(p.done):p.tnt>0?'Ada dus mercon di kepalamu, loncat!':'Posisi '+p.pos+', '+(s.practice?'putaran '+p.lap:'putaran '+p.lap+' dari '+s.laps)+', mangga '+p.fr
function raceFeel(s,i,host){
 const f=feel,p=s.p[i],z=p.sd&&p.c<3?p.m>=PERFECT?2:p.m>=GOOD?1:0:0;if(f.ev==null||s.evn<f.ev){f.ev=s.evn;f.z=z;return}
 let v=null,rank=0;const say=(r,p)=>{if(r>rank){rank=r;v=p}}
 if(z>(f.z||0))say(1,z>1?45:18);f.z=z
 for(const e of s.ev){if(e.n<=f.ev)continue
  if(e.i!==i){if((e.k==='blast'||e.k==='spin')&&e.j===i)say(4,[40,40,40]);continue}
  const q={blast:[9,[240,50,160]],spin:[8,[160,40,90]],fall:[7,[60,40,200]],head:[7,[90,50,90,50,90]],finish:[9,[90,60,90,60,280]],wall:[5,60],turbo:[4,e.v>1?80:45],triple:[5,[70,30,110]],start:[5,110],stall:[6,[40,40,40,40,40]],pad:[3,60],land:[4,70],burn:[4,[30,30,30]],bump:[2,28],item:[3,[25,30,25]],guard:[4,[30,30,60]]}[e.k];if(q)say(...q)
  if(!host&&!mirror){if(e.k==='item')sound('pick');else if(e.k==='blast'||e.k==='spin')sound('hurt');else if(e.k==='turbo'||e.k==='pad')sound('turbo',e.v);else if(e.k==='finish')sound('bell')}
 }
 f.ev=s.evn;if(v)buzz(v)
}
/* ---------- Kitchen Chaos: the shift, the stars, and who earns what ---------- */
const starRow=(s,on=stars(s))=>[0,1,2].map(i=>'<i class="'+(i<on?'on':'')+'">★</i>').join('')
function kitchenHud(s){
 const sec=Math.max(0,Math.ceil(s.left)),time=s.practice?'∞':Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'),on=stars(s),max=s.goal[2]*1.06,box=$('shift')
 if(!box.pts){box.innerHTML='<div id="shiftClock"></div><div class="till"><div><b></b><span></span></div><u><q></q><i>★</i><i>★</i><i>★</i></u></div>';box.clock=box.firstChild;box.pts=box.querySelector('b');box.note=box.querySelector('span');box.fill=box.querySelector('q');box.star=[...box.querySelectorAll('i')]}
 const set=(e,v)=>{if(e.v!==v){e.v=v;e.textContent=v}}
 set(box.clock,time);box.clock.classList.toggle('hot',sec<=10&&!s.practice);box.classList.toggle('rush',!!s.rush);set(box.pts,s.pts.toLocaleString('id'));set(box.note,on<3?s.goal[on]-s.pts+' lagi ke bintang '+(on+1):'Bintang penuh!')
 box.fill.style.width=Math.min(100,s.pts/max*100).toFixed(1)+'%';box.star.forEach((e,i)=>{e.style.left=(s.goal[i]/max*100).toFixed(1)+'%';e.classList.toggle('on',i<on)})
 const html=[...s.p].sort((a,b)=>b.score-a.score||a.i-b.i).map((p,j)=>'<div class="rank'+(p.bot?'':' me')+'" style="--c:'+colors[p.i]+'"><b>'+(j+1)+'</b><span>'+clean(p.name).slice(0,9)+'</span><em>'+(p.cn>1?'<strong>×'+p.cn+'</strong> ':'')+Math.floor(p.score)+'</em></div>').join('');put($('scores'),html,html);$('scores').classList.remove('many')
 const n=ended?'Tutup!':s.t<0?String(Math.ceil(-s.t)):s.t<.7?'Buka!':'';put($('count'),n,n?'<span>'+n+'</span>':'')
 const mine=s.p.find(p=>p.id===(guest?id:'host')),text=ended||s.t<0?'':s.t<5&&!s.practice?'Antar tamu ke meja yang warnanya sama':(guest||touch)&&mine?serveCue(s,mine):'';put($('mission'),text,text)
 const help=enabled&&!touch?(extra?[['Jalan','W A S D / panah'],['Kerjakan','Spasi / Enter']]:guides[5].keys.slice(0,2)).map(k=>'<b>'+k[0]+'</b> '+k[1]).join(''):'';put($('keys'),help,help);$('keys').hidden=s.t>20&&!s.practice
 $('gauges').replaceChildren();$('arts').replaceChildren();$('drill').hidden=!s.practice;if(s.practice)practiceStep(s,5)
 if(!guest&&touch&&enabled&&mine){padServe(mine);serveFeel(s,mine.i,true)}
}
// The big button always says what it will do.
function padServe(p){const t=p?.near?verbs[p.near.k]:'Layani';if($('fire').textContent!==t)$('fire').textContent=t;$('fire').classList.toggle('ready',!!p?.near)}
function serveCue(s,p){
 if(s.t<0)return 'Siap-siap, warung mau buka'
 const table=i=>'meja '+(i+1),dish=p.h.find(h=>h.k==='dish'),line=s.q.find(g=>g.st==='line')
 if(p.lead)return 'Antar ke meja '+(hues[s.q.find(g=>g.id===p.lead)?.c]?.[0]||'').toLowerCase()+' biar cocok'
 if(dish)return menu[dish.f]+' buat '+table(dish.t);if(p.tix.length)return 'Gantung pesanan di dapur';if(p.h.some(h=>h.k==='teh'))return 'Kasih es teh ke tamu yang gelisah';if(p.h.length>1)return 'Tangan penuh, cuci dulu di kanan'
 const i=s.ps.findIndex(Boolean);if(i>=0)return menu[s.ps[i].f]+' siap diantar ke '+table(s.ps[i].t)
 for(const [st,t] of [['bill',' mau bayar'],['order',' mau pesan']]){const g=s.q.find(g=>g.st===st);if(g)return table(g.t).replace('m','M')+t}
 if(p.h.length)return 'Cuci piring di kanan';return line?'Ada tamu di pintu':'Aman, bantu aduk di kompor'
}
function serveFeel(s,i,host){
 const f=feel;if(f.ev==null||s.evn<f.ev){f.ev=s.evn;return}
 let v=null,rank=0;const say=(r,p)=>{if(r>rank){rank=r;v=p}}
 for(const e of s.ev){if(e.n<=f.ev)continue
  if(e.k==='angry')say(7,[50,40,160]);else if(e.k==='rush')say(6,[60,50,60,50,60]);if(e.i!==i)continue
  const q={seat:[4,e.m?[30,30,60]:35],order:[3,30],hang:[3,35],serve:[4,[30,30,45]],bill:[5,[40,30,90]],clear:[2,25],wash:[3,[20,20,20]],pick:[2,22],grab:[2,22],teh:[2,22],give:[4,[30,30,60]],stir:[1,18]}[e.k];if(q)say(...q)
  if(!host&&!mirror&&e.v&&e.k!=='angry')sound('coin')
 }
 f.ev=s.evn;if(v)buzz(v)
}
/* ---------- Golf Target: hole map, panel per pane, the three-press bar, and the feel in your hand ---------- */
const greens={}
function fairway(e,map,no,s,mine){
 const H=holeOf(map,no),W=e.width,D=e.height,{x0,x1,z0,z1}=H.box,k=Math.min(W/(x1-x0-8),D/(z1-z0-8)),X=x=>W/2+(x-(x0+x1)/2)*k,Z=z=>D/2+(z-(z0+z1)/2)*k,lava=map==='kawah'
 const base=greens[map+no+W+'x'+D]??=(()=>{const o=document.createElement('canvas');o.width=W;o.height=D;const c=o.getContext('2d');c.lineCap='round'
  const cap=(a,g,f)=>{c.strokeStyle=f;c.lineWidth=(a[4]+g)*2*k;c.beginPath();c.moveTo(X(a[0]),Z(a[1]));c.lineTo(X(a[2])+.01,Z(a[3]));c.stroke()},dot=(x,z,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(X(x),Z(z),r,0,7);c.fill()}
  for(const a of H.lands)cap(a,2/k,lava?'#5c3b4c':'#fbe3a6');for(const a of H.lands)cap(a,-1,lava?'#2f7a68':'#3f9d45');for(const a of H.fair)cap(a,0,lava?'#5fbd88':'#8bdc62');for(const [x,z,r] of H.sand)dot(x,z,r*k,lava?'#ffb35e':'#ffeebb');dot(H.g.x,H.g.z,H.g.r*k,'#c4ff96')
  for(const t of H.things)if(t.k!=='balon'){if(t.k==='raksasa'||t.k==='gapura'||t.k==='candi'){c.fillStyle='#c8553d';const w=(t.k==='candi'?6:12)*t.s*k;c.fillRect(X(t.x)-w,Z(t.z)-1.6,w*2,Math.max(3.2,4*k))}else dot(t.x,t.z,Math.max(1.5,2.2*t.s*k),t.k==='taring'?'#8a5f6b':'#1f6b37')}
  c.fillStyle='#fff';c.fillRect(X(0)-3,Z(0)-1.5,6,3);const x=X(H.px),z=Z(H.pz);c.strokeStyle='#26305e';c.lineWidth=2;c.beginPath();c.moveTo(x,z);c.lineTo(x,z-13);c.stroke();c.fillStyle='#f0383e';c.beginPath();c.moveTo(x,z-14);c.lineTo(x+10,z-10);c.lineTo(x,z-6);c.fill();return o})()
 const c=e.getContext('2d');c.clearRect(0,0,W,D);c.drawImage(base,0,0);if(!s)return
 for(const i of mine||[]){const p=s.p[i];if(p.st!=='aim'&&p.st!=='bar'||p.club===6)continue;const l=clubs[p.club][1]*(lies[p.lie]?.[1]||1);c.strokeStyle='#ffffffd0';c.lineWidth=2;c.setLineDash([5,4]);c.beginPath();c.moveTo(X(p.bx),Z(p.bz));c.lineTo(X(p.bx-Math.sin(p.h)*l),Z(p.bz-Math.cos(p.h)*l));c.stroke();c.setLineDash([])}
 for(const p of [...s.p].sort((a,b)=>(a.bot?0:1)-(b.bot?0:1))){if(p.st==='done')continue;const b=p.b||{x:p.bx,z:p.bz};c.beginPath();c.arc(X(b.x),Z(b.z),p.bot?4.5:6,0,7);c.fillStyle=colors[p.i];c.fill();c.lineWidth=2;c.strokeStyle=p.bot?'#26305e':'#fff';c.stroke()}
}
const termTone=n=>n<0?'#ffe27a':n===0?'#8fe8ff':'#ffffff'
function golfNote(s,e,i){
 if(e.i!==i)return null
 return ({pangya:['JOSSS!'+(e.v>1?' ×'+e.v:''),'#ffe27a',5],good:['Bagus','#ffffff',2],miss:[e.v>0?'Kecepetan!':'Telat!','#ff9a8a',4],hit:e.k==='hit'&&e.v?[shots[e.v].n+'!','#8fe8ff',3]:null,water:[(s.map==='kawah'?'Masuk lava!':'Kecebur!')+' +1 pukulan','#ff9a8a',6],tree:['Kepentok!','#ffffff',2],
  rest:[String(e.v).replace('.',',')+' m lagi','#ffffff',3],cup:[(e.c?'CHIP IN! ':'')+(s.p[i].term||'Masuk!'),termTone(e.v),9],pick:['Angkat bola, lanjut hole berikutnya','#ff9a8a',8],empty:['Gauge masih kosong','#ff9a8a',3]})[e.k]
}
function golfHud(s){
 const box=$('links'),own=guest?[Math.max(0,seat)]:golfCrew(s).slice(0,4),n=own.length,grid=panes(n===3?4:n,innerWidth,innerHeight),H=holeNow(s),done=s.phase==='end'
 box.dataset.n=n;while(box.children.length>n)box.lastChild.remove()
 while(box.children.length<n){const e=h('div','lane tee','<div class="top"><div class="hole"><b></b><span></span></div><div class="wind"><i>➤</i><b></b></div></div><div class="note"></div><div class="club"><b></b><span></span></div><div class="skill"><p><i></i><i></i><i></i></p><b></b><span></span></div><div class="swing"><small></small><u><em></em><i class="ok"></i><i class="hit"></i><i class="flag"></i><i class="pw"></i><i class="mark"></i></u></div><div class="tag"></div>');const q=c=>e.querySelector(c)
  Object.assign(e,{h1:q('.hole b'),h2:q('.hole span'),wa:q('.wind i'),wv:q('.wind b'),note:q('.note'),c1:q('.club b'),c2:q('.club span'),pip:[...e.querySelectorAll('.skill p i')],s1:q('.skill b'),s2:q('.skill span'),tip:q('.swing small'),bar:q('.swing'),ok:q('.ok'),hit:q('.hit'),flag:q('.flag'),pw:q('.pw'),mark:q('.mark'),fill:q('em'),tag:q('.tag')});box.append(e)}
 const set=(e,v)=>{if(e.v!==v){e.v=v;e.textContent=v}},cls=(e,c)=>{if(e.c!==c){e.c=c;e.className=c}},sec=Math.ceil(s.clock)
 own.forEach((i,j)=>{
  const e=box.children[j],p=s.p[i],g=grid[j];if(!p)return
  const at=[g.x,g.y,g.w,g.h].map(Math.round).join('px,');if(e.at!==at){e.at=at;Object.assign(e.style,{left:g.x+'px',top:g.y+'px',width:g.w+'px',height:g.h+'px'})}
  e.style.setProperty('--c',colors[i]);set(e.tag,n<2?'':clean(p.name)+' · '+Math.floor(p.score))
  set(e.h1,'Hole '+(s.no+1)+' · Par '+H.par);set(e.h2,p.st==='done'?p.term:'Pukulan '+(p.hits+(p.st==='aim'||p.st==='bar'?1:0))+' · '+(pinDist(H,p)<10?pinDist(H,p).toFixed(1).replace('.',','):Math.round(pinDist(H,p)))+' m'+(s.practice?'':' · '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')));e.h2.classList.toggle('hot',!s.practice&&sec<=15)
  const wa=Math.atan2(s.wx,-s.wz)+p.h;e.wa.style.transform='rotate('+(wa*180/Math.PI-90).toFixed(0)+'deg)';set(e.wv,s.wv+' m/s')
  set(e.c1,clubs[p.club][0]);set(e.c2,clubs[p.club][1]+' m · '+(lies[p.lie]?.[0]||'')+(lies[p.lie]?.[1]<1?' '+Math.round(lies[p.lie][1]*100)+'%':''))
  e.pip.forEach((d,q)=>d.style.setProperty('--v',Math.round(Math.max(0,Math.min(1,p.g-q))*100)+'%'));set(e.s1,p.club===6?'Putter':shots[p.sh].n);cls(e.s1,p.sh?'on':'');set(e.s2,p.club===6?'Lihat titik biru':spins[p.ef][0])
  const ready=s.t>=0&&s.phase==='play'&&(p.st==='aim'||p.st==='bar'),w=zone(p),pc=v=>((v-LATE)/(1-LATE)*100).toFixed(2)+'%';cls(e.bar,'swing'+(ready?' on':''))
  if(ready){const span=(e,v)=>{const a=Math.max(LATE,-v);e.style.left=pc(a);e.style.width=((v-a)/(1-LATE)*100).toFixed(2)+'%'};span(e.hit,w);span(e.ok,w*2.7);const f=p.want;e.flag.style.display=f==null?'none':'';if(f!=null)e.flag.style.left=pc(f);const own=p.id==='host'||p.id==='two',m=p.mo
   set(e.tip,p.st==='aim'?(n<2&&p.hits<1&&s.no===0?(own&&!touch?'Spasi: mulai':m?'Ayun HP, atau ketuk Mulai':'Ketuk Mulai'):''):!p.pw?f==null?'Makin kanan makin jauh!':'Kunci tenaga di bendera!':'Pas di garis putih!')}
  const id=round+'/'+i;if(e.run!==id||s.evn<e.heard){e.run=id;e.heard=s.evn;e.note.textContent='';e.rank=0}
  let best=null;for(const ev of s.ev){if(ev.n<=e.heard)continue;const m=golfNote(s,ev,i);if(m&&(!best||m[2]>=best[2]))best=m}e.heard=s.evn
  const now=performance.now();if(best&&(now>(e.till||0)||best[2]>=(e.rank||0))){e.rank=best[2];e.till=now+(best[2]>3?1300:650);const m=h('div','note',best[0]);m.style.color=best[1];e.note.replaceWith(m);e.note=m}
 })
 const order=[...s.p].sort((a,b)=>b.score-a.score||a.tot-b.tot||a.i-b.i)
 const html=n<2&&!guest||n===3?order.map((p,j)=>'<div class="rank'+(p.bot?'':' me')+'" style="--c:'+colors[p.i]+'"><b>'+(j+1)+'</b><span>'+clean(p.name).slice(0,9)+'</span><em>'+relPar(p.tot)+' · '+Math.floor(p.score)+'</em></div>').join(''):'';put($('scores'),html,html);$('scores').classList.remove('many')
 // Card between holes, and the name of the hole while the camera flies over it.
 const card=done&&!ended?'<div class="card3"><h3>Hole '+(s.no+1)+' beres</h3>'+order.map(p=>'<div style="--c:'+colors[p.i]+'"><b>'+clean(p.name)+'</b><span>'+p.term+'</span><em>'+relPar(p.tot)+'</em><strong>'+Math.floor(p.score)+'</strong></div>').join('')+'</div>':s.phase==='intro'||s.t<0&&s.no===0?'<div class="card3 name"><h3>'+H.name+'</h3><p>Hole '+(s.no+1)+' dari '+s.holes+', par '+H.par+', '+Math.round(H.length)+' m</p></div>':'';put($('sheet'),card,card)
 const count=ended?'Selesai!':s.t<0&&!s.practice?String(Math.ceil(-s.t)):'';put($('count'),count,count?'<span>'+count+'</span>':'')
 const help=enabled&&!touch&&!done?(extra?[['Bidik','A D / ← →'],['Stik','W S / ↑ ↓'],['Pukul 3 ketukan','Spasi / Enter'],['Jurus','J / /'],['Efek','K / .']]:guides[14].keys).map(k=>'<b>'+k[0]+'</b> '+k[1]).join(''):'';put($('keys'),help,help);$('keys').hidden=n>2||s.no>0&&!s.practice
 $('mission').key='';$('mission').textContent='';$('gauges').replaceChildren();planSize($('plan'),200,320);fairway($('plan'),s.map,s.no,s,own)
 $('drill').hidden=!s.practice;if(s.practice)practiceStep(s,14)
 if(!guest&&touch&&enabled){const p=s.p.find(p=>p.id==='host');if(p){padGolf(p);golfFeel(s,p.i,true)}}
}
// The marker moves every frame, everything else twenty times a second.
function golfBars(s){
 const own=guest?[Math.max(0,seat)]:golfCrew(s).slice(0,4),pc=v=>Math.max(0,Math.min(100,(v-LATE)/(1-LATE)*100)).toFixed(2)+'%'
 own.forEach((i,j)=>{const e=$('links').children[j],p=s.p[i];if(!e||!p)return;const on=p.st==='bar',q=on?p.q:0;e.mark.style.left=pc(q);e.pw.style.display=on&&p.pw?'':'none';if(p.pw)e.pw.style.left=pc(p.pw);const a=on&&(p.pw||p.dir>0)?Math.max(0,p.pw||p.q):0;e.fill.style.left=pc(0);e.fill.style.width=(a/(1-LATE)*100).toFixed(2)+'%'})
}
function padGolf(p){
 const [a,b]=padSlots,set=(e,t)=>{if(e.textContent!==t)e.textContent=t},putt=p?.club===6,on=!!p&&p.g>=1&&!putt
 set(a.lastChild,!p||putt?'Jurus':p.sh?shots[p.sh].n:'Jurus');set(b.lastChild,!p||putt||!p.ef?'Efek':spins[p.ef][0]);a.style.setProperty('--m',p?(p.g/3).toFixed(2):'0');a.classList.toggle('big',!!p?.sh);a.classList.toggle('full',on);b.classList.toggle('full',!!p&&!putt)
 set($('fire'),p?.st==='bar'?p.pw?'Pas!':'Kunci!':'Mulai')
}
function golfCue(s,p){
 const H=holeNow(s),d=pinDist(H,p);if(s.t<0||s.phase==='intro')return 'Hole '+(s.no+1)+', '+H.name+', par '+H.par
 if(p.st==='done')return p.term+', '+Math.floor(p.score)+' poin';if(p.st==='wet')return 'Kecebur, ulangi dari tempat tadi';if(p.st==='bar')return p.pw?(p.mo?'Ayun atau ketuk pas di garis putih':'Ketuk pas di garis putih'):'Ketuk lagi pas di bendera';if(p.st!=='aim')return 'Meluncur…'
 return clubs[p.club][0]+' '+clubs[p.club][1]+' m, pin '+(d<10?d.toFixed(1).replace('.',','):Math.round(d))+' m. '+(p.mo?'Stik buat bidik, lalu ayun':'Stik buat bidik dan ganti stik golf')
}
function golfFeel(s,i,host){
 const f=feel;if(f.ev==null||s.evn<f.ev){f.ev=s.evn;return}
 let v=null,rank=0;const say=(r,p)=>{if(r>rank){rank=r;v=p}}
 for(const e of s.ev){if(e.n<=f.ev||e.i!==i)continue
  const q={cup:[9,[90,60,90,60,280]],pangya:[7,[45,30,130]],water:[8,[60,40,220]],pick:[8,220],boom:[7,130],miss:[5,[25,25,25]],good:[4,45],power:[2,18],tree:[3,40],shot:[2,20],empty:[3,[20,30,20]]}[e.k];if(q)say(...q)
  if(!host&&!mirror){if(e.k==='pangya')sound('pangya',e.v);else if(e.k==='hit')sound(s.p[i].club===6?'putt':'drive',e.p);else if(e.k==='cup')sound('cupin');else if(e.k==='water')sound('splash')}
 }
 f.ev=s.evn;if(v)buzz(v)
}
/* ---------- Bomb Party, Meriam Ngamuk, Mini Futsal, Hoop Shot, Buru Monster: what the screen and the phone say ---------- */
const windOf=v=>v?Math.abs(v)+(v>0?' →':' ←'):'tenang',nameOf=p=>p?clean(p.name):''
function missionOf(s){
 const g=s.g
 if(g===2){const a=arenas[s.am];if(s.phase==='ready')return 'Ronde '+(s.no+1)+(s.practice?'':' dari '+ROUNDS)+': '+a.name+'. '+a.tip;if(s.phase==='over')return '';return s.bombs.length?'Bom di '+s.bombs.map(b=>nameOf(s.p[b.i])).join(' dan '):a.name}
 if(g===3){const sec=Math.ceil(Math.max(0,s.wait)),air='Angin '+windOf(s.wind);return s.phase==='pick'?'Pilih kendaraan, '+sec+' detik':s.phase==='turn'?(s.all?'Semua bidik':'Giliran '+nameOf(s.p[s.on[0]]))+', '+sec+' detik. '+air:s.phase==='fly'?air:''}
 if(g===6)return s.gold?'Gol emas! Yang masuk duluan menang':s.phase==='ready'?'Siap-siap, bola di '+(s.own?'Merah':'Biru'):s.t<4?games[6][1]:''
 if(g===9)return s.phase==='check'?'Bola '+(s.own?'Merah':'Biru'):s.clear?'Bawa keluar garis 3 angka dulu':s.own>=0&&s.sc<6?'Sisa '+Math.ceil(s.sc)+' detik buat nembak!':s.t<4?games[9][1]:''
 if(g===12)return s.phase==='intro'?'Gelombang '+(s.no+1)+' dari '+WAVES+': '+waveInfo(s.no).n:s.phase==='play'&&!waveInfo(s.no).boss?'Kena '+s.hits+', lolos kalau '+waveInfo(s.no).pass:s.boss&&s.boss.hp>0?'Tembak mata merahnya, atau mulutnya pas mangap!':''
 return ''
}
// One card per person playing on this screen.
function panel(s){
 const g=s.g,own=guest?[s.p[seat]].filter(Boolean):s.p.filter(p=>p.id==='host'||p.id==='two'),solo=guest||touch,key=(p,k)=>solo?'':' <kbd>'+keyName((p.id==='two'?tees.two:tees.host)[k][0])+'</kbd>'
 const html=own.map(p=>{let t=''
  if(g===3&&p.hp>0){const r=rides[p.mob];t=s.phase==='pick'?'<b>'+r.n+'</b><span>'+r.tip+(p.ok?'. Siap!':'')+'</span>':'<b>'+r.s[p.shot].n+key(p,'s1')+'</b><span>'+(p.item?cargo[p.item][0]+': '+cargo[p.item][1].toLowerCase():'Barang: '+[1,2,3].filter(i=>p.items>>(i-1)&1).map(i=>cargo[i][0]).join(', ')||'Barang habis')+key(p,'s2')+'</span><em>'+Math.round(p.ang)+'°</em><span>Sakti '+(p.ss>0?p.ss+' giliran lagi':'siap!')+'</span>'}
  if(g===6)t=p.jr?'<b>'+jurus[p.jr][0]+key(p,'s1')+'</b><span>'+jurus[p.jr][1]+'</span>':'<span>Ambil kotak kado buat dapat jurus</span>'
  if(g===9)t='<b>'+roles[p.cl].n+'</b><span>'+roles[p.cl].tip+key(p,'swap')+'</span>'
  if(g===12&&(p.ram>0||p.jar>0||p.cb>3))t='<b>'+(p.ram>0?'Peluru tanpa batas!':p.jar>0?'Tembakan lebar!':'Beruntun '+p.cb)+'</b>'
  if(g===2&&p.out&&s.phase!=='over')t='<span>Gugur di ronde ini, tunggu ronde berikutnya</span>'
  return t&&'<div style="--c:'+hue(g,p.i)+'">'+t+'</div>'}).join('')
 put($('panel'),html,html)
 if(g===3){planSize($('plan'),300,150);strategy($('plan'),s,colors,own[0]?.i??-1)}
 if(!guest&&touch&&enabled){const p=s.p.find(p=>p.id==='host');if(p){padTrio(p);trioFeel(s,p.i,true)}}
}
// The buttons under your thumbs change with the moment.
function padTrio(p){
 const s=state,g=game,on=!!p&&!!s&&s.g===g;let f=games[g][2],a='',b='',c='',hot=[1,1,1]
 if(g===2){a='Terjang';if(on&&!p.gr&&!p.st)f='Terjang'}
 if(g===3){a='Peluru';b='Barang';if(on&&p.mob!=null){if(s.phase==='pick'){f=p.ok?'Siap!':'Pilih';a='Ganti';b=''}else{f=p.ch?'Lepas!':'Tahan';a=rides[p.mob].s[p.shot].n;b=p.item?cargo[p.item][0]:'Barang';hot=[1,p.items>0,1]}}}
 if(g===6){a='Jurus';b='Cungkil';if(on&&p.jr)a=jurus[p.jr][0];hot=[on&&!!p.jr,1,1]}
 if(g===9){a='Oper';b='Gocek';c='Ganti';if(on){const h=s.ball.st==='held'?s.p[s.ball.i]:null;if(h!==p){b='Sprint';if(h&&h.i%2===p.i%2){a='Minta';f='Loncat'}else{a='Curi';f='Blok'}}else if(s.p.length<3)a='Terobos'}}
 if(g===12){a='Isi ulang';b=motion.ready?'Tengahkan':''}
 if($('fire').textContent!==f)$('fire').textContent=f
 ;[a,b,c].forEach((t,i)=>{const e=padSlots[i];if(e.lastChild.textContent!==t)e.lastChild.textContent=t;const no=!t;if(e.no!==no){e.no=no;e.style.visibility=no?'hidden':''}e.classList.toggle('full',!!hot[i]);e.classList.remove('big');e.style.setProperty('--m','0')})
}
function trioCue(s,p){
 const g=s.g;if(s.t<0)return 'Siap-siap…'
 if(g===2){const b=s.bombs.find(b=>b.i===p.i);return p.out?'Gugur, tunggu ronde berikutnya':b?'Bomnya di kamu! Terjang orang lain, '+Math.ceil(b.t)+' detik':missionOf(s)}
 if(g===3)return p.hp<=0?'Tumbang. Tonton sisanya di layar':s.phase==='pick'?rides[p.mob].n+'. '+rides[p.mob].tip:s.phase==='turn'&&s.on.includes(p.i)?p.lock?'Tunggu yang lain':'Sudut '+Math.round(p.ang)+'°, angin '+windOf(s.wind)+'. Tahan buat tenaga, lepas buat nembak':missionOf(s)
 if(g===6)return s.team.join(' – ')+(p.ice>0?'. Beku!':p.slip>0?'. Kepleset!':p.jr?'. '+jurus[p.jr][1]:'')
 if(g===9)return s.team.join(' – ')+'. '+(s.clear&&s.ball.i===p.i?'Bawa keluar garis dulu':s.ball.st==='held'&&s.ball.i===p.i?'Tahan Tembak, lepas di hijau':roles[p.cl].n+': '+roles[p.cl].tip)
 return Math.floor(p.score)+' poin. '+(p.re>0?'Isi peluru…':p.ram>0?'Peluru tanpa batas!':'Peluru '+p.am)+(p.cb>2?', beruntun '+p.cb:'')
}
const feels={
 2:{boom:[9,[260,60,320]],arm:[6,[60,40,90]],fetch:[6,[120,40,120]],whack:[5,120],zap:[5,90],shove:[4,60],spring:[2,40],win:[9,[90,60,90,60,280]]},
 3:{turn:[5,[60,50,60]],hurt:[7,[120,40,60]],shoot:[3,60],sink:[9,420],dead:[9,420],win:[9,[90,60,90,60,280]],heal:[4,[30,30,60]],warp:[5,80]},
 6:{kick:[3,40],chip:[3,35],fire:[6,[90,30,120]],pick:[4,[30,30,30]],jurus:[4,[40,30,70]],slip:[7,[40,30,160]],ice:[7,250],bump:[7,160],burn:[7,220],block:[3,40]},
 9:{shoot:[2,25],score:[8,[90,50,160]],dunk:[9,[140,40,260]],block:[6,120],steal:[5,70],ankle:[6,[40,40,140]],reb:[4,50],catch:[3,30],fire:[8,[60,30,60,30,180]]},
 12:{down:[3,45],tak:[2,28],boss:[3,45],ayam:[6,[40,40,160]],crack:[7,260],boost:[5,[30,30,60]],dry:[2,[15,30,15]]},
}
function trioFeel(s,i,host){
 const f=feel;if(f.ev==null||s.evn<f.ev){f.ev=s.evn;return}
 let v=null,rank=0;const say=(r,p)=>{if(r>rank){rank=r;v=p}},quiet=host||mirror
 for(const e of s.ev){if(e.n<=f.ev)continue
  if(e.k==='goal'&&s.g===6)say(8,e.v===i%2?[90,60,90,60,280]:160)
  if(s.g===2&&e.k==='pass'){if(e.j===i){say(7,[90,40,90]);if(!quiet)sound('hurt')}else if(e.i===i)say(4,45);continue}
  if(s.g===3&&e.k==='turn'&&e.i<0&&s.on.includes(i))say(5,[60,50,60])
  if(e.i!==i)continue
  const q=feels[s.g][e.k];if(q)say(...q)
  if(!quiet){if(e.k==='pick'||e.k==='score'||e.k==='down')sound('coin');else if(['hurt','slip','crack','whack'].includes(e.k))sound('hurt');else if(e.k==='turn')sound('bell');else if(e.k==='dry')sound('tick')}
 }
 f.ev=s.evn;if(v)buzz(v)
}
/* ---------- Ramein Beat: lane boards, the band, and the score list ---------- */
const onDeck=s=>guest?[]:s.p.filter(p=>!p.bot&&!(touch&&p.id==='host'))
const beatShift=()=>innerWidth>innerHeight*1.15&&onDeck(state).length===1?.13:0
function beatHud(s){
 const sec=Math.max(0,Math.ceil(s.left)),info=infoOf(s.song),title='<div class="song"><b>'+info.n+'</b><span>'+levelNames[s.lv]+' · '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')+'</span></div>'
 const html=title+[...s.p].sort((a,b)=>b.score-a.score||a.i-b.i).map((p,j)=>'<div class="rank'+(p.bot?'':' me')+'" style="--c:'+colors[p.i]+'"><b>'+(j+1)+'</b><span>'+clean(p.name).slice(0,9)+'</span><em>'+(p.cb>9?'<strong>'+p.cb+'</strong> ':'')+Math.round(p.score).toLocaleString('id')+'</em></div>').join('');put($('scores'),html,html);$('scores').classList.remove('many')
 const n=ended?'Selesai!':s.t<0?String(Math.ceil(-s.t)):'';put($('count'),n,n?'<span>'+n+'</span>':'');put($('mission'),'','');put($('keys'),'','');$('gauges').replaceChildren();$('arts').replaceChildren()
 $('drill').hidden=!s.practice;if(s.practice)practiceStep(s,16)
 if(!guest&&touch&&enabled){const p=s.p.find(p=>p.id==='host');if(p)beatFeel(s,p.i)}
}
function beatFrame(s,now){
 const own=onDeck(s),box=$('decks'),n=own.length,t=songTime(s,now,round),mineOn=!!s&&playing&&!ended&&(guest?seat>=0:touch&&enabled);box.dataset.n=Math.min(n,4)
 while(box.children.length>n)box.lastChild.remove();while(box.children.length<n)box.append(h('canvas'))
 own.forEach((p,i)=>{const key=p.id==='host'||p.id==='two'?beatKeys(p.id).map(c=>keyName(c)==='Spasi'?'▬':keyName(c)):[],e=box.children[i],w=(n>3?.62:1)*(p.k===7?390:260);e.style.maxWidth=w+'px';board2d(e,s,p,t,{keys:key,color:colors[p.i],small:n>3,name:clean(p.name)})})
 if($('lanes').hidden===mineOn)$('lanes').hidden=!mineOn
 if(mineOn){const p=s.p[guest?seat:s.p.findIndex(p=>p.id==='host')];if(p)board2d($('lanes'),s,p,t,{color:colors[p.i],name:clean(p.name),touch:true})}
}
function beatSound(s,id=round){
 const k=s.song,own=s.p.filter(p=>!p.bot),lost=own.length===1&&own[0].g===3&&s.t-own[0].ga<.5
 const t=songs[k]?.local?tapeOf(s.lv):null;if(songs[k]?.local&&!t)return
 songPlay(id+'/'+k+(s.t<0?'':s.practice&&s.t<1?'r':''),arrange(k),s.t,{sound:songs[k]?.v,duck:lost,tape:t,from0:LEAD})
}
function beatFeel(s,i){
 const f=feel;if(f.ev==null||s.evn<f.ev){f.ev=s.evn;return}
 for(const e of s.ev)if(e.n>f.ev&&e.i===i){if(e.k==='break')buzz(70);if(e.k==='jam')buzz([30,30,30]);if(e.k==='weak')buzz(260)}f.ev=s.evn
}
/* ---------- Arena: health cards, skill slots and the feel in your hand ---------- */
const face=l=>'background-position:'+(l%10*100/9)+'% '+(Math.floor(l/10)*100/12)+'%'
const health=v=>v>50?'#2fc46b':v>25?'#ffb020':'#f0483e'
function arenaHud(s){
 const sec=Math.max(0,Math.ceil(s.left)),time=s.practice?'∞':Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'),top=Math.max(...s.p.map(p=>p.score)),many=s.p.length>4
 const cards=s.p.map(p=>{const o=heroes[p.hero];return '<div class="fighter'+(top>0&&p.score===top?' lead':'')+(p.st==='ko'?' out':'')+'" style="--c:'+colors[p.i]+'"><i style="'+face(p.hi?o.look:p.look)+'"></i><div><span>'+clean(p.name).slice(0,many?6:9)+'</span><small>'+o.name+'</small><u><q style="width:'+Math.max(0,Math.round(p.hp))+'%;background:'+health(p.hp)+'"></q></u></div><b>'+p.score+'</b></div>'})
 cards.splice(Math.ceil(cards.length/2),0,'<div id="clock" class="'+(sec<=10&&!s.practice?'hot':'')+'">'+time+'</div>');const html=cards.join('');put($('scores'),html,html);$('scores').classList.toggle('many',many)
 const text=s.t<4&&!s.practice?'Pukul peti atau tong ke lawan. Hati hijau isi darah, petir biru bikin jurus siap lagi.':'';put($('mission'),text,text)
 const n=ended?'Selesai!':s.t<0?String(Math.ceil(-s.t)):s.t<.7?'Mulai!':'';put($('count'),n,n?'<span>'+n+'</span>':'')
 put($('keys'),'','');$('gauges').replaceChildren()
 // Slots with keys for whoever plays on this keyboard.
 const own=guest||touch?[]:[enabled&&'host',extra&&'two'].filter(Boolean).map(w=>[w,s.p.find(p=>p.id===w)]).filter(a=>a[1]),box=$('arts')
 while(box.children.length>own.length)box.lastChild.remove();while(box.children.length<own.length)box.append(h('div','arts'))
 own.forEach(([w,p],i)=>artsPanel(box.children[i],w,p))
 planSize($('plan'),300,190);sketch($('plan'),s.map,s,guest?seat:s.p.findIndex(p=>p.id==='host'))
 $('drill').hidden=!s.practice;if(s.practice)practiceStep(s,0)
 if(!guest&&touch&&enabled){const p=s.p.find(p=>p.id==='host');if(p){padArts(p);fightFeel(s,p.i,true)}}
}
function artsPanel(e,w,p){
 const o=heroes[p.hero],next=heroes[+p.deck[(p.hi+1)%3]],m=layoutOf(w),key=w+p.hero+p.deck+warnet+extra
 if(e.key!==key){e.key=key;e.style.setProperty('--c',colors[p.i]);const slot=(k,t,c='')=>'<div class="slot2 '+c+'"><u></u><kbd>'+keyName(m[k][0])+'</kbd><span>'+t+'</span></div>'
  e.innerHTML='<div class="who"><b>'+o.name+'</b><u><q></q></u><u class="gd"><q></q></u></div>'+slot('tap','Pukul')+slot('jump','Loncat')+slot('guard','Tangkis')+slot('s1',o.s[0].n,'art')+slot('s2',o.s[1].n,'art')+slot('swap',next.name,'art');[e.hp,e.gd]=e.querySelectorAll('q');e.cd=[...e.querySelectorAll('.art')]}
 e.hp.style.width=Math.max(0,p.hp)+'%';e.hp.style.background=health(p.hp);e.gd.style.width=p.gd+'%';coolLook(e.cd,p)
}
// Order: skill 1, skill 2, swap.
function coolLook(list,p){
 const o=heroes[p.hero],v=[p.cds[p.hi*2]/o.s[0].cd,p.cds[p.hi*2+1]/o.s[1].cd,p.swap/SWAP];list.forEach((b,i)=>{const c=Math.min(1,Math.max(0,v[i])),on=c<=0;b.firstChild.style.setProperty('--k',c.toFixed(2));if(b.on!==on){b.on=on;b.classList.toggle('full',on)}})
}
const padSlots=['s1','s2','swap'].map(k=>$('moves').querySelector('[data-m='+k+']'))
function padArts(p){
 const o=heroes[p.hero],t=[o.s[0].n,o.s[1].n,'Ganti'];padSlots.forEach((b,i)=>{const l=b.lastChild;if(l.textContent!==t[i])l.textContent=t[i]});coolLook(padSlots,p)
}
// Vibration for blows given and taken, from the match's own events.
function fightFeel(s,i,host){
 const f=feel;if(f.ev==null||s.evn<f.ev){f.ev=s.evn;return}
 let v=null,rank=0;const say=(r,p)=>{if(r>rank){rank=r;v=p}}
 for(const e of s.ev){if(e.n<=f.ev)continue
  const got=e.i===i,did=e.j===i
  if(e.k==='ko')got?say(9,[260,60,320]):did&&say(8,[60,40,60,40,160]);else if(e.k==='ring')got?say(8,[200,60,120]):did&&say(6,[60,40,90])
  else if(e.k==='hit')got?say(e.b?6:4,e.b?[120,30,60]:55):did&&say(e.b?5:3,e.b?70:28)
  else if(e.k==='break'&&got)say(7,[90,40,90,40,90]);else if(e.k==='block'&&(got||did))say(3,[18,20,18]);else if(e.k==='orb'&&got)say(3,[30,30,30]);else if(e.k==='launch'&&got)say(3,45);else if(e.k==='crash'&&got)say(2,30);else if(e.k==='swap'&&got)say(2,30)
  if(!host&&!mirror){if(e.k==='hit'&&got)sound('hurt');else if(e.k==='ko'&&did)sound('bell');else if(e.k==='orb'&&got)sound('coin')}
 }
 f.ev=s.evn;if(v)buzz(v)
}
function vital(s,p){
 const e=$('vital'),o=heroes[p.hero],next=heroes[+p.deck[(p.hi+1)%3]];if(e.hidden)e.hidden=false
 const key=p.hero+p.deck;if(e.key!==key){e.key=key;e.innerHTML='<div><b>'+o.name+'</b><span></span></div><u><q></q></u><small>Berikutnya: '+next.name+'</small>';e.q=e.querySelector('q');e.n=e.querySelector('span')}
 const n=p.score+' poin, '+Math.ceil(s.left)+' detik';if(e.n.textContent!==n)e.n.textContent=n;e.q.style.width=Math.max(0,p.hp)+'%';e.q.style.background=health(p.hp)
}
const fightCue=(s,p)=>s.t<0?'Siap-siap…':({ko:'K.O.! Sebentar lagi balik',out:'Jatuh!',drop:'Turun lagi!',stun:'Pusing…',ice:'Beku!'})[p.st]||(p.hp<30?'Darah tipis! Pecahkan guci atau peti, cari hati hijau':'')
let comboAt
function practiceStep(s,g){
 for(const p of s.p){if(p.bot)continue
  if(g===1)for(const e of s.ev)if(e.i===p.i)drill[e.k]=1
  if(g===0){if(s.p.some(q=>q.bot&&q.by===p.i&&q.cb>=3))drill.combo=1;if(s.p.some(q=>q.bot&&q.by===p.i&&q.st==='air'))drill.launch=1;for(const e of s.ev)if(e.i===p.i){if(e.k==='block')drill.block=1;if(e.k==='launch')drill.throw=1;if(e.k==='cast')drill.skill=1;if(e.k==='swap')drill.swap=1}}
  if(isCourt(g)&&s.lastHit?.i===p.i)drill[s.lastHit.kind]=1
  if(g===11){if(p.pace>.5)drill.run=1;if(p.leap)drill.jump=1;if(p.duck>0)drill.duck=1;if(p.lane)drill.side=1}
  if(g===13){if(p.action>0)drill[p.cut]=1;if(s.clash&&s.p[1-p.i].stun>.5)drill.block=1}
  if(g===5){for(const e of s.ev)if(e.i===p.i)drill[e.k]=1;if(p.cn>2)drill.chain=1}
  if(g===14)for(const e of s.ev)if(e.i===p.i)drill[e.k==='hit'&&e.v?'art':e.k]=1
  if(fresh(g))for(const e of s.ev){if(e.i===p.i)drill[e.k]=1;if(e.j===p.i&&e.k==='hurt')drill.harm=1}
  if(g===16){if(p.cnt[0])drill.cool=1;if(p.mx>=20)drill.combo=1;if(p.ln.length)drill.hold=1;if(p.jam)drill.jam=1}
  if(g===15){if(p.st==='fly')drill.cast=1;if(p.st==='fight'){drill.hook=1;if(p.ch>.7)drill.green=1}if(p.haul)drill.got=1}
 }
 const html=drills[g].map(([k,t])=>'<span class="'+(drill[k]?'done':'')+'">'+t+'</span>').join('');put($('drill'),html,html)
}
/* ---------- Frame loop ---------- */
let stamp=0,lastHud=0,started=false,mounted=false
const ui={combo(n,i){const e=$('combo');e.innerHTML='<b>'+n+'</b> HIT';e.style.setProperty('--c',colors[i]);e.className='';void e.offsetWidth;e.className='on';clearTimeout(comboAt);comboAt=setTimeout(()=>e.className='',1100)},pop(text,x,y,c){const e=h('div','pop',text);e.style.cssText='left:'+x+'px;top:'+y+'px;color:'+c;$('pops').append(e);setTimeout(()=>e.remove(),1050)},banner(text,c){$('pops').querySelector('.banner')?.remove();const e=h('div','banner',text);e.style.setProperty('--c',c||'#26305e');if(fresh(game)){e.style.fontSize='min(11vw,17vh,120px,'+(135/Math.max(9,text.length)).toFixed(1)+'vw)';if(innerWidth>innerHeight)e.style.top='26%'}$('pops').append(e);setTimeout(()=>e.remove(),1400)},quality(){$('gfx').textContent='Grafis: '+quality()}}
function begin3d(){if(mounted)return;mounted=true;mount($('world'),ui);ui.quality();assets().catch(()=>toast('Karakter 3D gagal dimuat. Muat ulang halaman.'))}
function loop(now){
 requestAnimationFrame(loop)
 // The note lanes are flat, so a phone that never opened the 3D world still draws them.
 if(guest&&state?.g===16&&!mounted)beatFrame(state,now)
 if(!mounted)return
 if(guest){if(mirror&&playing&&state){draw({mode:'match',venue:place3d(game),g:game,state,viewer:Math.max(0,seat),round:0,own:true},now);if(now-lastHud>60){lastHud=now;hud(state)}if(game===14)golfBars(state)}if(state?.g===16)beatFrame(state,now);return}
 if(playing&&!ended&&!paused){
  let dt=Math.max(0,Math.min(.2,(now-stamp)/1000))
  // With the camera, the countdown waits until the player has found a spot. After 15 seconds it starts anyway.
  if(state.t<0&&camLive()&&!cam.ready&&(camHold+=dt)<15){}
  else if(state.t<0){if(game===1){revUp(state,dt,inputs());spend(mine);spend(second);for(const r of remote.values())spend(r.once)}state.t+=dt}
  else if(dt>0){const u=inputs();while(dt>0){const d=Math.min(dt,1/60);step(state,d,u);for(const k in u){const v=u[k];v.swing=null;v.jump=v.goLeft=v.goRight=v.tap=v.s1=v.s2=v.swap=v.dash=false;v.aim=0;v.hits=null}dt-=d;if(state.left<=0)break}spend(mine);spend(second);for(const r of remote.values())spend(r.once);if(state.left<=0)finish()}
 }
 const reelDt=Math.max(0,Math.min(.2,(now-stamp)/1000)),clipRace=screen==='intro'&&reel?.on&&game===1?reel.now:null,race=clipRace?clipRace.s:playing&&!ended&&!paused&&game===1&&screen==='match'&&state?.g===1?state:null;stamp=now
 engines(race?race.p.map((p,i)=>({id:'k'+i,me:clipRace?i===clipRace.hero:!p.bot&&crew(race).includes(i),x:p.x,y:p.y,z:p.z,v:race.t<0?(p.rev||0)*22:Math.abs(p.v),lv:p.lv,air:!p.gr,slide:!!p.sd,boost:p.res>0||p.lv>0})):[])
 soundscape()
 if(playing&&!ended&&!paused&&game===16&&screen==='match')beatSound(state);else if(!(screen==='intro'&&reel?.on&&game===16))songStop()
 if(screen==='match'&&state){draw({mode:'match',venue:place3d(game),g:game,state,viewer:view(),round,shift:game===16?beatShift():0},now);if(game===16)beatFrame(state,now);if(now-lastHud>50){lastHud=now;hud(state)}if(game===14)golfBars(state)}
 else if(screen==='intro'&&reel)playReel(now,reelDt)
 else if(screen==='podium')draw({mode:'podium',venue:place3d(game),g:game,state,rank},now)
 else if(screen==='lobby')draw({mode:'lobby',venue:place3d(game),g:game,people:line(),slots,team:isTeam(game)||duo(game),hop},now)
 else{if(zoom!=null&&reel)warm(reel.now,6);draw({mode:'home',people:line().filter(p=>!p.bot).slice(0,4).concat(cpu.slice(0,2)),spot:screen==='map'?(zoom??(narrow()?picked:'map')):null},now);placePins(now)}
}
setInterval(()=>{if(fresh(game)&&motion.ready){const p=state?.p?.[guest?seat:state.p.findIndex(p=>p.id==='host')],on=playing&&p&&state.g===game;if(game===12){$('dial').style.setProperty('--px',motion.aim[0].toFixed(2));$('dial').style.setProperty('--py',motion.aim[1].toFixed(2))}if(performance.now()-lastDial>900){$('dialText').textContent=on&&game===3&&p.ang!=null?Math.round(p.ang)+'°':'';$('dialSub').textContent={2:'Ayun buat terjang',3:on?'':'Miringkan buat sudut',6:'Ayun buat nendang',9:'Ayun buat nembak',12:''}[game]}}else if(motion.armed){$('ringFill').style.setProperty('--m',motion.meter.toFixed(2));if(performance.now()-lastDial>1300&&motion.ready&&$('dialText').textContent){$('dialText').textContent='';$('dialSub').textContent=game===11?'Lari '+Math.round(motion.run*100)+'%':playing?'':'Coba ayun. Karaktermu di layar ikut loncat.'}else if(motion.ready&&game===11&&!$('dialText').textContent)$('dialSub').textContent='Lari '+Math.round(motion.run*100)+'%'}},50)
/* ---------- Corner tools and boot ---------- */
const soundLook=()=>{$('sound').textContent=audible()?'🔊':'🔇';$('sound').setAttribute('aria-pressed',audible())}
$('sound').onclick=()=>{toggle();soundLook();sound('tap')};soundLook()
$('gfx').onclick=()=>{$('gfx').textContent='Grafis: '+quality('next')}
$('full').onclick=()=>layar?layar.full():document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})
if(!document.documentElement.requestFullscreen)$('full').hidden=true
const invited=location.hash.slice(1).toUpperCase()
if(codeOk(invited)){guest=true;body.dataset.screen='join';body.classList.add('loaded');styleDialog(invited);$('close').hidden=true;modal.addEventListener('cancel',e=>{if(body.dataset.screen==='join')e.preventDefault()});modal.addEventListener('close',()=>{$('close').hidden=false},{once:true})}
else{
 if(location.hash)history.replaceState(null,'',location.pathname+location.search)
 try{art=icons()}catch{}
 buildMap(art);begin3d();show('title');assets().finally(()=>{body.classList.add('loaded');if(screen==='title')prepare('pulau')})
}
requestAnimationFrame(loop)
