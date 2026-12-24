'use strict'
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)]
const id = document.body.id,
  preview = location.search.includes('preview')
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const text = (sel, value) => {
  $(sel).textContent = value
}
const html = (sel, value) => {
  $(sel).innerHTML = value
}
const on = (selector, fn, event = 'click') => {
  for (const el of $$(selector)) el.addEventListener(event, (e) => fn(el, e))
}
const act = (s, i) => $$(s).forEach((el, n) => el.setAttribute('aria-pressed', String(n === i)))
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (v) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[v],
  )
const fmt = (n, currency = 'USD') =>
  new Intl.NumberFormat(currency === 'GBP' ? 'en-GB' : 'en-US', { style: 'currency', currency }).format(n)
const pad = (n) => String(n).padStart(2, '0')
const iso = (d) => [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join('-')
function read(key, defaultValue) {
  if (preview) return defaultValue
  try {
    return JSON.parse(localStorage.getItem('emon-v1-' + id + '-' + key)) ?? defaultValue
  } catch {
    return defaultValue
  }
}
function store(key, v) {
  if (preview) return false
  try {
    localStorage.setItem('emon-v1-' + id + '-' + key, JSON.stringify(v))
    return true
  } catch {
    note('Storage is unavailable. Changes will last for this visit.')
    return false
  }
}
let timer
function note(msg) {
  const el = $('#status')
  const holder = $('#sheet').open ? $('#sheet') : document.body
  if (el.parentElement !== holder) holder.append(el)
  el.textContent = msg
  el.classList.add('show')
  clearTimeout(timer)
  timer = setTimeout(() => el.classList.remove('show'), 3000)
}
function dialog(title, content) {
  const m = $('#sheet')
  html('#sheetbody', '<h2 id="sheettitle">' + title + '</h2>' + content)
  if (!m.open) m.showModal()
  m.scrollTop = 0
}
function closeSheet() {
  $('#sheet').close()
}
function download(name, content, type = 'text/plain;charset=utf-8') {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([content], { type }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
function png(selector, name) {
  const a = document.createElement('a')
  a.download = name + '.png'
  a.href = $(selector).toDataURL('image/png')
  a.click()
}
function choice(group, options, initial, callback) {
  html(
    group,
    options
      .map((v, i) => '<button type="button" aria-pressed="' + (i === initial) + '">' + v + '</button>')
      .join(''),
  )
  const list = $$(group + ' button')
  list.forEach(
    (el, i) =>
      (el.onclick = () => {
        act(group + ' button', i)
        callback(i)
      }),
  )
}
function paint(fn, sel = '#art') {
  Art.paint($(sel), fn)
}
function loop(fn, fps = 24) {
  let last = -Infinity,
    elapsed = 0
  const draw = (now) => {
    if (document.hidden) {
      last = now
      requestAnimationFrame(draw)
      return
    }
    if (now - last >= 1000 / fps - 1) {
      const dt = Number.isFinite(last) ? Math.min(0.12, (now - last) / 1000) : 0
      elapsed += dt
      last = now
      fn(elapsed, dt)
    }
    requestAnimationFrame(draw)
  }
  requestAnimationFrame(draw)
}
function tween(seconds, fn) {
  const start = performance.now()
  let stopped = false
  function draw(now) {
    if (stopped) return
    const t = reduce ? 1 : Math.min(1, (now - start) / (seconds * 1000))
    fn(1 - (1 - t) ** 3)
    if (t < 1) requestAnimationFrame(draw)
  }
  requestAnimationFrame(draw)
  return () => {
    stopped = true
  }
}
function printPage() {
  window.print()
}
function appointment(filename, title, start, end, details) {
  const date = (d) =>
    d
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d+Z/, 'Z')
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Emon//Portfolio//EN',
    'BEGIN:VEVENT',
    'UID:' + id + '-' + date(start) + '@emonsarker591-creator.github.io',
    'DTSTAMP:' + date(new Date()),
    'DTSTART:' + date(start),
    'DTEND:' + date(end),
    'SUMMARY:' + title,
    'DESCRIPTION:' + details,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ]
  const wrap = (line) => {
    let row = '',
      result = []
    for (const character of line) {
      if (new TextEncoder().encode(row + character).length > 75) {
        result.push(row)
        row = ' '
      }
      row += character
    }
    return [...result, row].join('\r\n')
  }
  download(filename + '.ics', lines.map(wrap).join('\r\n'), 'text/calendar;charset=utf-8')
}
function bindForm(selector, fn) {
  $(selector).onsubmit = (e) => {
    e.preventDefault()
    fn(Object.fromEntries(new FormData(e.currentTarget)))
  }
}
function ready(fn) {
  document.fonts.ready.then(fn)
}
on('#project-notes', () => {
  const tpl = $('#project-copy')
  dialog(tpl.dataset.title, tpl.innerHTML)
})
on('#sheetclose', closeSheet)
on('#sheet', (m, e) => {
  if (e.target === m && !e.target.closest('#sheetbody')) {
    const r = m.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) m.close()
  }
})
if (preview) document.documentElement.classList.add('preview')
