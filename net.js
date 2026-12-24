import {createClient} from '@supabase/supabase-js'
export const lan=location.protocol==='http:'&&/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname)
export function connect(code,handle,status){
 let ready=false,send,closed=false,shut
 if(lan){
 let ws
 function open(){
 ws=new WebSocket('ws://'+location.host+'/play/'+code)
 ws.onmessage=e=>{try{handle(JSON.parse(e.data))}catch{}}
 ws.onopen=()=>{ready=true;status(true)}
 ws.onclose=()=>{ready=false;status(false);if(!closed)setTimeout(()=>{if(!closed)open()},1500)}
 }
 open();send=m=>ws.send(JSON.stringify(m));shut=()=>ws.close()
 }else{
 const db=createClient('https://yosrdpnrmemvqesjtwdw.supabase.co','sb_publishable_308OCNkXImPwzhOYsTivsw_62V4d6TF',{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},realtime:{params:{eventsPerSecond:15}}})
 const ch=db.channel('riarally-v1-'+code,{config:{broadcast:{self:false,ack:false}}})
 ch.on('broadcast',{event:'play'},e=>handle(e.payload)).subscribe(s=>{ready=s==='SUBSCRIBED';status(ready)})
 send=m=>ch.send({type:'broadcast',event:'play',payload:m})
 shut=()=>db.removeChannel(ch)
 }
 return {send:m=>{if(ready)send(m)},stop:()=>{closed=true;shut()}}
}
