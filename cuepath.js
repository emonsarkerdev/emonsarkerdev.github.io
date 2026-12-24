'use strict'
;(function () {
  const names = ['Iris', 'Ember', 'Tide']
  const original = Art.cpTones.map((colors, i) => ({
    colors: [...colors],
    duration: 4,
    lights: 255,
    width: [29, 42, 23][i],
    intensity: [84, 100, 77][i],
  }))
  const data = read('show', structuredClone(original))
  let selected = 0,
    playing = false,
    repeat = true,
    time = 0
  const total = () => data.reduce((s, v) => s + v.duration, 0),
    start = (i) => data.slice(0, i).reduce((s, v) => s + v.duration, 0)
  function draw() {
    const v = data[selected],
      relative = time - start(selected),
      next = data[(selected + 1) % 3]
    let fade = Math.max(0, Math.min(1, (relative - v.duration + 0.75) / 0.75))
    if (selected === 2 && !repeat) fade = 0
    const lerp = (k) => v[k] + fade * (next[k] - v[k])
    paint(() =>
      Art.cpStage(time, 1, selected + fade, lerp('intensity') / 100, lerp('width') / 30, v.lights),
    )
    $('#timeline').max = total()
    $('#timeline').value = time
    text('#time', time.toFixed(2) + ' / ' + total() + 's')
  }
  function update() {
    const v = data[selected]
    text('#amount', v.intensity + '%')
    text('#angle', v.width + '°')
    $('#brightness').value = v.intensity
    $('#width').value = v.width
    $('#length').value = v.duration
    text('#title', names[selected])
    text('#cueid', 'Cue ' + pad(selected + 1))
    data.forEach((d, i) => {
      Art.cpTones[i] = d.colors
      const b = $$('#cues button')[i]
      b.style.setProperty('--color', 'linear-gradient(130deg,' + d.colors.join(',') + ')')
      b.querySelector('small').textContent = d.duration.toFixed(1) + 's'
      b.style.flexGrow = d.duration ** 0.23
    })
    act('#cues button', selected)
    $$('#lights button').forEach((el, i) => {
      el.setAttribute('aria-pressed', !!(v.lights & (1 << i)))
      el.style.setProperty('--tone', v.colors[(Math.min(i, 7 - i) + (i > 3 ? 1 : 0)) % 3])
    })
    $$('#stops input').forEach((el, i) => (el.value = v.colors[i]))
    draw()
  }
  function play(flag) {
    playing = flag
    text('#play', playing ? 'Ⅱ Pause' : '▶ Play')
    text('#live', playing ? 'Playing' : 'Preview')
  }
  function seek(t) {
    time = Math.min(total(), t)
    const i = time >= start(2) ? 2 : time >= start(1) ? 1 : 0
    if (i !== selected) {
      selected = i
      update()
    } else draw()
  }
  html(
    '#cues',
    names.map((n) => `<button><i></i><span><b>${n}</b><small></small></span></button>`).join(''),
  )
  html(
    '#lights',
    Array.from(
      { length: 8 },
      (_, i) => `<button aria-label="Fixture ${i + 1}">${pad(i + 1)}</button>`,
    ).join(''),
  )
  html('#stops', [1, 2, 3].map((n) => `<input type="color" aria-label="Colour stop ${n}">`).join(''))
  $$('#lights button').forEach(
    (el, i) =>
      (el.onclick = () => {
        data[selected].lights ^= 1 << i
        update()
      }),
  )
  $$('#stops input').forEach(
    (el, i) =>
      (el.oninput = () => {
        data[selected].colors[i] = el.value
        update()
      }),
  )
  $$('#cues button').forEach((el, i) => (el.onclick = () => seek(start(i))))
  on('#all,#none', (el) => {
    data[selected].lights = el.id === 'all' ? 255 : 0
    update()
  })
  on(
    '#brightness,#width',
    (el) => {
      data[selected][el.id === 'width' ? 'width' : 'intensity'] = +el.value
      update()
    },
    'input',
  )
  on(
    '#length',
    (el) => {
      play(false)
      data[selected].duration = Math.min(60, Math.max(1, Math.round(+el.value)))
      time = start(selected)
      update()
    },
    'change',
  )
  on('#restore', () => {
    play(false)
    data[selected] = structuredClone(original[selected])
    time = start(selected)
    update()
  })
  on('#play', () => {
    if (time >= total()) seek(0)
    play(!playing)
  })
  on('#reset', () => {
    play(false)
    seek(0)
  })
  on('#loop', (el) => {
    repeat = !repeat
    el.setAttribute('aria-pressed', repeat)
    draw()
  })
  on(
    '#timeline',
    (el) => {
      play(false)
      seek(+el.value)
    },
    'input',
  )
  on('#save', () => {
    if (store('show', data)) note('Night set saved on this device')
  })
  on('#export', () =>
    download(
      'cuepath-night-set.csv',
      'Cue,Start (s),Duration (s),Intensity (%),Beam width,Fixtures,Colour A,Colour B,Colour C\n' +
        data
          .map((v, i) =>
            [
              names[i],
              start(i),
              v.duration,
              v.intensity,
              v.width,
              Array.from({ length: 8 }, (_, j) => (v.lights & (1 << j) ? j + 1 : ''))
                .filter(Boolean)
                .join(' / '),
              ...v.colors,
            ].join(','),
          )
          .join('\n'),
      'text/csv',
    ),
  )
  update()
  if (!preview)
    loop((t, dt) => {
      if (!playing) return
      let pos = time + dt
      if (pos >= total()) {
        if (repeat) pos %= total()
        else play(false)
      }
      seek(pos)
    }, 25)
})()
