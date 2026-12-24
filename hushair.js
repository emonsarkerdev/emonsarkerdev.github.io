'use strict'
;(function () {
  const modes = ['Auto', 'Boost', 'Sleep']
  let config = read('config', { value: 55, mode: 0, on: true }),
    plan = read('plan', []),
    log = read('log', []),
    drag = false,
    last = ''
  function render(save = false) {
    let { value, mode, on } = config,
      frac = (value - 30) / 40,
      r = frac * 2 * Math.PI
    text('#target', value + '%')
    $('#range').value = value
    $('#power').setAttribute('aria-pressed', on)
    text('#powerstate', on ? 'Running' : 'Standby')
    text('#state', on ? modes[mode] : 'Power off')
    text(
      '#details',
      on ? ['Balanced mist', 'High mist output', 'Low mist output'][mode] : 'Settings retained',
    )
    text('#count', plan.length || '')
    act('#mode button', mode)
    $('#down').disabled = value <= 30
    $('#up').disabled = value >= 70
    $('#gauge').style.strokeDasharray = `${frac * 798} 800`
    $('#thumb').setAttribute('cx', 150 + 127 * Math.cos(r))
    $('#thumb').setAttribute('cy', 150 + 127 * Math.sin(r))
    if (save) {
      const item = `${on ? modes[mode] : 'Off'} · ${value}%`
      if (log[0]?.item !== item) log = [{ item, at: Date.now() }, ...log].slice(0, 30)
      store('log', log)
      store('config', config)
    }
  }
  choice('#mode', modes, config.mode, (i) => {
    config.mode = i
    config.on = true
    render(true)
  })
  on('#power', () => {
    config.on = !config.on
    render(true)
  })
  on('#up,#down', (b) => {
    config.value += b.id === 'up' ? 1 : -1
    render(true)
  })
  on(
    '#range',
    (b) => {
      config.value = +b.value
      render()
    },
    'input',
  )
  on('#range', () => render(true), 'change')
  const dial = $('#dial')
  function point(e) {
    const b = dial.getBoundingClientRect(),
      dx = e.clientX - b.left - b.width / 2,
      dy = e.clientY - b.top - b.height / 2
    if (Math.hypot(dx, dy) < b.width * 0.28) return
    let a = Math.atan2(dx, -dy) / (Math.PI * 2)
    if (a < 0) a++
    config.value = 30 + Math.round(40 * a)
    render()
  }
  dial.onpointerdown = (e) => {
    if (e.target.closest('button')) return
    drag = true
    dial.setPointerCapture(e.pointerId)
    point(e)
  }
  dial.onpointermove = (e) => {
    if (drag) point(e)
  }
  dial.onlostpointercapture = () => {
    drag = false
    render(true)
  }
  function schedule() {
    dialog(
      'Daily schedule',
      `<p>Switch modes at local times while this page is open. This is a device simulation.</p>${plan.map((v, i) => `<div class="between rule"><b>${v.at}</b>${modes[v.mode] || 'Off'} · ${v.value}%<button class="link" data-del="${i}">Remove</button></div>`).join('')}<form id="add"><div class="pair"><label>Time<input name="at" type="time" value="22:00" required></label><label>Mode<select name="mode"><option>Sleep</option><option>Auto</option><option>Boost</option><option>Off</option></select></label></div><label>Target (%)<input type="number" name="value" min="30" max="70" value="${config.value}" required></label><button class="btn">Add or update time</button></form>`,
    )
    const commit = () => {
      store('plan', plan)
      render()
      schedule()
    }
    bindForm('#add', (d) => {
      plan = plan.filter((p) => p.at !== d.at)
      plan.push({ at: d.at, mode: modes.indexOf(d.mode), value: +d.value })
      plan.sort((a, b) => a.at.localeCompare(b.at))
      commit()
    })
    on('[data-del]', (b) => {
      plan.splice(+b.dataset.del, 1)
      commit()
    })
  }
  on('#schedules', schedule)
  on('#history', () =>
    dialog(
      'Recent activity',
      log
        .map(
          (v) =>
            `<div class="between rule"><b>${v.item}</b><small>${new Date(v.at).toLocaleString()}</small></div>`,
        )
        .join('') || '<p>Adjust the humidity or mode to start your activity log.</p>',
    ),
  )
  function tick() {
    const date = new Date(),
      at = pad(date.getHours()) + ':' + pad(date.getMinutes())
    if (last === at) return
    last = at
    const item = plan.find((p) => p.at === at)
    if (item) {
      config = { value: item.value, mode: Math.max(0, item.mode), on: item.mode !== -1 }
      render(true)
      note('Daily schedule applied')
    }
  }
  render()
  if (!preview) {
    tick()
    setInterval(tick, 10000)
  }
  loop(
    (t) =>
      paint(() =>
        Art.huDevice(
          412,
          630,
          1.02,
          reduce || preview ? 1 : t,
          config.value,
          config.mode,
          config.on ? [0.58, 1, 0.17][config.mode] : 0,
          1,
        ),
      ),
    reduce || preview ? 2 : 20,
  )
})()
