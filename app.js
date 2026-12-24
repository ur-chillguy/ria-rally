import {names,strokes} from './tennis.js'
import {gallery,newLook,savedLook,validLook} from './closet.js'
import {sensor} from './motion.js'
import {ready} from './stage.js'
import {start,step,games,colors,limit} from './game.js'
import {draw,invalidate} from './stage.js'
import {connect,lan} from './net.js'
import {mount,apply} from './wardrobe.js'
import QR from 'qrcode'
const $=s=>document.getElementById(s),rnd=()=>Array.from(crypto.getRandomValues(new Uint8Array(10)),v=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v%32]).join(''),clean=s=>String(s||'').replace(/[^\p{L}\p{N} _-]/gu,'').trim().slice(0,13)||'Tamu'
let guest=false,id=rnd(),net,online=false,code='',game=8,filter=2,preview,state,playing=false,ended=false,mirror=false,padId=-1,latest=0,enabled=true,extra=false,stamp=0,pressed=false,modalKind='',live=false,frame=0,onlyHost=false
const me={id:'host',name:'Kamu',look:savedLook(),wings:false,blade:false},kb2={id:'two',name:'Pemain 2',look:newLook([me.look])},remote=new Map(),keys=new Set(),input={x:0,z:0,a:false},hostInput={},modal=$('modal')
let cpuLook=newLook([me.look,kb2.look])
let localStrike=null,assisted=false
const motion=sensor(shot=>{
 if(!playing||ended||game<6||!state||state.t<0)return
 if(guest){if(padId>=0)net.send({k:'swing',id,g:game,pov:mirror,...shot})}
 else if(enabled)localStrike=shot
 if(game===8&&state.phase==='serve'&&state.server===(guest?padId:0))return 'serve'
},flag=>{assisted=flag})
function syncMotion(){
 motion(game,playing&&!ended,guest?live:touch&&enabled&&playing&&!ended)
}
let helpTimer
function toast(t){$('toast').hidden=false;$('toast').textContent=t;clearTimeout(helpTimer);helpTimer=setTimeout(()=>$('toast').hidden=true,3200)}
function dialog(kind,html){modalKind=kind;$('content').innerHTML=html;if(!modal.open)modal.showModal()}
$('close').onclick=()=>modal.close()
function roster(){return [...(enabled?[me]:[]),...(extra?[kb2]:[]),...Array.from(remote.values(),r=>r.user)]}
let doubles=false,mate=2
const cpuStyles=[]
function court(){
 const a=roster()
 if(a.length>2)doubles=true
 if(a.length>4)return a
 while(a.length<(doubles?4:2)){
  const i=a.length
  if(!cpuStyles[i]||a.some(p=>p.look===cpuStyles[i]))cpuStyles[i]=newLook(a.map(p=>p.look))
  a.push({bot:true,id:'bot'+i,name:['Lumi','Mochi','Kiko','Rio'][i],look:cpuStyles[i]})
 }
 if(doubles)[a[2],a[mate]]=[a[mate],a[2]]
 return a
}
$('singles').onclick=()=>{doubles=false;render()}
$('doubles').onclick=()=>{doubles=true;render()}
$('partner').onclick=()=>{mate=mate%3+1;render()}
$('how').onclick=()=>dialog('guide','<small>POCKET TENNIS</small><h2>Panduan raket</h2><p>Raih 7 poin atau pimpin skor saat 90 detik habis. Servis bergilir setiap poin. Ayun saat giliranmu, atau servis otomatis setelah 5 detik.</p><p><b>Forehand</b> • Ayun dari sisi tangan raket ke tengah. Untuk tangan kanan, ayun ke kiri.</p><p><b>Backhand</b> • Ayun ke arah sebaliknya. Pilih tangan di HP.</p><p><b>Lob ↑</b> • Ayun naik untuk melambungkan bola jauh ke belakang.</p><p><b>Smash ↓</b> • Ayun turun cepat saat bola tinggi. Pakai gerakan pendek dan genggam HP erat.</p><p>Arahkan ayunan serong untuk membidik. Lingkaran kuning menandai pantulan pertama. P1 dan P3 tim biru, P2 dan P4 tim merah.</p><p>Keyboard • WASD + Spasi, Q untuk lob, E untuk smash. P2 memakai panah + Enter, K dan L.</p>')
function players(){
 if(game===8)return court()
 const a=roster();if(a.some(p=>p.look===cpuLook))cpuLook=newLook(a.map(p=>p.look));while(a.length<2)a.push({id:'bot'+a.length,name:['Lumi','Mochi'][a.length],bot:true,look:cpuLook})
 if(a.length%2&&game>=6&&game<=8)a.push({id:'bot3',name:'Kiko',bot:true,look:cpuLook});return a
}
function render(){
 const [name,desc,verb,icon,color]=games[game]
 $('tag').textContent=(game>=6?'SPORTS':'PARTY')+'  /  1–'+limit(game)+' PEMAIN  /  45 DETIK'
 const line=players(),tennis=game===8
 $('formats').hidden=!tennis
 $('home').classList.toggle('court',tennis)
 if(tennis){
  $('tag').textContent='SPORTS  /  7 POIN  /  90 DETIK'
  $('singles').disabled=roster().length>2
  $('singles').setAttribute('aria-pressed',!doubles)
  $('doubles').setAttribute('aria-pressed',doubles)
  $('partner').hidden=!doubles||line.length>4||roster().length<2
  if(doubles)$('partner').textContent='↻ Rekan '+clean(line[0].name)+' · '+clean(line[2].name)+(line[2].bot?' (CPU)':'')
 }
 $('title').textContent=name;$('desc').textContent=desc
 $('people').innerHTML=line.map((p,i)=>'<span class="badge" style="--c:'+colors[tennis?i%2:i]+'">'+(tennis?'P'+(i+1)+' ':'')+clean(p.name)+(p.bot?' · CPU':'')+'</span>').join('')
 $('play').textContent=roster().length>1?'Mulai ronde →':'Main sekarang →'
 $('play').disabled=!roster().length||roster().length>limit(game)
 if(roster().length>limit(game))$('play').textContent='Pilih game 8 pemain'
 $('scores').classList.toggle('packed',players().length>4)
 $('add').textContent=extra?'Lepas P2':'+ Pemain 2';$('add').disabled=!extra&&roster().length>=8
 $('help').textContent=enabled?'P1 · WASD + Spasi'+(extra?'   /   P2 · Panah + Enter':'  •  HP lewat Main bareng'):'Layar host • kontrol lewat HP'
 $('grid').replaceChildren()
 games.forEach(([n,,,emoji,c],i)=>{
 if(filter===1&&i>=6||filter===2&&i<6)return
 let el=document.createElement('button');el.className='tile'+(i===game?' active':'');el.style.setProperty('--c','#'+c);el.innerHTML='<b>'+String(i+1).padStart(2,'0')+'</b><span>'+emoji+'</span>'+n+'<em>'+limit(i)+'P</em>'
 el.onclick=()=>{game=i;render();};$('grid').append(el)
 })
 syncMotion();$('grid').querySelector('.active')?.scrollIntoView({block:'nearest'})
 preview=start(game,players());preview.p.forEach((p,i)=>{p.angle=Math.PI;p.x=(i-(preview.p.length-1)/2)*2.5;p.z=2})
 if(game===1)preview.o=[{type:'bar',x:3,z:-1},{type:'bar',x:-2,z:-3}]
 if(game===3)preview.o=[{type:'mob',x:-4,z:0},{type:'mob',x:3,z:-2}]
}
Array.from($('filters').children).forEach((b,i)=>b.onclick=()=>{filter=i;for(let el of $('filters').children)el.classList.toggle('on',el===b);if(i===1&&game>=6)game=0;if(i===2&&game<6)game=6;render()})
$('add').onclick=()=>{extra=!extra;render()}
function styleDialog(join=''){
 dialog('style','<h2>'+(join?'Gabung room':'Ganti gaya')+'</h2><label>Nama pemain<input id="nick" maxlength="13"></label><section id="closet"></section><div class="row"><label><input type="checkbox" id="wing"> Sayap</label><label><input type="checkbox" id="sword"> Pedang</label></div><br><div id="local"></div><button class="go" id="save">'+(join?'Masuk →':'Pakai gaya')+'</button>')
 const saveLook=gallery($('closet'),me.look)
 $('nick').value=join?'Tamu '+id.slice(0,2):me.name;$('wing').checked=me.wings;$('sword').checked=me.blade
 if(!join)mount()
 $('save').onclick=async()=>{
 Object.assign(me,{name:clean($('nick').value),look:saveLook(),wings:$('wing').checked,blade:$('sword').checked})
 if(!join){try{await apply()}catch{toast('Model tidak bisa dipasang. Coba set lain.');return}}
 modal.close();invalidate()
 if(join)enter(join,true);else render()
 }
}
$('outfit').onclick=()=>styleDialog()
function status(ok){online=ok;$('network').textContent=ok?(lan?'● LAN':'● Online'):'○ Menghubungkan…';if($('linkState'))$('linkState').textContent=$('network').textContent}
function enter(c,isGuest){
 code=c;guest=isGuest;status(false)
 if(guest){$('home').hidden=true;document.body.classList.add('guest');syncMotion();$('pad').hidden=false;$('room').textContent='Keluar';$('room').onclick=()=>location.assign(location.href.split('#')[0]+'#exit');$('padInfo').textContent='Mencari host…';latest=Date.now()}
 net=connect(c,receive,status,guest?id:null)
}
addEventListener('hashchange',()=>location.reload())
async function room(){
 if(!net)enter(rnd(),false)
 let url=new URL(location.href);url.hash=code
 if(lan&&['localhost','127.0.0.1'].includes(url.hostname))url.hostname=await (await fetch('address')).text()
 dialog('room','<h2>Main bareng</h2><div id="linkState" class="hint"></div><p>Scan pakai HP '+(lan?'di Wi-Fi yang sama':'atau kirim link ke teman')+'. Room aktif selama tab host terbuka.</p><canvas id="qr"></canvas><div class="code">'+code+'</div><div class="row"><button id="copy">Salin link</button><button id="done">Ke lobi</button></div><p id="num"></p><label><input id="tv" type="checkbox"> Layar saja, semua pemain pakai HP</label><hr><label>Gabung room lain<input id="joinCode" placeholder="Kode 10 karakter" maxlength="12"></label><button id="join">Gabung</button>')
 $('linkState').textContent=$('network').textContent
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(url.href);$('copy').textContent='Tersalin ✓'}catch{prompt('Link room',url.href)}}
 $('tv').checked=!enabled;$('tv').onchange=()=>{if(enabled){enabled=false;extra=false}else if(remote.size<8)enabled=true;$('tv').checked=!enabled;render()}
 $('done').onclick=()=>modal.close()
 $('join').onclick=()=>{let c=$('joinCode').value.replace(/\s/g,'').toUpperCase();if(/^[A-Z2-9]{10}$/.test(c)&&c!==code)location.hash=c;else $('num').textContent='Cek kembali kode room.'}
 await QR.toCanvas($('qr'),url.href,{width:178,margin:2})
}
$('room').onclick=room
let shownPad=-1
function tennisCue(s,i){
 if(s.t<0)return s.doubles?'Ganda 2v2':'Tunggal 1v1'
 if(s.phase==='point')return 'Poin tim '+(s.winner?'merah':'biru')
 if(s.phase==='serve'||s.phase==='toss')return (i===s.server?'Giliranmu • Ayun untuk servis':'Servis P'+(s.server+1)+' · '+clean(s.p[s.server].name))
 if(s.smashFor===i)return 'SMASH ↓'
 if(s.lastHit&&s.t-s.lastHit.time<.95)return 'P'+(s.lastHit.i+1)+' · '+names[s.lastHit.kind]
 return 'Rally '+s.ball.rally
}
function receive(m){
 if(!m||typeof m!=='object')return
 if(guest){
 if(m.k==='deny'&&m.id===id){$('padInfo').textContent='Room penuh atau ronde sedang berlangsung.';return}
 if(m.k!=='frame'||!games[m.g]||!Array.isArray(m.users))return
 latest=Date.now();padId=m.users.findIndex(a=>a.id===id)
 if(padId<0){live=false;return}
 const changed=padId!==shownPad||playing!==m.playing||game!==m.g||ended!==m.end||!live
 shownPad=padId;game=m.g;playing=m.playing;ended=m.end;state=m.s||null
 if(changed||!live){
 live=true;syncMotion();$('fire').textContent=games[game][2]
 $('padInfo').innerHTML='<h2>'+games[game][0]+'</h2><span class="badge" style="--c:'+colors[game===8?padId%2:padId]+'">'+clean(me.name)+' · P'+(padId+1)+'</span><p>'+games[game][1]+'</p><div id="stat"></div><div id="route"></div>'
 }
 if($('route'))$('route').textContent=net.label();if($('stat'))$('stat').textContent=ended?'Ronde selesai · '+result(state):playing?'Skor '+Math.floor(state.p[padId]?.score||0)+'  •  '+Math.ceil(state.left)+' detik':'Terhubung • tunggu host mulai'
 if(game===8&&playing&&!ended&&state){
  $('stat').textContent=tennisCue(state,padId)+'  ·  '+state.team.join('–')
  $('fire').textContent=state.phase==='serve'&&state.server===padId?'Servis':state.smashFor===padId?'Smash':'Pukul'
 }
 $('match').hidden=!(mirror&&playing);return
 }
 if(!/^[A-Z2-9]{10}$/.test(m.id))return
 let rec=remote.get(m.id)
 if(!rec&&m.k==='hi'){
 if(playing||roster().length>=8){net.send({k:'deny',id:m.id});return}
 rec={user:{id:m.id,name:clean(m.name),look:validLook(m.look)?m.look:0,wings:!!m.wings,blade:!!m.blade},u:{},at:Date.now()};remote.set(m.id,rec);net.link(m.id);lastBeat=0;render()
 }
 if(!rec)return
 rec.at=Date.now()
 if(m.k==='swing'&&playing&&!ended&&game===m.g&&game>=6&&state.t>=0&&Number.isFinite(m.power)&&Number.isFinite(m.curve)&&rec.at-(rec.lastSwing||0)>210){
 rec.u.swing={stroke:strokes.includes(m.stroke)?m.stroke:null,pov:m.pov===true,left:m.left===true,power:Math.min(1,Math.max(0,m.power)),curve:Math.min(1,Math.max(-1,m.curve))};rec.lastSwing=rec.at
 }
 if(m.k==='move'){if(m.seq<=rec.seq)return;rec.seq=m.seq;let v=n=>Number.isFinite(n)?Math.min(1,Math.max(-1,n)):0;rec.u={pov:m.pov===true,left:m.left===true,assist:m.assist===true,swing:rec.u.swing,x:v(m.x),z:v(m.z),a:!!m.a||rec.u.a&&rec.tap};rec.tap=!!m.a}
}
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0&&innerWidth<=900
function touchHost(show){
 if(!touch||guest)return
 const active=show&&enabled
 document.body.classList.toggle('mirror',active)
 document.body.classList.toggle('solo',active)
 $('pad').hidden=!active;$('view').hidden=true;$('fire').textContent=games[game][2]
 input.x=input.z=0;input.a=pressed=false
}
let lastPacket='',lastSend=0,lastBeat=0,moveSeq=0
setInterval(()=>{
 if(!net)return
 const now=Date.now()
 if(guest){
 if(now-latest>6000){live=false;padId=-1;syncMotion();$('padInfo').textContent='Belum dapat sinyal host. Cek kode dan koneksi.'}
 if(padId<0){if(now-lastBeat>1200){lastBeat=now;net.send({...me,id,k:'hi'})}return}
 const m={k:'move',id,pov:mirror,left:$('hand').value==='L',assist:assisted,x:input.x||Number(keys.has('KeyD'))-Number(keys.has('KeyA')),z:input.z||Number(keys.has('KeyS'))-Number(keys.has('KeyW')),a:input.a||pressed||keys.has('Space')},str=JSON.stringify(m)
 if((str!==lastPacket&&now-lastSend>=(net.rate()?16:92))||now-lastSend>(playing?450:2000)){net.send({...m,seq:++moveSeq});lastSend=now;pressed=false;lastPacket=str}
 return
 }
 if($('num')&&now-lastBeat>600)$('num').textContent=remote.size+' HP tersambung • '+Array.from(remote.values(),a=>a.user.name).join(', ')
 for(let [k,r] of remote)if(now-r.at>9000&&!playing){remote.delete(k);net.drop(k);render()}
 if(!remote.size||now-lastBeat<(playing&&!ended?(net.fast()?32:115):740))return
 lastBeat=now
 let m={k:'frame',users:playing?state.p.map(({id})=>({id})):game===8?players():roster(),g:game,playing,end:ended,s:playing?state:null}
 net.send(JSON.parse(JSON.stringify(m,(k,v)=>typeof v==='number'?Math.round(v*100)/100:v)))
},12)
function padControl(el,fn,end){
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);fn(e)}
 el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))fn(e)}
 el.onlostpointercapture=end;el.oncontextmenu=e=>e.preventDefault()
}
padControl($('stick'),e=>{let box=$('stick').getBoundingClientRect(),x=e.clientX-box.left-box.width/2,z=e.clientY-box.top-box.height/2,k=Math.max(box.width*.31,Math.hypot(x,z));input.x=Math.round(x/k*20)/20;input.z=Math.round(z/k*20)/20;$('stick').firstChild.style.transform='translate('+input.x*57+'%,'+input.z*57+'%)'},()=>{input.x=input.z=0;$('stick').firstChild.style.transform=''})
padControl($('fire'),()=>input.a=pressed=true,()=>input.a=false)
$('view').onclick=()=>{mirror=!mirror;document.body.classList.toggle('mirror',mirror);$('view').textContent=mirror?'Kontrol saja':'Lihat arena';$('match').hidden=!(mirror&&playing);if(!playing)toast(mirror?'Arena otomatis muncul saat mulai':'Mode controller')}
addEventListener('keydown',e=>{if(modal.open)return;keys.add(e.code);if(e.code==='Space'&&playing)pressed=true;if(playing&&['Space','Enter','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault()})
addEventListener('keyup',e=>keys.delete(e.code))
onblur=()=>{keys.clear();input.a=false;input.x=input.z=0}
function play(){
 if(!roster().length||roster().length>limit(game))return
 touchHost(true);modal.close();state=start(game,players());state.t=-3;ended=false;playing=true;syncMotion();localStrike=null;keys.clear();$('match').hidden=false;$('home').hidden=true;stamp=performance.now()
}
$('play').onclick=play
$('exit').onclick=()=>{cpuStyles.length=0;cpuLook=newLook([...roster().map(p=>p.look),cpuLook]);touchHost(false);modal.close();playing=ended=false;$('match').hidden=true;$('home').hidden=false;render()}
$('expand').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
function result(s){
 if(!s)return ''
 if(s.g===5)return 'Tim • '+s.p.reduce((v,p)=>v+p.score/5,0)+' pesanan'
 if(s.g>=6&&s.g<=8)return s.team[0]===s.team[1]?'Seri!':s.team[0]>s.team[1]?'Tim biru menang!':'Tim merah menang!'
 let best=Math.max(...s.p.map(p=>Math.floor(p.score))),w=s.p.filter(p=>Math.floor(p.score)===best)
 return w.length>1?'Seri!':clean(w[0].name)+' menang!'
}
function finish(){
 ended=true;syncMotion()
 dialog('finish','<small>HASIL RONDE</small><h2>'+result(state)+'</h2>'+[...state.p].sort((a,b)=>b.score-a.score).map(p=>'<p><b>'+clean(p.name)+'</b> · '+Math.floor(p.score)+' poin</p>').join('')+'<div class="row"><button id="lobby">Pilih game</button><button id="again" class="go">Main lagi</button></div>')
 $('again').onclick=play;$('lobby').onclick=()=>$('exit').click()
}
function hud(s){
 $('scores').classList.toggle('packed',s.p.length>4)
 let g=s.g
 $('scores').innerHTML=s.p.map(p=>'<span class="badge" style="--c:'+colors[g>=6&&g<=8?p.i%2:p.i]+'">'+'P'+(p.i+1)+' '+clean(p.name).slice(0,s.p.length>4?6:9)+' '+Math.floor(p.score)+(p.action>0&&p.motion?' · '+Math.round(p.power*100)+'%':'')+(g===3?' ♥'+p.hp:'')+'</span>').join('')
 const sec=Math.ceil(s.left)
 $('time').textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')
 $('count').textContent=s.t<0?Math.ceil(-s.t):ended?result(s):''
 $('keys').textContent=(enabled?'WASD + Spasi '+(extra?'• Panah + Enter ':''):'HP ')+'· '+games[g][2]
 const hit=s.lastHit,side=guest&&padId%2?-1:1
 $('match').classList.toggle('tennis',g===8)
 $('rally').hidden=g!==8||s.t<0
 if(g===8){
  const a=hit?.aim*side
  $('scores').innerHTML=[0,1].map(k=>'<span class="badge" style="--c:'+colors[k]+'">'+s.p.filter(p=>p.i%2===k).map(p=>'P'+(p.i+1)).join(' + ')+'  ·  '+s.team[k]+'</span>').join('')
  $('rally').textContent=s.phase==='rally'&&hit&&s.t-hit.time<1.35?'P'+(hit.i+1)+' '+names[hit.kind]+' '+(a<-.12?'←':a>.12?'→':'•')+' '+Math.round(hit.power*100)+'%':s.phase==='rally'?'RALLY  '+s.ball.rally:(s.doubles?'2v2':'1v1')+'  •  7 POIN'
  $('keys').textContent=enabled?'Spasi · Pukul   Q · Lob   E · Smash':'↔ Pukul   ↑ Lob   ↓ Smash'
  if(!guest&&touch)$('fire').textContent=s.phase==='serve'&&!s.server?'Servis':s.smashFor===0?'Smash':'Pukul'
 }
 $('mission').textContent=g===8?(s.t<0?'Servis pertama • P1':s.phase==='rally'?(s.smashFor>=0?'P'+(s.smashFor+1)+'  ·  SMASH ↓':''):s.phase==='serve'?'P'+(s.server+1)+' '+clean(s.p[s.server].name)+'  •  Ayun untuk servis  '+Math.ceil(5-s.wait):tennisCue(s,guest?padId:-1)):g===2?'💣 '+clean(s.p[s.bomb].name)+' · '+s.fuse.toFixed(1):g===5?'Pesanan '+['🍅 Merah','🌽 Kuning','🥬 Hijau'][s.order]+' → Kompor → Meja':s.t<4?games[g][1]:games[g][0]
}
let lastHud=0,prev=0
function loop(now){
 requestAnimationFrame(loop)
 if(!playing){if(guest||now-prev<45||(!started&&modal.open&&location.hash))return;start3d();prev=now;preview.t=now/1000;draw(preview,$('preview'),false);return}
 if(!state||guest&&!mirror)return
 if(!guest&&!ended){
 let dt=Math.max(0,Math.min(.24,(now-stamp)/1000));stamp=now
 const k=v=>+keys.has(v)
 hostInput.host={left:$('hand').value==='L',assist:assisted,swing:localStrike,x:input.x||k('KeyD')-k('KeyA'),z:input.z||k('KeyS')-k('KeyW'),stroke:k('KeyQ')?'lob':k('KeyE')?'smash':null,a:k('Space')||input.a||pressed||game===8&&(k('KeyQ')||k('KeyE'))}
 hostInput.two={x:k('ArrowRight')-k('ArrowLeft'),z:k('ArrowDown')-k('ArrowUp'),stroke:k('KeyK')?'lob':k('KeyL')?'smash':null,a:k('Enter')||game===8&&(k('KeyK')||k('KeyL'))}
 for(let [id,r] of remote)hostInput[id]=Date.now()-r.at>850?{}:r.u
 if(state.t<0)state.t+=dt
 else{while(dt>0){let d=Math.min(dt,1/60);step(state,d,hostInput);dt-=d}if(state.left<=0)finish()}
 localStrike=null;pressed=false;for(let r of remote.values())r.tap=false
 }
 start3d();draw(state,$('stage'),true,guest?padId:0)
 if(now-lastHud>50){lastHud=now;hud(state)}
}
$('direct').onclick=()=>{dialog('join','<h2>Gabung room</h2><input id="directCode" maxlength="10" placeholder="Kode 10 karakter"><button class="go" id="directGo">Lanjut →</button>');$('directGo').onclick=()=>{let c=$('directCode').value.trim().toUpperCase();if(/^[A-Z2-9]{10}$/.test(c)&&c!==code)location.hash=c;else $('directCode').placeholder='Kode tidak valid'}}
let started=false
function start3d(){if(started)return;started=true;ready().then(()=>document.body.classList.add('loaded')).catch(()=>toast('Aset 3D belum termuat. Muat ulang halaman.'))}
render();requestAnimationFrame(loop)
if(/^#[A-Z2-9]{10}$/.test(location.hash))styleDialog(location.hash.slice(1))
