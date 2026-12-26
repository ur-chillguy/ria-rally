// Phones always play sideways. This page then only holds a frame with the real game inside, turned a quarter
// when the phone itself is upright, so it also works where a website may not lock the rotation (iPhone).
(()=>{
 const run=()=>{const s=document.createElement('script');s.src='app.js?v=ramein11';document.body.append(s)}
 const small=Math.min(screen.width,screen.height)<=600,finger=matchMedia('(pointer:coarse)').matches
 if(window.top!==window||!small||!finger)return run()
 const root=document.documentElement,f=document.createElement('iframe'),probe=document.createElement('div')
 let turn=0,side=90,typing=0,declined=false,ours=false
 root.style.cssText='height:100%;overflow:hidden;overscroll-behavior:none;background:#1a8cea'
 document.body.style.cssText='margin:0;position:fixed;inset:0;overflow:hidden;background:#1a8cea;touch-action:none'
 probe.style.cssText='position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)'
 f.title='Ramein!';f.allow='accelerometer; gyroscope; magnetometer; autoplay; fullscreen; screen-wake-lock; web-share; clipboard-write';f.allowFullscreen=true
 // The query keeps the address different from this page; browsers refuse a page inside itself.
 f.src=location.pathname+'?hp'+location.hash
 const angle=()=>((screen.orientation?.angle??window.orientation??0)+360)%360
 function fit(){
  const W=innerWidth,H=innerHeight,s=getComputedStyle(probe),[t,r,b,l]=['Top','Right','Bottom','Left'].map(k=>parseFloat(s['padding'+k])||0)
  if(W>=H){turn=0;if(angle()%180===90)side=angle()}else turn=typing?0:side
  // Notch and home bar, named from the player's side.
  const [T,R,B,L]=turn===90?[r,b,l,t]:turn===270?[l,t,r,b]:[t,r,b,l],w=(turn?H:W)-L-R,h=turn?W:H
  f.style.cssText='position:absolute;left:0;top:0;border:0;display:block;transform-origin:0 0;width:'+w+'px;height:'+h+'px;transform:'+(turn===90?'translate('+W+'px,'+L+'px) rotate(90deg)':turn===270?'translate(0,'+(H-L)+'px) rotate(-90deg)':'translate('+L+'px,0)')
  const e=f.contentDocument?.documentElement;if(e){e.style.setProperty('--safeT',T+'px');e.style.setProperty('--safeB',B+'px')}
 }
 window.layar={
  get turn(){return turn},
  // Upright while the phone's own keyboard is open, otherwise it would cover the field from the side.
  type(on){clearTimeout(window.layar.t);if(on){typing=1;fit()}else window.layar.t=setTimeout(()=>{typing=0;fit()},260)},
  // Full screen with a locked rotation, where the browser allows it. It must come from a tap.
  async lock(again){
   if(again)declined=false;if(declined||document.fullscreenElement||!root.requestFullscreen)return
   try{ours=true;await root.requestFullscreen({navigationUI:'hide'});await screen.orientation?.lock?.('landscape-primary')}catch{}ours=false;fit()
  },
  full(){if(document.fullscreenElement){declined=true;document.exitFullscreen()}else window.layar.lock(true)}
 }
 document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&!ours)declined=true;fit()})
 for(const e of ['resize','orientationchange'])addEventListener(e,()=>{fit();setTimeout(fit,250)})
 screen.orientation?.addEventListener?.('change',fit);f.addEventListener('load',fit)
 // A new invitation opened in the same tab.
 addEventListener('hashchange',()=>location.reload())
 document.body.replaceChildren(probe,f);fit()
})()
