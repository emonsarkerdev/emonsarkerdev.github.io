'use strict'
;(function () {
  const original = {
    x: 132,
    y: 15,
    material: 0,
    chairX: 18,
    chairY: 211,
    tableX: 206,
    tableY: 179,
    console: true,
    rug: true,
    floor: 0,
  }
  const objects = [
    { name: 'Sofa', label: 'Arlo 3-seat', x: 'x', y: 'y', w: 285, d: 105, h: 96 },
    { name: 'Chair', label: 'Linen lounge chair', x: 'chairX', y: 'chairY', w: 111, d: 129, h: 97 },
    { name: 'Table', label: 'Oval coffee table', x: 'tableX', y: 'tableY', w: 171, d: 83, h: 45 },
  ]
  const canvas = $('#art')
  let pos = { ...original, ...read('layout', {}) },
    history = [],
    tilt = 1,
    rotation = 0,
    cancel,
    grab,
    active = 0,
    ticking = 0
  // Measurements are in centimetres. Reserve a small clearance around each footprint.
  const footprint = (slot, item) => [slot[item.x], slot[item.y], item.w, item.d]
  function blocked(slot, index) {
    const fixed = [
      [25, 25, 56, 58],
      [79, 39, 46, 46],
      [518, 312, 55, 55],
    ]
    if (slot.console) fixed.push([431, 14, 157, 57])
    const [x, y, w, d] = footprint(slot, objects[index])
    const others = objects.filter((_, i) => i !== index).map((item) => footprint(slot, item))
    return [...fixed, ...others].some(
      ([a, b, u, v]) => x < a + u + 2 && x + w + 2 > a && y < b + v + 2 && y + d + 2 > b,
    )
  }
  if (blocked(pos, 0)) pos.console = false
  function remember() {
    if (!history.length || JSON.stringify(pos) !== JSON.stringify(history.at(-1))) history.push({ ...pos })
    if (history.length > 60) history.shift()
  }
  function queue() {
    if (!ticking) ticking = requestAnimationFrame(draw)
  }
  function draw() {
    ticking = 0
    paint(() =>
      Art.roomWorld(
        tilt,
        rotation,
        Art.prFabric[pos.material],
        (pos.x - 132) / 100,
        (pos.y - 15) / 100,
        pos,
      ),
    )
    const item = objects[active]
    text('#piece', item.label)
    text('#size', item.w + ' × ' + item.d + ' × ' + item.h + ' cm')
    for (const axis of ['x', 'y']) {
      const input = $('#' + axis),
        value = pos[item[axis]]
      input.min = 7
      input.max = axis === 'x' ? 593 - item.w : 393 - item.d
      input.value = value
      input.setAttribute('aria-valuetext', value + ' cm')
      text('#' + axis + 'val', value + ' cm')
    }
    text('#fabric', Art.prNames[pos.material])
    act('#colors button', pos.material)
    act('#flooring button', pos.floor)
    act('#pieces button', active)
    $('#rug').checked = pos.rug
    $('#console').checked = pos.console
    $('#upholstery').hidden = active !== 0
    $('#undo').disabled = !history.length
    $('#restore').disabled = !read('layout', null)
    $('#left').disabled = tilt !== 1 || rotation < -0.49
    $('#right').disabled = tilt !== 1 || rotation > 0.49
  }
  const hint = 'Drag a piece in the room or use the sliders.'
  const guide = (msg) => text('#guide', msg || hint)
  function update(changes) {
    let next = { ...pos, ...changes }
    if (objects.some((_, i) => blocked(next, i))) {
      guide('That space is occupied. Move a piece or hide the sideboard.')
      draw()
      return
    }
    if (Object.keys(changes).some((key) => changes[key] !== pos[key])) remember()
    pos = next
    guide()
    draw()
  }
  function move(dx, dy, base = pos) {
    const item = objects[active],
      x = item.x,
      y = item.y
    const next = {
      ...base,
      [x]: Math.max(7, Math.min(593 - item.w, Math.round(base[x] + dx))),
      [y]: Math.max(7, Math.min(393 - item.d, Math.round(base[y] + dy))),
    }
    if (blocked(next, active)) {
      guide('That space is occupied. Try another position.')
      return false
    }
    if (!grab && !editing) remember()
    if (grab && !grab.moved) {
      remember()
      grab.moved = true
    }
    pos = next
    guide()
    return true
  }
  choice('#views', ['2D', '3D'], 1, (i) => {
    cancel?.()
    let old = tilt
    cancel = tween(0.58, (t) => {
      tilt = old + (i - old) * t
      draw()
    })
  })
  choice(
    '#pieces',
    objects.map((it) => it.name),
    0,
    (i) => {
      active = i
      guide()
      draw()
    },
  )
  choice('#flooring', ['Oak', 'Walnut', 'Ash'], pos.floor, (i) => update({ floor: i }))
  html(
    '#colors',
    Art.prFabric
      .map(
        (c, i) =>
          '<button aria-label="' +
          Art.prNames[i] +
          '" title="' +
          Art.prNames[i] +
          '" style="--shade:' +
          c +
          '"></button>',
      )
      .join(''),
  )
  $$('#colors button').forEach((b, i) => (b.onclick = () => update({ material: i })))
  on('#console,#rug', (el) => update({ [el.id]: el.checked }), 'change')
  let editing = false
  on(
    '#x,#y',
    (el) => {
      const axis = el.id,
        delta = +el.value - pos[objects[active][axis]]
      if (move(axis === 'x' ? delta : 0, axis === 'y' ? delta : 0)) editing = true
      draw()
    },
    'input',
  )
  on('#x,#y', () => (editing = false), 'change')
  on('#x,#y', () => (editing = false), 'blur')
  on('#home', () => {
    cancel?.()
    tilt = 1
    rotation = 0
    act('#views button', 1)
    draw()
  })
  on('#right,#left', (el) => {
    rotation += ((el.id === 'left' ? -1 : 1) * Math.PI) / 12
    draw()
  })
  on('#undo', () => {
    if (history.length) pos = history.pop()
    guide()
    draw()
  })
  on('#snapshot', () => {
    const saved = store('layout', pos)
    draw()
    if (saved) note('Layout saved on this device')
  })
  on('#restore,#reset', (el) => {
    remember()
    pos = { ...original, ...(el.id === 'restore' ? read('layout', {}) : {}) }
    if (blocked(pos, 0)) pos.console = false
    active = 0
    guide()
    draw()
  })
  on('#export', () => {
    draw()
    png('#art', 'planroom-' + (tilt ? '3d' : 'plan'))
  })
  // Invert the same rotations and scale used in the room renderer.
  function fromView(x, y, z) {
    const a = (0.66 + rotation) * tilt,
      b = 0.99 * tilt,
      k = 100 / (148 - 24 * tilt)
    const u = x * k,
      v = (y * k + z * Math.sin(b)) / Math.cos(b)
    return [u * Math.cos(a) + v * Math.sin(a), -u * Math.sin(a) + v * Math.cos(a)]
  }
  canvas.onpointerdown = (e) => {
    if (grab || e.button !== 0) return
    const r = canvas.getBoundingClientRect()
    const ratio = 1 / Math.min(r.width / 1070, r.height / 1000)
    const x = (e.clientX - r.left - r.width / 2) * ratio,
      y = (e.clientY - r.top - r.height / 2) * ratio - 56 - 88 * tilt
    const hits = objects
      .map((item, i) => {
        const [cx, cy, w, d] = footprint(pos, item)
        let score = Infinity
        for (let t = 0; t <= 4; t++) {
          const [u, v] = fromView(x, y, (item.h * t) / 4)
          const a = Math.abs(300 + u - cx - w / 2) / (w / 2 + 4),
            b = Math.abs(200 + v - cy - d / 2) / (d / 2 + 4)
          if (a <= 1 && b <= 1) score = Math.min(score, a * a + b * b)
        }
        return { i, score }
      })
      .sort((a, b) => a.score - b.score)
    if (!Number.isFinite(hits[0].score)) return
    active = hits[0].i
    canvas.setPointerCapture(e.pointerId)
    grab = { x: e.clientX, y: e.clientY, old: { ...pos }, ratio, id: e.pointerId }
    guide()
    draw()
  }
  canvas.onpointermove = (e) => {
    if (!grab || grab.id !== e.pointerId) return
    const [dx, dy] = fromView((e.clientX - grab.x) * grab.ratio, (e.clientY - grab.y) * grab.ratio, 0)
    if (!grab.moved && Math.hypot(dx, dy) < 1) return
    if (move(dx, dy, grab.old)) queue()
  }
  canvas.onlostpointercapture = () => {
    grab = null
    draw()
  }
  document.fonts.load('18px Mono').then(draw)
})()
