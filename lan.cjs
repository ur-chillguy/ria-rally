// Local server. HTTP for the big screen, HTTPS for phones because browsers only expose motion sensors on secure pages.
const http=require('node:http'),https=require('node:https'),fs=require('node:fs'),path=require('node:path'),{WebSocketServer}=require('ws'),os=require('node:os')
const isPrivate=a=>/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a)
// Prefer the Wi-Fi or Ethernet address over virtual adapters.
const nets=Object.entries(os.networkInterfaces()).flatMap(([name,l])=>l.map(x=>({name,...x}))).filter(x=>x.family==='IPv4'&&!x.internal&&isPrivate(x.address)).sort((a,b)=>/virtual|vethernet|wsl|docker|vmware|vbox|tailscale/i.test(a.name)-/virtual|vethernet|wsl|docker|vmware|vbox|tailscale/i.test(b.name))
const ip=nets[0]?.address||'127.0.0.1',PORT=+process.env.PORT||4173,SAFE=PORT+1
const kinds={html:'text/html',css:'text/css',js:'text/javascript',json:'application/json',png:'image/png',webp:'image/webp',woff2:'font/woff2',txt:'text/plain',wasm:'application/wasm',data:'application/octet-stream',tflite:'application/octet-stream',binarypb:'application/octet-stream'}
const root=path.join(__dirname,'docs'),files=new Set([...fs.readdirSync(root).filter(f=>f.split('.').pop() in kinds),...['kits','kamera'].flatMap(d=>fs.readdirSync(path.join(root,d)).map(f=>d+'/'+f))])
const room=/^\/play\/[A-Z]{4}$/,streams=new Set()
const own=req=>{try{return new URL(req.headers.origin).host===req.headers.host}catch{return false}}
function spread(from,name,text){
 for(const o of wss.clients)if(o!==from&&o.room===name&&o.readyState===1&&!(o.bufferedAmount>65536))o.send(text)
 for(const s of streams)if(s.room===name&&!(s.res.writableLength>65536))s.res.write('data: '+text+'\n\n')
}
// The same room over plain requests, for browsers that refuse the WebSocket.
function plain(req,res){
 if(req.method==='GET'){
  const s={room:req.url,res};req.socket.setNoDelay(true);streams.add(s);res.on('close',()=>streams.delete(s))
  res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-store'});return res.write(': ok\n\n')
 }
 if(req.method!=='POST'||!own(req)){res.writeHead(403);return res.end()}
 let text='';req.setEncoding('utf8').on('data',d=>{text+=d;if(text.length>65536)req.destroy()}).on('end',()=>{
  try{text=JSON.stringify(JSON.parse(text))}catch{res.writeHead(400);return res.end()}
  spread(null,req.url,text);res.writeHead(204);res.end()
 })
}
function page(req,res){
 if(room.test(req.url))return plain(req,res)
 const f=req.url.split('?')[0].slice(1)||'index.html'
 if(f==='address')return res.end('https://'+ip+':'+SAFE)
 // Files kept only on this computer. Players' phones get the notes; the recording itself never leaves the machine.
 if(/^lokal\/lagu(\.json|-[012]\.data)$/.test(f)&&fs.existsSync(path.join(__dirname,f))){
  if(f.endsWith('.data')&&!/^(::1|(::ffff:)?127\.0\.0\.1)$/.test(req.socket.remoteAddress)){res.writeHead(403);return res.end()}
  res.setHeader('Content-Type',kinds[f.split('.').pop()]);res.setHeader('Cache-Control','no-cache');return fs.createReadStream(path.join(__dirname,f)).pipe(res)
 }
 if(!files.has(f)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',kinds[f.split('.').pop()]+(/html|css|js|json|txt/.test(f)?';charset=utf-8':''));res.setHeader('Cache-Control','no-cache')
 fs.createReadStream(path.join(root,f)).on('error',()=>{res.writeHead(404);res.end()}).pipe(res)
}
const wss=new WebSocketServer({noServer:true,maxPayload:65536,perMessageDeflate:false})
wss.on('connection',(ws,req)=>{
 ws.room=req.url;req.socket.setNoDelay(true)
 ws.on('message',m=>spread(ws,ws.room,m.toString()))
 ws.on('error',()=>{})
})
function upgrade(req,socket,head){
 if(!room.test(req.url)||!own(req))return socket.destroy()
 wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws,req))
}
// The certificate is made on this computer and kept out of git. It only identifies this address.
async function certificate(){
 const store=path.join(__dirname,'.lan-cert.json')
 try{const c=JSON.parse(fs.readFileSync(store));if(c.ip===ip&&c.until>Date.now()+864e5)return c}catch{}
 const m=await import('selfsigned'),make=m.generate||m.default.generate,until=Date.now()+300*864e5
 const c=await make([{name:'commonName',value:'Ramein LAN'}],{keySize:2048,algorithm:'sha256',notAfterDate:new Date(until),extensions:[{name:'basicConstraints',cA:false},{name:'subjectAltName',altNames:[{type:7,ip},{type:7,ip:'127.0.0.1'},{type:2,value:'localhost'}]}]})
 const out={ip,until,key:c.private,cert:c.cert};fs.writeFileSync(store,JSON.stringify(out),{mode:0o600});return out
}
(async()=>{
 const {key,cert}=await certificate()
 const a=http.createServer(page).on('upgrade',upgrade),b=https.createServer({key,cert},page).on('upgrade',upgrade)
 const busy=e=>{console.log(e.code==='EADDRINUSE'?'Port '+e.port+' sedang dipakai. Tutup jendela Ramein yang lain dulu.':e.message);process.exit(1)}
 a.on('error',busy);b.on('error',busy)
 b.listen(SAFE,'0.0.0.0',()=>a.listen(PORT,'0.0.0.0',()=>console.log('\n  Ramein! siap dimainkan\n\n  Layar utama : http://localhost:'+PORT+'\n  HP pemain   : scan QR di layar room (https://'+ip+':'+SAFE+')\n\n  HP akan memperingatkan sertifikat buatan sendiri. Pilih Lanjutan lalu Lanjutkan.\n  Tutup jendela ini untuk berhenti.\n')))
})()
