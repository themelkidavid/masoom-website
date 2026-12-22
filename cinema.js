(()=>{
 const get=s=>document.querySelector(s),seq=get('.sequence'),article=get('article')
 if(!article)return
 const guide=get('dialog'),open=get('.compass')
 open.onclick=()=>guide.showModal()
 guide.addEventListener('click',e=>{
   if(e.target.closest('a'))guide.close()
   if(e.target===guide&&e.clientY<guide.getBoundingClientRect().top)guide.close()
 })
 const simple=matchMedia('(prefers-reduced-motion:reduce),(max-height:540px)')
 let queued=false,active=-1,auto=false,last=0,pos=0
 const play=get('.play'),buttons=[...document.querySelectorAll('.beat')],layers=document.querySelectorAll('.images img'),beats=document.querySelectorAll('.beats>div')
 const clamp=x=>Math.max(0,Math.min(x,1))
 function stop(){
  if(!auto)return
  auto=false;play.textContent='▶';play.setAttribute('aria-label','Play chapters')
 }
 function draw(x){
  const step=Math.round(x)
  if(active!==step){
   active=step
   const counter=get('.counter')
   if(counter)counter.textContent='0'+(step+1)+' / 03'
   seq.querySelectorAll('.act').forEach((link,i)=>link.hidden=i!==step)
   beats.forEach((el,i)=>{
    el.style.visibility=i===step?'visible':'hidden'
    buttons[i].setAttribute('aria-pressed',i===step)
    if(i===step&&!simple.matches&&scrollY>0)el.animate([{transform:'translateY(14px)'},{transform:'none',opacity:1}],{duration:320})
   })
  }
  layers.forEach((img,i)=>{
   const d=x-i,t=clamp((d+.72)/.44)
   img.style.opacity=i?t*t*(3-2*t):1
   img.style.transform=simple.matches?'none':'scale('+(1.1+.085*Math.max(-1,Math.min(1,d)))+')'
   buttons[i].style.setProperty('--fill',100*clamp(d+.55)+'%')
  })
  seq.style.setProperty('--p',x/2)
  seq.style.setProperty('--arc',(x-1)**2)
  seq.style.setProperty('--rise',clamp((x-.4)*7)+clamp((x-1.1)*7)+clamp((x-1.7)*7))
 }
 function frame(time){
  queued=false
  document.body.classList.toggle('reading',article.getBoundingClientRect().top<130&&get('footer').getBoundingClientRect().top>innerHeight*.82)
  if(!seq)return
  if(simple.matches){stop();draw(Math.max(0,active));return}
  const span=seq.offsetHeight-get('.screen').offsetHeight
  if(auto){
   pos+=Math.min(time-last,60)/17000;last=time
   scrollTo({top:seq.offsetTop+clamp(pos)*span,behavior:'instant'})
   if(pos>=1)stop();else schedule()
  }
  draw(clamp((scrollY-seq.offsetTop)/span)*2)
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(frame)}}
 if(seq){
  buttons.forEach((b,i)=>b.onclick=()=>{
   stop()
   if(simple.matches)draw(i)
   else scrollTo({top:seq.offsetTop+(seq.offsetHeight-get('.screen').offsetHeight)*i/2,behavior:'smooth'})
  })
  // Horizontal gestures change chapters. Vertical swipes and pinch zoom stay native.
  let start
  seq.addEventListener('touchstart',e=>{
   start=e.touches.length===1&&!e.target.closest('button,a:not(.print)')?e.touches[0]:null
  },{passive:true})
  seq.addEventListener('touchcancel',()=>start=null)
  seq.addEventListener('touchend',e=>{
   if(!start)return
   const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY
   start=null
   if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.6)buttons[active+(dx<0?1:-1)]?.click()
  },{passive:true})
  buttons.forEach((b,i)=>b.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return
   e.preventDefault()
   const target=buttons[i+(e.key==='ArrowLeft'?-1:1)]
   target?.focus({preventScroll:true})
   target?.click()
  }))
  play.onclick=()=>{
   if(auto)return stop()
   pos=clamp((scrollY-seq.offsetTop)/(seq.offsetHeight-get('.screen').offsetHeight))
   if(pos>.98)pos=0
   auto=true;last=performance.now();play.textContent='Ⅱ';play.setAttribute('aria-label','Pause chapters');schedule()
  }
  for(const ev of ['wheel','pointerdown','touchstart','keydown'])addEventListener(ev,e=>{if(!play.contains(e.target)||e.key==='Escape')stop()},{passive:true})
  document.addEventListener('visibilitychange',stop)
 }
 simple.addEventListener('change',schedule)
 for(const ev of ['scroll','resize','load'])addEventListener(ev,schedule,{passive:true})
 schedule()
})()
