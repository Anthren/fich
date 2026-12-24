function typo() {
  pet.classList.add('sneak')
  label.textContent = 'Я　　робот'
  const r = label.getBoundingClientRect()
  at(word, r.left + 24, innerHeight / 2)
  go(word, center() - 47, floor() + 12, 500, 24)

  steps(
    [
      2100,
      () => {
        face(0)
        go(f, center() + 110, floor(), 3200)
        go(word, center() + 139, floor() + 12, 3200)
      },
    ],
    [
      4200,
      () => {
        hide(word)
        pet.classList.remove('sneak')
        face(3)
        label.textContent = 'Я не работаю'
      },
    ],
    [
      1050,
      () => {
        face(0)
        say('Опечатка была.')
      },
    ],
    [
      2400,
      () => {
        face(4)
        resume(3200)
      },
    ],
  )
}

let previousWidth = innerWidth,
  downTime = 0,
  heldFor = 0,
  dragStartPose = 0
let lastTickle = -8000
let meals = 0,
  giftTaken = false,
  caught = false,
  waitingSince = 0,
  idleBeat = 0,
  wonBefore = false,
  satTogetherLastTime = false,
  visits = 0,
  overnight = false
const today = new Date().toDateString()
try {
  visits = Number(localStorage.fichVisits || 0)
  overnight = !!localStorage.fichDay && localStorage.fichDay !== today
  wonBefore = localStorage.fichWon === 'yes'
  satTogetherLastTime = localStorage.fichSatTogether === 'yes'
  localStorage.removeItem('fichSatTogether')
  localStorage.fichDay = today
  localStorage.fichVisits = visits + 1
} catch {}

function greeting(clicked) {
  if (overnight) return 'Я тут немного пожил без тебя.'
  if (satTogetherLastTime) return 'А, это ты. Я твой стул не убирал.'
  if (visits) return 'Ты думаешь, я не помню?'
  if (matchMedia('(pointer:coarse)').matches)
    return 'О, пальцы. Только не в лицо.'
  return clicked ? 'Блять. Опять проверка.' : 'Так. Пока никто не видит…'
}

// A question owns its controls until the player submits an answer.
// Interruptions may replace the actor's current action, but not those controls.
let pendingCheck = false
function resetStage() {
  waitingSince = 0
  if (!pendingCheck) {
    $('#desk').hidden = true
    $('#desk').replaceChildren()
  }
  $('#bait').hidden = true
  if (!ending) $('#chairs').hidden = true
  $('#box').classList.remove('human')
  $('#card').classList.remove('peel', 'shake')
  pet.classList.remove('block', 'fluffy', 'hiding', 'seated')
  document.body.classList.remove('caught')
  $('#hand').hidden = true
  caught = false
}

function updateDetails(now) {
  if (pose === 0) {
    const lean =
      limit((f.x - pointer.x) / 12, -17, 17) + 3 * Math.sin(now / 350)
    skin.style.setProperty('--lean', Math.round(lean) + 'deg')
  }
  if (caught) {
    const t = limit((now - caught.time) / 1250, 0, 1)
    const hand = $('#hand')
    hand.style.left = caught.x + (f.x + 24 - caught.x) * t + 'px'
    hand.style.top = caught.y + (f.y - caught.y) * t + 'px'
  }
  if (
    waitingSince &&
    now >= waitingSince &&
    !drag &&
    talk.hidden &&
    !f.motion
  ) {
    const comments = [
      'Ты там с кем-то советуешься?',
      'Я пока ноги разомну.',
      'У меня вообще-то обед.',
      'Можно я тоже потыкаю?',
    ]
    const x =
      center() + (f.x < center() ? 1 : -1) * Math.min(110, innerWidth / 2 - 55)
    face(0)
    go(f, x, floor(), 1250)
    if (idleBeat % 2 === 0 && document.activeElement?.tagName !== 'INPUT') {
      say(comments[(idleBeat / 2) % comments.length])
    }
    idleBeat++
    waitingSince = now + 6500
  }
}

function scatter(flower = false) {
  for (let i = 0; i < 10; i++) {
    const pixel = document.createElement('i')
    pixel.className = 'pixel'
    pixel.style.left = f.x + (flower ? -13 : 0) + 'px'
    pixel.style.top = f.y + (flower ? 39 : 0) + 'px'
    if (flower) pixel.style.background = '#ff736e'
    document.body.append(pixel)
    const dx = (i % 2 ? 1 : -1) * (34 + Math.random() * 45)
    const motion = pixel.animate(
      [
        { transform: 'translate(0,0)' },
        {
          transform:
            'translate(' + dx + 'px,' + (Math.random() * 90 - 55) + 'px)',
        },
        { transform: flower ? 'translate(53px,-51px)' : 'translate(0,0)' },
      ],
      { duration: 1000 + 25 * i, easing: 'ease-in-out' },
    )
    motion.onfinish = () => pixel.remove()
  }
}

