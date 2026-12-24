'use strict'
;(function () {
  const colors = ['#ff7733', '#347cd6', '#ce437c', '#aaaead'],
    names = ['Copper', 'Cobalt', 'Berry', 'Pearl']
  const def = read('config', { color: 0, shape: 0, angle: 0, height: 0.2, level: 640 })
  let color = def.color,
    shape = def.shape,
    angle = def.angle,
    level = def.level,
    height = def.height,
    mode = 0,
    frame = 0,
    grip = null
  $('#height').value = height
  $('#shape').selectedIndex = shape
  $('#rotate').value = angle
  const count = () => Math.round(128 / height)
  const config = () => ({ color, shape, angle, height, level })
  function draw() {
    frame = 0
    let q = level / count(),
      rot = (angle * Math.PI) / 180
    $('#layer').max = count()
    $('#layer').value = level
    text('#model', $('#shape').selectedOptions[0].textContent + ' · 128 mm')
    text('#current', level + ' / ' + count())
    text('#material', names[color] + ' PLA')
    act('#colors button', color)
    text('#angle', angle + '°')
    text('#z', 'Z ' + (level * height).toFixed(2) + ' mm')
    paint((c) => {
      if (!mode) Art.vessel(q, rot, color, shape)
      else {
        c.translate(60, 140)
        c.scale(2, 2)
        Art.section(q, rot, color, shape)
      }
    })
    paint(() => Art.section(q, rot, color, shape), '#slice')
  }
  const queue = () => {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  html(
    '#colors',
    colors.map((c, i) => `<button style="--shade:${c}" aria-label="${names[i]}"></button>`).join(''),
  )
  $$('#colors button').forEach(
    (el, i) =>
      (el.onclick = () => {
        color = i
        queue()
      }),
  )
  choice('#modes', ['Perspective', 'Section'], 0, (i) => {
    mode = i
    queue()
  })
  on(
    '#shape',
    (el) => {
      shape = el.selectedIndex
      queue()
    },
    'change',
  )
  on(
    '#height',
    (el) => {
      let q = level / count()
      height = +el.value
      level = Math.max(1, Math.round(count() * q))
      queue()
    },
    'change',
  )
  on(
    '#rotate',
    (el) => {
      angle = +el.value
      queue()
    },
    'input',
  )
  on(
    '#layer',
    (el) => {
      level = +el.value
      queue()
    },
    'input',
  )
  on('#full', () => {
    level = count()
    mode = 0
    act('#modes button', 0)
    queue()
  })
  on('#save', () => {
    if (store('config', config())) note('Setup saved on this device')
  })
  $('#art').onpointerdown = (e) => {
    grip = [e.clientX, angle]
    $('#art').setPointerCapture(e.pointerId)
  }
  $('#art').onpointermove = (e) => {
    if (grip) {
      angle = ((((Math.round(grip[1] + (e.clientX - grip[0]) * 0.68) + 180) % 360) + 360) % 360) - 180
      $('#rotate').value = angle
      queue()
    }
  }
  $('#art').onlostpointercapture = () => (grip = null)
  on('#export', () => {
    dialog(
      'Export reference',
      `<p>${$('#model').textContent} · ${names[color]} PLA · ${level} layers visible</p><button id="png" class="btn">Current view · PNG</button><button class="ghost" id="json">Design settings · JSON</button>`,
    )
    on('#png', () => png('#art', 'layerlift-' + level))
    on('#json', () =>
      download(
        'layerlift.json',
        JSON.stringify(
          {
            model: $('#model').textContent,
            filament: names[color],
            layerHeightMM: height,
            visibleLayers: level,
            totalLayers: count(),
            angleDegrees: angle,
          },
          null,
          2,
        ),
        'application/json',
      ),
    )
  })
  draw()
})()
