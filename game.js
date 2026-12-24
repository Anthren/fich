const $=s=>document.querySelector(s)
const pet=$('#pet'), skin=$('#skin'), talk=$('#talk'), label=$('#label'), panel=$('aside'), finish=$('#finish')
const objects=[...document.querySelectorAll('.mover')].map(el=>({el,x:0,y:0}))
const [f,tick,shoe,cookie,arrow,word]=objects
const limit=(n,min,max)=>Math.max(min,Math.min(max,n))
const center=()=>innerWidth/2
const floor=()=>innerHeight/2-89
const boxX=()=>$('#box').getBoundingClientRect().left+18
let mode='sleep', pose=4, timer, silence, drag, last=performance.now()
let interrupted=0
let jobs=0, checks=0, pokes=0, thefts=0, active=false, ready=false, ending=false
let pointer={x:center(),y:innerHeight*.8}
function at(o,x,y){
 o.el.hidden=false
 o.x=x
 o.y=y
 o.motion=null
}
function hide(o){
 o.el.hidden=true
 o.motion=null
}
function go(o,x,y,duration,jump=0,spin=0){
 o.motion={x,y,duration,jump,spin,t:0,fromX:o.x,fromY:o.y}
}
function face(n){
 if(!shoe.el.hidden && n!==8 && ![0,1,2,9].includes(n))n=0
 pet.dataset.face=n
 pose=n
 skin.style.backgroundPosition=(n%4*100/3)+'% '+Math.floor(n/4)*50+'%'
 pet.classList.toggle('snore',n===4)
}
function say(text,ms=2300){
 clearTimeout(silence)
 talk.hidden=!text
 talk.textContent=text
 silence=setTimeout(()=>talk.hidden=true,ms)
}
function frame(now){
 const dt=Math.min(60,now-last)
 last=now
 for(const o of objects){
  if(o.el.hidden)continue
  let rot=0
  const m=o.motion
  if(m){
   m.t+=dt
   const t=Math.min(1,m.t/m.duration)
   o.x=m.fromX+(m.x-m.fromX)*t
   o.y=m.fromY+(m.y-m.fromY)*t-4*t*(1-t)*m.jump
   rot=m.spin*t
   if(t===1)o.motion=null
  }
  if(o===f){
   pet.classList.toggle('walk',!!m&&!m.jump)
   if(mode==='sleep')rot=-6
   if(drag?.o===f)rot=Math.sin(now/110)*14
  }
  const scale=o===f&&mode==='sleep'?.36:1
  const pad=o===f?45*scale:20
  o.x=limit(o.x,pad,innerWidth-pad)
  o.y=limit(o.y,pad,innerHeight-pad)
  o.el.style.transform='translate(-50%,-50%) translate('+o.x+'px,'+o.y+'px) rotate('+rot+'deg) scale('+scale+')'
 }
 if(!talk.hidden){
  const w=talk.offsetWidth,h=talk.offsetHeight
  const x=limit(f.x-w/2,8,innerWidth-w-10)
  const below=f.y<h+70
  talk.classList.toggle('below',below)
  talk.style.left=x+'px'
  talk.style.top=(below?f.y+62:f.y-h-62)+'px'
  talk.style.setProperty('--tail',limit(f.x-x-6,9,w-20)+'px')
 }
 requestAnimationFrame(frame)
}
// A new interruption cancels the old routine, including its next line.
function after(ms,fn){
 clearTimeout(timer)
 timer=setTimeout(fn,ms)
}
function begin(name){
 if(mode==='aim'){
  shoe.el.classList.remove('held')
  if(pose===8)face(0)
 }
 if(mode==='quiet'&&name!=='done'){
  interrupted++
  ready=false
  finish.hidden=true
  jobs=4
 }
 hide(word)
 clearTimeout(timer)
 mode=name
 f.motion=null
 say('')
 panel.hidden=true
 hide(arrow)
 label.textContent=ending?'Проверено':'Я не робот'
}
function steps(...list){
 const next=()=>{
  if(!list.length)return
  const [delay,fn]=list.shift()
  after(delay,()=>{fn();next()})
 }
 next()
}
function perch(x=center()){
 go(f,x,floor(),480,Math.min(60,Math.max(0,f.y-60)))
}
function resume(ms=2400){
 after(ms,()=>{
  if(!shoe.el.hidden)return chase(shoe)
  if(!cookie.el.hidden)return chase(cookie)
  if(!tick.el.hidden&&!ending)return steal()
  idle()
 })
}
function wake(clicked){
 active=true
 begin('wake')
 face(2)
 if(clicked)at(tick,boxX(),innerHeight/2)
 perch(boxX()+28)
 steps([560,()=>face(0)],[950,()=>say(clicked?'Ты мне на голову галочку поставил.':'Так. Пока никто не видит…')],[2100,()=>resume(50)])
}
function steal(){
 begin('steal')
 face(1)
 go(f,tick.x+32,tick.y-22,650,55)
 steps([720,()=>{
  face(9)
  go(tick,center()+100,floor(),530,65,360)
  go(f,center()+50,floor(),530,60)
 }],[620,()=>{
  hide(tick)
  face(0)
  say(['Смена с девяти.','Я её только что убрал.','У тебя их принтер, что ли?'][Math.min(2,checks)])
  checks++
  resume()
 }])
}
function check(){
 if(drag)return
 if(!active)return wake(true)
 if(ending)return say('Всё. Печать стоит.')
 begin('check')
 at(tick,boxX(),innerHeight/2)
 if(checks>=2){checks=0;return launch()}
 steal()
}
function launch(){
 if(!shoe.el.hidden)return chase(shoe)
 begin('aim')
 pet.classList.add('bare')
 shoe.el.classList.add('held')
 at(shoe,f.x+38,f.y-23)
 face(8)
 say('Замри.',750)
 after(830,()=>{
  shoe.el.classList.remove('held')
  face(9)
  const target={...pointer}
  go(shoe,target.x,target.y,590,76,360)
  steps([610,()=>{
   face(0)
   say('…')
   go(shoe,target.x+(target.x>center()?-45:45),Math.max(target.y,innerHeight-30),600,48,360)
  }],[1300,()=>{say('А теперь верни.');resume(1600)}])
 })
}
function chase(o){
 begin('chase')
 const hungry=o===cookie
 face(hungry?6:1)
 go(f,o.x+(o.x>center()?-45:45),o.y-14,760,40)
 after(820,()=>{
  hide(o)
  if(!hungry)pet.classList.remove('bare')
  face(hungry?3:0)
  say(hungry?'М-м. Согласие на обработку крошек.':'Всё. Мы больше не дружим.')
  perch()
  resume()
 })
}
function feed(){
 if(drag)return
 if(!active)wake(false)
 begin('food')
 at(cookie,center()+100,innerHeight/2+74)
 face(1)
 say('Это мне?')
 after(1600,()=>chase(cookie))
}
function idle(){
 begin('idle')
 face(0)
 perch(center()-80)
 if(ending){
  label.textContent='Проверено'
  face(ending==='flower'?11:3)
  after(12000,()=>{face(4);say('Хорошо сидим.');after(48000,()=>say('А приз-то какой хоть?'))})
  return
 }
 const task=jobs++%5
 if(task===0){
  label.textContent='Я　　робот'
  const r=label.getBoundingClientRect()
  at(word,r.left+24,innerHeight/2)
  go(word,center()-47,floor()+12,500,24)

  steps([850,()=>{face(1);go(f,center()+110,floor(),1350);go(word,center()+139,floor()+12,1350)}],
   [1600,()=>{hide(word);face(5);label.textContent='Я не работаю'}],
   [1050,()=>{face(0);say('Опечатка была.')}],
   [2400,()=>{face(4);resume(3200)}])
 }else if(task===1){
  steps([700,()=>{face(1);say('Дай я сам.')}],
   [1300,()=>{label.textContent='Ты не робот?';at(arrow,f.x+40,f.y);go(arrow,boxX(),innerHeight/2,1350,28)}],
   [1450,()=>{at(tick,boxX(),innerHeight/2);face(6);say('С первого раза!')}],
   [1800,()=>{hide(tick);resume(100)}])
 }else if(task===2){
  panel.hidden=false
  panel.textContent='// Баг. Пока не трогать.\n// Без него ничего не работает.\nconst isAlive = false'
  steps([1400,()=>{face(2);say('В смысле false?')}],
   [2000,()=>{face(9);panel.textContent='// ФИЧ.\n// Без меня ничего не работает.\nconst isAlive = true'}],
   [1500,()=>{document.title='МОЯ ИГРА';face(6);resume()}])
 }else if(task===3){
  panel.hidden=false
  panel.textContent='ты › замутим?)\nИИ › А давай закроем все четыре номинации одной игрой 😈'
  steps([1200,()=>{face(1);say('Меня написал робот…')}],
   [2300,()=>{face(10);say('…чтобы проверить, не робот ли ты?');panel.textContent='Экзистенциальный кризис… 37%'}],
   [2800,()=>{face(0);say('Всё. Токены кончились.');resume()}])
 }else if(!ready){
  mode='quiet'
  ready=true
  finish.hidden=false
  face(7)
  say(interrupted?'Давай ещё раз. Десять секунд. Без рук.':'Можешь идти.\nИли посидим секунд десять?',4500)
  after(10000,()=>end(true))
 }else{
  face(4)
  resume(4000)
 }
}
function end(secret){
 if(drag)return
 pet.classList.remove('bare')
 hide(shoe)
 hide(cookie)
 begin('done')
 ending=secret?'flower':'normal'
 finish.hidden=false
 finish.textContent='Ещё смена ↻'
 at(tick,boxX(),innerHeight/2)
 perch()
 face(secret?11:0)
 label.textContent=secret?'Человечность подтверждена':'Вы человек'
 say(secret?'На. Из тапочка сделал.\nТолько никому.':'Мои соболезнования.',5200)
 resume(6500)
}
function poke(){
 if(!active)return wake(false)
 begin('poke')
 pokes++
 if(pokes%4===0)return launch()
 const n=pokes%4
 face([0,1,3,9][n])
 say(['','Чего?','Ещё раз. Для проверки.','Я имел в виду ОДИН.'][n])
 if(n===3)perch(f.x>center()?center()-115:center()+115)
 resume(1750)
}
function release(o,moved){
 if(o===f){
  if(!moved)return poke()
  face(2)
  const y=Math.abs(f.x-center())<165&&f.y<=floor()+40?floor():innerHeight-49
  go(f,f.x,y,380)
  steps([400,()=>{face(4);say('Уф.')}],[1100,()=>{face(0);say('Я вообще-то высоты боюсь.');resume(1600)}])
 }else if(o===word){
  hide(word)
  const mine=Math.hypot(f.x-o.x,f.y-o.y)<65
  face(mine?6:9)
  label.textContent=mine?'Я робот':'Я не робот'
  say(mine?'Спасибо. Мне как раз нечем было отказывать.':'Верни «не»! Я теперь на всё согласен!')
  resume(3000)
 }else if(o===arrow){
  hide(arrow)
  face(2)
  say('Это мой курсор. У тебя свой есть.')
  resume()
 }else if(o===tick){
  if(ending){at(tick,boxX(),innerHeight/2);return resume()}
  if(Math.hypot(f.x-o.x,f.y-o.y)<65){
   hide(tick)
   face(3)
   say('Теперь я сертифицированный Фич.')
   resume()
  }else steal()
 }else if(Math.hypot(f.x-o.x,f.y-o.y)<78)chase(o)
 else{
  face(7)
  say(o===shoe?['Эй!','Это левый.','Он без меня не выживет.'][thefts++%3]:'Не играй с едой. Я сам.')
  after(950,()=>chase(o))
 }
}
for(const o of objects){
 o.el.onpointerdown=e=>{
  if(drag||e.button!==0)return
  if(!active){wake(true);return}
  o.el.setPointerCapture(e.pointerId)
  const x=e.clientX,y=e.clientY
  drag={o,x,y,dx:o.x-x,dy:o.y-y,id:e.pointerId,moved:false}
  if(o===arrow||o===word){
   clearTimeout(timer)
   say('')
  }else begin('held')
  o.motion=null
  face(o===f?2:1)
 }
 o.el.onlostpointercapture=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const moved=drag.moved
  drag=null
  release(o,moved)
 }
 o.el.onclick=e=>{if(e.detail===0&&!drag){clearTimeout(timer);release(o,false)}}
}
document.onpointermove=e=>{
 pointer={x:e.clientX,y:e.clientY}
 if(!drag||e.pointerId!==drag.id)return
 if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return
 if(!drag.moved)say(drag.o===f?'Поставь сотрудника на место!':'А ну отдай!')
 drag.moved=true
 at(drag.o,e.clientX+drag.dx,e.clientY+drag.dy)
}
$('#label').onclick=$('#box').onclick=check
$('#legal').onclick=feed
$('#logo').onclick=()=>say('Код — Фич. Графика — Фич.\nВ главной роли — я.')
finish.onclick=()=>ending?location.reload():end(false)
document.addEventListener('pointerdown',e=>{
 if(mode==='quiet'&&e.target!==finish&&e.target!==pet&&e.target!==skin){
  begin('noise')
  face(0)
  say('Я слышал этот клик.')
  resume(1300)
 }
})
document.oncontextmenu=e=>{if(active){e.preventDefault();say('Не копируй меня. Одного достаточно.')}}
document.onvisibilitychange=()=>{if(!document.hidden&&active)say('Ну и где мы были?')}
window.onresize=()=>{
 if(!active)at(f,boxX(),innerHeight/2)
 else if(!drag){
  if(ending)at(tick,boxX(),innerHeight/2)
  perch()
 }
}
console.info('Дневник Фича. День 37. Кажется, я привязался к человеку. Не говори ему.')
at(f,boxX(),innerHeight/2)
face(4)
requestAnimationFrame(frame)
after(4200,()=>wake(false))
