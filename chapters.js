(()=>{
 const filters=document.querySelectorAll('.jobswitch button')
 filters.forEach((btn,i)=>btn.onclick=()=>{
  filters.forEach(b=>b.setAttribute('aria-pressed',b===btn))
  document.querySelectorAll('article .row').forEach(a=>{
   const group=a.href.includes('/program-manager/')?1:/\/(driver|trainer)\//.test(a.href)?2:3
   a.hidden=i!==0&&group!==i
  })
 })
 document.querySelectorAll('.copyaddr').forEach(b=>b.onclick=async()=>{
  const address=b.previousElementSibling
  try{await navigator.clipboard.writeText(address.textContent.trim());b.textContent='Copied'}
  catch{getSelection().selectAllChildren(address);b.textContent='Address selected'}
  setTimeout(()=>b.textContent='Copy',2000)
 })
 const viewer=document.querySelector('.viewer')
 if(!viewer)return
 const image=viewer.querySelector('img'),caption=viewer.querySelector('p')
 const links=[...document.querySelectorAll('#part-2 + .tiles a')]
 let current=0,start
 function show(i){
  current=(i+links.length)%links.length
  const a=links[current]
  image.src=a.querySelector('img').src
  caption.textContent=(current+1)+' / '+links.length+' · '+a.textContent.trim()
 }
 links.forEach((a,i)=>a.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey)return
  e.preventDefault();show(i);viewer.showModal()
 })
 viewer.querySelectorAll('div button').forEach((b,i)=>b.onclick=()=>show(current+(i?1:-1)))
 viewer.onkeydown=e=>{if(e.key==='ArrowRight')show(current+1);if(e.key==='ArrowLeft')show(current-1)}
 image.ontouchstart=e=>start=e.touches.length===1?e.touches[0]:null
 image.ontouchend=e=>{
  if(!start)return
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
  if(Math.abs(dx)>Math.max(48,Math.abs(dy)*1.6))show(current+(dx>0?-1:1))
  start=null
 }
})()
