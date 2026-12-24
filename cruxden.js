'use strict'
;(function () {
  let route = 0,
    stop
  const names = ['Sundial', 'Switchback', 'Ridgeline'],
    grades = ['V1 · 6 holds', 'V3 · 6 holds', 'V5 · 7 holds']
  function trace(n, animate = true) {
    route = n
    stop?.()
    text('#route', names[n])
    text('#grade', grades[n])
    text('#chosen', 'Selected route · ' + names[n] + ' / ' + grades[n])
    const draw = (q) => paint(() => Art.cxRoute(0, 0, 1, n, q))
    if (animate) stop = tween(1.65, draw)
    else draw(1)
  }
  choice('#levels', ['Easy', 'Medium', 'Hard'], 0, trace)
  on('#replay', () => trace(route))
  trace(0, false)
  const date = $('[name=date]'),
    slot = $('[name=slot]'),
    people = $('[name=people]')
  const now = new Date(),
    soon = new Date()
  soon.setDate(now.getDate() + 1)
  date.min = iso(now)
  date.value = iso(soon)
  html('[name=people]', [1, 2, 3, 4, 5, 6].map((n) => `<option>${n}</option>`).join(''))
  function slots() {
    const weekend = [6, 0].includes(new Date(date.value + 'T12:00').getDay()),
      start = weekend ? 9 : 7,
      end = weekend ? 20 : 22
    let result = []
    for (let m = start * 60; m + 90 <= end * 60; m += 90) {
      const time = pad(Math.floor(m / 60)) + ':' + pad(m % 60)
      if (new Date(date.value + 'T' + time) > new Date()) result.push(`<option>${time}</option>`)
    }
    slot.innerHTML = result.join('') || '<option value="">Choose another date</option>'
  }
  const total = () => fmt(+people.value * ($('[name=shoes]').checked ? 17 : 14), 'GBP')
  on('[name=date]', slots, 'change')
  on('form', () => text('#price', total()), 'input')
  slots()
  text('#price', total())
  function show(d, saved = false) {
    if (!d) {
      dialog(
        'My plan',
        '<p>Choose a date and route to save a session here.</p><a id="goto" class="btn" href="#passes">Plan a visit</a>',
      )
      on('#goto', closeSheet)
      return
    }
    const when = new Date(d.date + 'T' + d.slot)
    dialog(
      saved ? 'Your saved plan' : 'Day pass',
      `<p class="kicker">South wall / ${names[d.route]}</p><h3>${when.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })} · ${d.slot}</h3><p>${d.people} ${Number(d.people) === 1 ? 'climber' : 'climbers'} · 90 min · ${d.shoes ? 'With' : 'No'} shoe hire</p><div class="between rule"><b>Total</b><strong>${d.price}</strong></div><small>For your calendar only. No booking has been made.</small>${saved ? '<button id="cal" class="btn">Add to calendar</button>' : '<button class="btn" id="confirm">Save my plan</button>'}<button id="revise" class="ghost">Edit session</button>`,
    )
    on('#confirm', () => {
      if (store('plan', d)) show(d, true)
    })
    on('#cal', () =>
      appointment(
        'cruxden',
        'Cruxden — climb plan',
        when,
        new Date(+when + 5400000),
        names[d.route] + ' · Unbooked personal plan',
      ),
    )
    on('#revise', () => {
      closeSheet()
      date.value = d.date
      slots()
      slot.value = d.slot
      people.value = d.people
      $('[name=shoes]').checked = !!d.shoes
      act('#levels button', d.route)
      trace(d.route, false)
      text('#price', total())
      $('#passes').scrollIntoView()
    })
  }
  on('#tickets', () => show(read('plan', null), true))
  bindForm('form', (d) => {
    if (new Date(d.date + 'T' + d.slot) <= new Date()) {
      slots()
      note('Choose another arrival time.')
      return
    }
    show({ ...d, route, price: total() })
  })
})()