function soothe() {
  begin('petting')
  face(3)
  pet.classList.add('fluffy')
  say('Я не мурчу. Это вентилятор.')
  resume(2500)
}
function tuckIn() {
  begin('nap')
  at(f, boxX(), innerHeight / 2)
  face(4)
  say('Разбуди в пятницу. В следующую.')
  after(4800, () => {
    begin('awake')
    face(0)
    perch()
    resume()
  })
}
function disturbSleep() {
  begin('awake')
  face(9)
  perch()
  say('Я же только лёг!')
  resume()
}
function sheet(text, pause = readingTime(text)) {
  panel.hidden = false
  panel.textContent = text
  readUntil = Math.max(readUntil, performance.now() + pause)
}
function desk(title, options = [], className = '') {
  const el = $('#desk')
  el.hidden = false
  el.replaceChildren()
  const heading = document.createElement('strong')
  heading.textContent = title
  const row = document.createElement('div')
  row.className = 'choices ' + className
  el.append(heading, row)
  for (const [text, fn, style] of options) {
    const b = document.createElement('button')
    b.textContent = text
    b.onclick = () => {
      if (drag) return
      if (className !== 'pictures') pendingCheck = false
      fn(b)
    }
    b.className = style || ''
    row.append(b)
  }
  return el
}
function reply(line, n = 0) {
  pendingCheck = false
  begin('reply')
  face(n)
  say(line)
  resume(1200)
}
function credits() {
  if (pendingCheck) return say('В главной роли — я. Ты пока в массовке.')
  if (drag) return
  if (!active) wake(false)
  begin('credits')
  const el = desk('МОЯ ИГРА')
  const cast = document.createElement('div')
  cast.className = 'credits'
  cast.textContent =
    'Режиссёр — Фич\nКод — Фич\nВ главной роли — Фич\nКаскадёр — левый тапок\nПосторонний на площадке — ты'
  el.append(cast)
  resume(6200)
}

