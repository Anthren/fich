const statusLine = document.querySelector('#status')
const reloadButton = document.querySelector('#reload')
const rate = document.querySelector('#rate')
const cells = [...document.querySelectorAll('[data-path]')]

async function count(path) {
  const signal = AbortSignal.timeout(10000)
  const response = await fetch(
    counterHost + '/counter/' + encodeURIComponent(path) + '.json',
    { credentials: 'omit', signal },
  )
  const data = await response.json()
  // GoatCounter returns HTTP 404 with a zero count for a new path.
  if (!response.ok && !(response.status === 404 && data.count === '0'))
    throw Error('Counter unavailable')
  const raw = String(data.count).replace(/[\s.,'’]/g, '')
  if (!/^\d+$/.test(raw)) throw Error('Invalid counter')
  return Number(raw)
}

async function refresh() {
  reloadButton.disabled = true
  statusLine.textContent = 'Запрашиваем сводку…'
  rate.textContent = '—'
  const totals = {}
  await Promise.all(
    cells.map(async (cell) => {
      const path = cell.dataset.path
      try {
        const value = await count(path)
        totals[path] = value
        cell.textContent = value.toLocaleString('ru-RU')
      } catch {
        cell.textContent = '—'
      }
    }),
  )
  const offered = totals['fich-offer'],
    stayed = totals['fich-stay']
  if (offered > 0 && stayed <= offered)
    rate.textContent = Math.round((100 * stayed) / offered) + '%'
  statusLine.textContent =
    Object.keys(totals).length !== cells.length
      ? 'Прочерки в сводке — счётчики недоступны. Проверь блокировщик.'
      : !offered
        ? 'Для процента пока нет данных.'
        : stayed > offered
          ? 'Ждём синхронизации счётчиков.'
          : 'Доля согласившихся среди тех, кому предложили стул.'
  reloadButton.disabled = false
}
const portrait = document.querySelector('#portrait')
let reaction = 0
portrait.onclick = () => {
  const lines = [
    '«Фотография не интерактивная. Прекрати.»',
    '«Левый, ко мне.»',
    '«Я не давал согласия на обработку моих персональных данных.»',
  ]
  portrait.style.backgroundPosition = ['33.333% 100%', '0 100%', '0 0'][
    reaction
  ]
  document.querySelector('#quote').textContent = lines[reaction]
  reaction = (reaction + 1) % lines.length
}
reloadButton.onclick = refresh
refresh()
