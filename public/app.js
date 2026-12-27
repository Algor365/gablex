const $=s=>document.querySelector(s)
const games=['Zelda','Super Mario','Bloodborne','Donkey Kong','Bayonetta']
const titles=['The Legend<br>of Zelda','Dois players.<br>Uma comunidade.','Bloodborne','Donkey Kong','Bayonetta']
const desc=['Tears of the Kingdom','A gente é o Gabriel e o Alex, a dupla do Gablex! Nas lives, jogamos e batemos papo com vocês. Quando zeramos um jogo, contamos o que achamos. E o próximo? Você ajuda a escolher!','Uma noite em Yharnam','Caos na selva','Combos e magia']
let n=0
function show(i){
 n=i%5
 document.querySelector('.hero').classList.toggle('intro',n===1)
 $(".hero").classList.toggle('hunt-slide',n===2)
 const art=n===1?'dupla.png':n+'.jpg'
 $('#portrait').srcset=n?art:'mobile.jpg'
 $('#cover').src=art
 $('#cover').alt=n===1?'Gabriel e Alex com bonés verde e vermelho segurando um bolo estrelado':games[n]
 $('h1').innerHTML=titles[n]
 $('#sub').textContent=desc[n]
 $('.dots').innerHTML=games.map((g,j)=>'<button aria-label="'+g+'" class="'+(j===n?'on':'')+'" onclick="show('+j+')"></button>').join('')
}
show(1)
let start
$('.hero').ontouchstart=e=>start=e.touches[0].clientX
$('.hero').ontouchend=e=>{let d=start-e.changedTouches[0].clientX;if(Math.abs(d)>60)show(n+(d>0?1:4))}
const clips=[
 ['Mario • GameCube','Curiosidades','HPWUDlv76B0'],
 ['Bayonetta','Cabelo','DumFGdHtI0c'],
 ['Fatal Frame 2','Sustinho','r6_NdUot8gw'],
 ['Splatoon Raiders','KLB','rLSYdFURL2I'],
 ['Unboxing','Presente do Agnaldo','nluNvG3OzgY'],
 ['Gablex','Barata voadora','Kb3MdM5-2-I'],
 ['GTA 6','Vem jogar com a gente!','9uup5iPNod0']
]
for(const [game,title,id] of clips){
 $('.grid').innerHTML+=`<a class="clip" aria-haspopup="dialog" href="https://www.youtube.com/shorts/${id}" target="_blank" rel="noopener"><div class="thumb"><img alt="" src="${id}.jpg"><span>▶ Short</span></div><small>${game}</small><b>${title}</b></a>`
}
const shorts=$('#shorts')
const player=$('#short-player')
shorts.onclick=event=>{
 const clip=event.target.closest('.clip')
 if(!clip || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return
 event.preventDefault()
 const frame=document.createElement('iframe')
 frame.title=$('#short-title').textContent=clip.querySelector('b').textContent
 frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
 frame.referrerPolicy='strict-origin-when-cross-origin'
 frame.src='https://www.youtube-nocookie.com/embed/'+clip.pathname.split('/').pop()+'?autoplay=1&playsinline=1'
 player.append(frame)
 player.showModal()
}
player.querySelector('button').onclick=()=>player.close()
player.onclick=event=>{if(event.target===player)player.close()}
player.onclose=()=>player.querySelector('iframe')?.remove()
function updateShorts(){
 const visible=matchMedia('(max-width:800px)').matches?2:4
 Array.from(shorts.children).forEach((card,i)=>card.inert=i>=visible)
}
updateShorts()
matchMedia('(max-width:800px)').addEventListener('change',updateShorts)
function moveShort(backward){
 if(shorts.getAnimations().length)return
 const first=shorts.firstElementChild
 const step=first.nextElementSibling.offsetLeft-first.offsetLeft
 if(backward)shorts.prepend(shorts.lastElementChild)
 const finish=()=>{
  if(!backward)shorts.append(first)
  updateShorts()
  $('.short-status').textContent=shorts.firstElementChild.querySelector('b').textContent
 }
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return finish()
 shorts.animate([{transform:'translateX(0)'},{transform:'translateX(-'+step+'px)'}],
  {duration:270,easing:'ease-out',direction:backward?'reverse':'normal'}).onfinish=finish
}
$('.prev-short').onclick=()=>moveShort(true)
$('.next-short').onclick=()=>moveShort(false)
let busy=false
async function vote(i){
 if(busy)return
 busy=true
 try{
 const demo=location.hostname.endsWith('.github.io')
 let counts,mine
 if(demo){
   if(i!==undefined)localStorage.setItem('gablex:demo',String(i))
   const saved=localStorage.getItem('gablex:demo')
   mine=saved===null?null:Number(saved)
   counts=games.map((_,j)=>Number(j===mine))
 }else{
   const r=await fetch('/votos',i===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:String(i)})
   if(!r.ok)throw Error()
   ;[counts,mine]=await r.json()
 }
 const total=counts.reduce((a,b)=>a+b)
 $('#status').textContent=demo?'Demonstração • Escolha salva apenas neste navegador':total+(total===1?' voto':' votos')+(mine===null?' • Escolha um jogo':' • Seu voto em '+games[mine]+'. Clique para trocar.')
 $('#options').innerHTML=games.map((game,j)=>{
 const p=Math.round(counts[j]*100/(total||1))
 return '<button aria-pressed="'+(mine===j)+'" class="row vote '+(mine===j?'selected':'')+'" style="--n:'+p+'%" onclick="vote('+j+')"><img alt="" src="'+j+'.jpg"><b>'+game+'</b>'+(demo?(mine===j?'✓':''):p+'%')+'</button>'
 }).join('')
 if(i!==undefined)document.querySelectorAll('.vote')[i].focus({preventScroll:true})
 }catch{$('#status').innerHTML='Falha ao consultar votos. <button onclick="vote()">Tentar novamente</button>'}
 finally{busy=false}
}
vote()

