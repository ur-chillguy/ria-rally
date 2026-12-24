const http=require('node:http'),fs=require('node:fs'),{WebSocketServer}=require('ws'),os=require('node:os')
const ip=Object.values(os.networkInterfaces()).flat().find(x=>x.family==='IPv4'&&!x.internal&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(x.address))?.address||'127.0.0.1'
const server=http.createServer((req,res)=>{
 const f=req.url.split('?')[0].slice(1)||'index.html'
 if(!/^kits\/[0-9]{1,3}\.json$/.test(f)&&!['closet.webp','index.html','app.js','style.css','address','village.json','heroes.json','clouds.png','nunito.woff2'].includes(f)){res.writeHead(404);return res.end()}
 if(f==='address')return res.end(ip)
 res.setHeader('Content-Type',({'html':'text/html','css':'text/css','js':'text/javascript','json':'application/json','png':'image/png','woff2':'font/woff2'})[f.split('.').pop()]+';charset=utf-8')
 fs.createReadStream(__dirname+'/docs/'+f).on('error',()=>{res.writeHead(404);res.end()}).pipe(res)
})
const wss=new WebSocketServer({server,maxPayload:65536})
wss.on('connection',(ws,req)=>{
 if(!/^\/play\/[A-Z0-9]{10}$/.test(req.url)||req.headers.origin!=='http://'+req.headers.host)return ws.close()
 ws.room=req.url
 ws.on('message',m=>{for(let other of wss.clients)if(other!==ws&&other.room===ws.room&&other.readyState===1)other.send(m.toString())})
})
server.listen(4173,'0.0.0.0',()=>console.log('Ria Rally LAN • http://'+ip+':4173/'))
