'use strict'
;(function () {
  const cities = ['New York', 'London', 'Tokyo', 'Dhaka'],
    zones = ['America/New_York', 'Europe/London', 'Asia/Tokyo', 'Asia/Dhaka']
  const format = zones.map(
    (timeZone) =>
      new Intl.DateTimeFormat('en-GB', {
        timeZone,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        day: '2-digit',
        month: 'short',
        hourCycle: 'h23',
      }),
  )
  let zone = read('zone', 0),
    offset = 0,
    saved = read('favourite', false)
  function time(i) {
    const parts = format[i].formatToParts(new Date(Date.now() + offset * 60000))
    return Object.fromEntries(parts.map((p) => [p.type, p.value]))
  }
  function draw() {
    const { hour, minute, second, day, month } = time(zone)
    text('#clock', `${hour}:${minute}:${second} · ${day} ${month}`)
    text('#now', offset ? 'Reset' : 'Live')
    const h = +hour + minute / 60 + second / 3600
    paint(() => Art.orWatch(425, 527, 1.02, 12, h, +second, reduce ? 0 : 1, +day))
    if ($('#zoomed')) paint(() => Art.orWatch(452, 441, 1.12, 0, h, +second, 0, +day), '#zoomed')
    if ($('#times'))
      html(
        '#times',
        cities
          .map((n, i) => {
            const p = time(i)
            return `<p class="between rule"><b>${n}</b>${p.day} ${p.month} · ${p.hour}:${p.minute}</p>`
          })
          .join(''),
      )
  }
  choice('#cities', cities, zone, (i) => {
    zone = i
    store('zone', i)
    draw()
  })
  on(
    '#moment',
    (e) => {
      offset = +e.value
      draw()
    },
    'input',
  )
  on('#now', () => {
    offset = 0
    $('#moment').value = 0
    draw()
  })
  on('#inspect', () => {
    dialog('Lune N°08', '<canvas id="zoomed" width="920" height="882"></canvas>')
    draw()
  })
  on('#compare', () => {
    dialog(
      'World time',
      '<div id="times" class="stack"></div><small>Times include your selected offset.</small>',
    )
    draw()
  })
  on('#spec', () =>
    dialog(
      'Lune N°08',
      Object.entries({
        Case: '38 mm · rose gold',
        Movement: 'Automatic',
        Dial: 'Aubergine sunburst',
        Complications: 'Date · day / night',
        Strap: 'Brown leather',
      })
        .map(([n, v]) => `<div class="between rule"><b>${n}</b>${v}</div>`)
        .join('') + '<button id="card" class="btn">Save specification sheet</button>',
    ),
  )
  $('#sheet').addEventListener('click', (e) => {
    if (e.target.id === 'card')
      download(
        'orriven-lune-08.txt',
        'ORRIVEN • Lune N°08\n' +
          $$('#sheetbody .between')
            .map((x) =>
              Array.from(x.childNodes, (n) => n.textContent.trim())
                .filter(Boolean)
                .join(' — '),
            )
            .join('\n'),
      )
  })
  function fav() {
    text('#save', saved ? '♥ Saved' : '♡ Save watch')
    $('#save').setAttribute('aria-pressed', saved)
  }
  on('#save', () => {
    saved = !saved
    store('favourite', saved)
    fav()
  })
  fav()
  Promise.all(['Bod', 'D9'].map((f) => document.fonts.load('32px ' + f))).then(() => {
    draw()
    if (!preview)
      setInterval(() => {
        if (!document.hidden) draw()
      }, 1000)
  })
})()