function waitForAnswer() {
  // Independent of the scene timer: pacing must never submit the form.
  pendingCheck = true
  waitingSince = performance.now() + 5700
}
function bug() {
  begin('bug')
  face(0)
  say('Я Фич.')
  desk('Ты баг?', [
    [
      'В смысле фича?',
      () => reply('В смысле Фич. У меня имя есть, между прочим.', 9),
    ],
  ])
  waitForAnswer()
}
function prove() {
  face(0)
  say('Докажи, что ты человек.')
  desk('Проверка безопасности', [
    ['Ты баг?', bug],
    ['Как?', () => reply('А я откуда знаю? Я робот.', 1)],
    ['Я робот', () => reply('Тогда подмени меня до обеда.', 6)],
  ])
  waitForAnswer()
}
function holiday() {
  let count = 0
  const cells = [
    ['🏝️', 'На необитаемый? А я считаюсь?', 1, 'Поздно. Я уже в чемодане.'],
    ['🛏️', 'А я тут до шести', 7, 'Подожди. Я ещё лежу.', 4],
    [
      '⛰️',
      'Я с галочки-то слезаю задом.',
      0,
      'Спасибо. А то я уже вниз посмотрел.',
    ],
    ['🏕️', 'Я могу быть медведем. Смотри. Р-р-р.', 9, 'Ладно. Буду комаром.'],
    [
      '🧑‍💻',
      'Вместо работы — на работу? Охрана!',
      2,
      'Отбой. Человек пришёл в себя.',
    ],
    [
      '🛁',
      'У меня в воде шерсть садится. Я потом точка.',
      3,
      'А уточку оставь.',
    ],
  ]
  desk(
    'Выбери всё, где хотелось бы оказаться вместо работы.',
    cells.map(([icon, line, expression, undo, undoPose = 0]) => [
      icon,
      (b) => {
        const selected = b.getAttribute('aria-pressed') !== 'true'
        b.setAttribute('aria-pressed', String(selected))
        count += selected ? 1 : -1
        waitForAnswer()
        say(selected ? line : undo)
        face(selected ? expression : undoPose)
        if (
          selected &&
          icon === '🛁' &&
          !matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
          skin.animate(
            [
              { scale: 1 },
              { scale: 0.08, offset: 0.3 },
              { scale: 0.08, offset: 0.75 },
              { scale: 1 },
            ],
            { duration: 1400 },
          )
        }
      },
    ]),
    'pictures',
  )
  const send = document.createElement('button')
  send.textContent = 'Подтвердить'
  send.onclick = () => {
    if (drag) return
    reply(count ? 'Заявление на отпуск принято.' : 'Вообще никуда? Понимаю.', 0)
  }
  $('#desk').append(send)
  waitForAnswer()
}
function question(title, placeholder, respond, skip) {
  const el = desk(title, [
    ['Отправить', () => respond(input.value.trim()), 'yes'],
    ['Уже не помню', skip],
  ])
  const input = document.createElement('input')
  input.placeholder = placeholder
  input.autocomplete = 'off'
  input.maxLength = 60
  input.setAttribute('aria-label', title)
  input.oninput = waitForAnswer
  input.onkeydown = (e) => {
    if (!drag && e.key === 'Enter') respond(input.value.trim())
  }

  el.insertBefore(input, el.lastChild)
  waitForAnswer()
}
function codeTest() {
  question(
    'Введи код, который мы тебе не отправляли.',
    'Код из ниоткуда',
    (value) =>
      reply(
        value ? 'Откуда ты его знаешь?!' : 'Именно. Ничего и не отправляли.',
        value ? 2 : 6,
      ),
    () => reply('Я тоже. Зачёт.', 3),
  )
}
function why() {
  question(
    'Зачем ты открыл эту вкладку?',
    'Честно…',
    (value) =>
      reply(value ? 'Звучит убедительно. Я не читал.' : 'Забыл, пока печатал?'),
    () => reply('Вот теперь верю.', 6),
  )
}
function hesitant() {
  const el = desk('Нажми, когда будешь готов.', [
    ['Готов', () => reply('Поздно. Теперь я не готов.', 4), 'yes'],
  ])
  waitForAnswer()
  const button = el.querySelector('button')
  steps(
    [3200, () => (button.textContent = 'Ты точно?')],
    [4000, () => (button.textContent = 'А если подумать?')],
  )
}
function swap() {
  const doSwap = () => {
    begin('swap')
    $('#box').classList.add('human')
    label.textContent = 'Я не робот'
    face(6)
    say('Сиди ровно. Я сам.')
    at(arrow, f.x + 38, f.y)
    go(arrow, boxX() + 13, innerHeight / 2 + 12, 1900, 35)
    steps(
      [
        1950,
        () => {
          $('#box').classList.remove('human')
          at(tick, boxX(), innerHeight / 2)
          face(6)
          say('С первого раза!')
        },
      ],
      [
        2000,
        () => {
          hide(tick)
          resume(100)
        },
      ],
    )
  }
  desk('Стажировка', [['Поменяться местами ⇄', doSwap, 'yes']])
  say('Дай я сам.')
  waitForAnswer()
}

