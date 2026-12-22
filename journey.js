const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const menu=q('#toggle'),nav=q('nav')
function setMenu(open){
 nav.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',String(open))
 menu.setAttribute('aria-label',open?'Close navigation':'Open navigation')
 if(open)nav.firstElementChild.focus()
}
menu.onclick=()=>setMenu(!nav.classList.contains('open'))
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menu.focus()}
})
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)})
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))setMenu(false)})
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const panels=all('.chapter,.lead,.showcase'),hero=q('.hero,.banner')
let waiting=false
function render(){
 waiting=false
 const y=scrollY,v=innerHeight,clamp=x=>Math.min(1,Math.max(0,x))
 document.body.classList.toggle('down',y>45)
 document.body.style.setProperty('--read',clamp(y/(document.documentElement.scrollHeight-v)))
 if(reduced.matches)return
 hero?.style.setProperty('--scroll',clamp(y/hero.offsetHeight))
 panels.forEach(el=>{
  const {top,height}=el.getBoundingClientRect()
  if(top>v||top+height<0)return
  el.style.setProperty('--phase',clamp((v-top)/(el.matches('.chapter')?height:v+height)))
  el.style.setProperty('--edge',clamp(top/v))
 })
}
function update(){if(!waiting){waiting=true;requestAnimationFrame(render)}}
addEventListener('scroll',update,{passive:true})
addEventListener('resize',update)
addEventListener('load',update)
reduced.addEventListener('change',update)
render()
if(q('input')){
 const results=all('.school')
 const filter=()=>{
 let count=0
 for(const el of results){el.hidden=!el.textContent.toLowerCase().includes(q('input').value.trim().toLowerCase());if(!el.hidden)count++}
 q('.count').textContent=count+' '+(count===1?'result':'results')
 }
 q('input').oninput=filter
 filter()
}
if(q('#slide')){
const photos=[['hero','Illustration of a student learning in an evening classroom'],[49,'Students participating in a night class'],[38,'Career Cell trainees']]
const slide=document.querySelector("#slide")
let index=0
document.querySelectorAll('.controls button').forEach((b,i)=>b.onclick=()=>{
index=(index+(i?1:2))%3
document.querySelector('.controls i').style.setProperty('--progress', (index+1)*100/3+'%')
if(!matchMedia('(prefers-reduced-motion: reduce)').matches) slide.animate([{opacity:.4},{opacity:1}],{duration:450})
slide.src=photos[index][0]+'.webp'
slide.alt=photos[index][1]
document.querySelector('output').value='0'+(index+1)
})
}
