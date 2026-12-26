import {createClient} from '@supabase/supabase-js'
export const lan=/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname)
export function connect(code,handle,status,client,onTaken){
 let ready=false,send,closed=false,shut
 // Codes are short, so a new host asks whether the room is already in use.
 const nonce=Math.random().toString(36).slice(2),born=performance.now(),claim=()=>{if(!client)relay({k:'who',n:nonce})}
 if(lan){
 let ws,stream,opened=false,busy=0,queue=[]
 const url='/play/'+code,again=()=>{ready=false;status(false);if(!closed)setTimeout(()=>{if(!closed)open()},1500)}
 function open(){
  ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+url)
  ws.onmessage=e=>{try{incoming(JSON.parse(e.data))}catch{}}
  ws.onopen=()=>{opened=ready=true;status(true);claim()}
  ws.onclose=()=>{if(opened||closed)again();else plain()}
 }
 // Some phone browsers refuse a WebSocket on a self-made certificate even after the page was allowed.
 // Ordinary requests still work there, so the same messages go over those.
 function plain(){
  stream=new EventSource(url)
  stream.onopen=()=>{ready=true;status(true);claim()}
  stream.onmessage=e=>{try{incoming(JSON.parse(e.data))}catch{}}
  stream.onerror=()=>{stream.close();stream=null;again()}
 }
 function post(){
  if(busy>1||!queue.length)return
  const m=queue.shift();busy++
  fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(m)}).catch(()=>{}).finally(()=>{busy--;post()})
 }
 open()
 send=m=>{
  if(!stream){if(ws.readyState===1)ws.send(JSON.stringify(m));return}
  // Only the newest movement matters. Recent actions are repeated inside it.
  queue=queue.filter(q=>q.k!==m.k);queue.push(m);post()
 }
 shut=()=>{ws.close();stream?.close()}
 }else{
 const db=createClient('https://yosrdpnrmemvqesjtwdw.supabase.co','sb_publishable_308OCNkXImPwzhOYsTivsw_62V4d6TF',{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},realtime:{params:{eventsPerSecond:15}}})
 const ch=db.channel('riarally-v5-'+code,{config:{broadcast:{self:false,ack:false}}})
 ch.on('broadcast',{event:'play'},e=>incoming(e.payload)).subscribe(s=>{ready=s==='SUBSCRIBED';status(ready);if(ready)claim()})
 send=m=>ch.send({type:'broadcast',event:'play',payload:m})
 shut=()=>db.removeChannel(ch)
 }
 const peers=new Map(),heart=new Map()
 const pings=[];let rtt=0,lastFrame=0,serial=0
 const relay=m=>{if(ready)send(m)}
 const direct=p=>p?.channel?.readyState==='open'&&p.pc.connectionState!=='disconnected'
 const write=(p,m)=>{
  if(!direct(p))return false
  try{
   if(m.k==='frame'&&p.channel.bufferedAmount>45000)return true
   p.channel.send(JSON.stringify(m));return true
  }catch{return false}
 }
 function drop(id){const p=peers.get(id);peers.delete(id);p?.pc.close()}
 async function rtc(id,offer){
  if(lan||!window.RTCPeerConnection||closed)return
  drop(id)
  const pc=new RTCPeerConnection({iceServers:[]}),p={pc}
  peers.set(id,p)
  function link(channel){
   p.channel=channel
   channel.onmessage=e=>{try{
    const m=JSON.parse(e.data)
    if(!client&&m.id!==id)return
    if(client?!['frame','pong'].includes(m.k):!['move','ping','hi'].includes(m.k))return
    incoming(m,true)
   }catch{}}
  }
  try{
   if(client){
    pc.ondatachannel=e=>link(e.channel)
    await pc.setRemoteDescription(offer)
   }else link(pc.createDataChannel('play',{ordered:false,maxRetransmits:1}))
   await pc.setLocalDescription(client?await pc.createAnswer():await pc.createOffer())
   if(pc.iceGatheringState!=='complete')await new Promise(done=>{
    pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')done()}
    setTimeout(done,1500)
   })
   if(peers.get(id)===p)relay({k:'rtc',id:client||id,desc:pc.localDescription.toJSON()})
  }catch{if(peers.get(id)===p)drop(id)}
 }
 function incoming(m,fast=false){
  if(!m||typeof m!=='object')return
  if(m.k==='who'||m.k==='taken'){
   if(client)return
   if(m.k==='who'&&m.n!==nonce&&performance.now()-born>1500)relay({k:'taken',n:m.n})
   if(m.k==='taken'&&m.n===nonce)onTaken?.()
   return
  }
  if(m.k==='rtc'){
   if(client&&m.id===client&&m.desc?.type==='offer'&&!direct(peers.get('host')))rtc('host',m.desc)
   if(!client&&m.desc?.type==='answer'){
    let p=peers.get(m.id)
    if(p?.pc.signalingState==='have-local-offer')p.pc.setRemoteDescription(m.desc).catch(()=>{})
   }
   return
  }
  if(m.k==='ping'){
   if(!client&&heart.has(m.id)){
    const pong={k:'pong',id:m.id,at:m.at}
    if(!write(peers.get(m.id),pong))relay(pong)
   }
   return
  }
  if(m.k==='pong'){
   if(client===m.id){let d=performance.now()-m.at;if(d>=0&&d<10000){pings.push(d);if(pings.length>5)pings.shift();rtt=Math.round([...pings].sort((a,b)=>a-b)[pings.length>>1])}}
   return
  }
  if(client&&m.k==='frame'){
   if(m.seq<=lastFrame)return
   lastFrame=m.seq
  }
  handle(m)
 }
 const link=id=>{if(!client&&!heart.has(id)){heart.set(id,{tries:0,at:performance.now()});rtc(id)}}
 const rate=()=>lan||direct(peers.get('host'))
 const route=()=>lan?'LAN':rate()?'Langsung':'Relay'
 const timer=client?setInterval(()=>{
  const ping={k:'ping',at:performance.now(),id:client}
  if(!write(peers.get('host'),ping))relay(ping)
 },1500):setInterval(()=>{
  // Phones that lost the direct link get a few fresh offers before settling on the relay.
  for(const [id,h] of heart)if(!lan&&!direct(peers.get(id))&&h.tries<5&&performance.now()-h.at>5000){h.tries++;h.at=performance.now();rtc(id)}
 },1500)
 return {link,drop:id=>{heart.delete(id);drop(id)},rate,
  rtt:()=>rtt,
  label:()=>route()+(rtt?' · '+rtt+' ms':''),
  fast:()=>lan||heart.size>0&&Array.from(heart.keys()).every(i=>direct(peers.get(i))),
  send(m){
   if(client){if(!write(peers.get('host'),m))relay(m);return}
   if(m.k!=='frame'){relay(m);return}
   m.seq=++serial
   let fallback=lan
   for(const id of heart.keys())if(!write(peers.get(id),m))fallback=true
   if(fallback)relay(m)
  },
  stop(){closed=true;clearInterval(timer);for(const k of peers.keys())drop(k);shut()}
 }
}
