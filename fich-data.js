// Fixed labels only. No answers, query strings, referrers or player IDs.
const fichMetrics = {
  '/fich/': 'Фич — проверка человечности',
  'fich-return': 'Возвращение в игру',
  'fich-wake': 'Фич проснулся',
  'fich-throw': 'Бросок тапка',
  'fich-shoe': 'Перехват тапка',
  'fich-tick': 'Кража галочки',
  'fich-offer': 'Предложен второй стул',
  'fich-stay': 'Согласие остаться',
  'fich-flower': 'Цветок принят',
}
const counterHost = 'https://yus.goatcounter.com'
const recorded = new Set()

function recordFich(path, repeat = false) {
  if (
    location.origin !== 'https://anthren.github.io' ||
    !['/fich/', '/fich/index.html'].includes(location.pathname) ||
    navigator.doNotTrack === '1' ||
    navigator.globalPrivacyControl ||
    navigator.webdriver ||
    !Object.hasOwn(fichMetrics, path)
  )
    return
  if (!repeat && recorded.has(path)) return
  recorded.add(path)
  const params = new URLSearchParams({
    p: path,
    t: fichMetrics[path],
    rnd: Math.random().toString(36).slice(2, 9),
  })
  if (path !== '/fich/') params.set('e', 'true')
  const pixel = new Image()
  pixel.referrerPolicy = 'no-referrer'
  pixel.src = counterHost + '/count?' + params
}
