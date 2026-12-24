'use strict'
;(function () {
  const flavours = [
    [
      'Blood Orange',
      '#ffbd62',
      '#602216',
      '#f64a1d',
      'A bright citrus hit with a mellow, bittersweet finish. A little tartness cuts through the bubbles.',
      62,
      12,
    ],
    [
      'Key Lime',
      '#caf06a',
      '#123e31',
      '#47871c',
      'Fresh lime juice and zest, with a clean sparkle that pairs beautifully with a salty snack.',
      48,
      9,
    ],
    [
      'Pink Grapefruit',
      '#ffb6d1',
      '#681639',
      '#fa4975',
      'Pink grapefruit and a touch of orange. Soft at first, with a sharp, fragrant finish.',
      55,
      10,
    ],
  ]
  let index = 0,
    mix = read('mix', [2, 2, 2]),
    bag = read('bag', []),
    t = 0
  const dot = (i) => `<i class="citrus" style="--c:${flavours[i][3]}"></i>`
  function render() {
    const [, bg, fg, , desc, cal, sugar] = flavours[index]
    document.body.style.setProperty('--bg', bg)
    document.body.style.setProperty('--ink', fg)
    document.body.style.setProperty('--accent', fg)
    text('#single', 'All ' + flavours[index][0])
    text('#number', pad(index + 1))
    text('#taste', flavours[index][0])
    text('#desc', desc)
    html(
      '#stats',
      `<div><strong>${cal}</strong>kcal</div><div><strong>${sugar}g</strong>sugars</div><div><strong>330</strong>ml</div>`,
    )
    paint(() => Art.soda(index, t))
  }
  choice(
    '#pick',
    flavours.map(([name], i) => dot(i) + name),
    0,
    (i) => {
      index = i
      render()
      if (!reduce)
        $('#art').animate([{ transform: 'rotate(-9deg) scale(.83)' }, { transform: 'none' }], {
          duration: 520,
          easing: 'cubic-bezier(.1,.8,.1,1)',
        })
    },
  )
  // Draw small cans from the same vector artwork as the product hero.
  let loaded = false
  const packLabel = (parts) =>
    parts
      .map((n, i) => (n ? n + ' × ' + flavours[i][0] : ''))
      .filter(Boolean)
      .join(', ')
  function packSlots() {
    const order = mix.flatMap((n, i) => Array(n).fill(i))
    const group = $('#six')
    group.setAttribute('aria-label', packLabel(mix) || 'Empty pack')
    if (!group.children.length) {
      for (let i = 0; i < 6; i++) {
        const el = document.createElement('div')
        el.className = 'slot'
        el.setAttribute('aria-hidden', 'true')
        group.append(el)
      }
    }
    for (const [i, el] of [...group.children].entries()) {
      const type = order[i]
      if (el.dataset.type === String(type) && el.hasChildNodes()) continue
      if (type === undefined) {
        el.className = 'slot vacant'
        el.textContent = '+'
        el.dataset.type = 'undefined'
        continue
      }
      if (!loaded) continue
      el.className = 'slot'
      el.dataset.type = type
      const can = document.createElement('canvas')
      can.width = 206
      can.height = 430
      Art.paint(can, () => Art.fizzProduct(type, 103, 215, 0.5, 0))
      el.replaceChildren(can)
      if (!reduce && !preview)
        can.animate(
          [
            { transform: 'translateY(-10px) scale(.9)', opacity: 0.6 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 230 },
        )
    }
    $('#pack-info').textContent =
      order.length + ' of 6 · ' + (order.length * 330).toLocaleString('en') + ' ml'
    $('#save-pack').disabled = order.length !== 6
  }
  on('#save-pack', () => {
    if (!loaded) return
    const image = document.createElement('canvas')
    image.width = 1440
    image.height = 1080
    Art.paint(image, (c) => {
      const bg = flavours[index][1],
        ink = flavours[index][2]
      c.fillStyle = bg
      c.fillRect(0, 0, 1440, 1080)
      c.fillStyle = ink
      c.textAlign = 'center'
      c.font = '116px Fo8'
      c.fillText('fizzby', 701, 172)
      const sx = 707 + c.measureText('fizzby').width / 2
      c.save()
      c.translate(sx, 98)
      c.beginPath()
      c.moveTo(0, -30)
      c.quadraticCurveTo(3, -3, 30, 0)
      c.quadraticCurveTo(3, 3, 0, 30)
      c.quadraticCurveTo(-3, 3, -30, 0)
      c.quadraticCurveTo(-3, -3, 0, -30)
      c.fill()
      c.restore()
      c.font = '700 29px DM'
      c.fillText('MY SIX-PACK    /    6 × 330 ML', 720, 240)
      let pos = 0
      mix.forEach((n, i) => {
        for (let j = 0; j < n; j++) {
          Art.fizzProduct(i, 180 + pos * 216, 540, 0.52, pos % 2 ? 2.5 : -2.5)
          pos++
        }
      })
      c.fillStyle = ink
      c.font = '700 38px DM'
      c.fillText(packLabel(mix), 720, 894, 1290)
      c.font = '500 28px DM'
      c.fillText('Fruit soda collection   ·   $14.00', 720, 976)
    })
    const a = document.createElement('a')
    a.href = image.toDataURL('image/png')
    a.download = 'my-fizzby-six-pack.png'
    a.click()
  })

  function builder() {
    let left = 6 - mix.reduce((a, b) => a + b, 0)
    if (!preview) packSlots()
    text('#left', left ? `${left} more to complete your pack` : 'Your pack is full')
    $('#add').disabled = left > 0
    mix.forEach((n, i) => {
      text('#qty' + i, n)
      $('#minus' + i).disabled = !n
      $('#plus' + i).disabled = !left
    })
    text(
      '#count',
      bag.reduce((a, b) => a + b.units, 0),
    )
    store('mix', mix)
    store('bag', bag)
  }
  html(
    '#mix',
    flavours
      .map(
        ([n], i) =>
          `<div class="adjust">${dot(i)}<strong>${n}</strong><button aria-label="Remove ${n}" id="minus${i}">−</button><output id="qty${i}"></output><button aria-label="Add ${n}" id="plus${i}">+</button></div>`,
      )
      .join(''),
  )
  flavours.forEach((_, i) => {
    on('#minus' + i, () => {
      mix[i]--
      builder()
    })
    on('#plus' + i, () => {
      mix[i]++
      builder()
    })
  })
  on('#single', () => {
    mix = flavours.map((_, i) => (i === index ? 6 : 0))
    builder()
  })
  on('#even', () => {
    mix = [2, 2, 2]
    builder()
  })
  function cart() {
    const total = bag.reduce((a, b) => a + b.units * 14, 0)
    dialog(
      'Your bag',
      bag.length
        ? bag
            .map(
              (b, i) =>
                `<div class="adjust"><strong>Six-pack · ${fmt(b.units * 14)}<br><small>${b.mix
                  .map((v, j) => (v ? v + ' × ' + flavours[j][0] : ''))
                  .filter(Boolean)
                  .join(
                    ', ',
                  )}</small></strong><button aria-label="Remove pack" data-i="${i}" data-d="-1">−</button>${b.units}<button aria-label="Add pack" data-i="${i}" data-d="1">+</button></div>`,
            )
            .join('') +
            `<h3>Subtotal · ${fmt(total)}</h3><button class="btn" id="receipt">Download bag summary ↓</button><button class="link" id="back-to-mix">Keep mixing →</button><small>Save your selection for later. No payments or orders are collected.</small>`
        : `<p>Your bag is empty. Mix six cans to start.</p><a class="btn" id="shop" href="#pack">Build a pack →</a>`,
    )
    on('#back-to-mix', () => {
      closeSheet()
      $('#pack').scrollIntoView()
    })
    on('#shop', closeSheet)
    on('[data-d]', (el) => {
      const i = +el.dataset.i
      bag[i].units += Number(el.dataset.d)
      if (!bag[i].units) bag.splice(i, 1)
      builder()
      cart()
    })
    on('#receipt', () =>
      download(
        'fizzby-bag.txt',
        'Fizzby • Bag summary\n' +
          bag
            .map((b) => `${b.units} pack(s) of ${b.mix.map((v, i) => v + ' ' + flavours[i][0]).join(', ')}`)
            .join('\n') +
          '\nSubtotal ' +
          fmt(total) +
          '\nNo payment taken.',
      ),
    )
  }
  on('.bag', cart)
  on('#add', () => {
    const match = bag.find((b) => String(b.mix) === String(mix))
    if (match) match.units++
    else bag.push({ mix: [...mix], units: 1 })
    builder()
    cart()
  })
  builder()
  Promise.all(['Fo8', 'D7', 'D9'].map((font) => document.fonts.load('22px ' + font))).then(() => {
    loaded = true
    render()
    if (!preview) packSlots()
    if (!reduce && !preview)
      loop((s) => {
        t = s
        paint(() => Art.soda(index, t))
      })
  })
})()