const jumper=$('.jump')
function jump(){
 jumper.classList.remove('jumping')
 void jumper.offsetWidth
 jumper.classList.add('jumping')
}
jumper.addEventListener('click',jump)
const arrival=new IntersectionObserver(([entry])=>{
 if(entry.isIntersecting){
  arrival.disconnect()
  jumper.querySelector('img').decode().then(jump)
 }
},{threshold:.6})
arrival.observe(jumper)

const toggleProfile=$('.social button')
toggleProfile.addEventListener('click',()=>{
 const feed=$('#feed')
 feed.hidden=!feed.hidden
 toggleProfile.setAttribute('aria-expanded',String(!feed.hidden))
 toggleProfile.textContent=feed.hidden?'Ver perfil aqui':'Fechar perfil'
 if(!feed.hidden && !feed.querySelector('iframe')){
  const frame=document.createElement('iframe')
  frame.src='https://www.tiktok.com/embed/@gablex_alex'
  frame.title='TikTok de Gablex (Alex)'
  frame.style='border:0;width:100%;max-width:780px;height:470px;border-radius:16px;margin-top:12px'
  feed.append(frame)
 }else if(feed.hidden)feed.querySelector('iframe')?.remove()
})

const localFormat = options => new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo', ...options
})
const weekday = localFormat({weekday:'long'})
const dateLabel = localFormat({day:'2-digit',month:'2-digit'})
const hour = localFormat({hour:'2-digit',minute:'2-digit'})
async function loadLives(){
  const list = $('#lives')
  try {
    const response = await fetch('./agenda.json',{cache:'no-store'})
    if (!response.ok) throw Error()
    const events = (await response.json()).filter(e=>Date.parse(e.start)>Date.now()).slice(0,5)
    list.replaceChildren()
    if (!events.length) list.textContent='Nenhuma live agendada no momento.'
    for (const event of events){
      const start = new Date(event.start)
      const row = document.createElement('div')
      row.className='line live'
      row.innerHTML='<div><b></b><span></span></div><div><b></b><span></span></div><time class="accent"></time>'
      const [day,date,title,platforms,clock] = row.querySelectorAll('b,span,time')
      day.textContent=weekday.format(start).replace('-feira','')
      date.textContent=dateLabel.format(start)
      title.textContent=event.title
      platforms.textContent=event.platforms
      clock.dateTime=event.start
      clock.textContent=hour.format(start)
      list.append(row)
    }
  } catch {
    if (!list.children.length) list.textContent='Programação indisponível no momento.'
  }
}
loadLives()
setInterval(loadLives, 60000)