function snatch() {
  if (matchMedia('(pointer:coarse)').matches) {
    say('Так. У кого тут липкие пальцы?')
    at(arrow, center() + 100, floor())
    go(arrow, f.x + 35, f.y, 1200, 36)
  } else {
    say('А это у тебя зачем?')
    caught = { ...pointer, time: performance.now() }
    document.body.classList.add('caught')
    $('#hand').hidden = false
  }
  steps(
    [
      1300,
      () => {
        face(6)
        say('Моё.')
      },
    ],
    [1300, () => reply('Ладно, забирай. Оно дёргается.', 0)],
  )
}
function peel() {
  $('#card').classList.add('peel')
  say('А это что за уголок?')
  go(f, center() + 102, innerHeight / 2 + 38, 960, 56)
  const open = () => {
    begin('source')
    perch()
    sheet(
      '// Баг. Пока не трогать.\n// Без него ничего не работает.\nconst isAlive = false',
      1400,
    )
    steps(
      [
        1400,
        () => {
          face(2)
          say('В смысле false?')
        },
      ],
      [
        2100,
        () => {
          face(9)
          sheet(
            '// ФИЧ.\n// Без меня ничего не работает.\nconst isAlive = true',
            1800,
          )
        },
      ],
      [
        1350,
        () => {
          pet.classList.add('bare')
          at(shoe, f.x + 16, f.y + 41)
          face(0)
          say('Я увольняюсь!')
          go(f, innerWidth - 46, floor(), 800)
        },
      ],
      [
        940,
        () => {
          face(1)
          say('…')
        },
      ],
      [
        900,
        () => {
          say('Тапок забыл.')
          go(f, shoe.x - 18, shoe.y - 40, 760)
          after(800, () => {
            hide(shoe)
            pet.classList.remove('bare')
            face(3)
            resume(1400)
          })
        },
      ],
    )
  }
  desk('Под обоями что-то есть', [['Потянуть ◢', open]])
  waitForAnswer()
}
function truth() {
  sheet(
    '// TODO придумать концовку\n// Успеть до конца розыгрыша\n// Если выиграем, проект можно удалить',
    1800,
  )
  face(1)
  steps(
    [1000, () => say('Какого розыгрыша?')],
    [2100, crisis],
  )
}
function crisis() {
  sheet(
    'ты › Слушай, тут для розыгрыша надо навайбкодить что-то прикольное)\n\nИИ › А давай поселим в капче наглого тамагочи. Пусть сам решает, кто тут робот 😈',
    4500,
  )
  steps(
    [
      1000,
      () => {
        face(1)
        say('Меня придумал робот…')
      },
    ],
    [2100, () => say('…чтобы я проверял, не робот ли ты?')],
    [
      2200,
      () => {
        face(10)
        scatter()
        sheet('Экзистенциальный кризис… 37%')
      },
    ],
    [
      2000,
      () => {
        pet.classList.add('block')
        say('Я НА ПРЕДЕЛЕ.')
      },
    ],
    [
      1500,
      () => {
        pet.classList.remove('block')
        face(0)
        say('Дальше сам. У меня токены закончились.')
        resume(2900)
      },
    ],
  )
}
function takeover() {
  face(7)
  steps(
    [1300, () => say('Ахуеть.')],
    [
      1700,
      () => {
        face(9)
        document.title = 'МОЯ ИГРА'
        $('#crown').hidden = false
        $('#card').classList.add('stolen')
        sheet('Автор: т̶ы̶  ФИЧ\n© ФИЧ, вообще все права мои')
        say('Ладно. Я сам участвую.')
      },
    ],
    [
      2300,
      () => {
        panel.hidden = true
        face(6)
        desk('Вторая капча. Ты достоин моей игры?', [
          ['Выдать мне приз', () => reply('Ты тут при чём? МНЕ.', 9), 'yes'],
          ['Нет', () => reply('Самокритично. Годишься.', 0)],
        ])
        waitForAnswer()
      },
    ],
  )
}
function bot() {
  sheet('Фич › Как избавиться от человека на сайте?')
  steps(
    [
      1800,
      () =>
        sheet(panel.textContent + '\nИИ › Добавьте обязательную регистрацию.'),
    ],
    [2000, () => face(1)],
    [
      1350,
      () => {
        panel.hidden = true
        question(
          'Обязательная регистрация',
          'Девичья фамилия первого питомца',
          () => reply('Даже это не помогло.', 2),
          () => reply('А я и не записывал.'),
        )
      },
    ],
  )
}

