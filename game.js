const $ = (s) => document.querySelector(s)
const pet = $('#pet'),
  skin = $('#skin'),
  talk = $('#talk'),
  label = $('#label'),
  panel = $('aside'),
  finish = $('#finish')
const objects = [...document.querySelectorAll('.mover')].map((el) => ({
  el,
  x: 0,
  y: 0,
}))
const [f, tick, shoe, cookie, arrow, word] = objects
const limit = (n, min, max) => Math.max(min, Math.min(max, n))
const center = () => innerWidth / 2
const floor = () => innerHeight / 2 - 89
const boxX = () => $('#box').getBoundingClientRect().left + 18
let mode = 'sleep',
  pose = 4,
  timer,
  silence,
  drag,
  last = performance.now()
let tickThefts = 0
let readUntil = 0,
  carrying = false,
  misplaced = false
let jobs = 0,
  checks = 0,
  pokes = 0,
  thefts = 0,
  active = false,
  ending = false
let pointer = { x: center(), y: innerHeight * 0.8 }
function at(o, x, y) {
  o.el.hidden = false
  o.x = x
  o.y = y
  o.motion = null
}
function hide(o) {
  o.el.hidden = true
  o.motion = null
}
function go(o, x, y, duration, jump = 0, spin = 0) {
  o.motion = { x, y, duration, jump, spin, t: 0, fromX: o.x, fromY: o.y }
}
function face(n) {
  if (!shoe.el.hidden && n !== 8 && ![0, 1, 2, 9].includes(n)) n = 0
  pet.dataset.face = n
  pose = n
  skin.style.backgroundPosition =
    ((n % 4) * 100) / 3 + '% ' + Math.floor(n / 4) * 50 + '%'
  pet.classList.toggle('snore', n === 4)
}
function readingTime(text) {
  if (/^[.…]+$/.test(text)) return 850
  return Math.min(1700 + 85 * text.length, 950 + 125 * text.length)
}
function say(text, ms = 0) {
  ms = Math.max(ms, readingTime(text))
  readUntil = text ? performance.now() + ms : 0
  clearTimeout(silence)
  talk.hidden = !text
  talk.textContent = text
  silence = setTimeout(() => (talk.hidden = true), ms)
}
function frame(now) {
  const dt = Math.min(60, now - last)
  last = now
  for (const o of objects) {
    if (o.el.hidden) continue
    if (o === tick && carrying) {
      o.x = f.x + 32
      o.y = f.y + 12
    }
    let rot = 0
    const m = o.motion
    if (m) {
      m.t += dt
      const t = Math.min(1, m.t / m.duration)
      o.x = m.fromX + (m.x - m.fromX) * t
      const progressY = o === f && mode === 'fall' ? t * t : t
      o.y = m.fromY + (m.y - m.fromY) * progressY - 4 * t * (1 - t) * m.jump
      rot = m.spin * t
      if (t === 1) o.motion = null
    }
    if (o === f) {
      pet.classList.toggle('walk', !!m && !m.jump && mode !== 'fall')
      if (mode === 'sleep' || mode === 'nap') rot = -6
      if (mode === 'sit' && pose === 7) rot = 2 * Math.sin(now / 480)
      if (drag?.o === f) {
        const elapsed = now - downTime
        if (elapsed >= 500 && pose === 2) face(9)
        rot = Math.sin(Math.max(0, elapsed - 500) / 110) * 14
      }
    }
    const scale = o === f && ['sleep', 'nap'].includes(mode) ? 0.36 : 1
    const pad = o === f ? 45 * scale : 20
    o.x = limit(o.x, pad, innerWidth - pad)
    o.y = limit(o.y, pad, innerHeight - pad)
    o.el.style.transform =
      'translate(-50%,-50%) translate(' +
      o.x +
      'px,' +
      o.y +
      'px) rotate(' +
      rot +
      'deg) scale(' +
      scale +
      ')'
  }
  updateDetails(now)
  if (!talk.hidden) {
    const w = talk.offsetWidth,
      h = talk.offsetHeight
    const x = limit(f.x - w / 2, 8, innerWidth - w - 10)
    const below = f.y < h + 70
    talk.classList.toggle('below', below)
    talk.style.left = x + 'px'
    talk.style.top = (below ? f.y + 62 : f.y - h - 62) + 'px'
    talk.style.setProperty('--tail', limit(f.x - x - 6, 9, w - 20) + 'px')
  }
  requestAnimationFrame(frame)
}
// A new interruption cancels the old routine, including its next line.
function after(ms, fn) {
  clearTimeout(timer)
  timer = setTimeout(fn, ms)
}
function begin(name) {
  carrying = false
  pet.classList.remove('sneak')
  if (mode === 'aim') {
    shoe.el.classList.remove('held')
    if (pose === 8) face(0)
  }
  if (mode === 'quiet' && name !== 'done') {
    finish.hidden = true
    jobs = acts.indexOf(quiet)
  }
  resetStage()
  hide(word)
  clearTimeout(timer)
  mode = name
  f.motion = null
  say('')
  panel.hidden = true
  hide(arrow)
  label.textContent = ending
    ? ending === 'flower'
      ? 'Человечность подтверждена'
      : 'Выдержка проверена'
    : 'Я не робот'
}
function steps(...list) {
  const next = () => {
    if (!list.length) return
    const [delay, fn] = list.shift()
    after(Math.max(delay, readUntil - performance.now()), () => {
      fn()
      next()
    })
  }
  next()
}
function perch(x = center()) {
  go(f, x, floor(), 480, Math.min(60, Math.max(0, f.y - 60)))
}
function resume(ms = 2400) {
  after(Math.max(ms, readUntil - performance.now()), () => {
    if (!shoe.el.hidden) return chase(shoe)
    if (!cookie.el.hidden) return chase(cookie)
    if (misplaced) return fetchTick()
    if (!tick.el.hidden && !ending) return steal()
    if (pendingCheck) {
      begin('waiting')
      face(0)
      perch()
      waitForAnswer()
      return
    }
    idle()
  })
}
function wake(clicked) {
  active = true
  window.recordFich?.('fich-wake')
  begin('wake')
  face(2)
  if (clicked) at(tick, boxX(), innerHeight / 2)
  perch(boxX() + 28)
  steps(
    [560, () => face(0)],
    [950, () => say(greeting(clicked))],
    [2100, () => resume(50)],
  )
}
// Keep the mark where it was dropped until the employee reaches it.
function fetchTick() {
  begin('fetch')
  face(0)
  say(
    tickThefts === 2
      ? 'Да ты издеваешься'
      : tickThefts > 2
        ? 'Уволюсь. Пешком.'
        : 'А ноги у галочки, видимо, мои.',
  )
  after(360, () => {
    const distance = Math.hypot(f.x - tick.x, f.y - tick.y)
    const duration = limit(distance * 2.4, 500, 2050)
    go(f, tick.x - 32, tick.y - 12, duration)
    after(duration + 100, () => {
      if (Math.hypot(f.x - tick.x, f.y - tick.y) > 84) return fetchTick()
      carrying = true
      face(0)
      const homeX = boxX() - 32,
        homeY = innerHeight / 2 - 12
      go(f, homeX, homeY, duration)
      after(duration + 100, () => {
        carrying = false
        if (Math.hypot(f.x - boxX(), f.y - innerHeight / 2) > 85)
          return fetchTick()
        go(tick, boxX(), innerHeight / 2, 360, 10)
        after(420, () => {
          misplaced = false
          perch()
          say('Лежать. Это я галочке.')
          resume(2400)
        })
      })
    })
  })
}
function steal() {
  begin('steal')
  face(0)
  go(f, tick.x + 32, tick.y - 22, 850, 55)
  steps(
    [
      1150,
      () => {
        face(9)
        go(tick, center() + 100, floor(), 720, 65, 360)
        go(f, center() + 50, floor(), 720, 60)
      },
    ],
    [
      1100,
      () => {
        hide(tick)
        face(0)
        say(
          [
            'Смена с девяти.',
            'Я её только что убрал.',
            'У тебя их принтер, что ли?',
          ][Math.min(2, checks)],
        )
        checks++
        resume()
      },
    ],
  )
}
function check() {
  if (drag) return
  if (!active) return wake(true)
  if (misplaced) return say('Я за второй не пойду.')
  if (ending) return say('Всё. Печать стоит.')
  begin('check')
  at(tick, boxX(), innerHeight / 2)
  if (checks >= 2) {
    checks = 0
    return launch()
  }
  steal()
}
function launch() {
  if (!shoe.el.hidden) return chase(shoe)
  begin('aim')
  pet.classList.add('bare')
  shoe.el.classList.add('held')
  at(shoe, f.x + 38, f.y - 23)
  face(8)
  say('Замри.', 750)
  after(1850, () => {
    shoe.el.classList.remove('held')
    face(9)
    const target = { ...pointer }
    window.recordFich?.('fich-throw', true)
    go(shoe, target.x, target.y, 590, 76, 360)
    steps(
      [
        610,
        () => {
          face(0)
          say('…')
          go(
            shoe,
            target.x + (target.x > center() ? -45 : 45),
            Math.max(target.y, innerHeight - 30),
            600,
            48,
            360,
          )
        },
      ],
      [
        1300,
        () => {
          say('А теперь верни.')
          resume(1600)
        },
      ],
    )
  })
}
function chase(o) {
  begin('chase')
  const hungry = o === cookie
  face(hungry ? 6 : 1)
  go(f, o.x + (o.x > center() ? -45 : 45), o.y - 14, 760, 40)
  after(820, () => {
    hide(o)
    if (!hungry) pet.classList.remove('bare')
    face(hungry ? 3 : 0)
    say(
      hungry
        ? meals++ % 2
          ? 'А ты сам сегодня ел вообще?'
          : 'М-м. Согласие на обработку крошек.'
        : 'Всё. Мы больше не дружим.',
    )
    perch()
    resume()
  })
}
function feed() {
  if (drag) return
  if (!active) wake(false)
  begin('food')
  at(cookie, center() + 100, innerHeight / 2 + 74)
  face(1)
  say('Это мне?')
  after(4600, () => chase(cookie))
}
function poke() {
  if (ending === 'flower' && !giftTaken) return acceptFlower()
  if (active && pose === 4) return disturbSleep()
  if (!active) return wake(false)
  begin('poke')
  pokes++
  if (pokes % 4 === 0) return launch()
  const n = pokes % 4
  face([0, 1, 3, 9][n])
  say(['', 'Чего?', 'Ещё раз. Для проверки.', 'Да хватит тыкать!'][n])
  if (n === 3) {
    scatter()
    if (pokes > 3) say('Я тебе что, пользовательское соглашение?')
  }
  if (n === 3) perch(f.x > center() ? center() - 115 : center() + 115)
  resume(1750)
}
function release(o, moved) {
  if (o === shoe && moved) window.recordFich?.('fich-shoe', true)
  if (o === f) {
    if (!moved) {
      if (dragStartPose === 4) return disturbSleep()
      if (heldFor > 650) return soothe()
      return poke()
    }
    if (Math.hypot(f.x - boxX(), f.y - innerHeight / 2) < 48) return tuckIn()
    const y =
      Math.abs(f.x - center()) < 165 && f.y <= floor() + 40
        ? floor()
        : innerHeight - 49
    const drop = y - f.y
    if (drop < 45) {
      at(f, f.x, y)
      face(0)
      say('Спасибо, дальше я сам.')
      resume()
      return
    }

    begin('fall')
    face(2)
    const duration = Math.min(560, Math.sqrt(drop) * 22)
    go(f, f.x, y, duration)
    after(duration, () => {
      at(f, f.x, y)
      face(0)
      say('Уф.')
      after(600, () => {
        say('Я вообще-то высоты боюсь.')
        resume()
      })
    })
  } else if (o === word) {
    hide(word)
    const mine = Math.hypot(f.x - o.x, f.y - o.y) < 65
    face(mine ? 6 : 3)
    label.textContent = mine ? 'Я робот' : 'Я не робот'
    say(mine ? 'Тс-с. Никому ни слова.' : 'Я его просто… подержать взял.')
    resume(3000)
  } else if (o === arrow) {
    hide(arrow)
    face(2)
    say('Это мой курсор. У тебя свой есть.')
    resume()
  } else if (o === tick) {
    if (moved || misplaced) {
      if (moved) {
        tickThefts++
        window.recordFich?.('fich-tick', true)
      }
      misplaced = true
      fetchTick()
    } else if (ending) resume()
    else steal()
  } else if (Math.hypot(f.x - o.x, f.y - o.y) < 78) chase(o)
  else {
    face(7)
    say(
      o === shoe
        ? [
            'Эй!',
            'Это мой тапок!',
            'Я зову его Левый',
            'Он без меня не выживет.',
          ][thefts++ % 4]
        : 'Не играй с едой. Я сам.',
    )
    after(950, () => chase(o))
  }
}
for (const o of objects) {
  o.el.onpointerdown = (e) => {
    if (drag || e.button !== 0 || mode === 'failed') return
    if (!active) {
      wake(true)
      return
    }
    dragStartPose = pose
    downTime = performance.now()
    o.el.setPointerCapture(e.pointerId)
    const x = e.clientX,
      y = e.clientY
    drag = { o, x, y, dx: o.x - x, dy: o.y - y, id: e.pointerId, moved: false }
    if (o === arrow || o === word) {
      clearTimeout(timer)
      say('')
    } else begin('held')
    o.motion = null
    face(o === f ? 2 : 1)
  }
  o.el.onlostpointercapture = (e) => {
    if (!drag || drag.id !== e.pointerId) return
    heldFor = performance.now() - downTime
    const moved = drag.moved
    drag = null
    release(o, moved)
  }
  o.el.onclick = (e) => {
    if (e.detail === 0 && !drag && mode !== 'failed') {
      clearTimeout(timer)
      if (!active) return wake(true)
      heldFor = 0
      dragStartPose = pose
      release(o, false)
    }
  }
}
document.onpointermove = (e) => {
  pointer = { x: e.clientX, y: e.clientY }
  if (!drag) {
    if (
      mode === 'idle' &&
      pose === 0 &&
      Math.hypot(f.x - pointer.x, f.y - pointer.y) < 26 &&
      talk.hidden &&
      performance.now() - lastTickle > 7500
    ) {
      say('Убери курсор. Щекотно.', 1250)
      lastTickle = performance.now()
    }
    return
  }
  if (e.pointerId !== drag.id) return
  if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5)
    return
  if (!drag.moved)
    say(drag.o === f ? 'Поставь сотрудника на место!' : 'А ну отдай!')
  drag.moved = true
  at(drag.o, e.clientX + drag.dx, e.clientY + drag.dy)
}
$('#label').onclick = $('#box').onclick = check
$('#legal').onclick = feed
$('#logo').onclick = credits
finish.onclick = () => (ending ? location.reload() : end(false))
document.oncontextmenu = (e) => {
  if (active) {
    e.preventDefault()
    say('Не копируй меня. Одного достаточно.')
  }
}
document.onvisibilitychange = () => {
  if (!document.hidden && active) say('Ну и где мы были?')
}
window.onresize = () => {
  if (innerWidth < previousWidth - 15 && active) say('А ПОПРОСТОРНЕЕ МОЖНО?')
  previousWidth = innerWidth
  if (!active || mode === 'nap') at(f, boxX(), innerHeight / 2)
  else if (!drag) {
    if (misplaced) return fetchTick()
    if (ending) at(tick, boxX(), innerHeight / 2)
    perch()
  }
}
console.info(
  'Дневник Фича. День 37. Кажется, я привязался к человеку. Не говори ему.',
)
at(f, boxX(), innerHeight / 2)
face(4)
requestAnimationFrame(frame)
if (overnight) $('#home').hidden = false
// Don't let the opening scene play while the sprite sheet is still loading.
window.addEventListener(
  'load',
  () => {
    if (!active) after(4200, () => wake(false))
  },
  { once: true },
)

// A background tab should not count until someone actually opens it.
function countVisit() {
  if (document.visibilityState !== 'visible') return
  document.removeEventListener('visibilitychange', countVisit)
  window.recordFich?.('/fich/')
  if (visits) window.recordFich?.('fich-return')
}
document.addEventListener('visibilitychange', countVisit)
countVisit()