function mischief() {
  const logo = $('#logo')
  go(f, center() + 108, floor(), 1200)
  steps(
    [
      1250,
      () => {
        face(1)
        go(f, center() + 102, innerHeight / 2 - 18, 400)
        logo.style.rotate = '-30deg'
      },
    ],
    [
      480,
      () => {
        face(2)
        $('#card').classList.add('shake')
        go(f, center() + 65, innerHeight / 2 + 68, 420, 12, 360)
      },
    ],
    [
      460,
      () => {
        face(0)
        say('Так и было задумано')
      },
    ],
    [
      1600,
      () => {
        pet.classList.add('hiding')
        go(f, center() - 19, innerHeight / 2 + 8, 430, 10)
      },
    ],
    [
      620,
      () => {
        face(0)
        go(f, center() - 19, innerHeight / 2 - 55, 600)
      },
    ],
    [
      1300,
      () => {
        pet.classList.remove('hiding')
        label.textContent = 'Я не роб'
        face(3)
        say('А буквы съедобные.')
        resume()
      },
    ],
  )
}
function trial() {
  mode = 'trial'
  const bait = $('#bait')
  bait.hidden = false
  bait.onclick = () => failTrial()
  label.textContent = 'Ничего не делай • 10'
  say('Проверим выдержку. Десять секунд без кликов.')
  const lines = [
    'Забрать приз',
    'Секретная концовка',
    'Удалить аккаунт',
    'ПОМОГИТЕ',
    'Всё, можно!',
  ]
  bait.textContent = lines[0]
  let n = 10
  function count() {
    if (!--n) return idle()
    label.textContent = 'Ничего не делай • ' + n
    bait.textContent = lines[Math.floor((10 - n) / 2)]
    face([0, 1, 7, 4, 4, 9, 8, 2, 6, 0][n])
    if (n === 8) {
      const r = bait.getBoundingClientRect()
      go(f, center() + 35, r.top - 44, 540, 50)
    }
    if (n === 6) {
      at(arrow, f.x + 30, f.y)
      const r = bait.getBoundingClientRect()
      go(arrow, r.left + 16, r.bottom, 1700)
    }
    if (n === 4) {
      hide(arrow)
      say('Умираю. Срочно погладь.')
    }
    if (n === 2) perch()
    after(1000, count)
  }
  after(1000, count)
}
function failTrial() {
  begin('failed')
  face(0)
  say('Я видел. Сначала.')
  jobs = acts.indexOf(trial)
  resume(1500)
}
function quiet() {
  mode = 'quiet'
  $('#crown').hidden = true
  face(7)
  label.textContent = 'Выдержка проверена'
  say('Всё, можешь идти. Только… я тут до утра один.')
  desk('Фич подвинул тебе второй стул.', [
    ['Посижу с тобой', () => end(true), 'yes'],
    ['Завершить проверку', () => end(false)],
  ])
  $('#chairs').hidden = false
  pet.classList.add('seated')
  at(f, center() - 49, floor())
}
function end(secret) {
  if (drag) return
  begin('done')
  $('#chairs').hidden = true
  ending = secret ? 'flower' : 'normal'
  try {
    localStorage.fichWon = 'yes'
  } catch {}
  $('#crown').hidden = true
  finish.hidden = false
  finish.textContent = 'Ещё смена ↻'
  at(tick, boxX(), innerHeight / 2)
  perch()
  face(secret ? 3 : 0)
  label.textContent = secret
    ? 'Человечность подтверждена'
    : 'Выдержка проверена'
  if (!secret) {
    say('Десять секунд без кнопок. Железные нервы.')
    desk('Проверка окончена. Фич всё ещё на смене.', [
      ['Всё-таки посижу с тобой', () => end(true), 'yes'],
    ])
    return
  }
  steps(
    [
      600,
      () => {
        scatter(true)
        say('Проверка уже закончилась, а ты всё ещё здесь. Со мной.')
      },
    ],
    [
      1300,
      () => {
        face(11)
        say('На. Из тапочка сделал.\nТолько никому.', 5000)
        desk('Фич протягивает цветок', [['Взять', acceptFlower]])
      },
    ],
  )
}
function acceptFlower() {
  giftTaken = true
  begin('gift')
  face(5)
  say('Чё смотришь?')
  after(2000, sit)
}
function sit() {
  begin('sit')
  try {
    localStorage.fichSatTogether = 'yes'
  } catch {
    // The scene also works without persistent browser storage.
  }
  $('#chairs').hidden = false
  $('#fly').hidden = false
  label.textContent =
    ending === 'flower' ? 'Человечность подтверждена' : 'Выдержка проверена'
  face(3)
  perch(center() - 49)
  document.body.classList.add('dusk')
  say('Я так и думал.')
  steps(
    [
      4000,
      () => {
        face(7)
        pet.classList.add('seated')
        say('Хорошо сидим.')
      },
    ],
    [12000, () => document.body.classList.add('night')],
    [
      44000,
      () => {
        face(1)
        say('А приз-то какой хоть?', 4200)
      },
    ],
  )
}
const acts = [
  typo,
  prove,
  holiday,
  swap,
  mischief,
  codeTest,
  hesitant,
  snatch,
  why,
  peel,
  truth,
  takeover,
  bot,
  trial,
  quiet,
]
function idle() {
  if (ending === 'normal') return end(false)
  if (ending) return sit()
  begin('idle')
  face(0)
  perch(center() - 80)
  if (wonBefore && acts[jobs] === peel) {
    wonBefore = false
    const skip = () => {
      jobs = acts.indexOf(bot)
      idle()
    }
    desk('Мы это уже видели.', [
      ['Опять узнать правду', idle],
      ['Перемотать', skip, 'yes'],
    ])
    say('Я уже в курсе, что меня не существует.')
    waitForAnswer()

    return
  }
  after(650, () => acts[Math.min(jobs++, acts.length - 1)]())
}

document.addEventListener('selectionchange', () => {
  if (active && String(getSelection()).trim())
    say('Ты зачем меня синим покрасил?')
})
document.addEventListener(
  'keydown',
  (e) => {
    if (mode === 'trial' && !e.repeat) {
      e.preventDefault()
      failTrial()
    }
  },
  true,
)
document.addEventListener(
  'click',
  (e) => {
    if (mode === 'failed') {
      e.preventDefault()
      e.stopImmediatePropagation()
    }
  },
  true,
)
document.addEventListener(
  'pointerdown',
  (e) => {
    if (mode === 'trial') {
      e.preventDefault()
      e.stopImmediatePropagation()
      failTrial()
    }
  },
  true,
)
