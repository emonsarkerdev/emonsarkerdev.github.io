'use strict'
;(function () {
  const items = [
    [
      'Headlamp',
      9,
      58.6,
      'Fluted glass',
      'Retain the ribbed lens and restore the reflector behind it. The original glass gives the light its soft edge.',
      'Pressed glass',
      'Reflector polish',
    ],
    [
      'Steering wheel',
      50.8,
      50.2,
      'Walnut & alloy',
      'Follow the existing grain with a light hand finish. Three satin alloy spokes meet the rim at its original joints.',
      'Walnut',
      'Hand finishing',
    ],
    [
      'Intake',
      30.6,
      54.8,
      'Matched trumpets',
      'Polish the aluminium bells in sequence, checking their reflections against one another before fitting the assembly.',
      'Aluminium',
      'Bench polish',
    ],
    [
      'Wire wheels',
      76,
      67,
      'Laced by hand',
      'Fit the spokes in opposing pairs, then check lateral and radial runout on the truing stand.',
      'Stainless steel',
      'Spoke tension',
    ],
  ]
  let current = 0
  html(
    '#points',
    items
      .map(
        ([n, x, y]) =>
          `<button class="pin" aria-label="Inspect ${n}" style="left:${x}%;top:${y}%">+</button>`,
      )
      .join(''),
  )
  function choose(i) {
    current = (i + 4) % 4
    const [n, , , part, desc, a, b] = items[current]
    act('.pin', current)
    act('#parts button', current)
    const crop = $('#crop')
    crop.style.backgroundPosition = `${(current % 2) * 100}% ${Math.floor(current / 2) * 100}%`
    crop.setAttribute('aria-label', n)
    text('#partnum', pad(current + 1) + ' / 04 · ' + n)
    text('#part', part)
    text('#explain', desc)
    html('#details', `<div><dt>Material</dt><dd>${a}</dd></div><div><dt>Process</dt><dd>${b}</dd></div>`)
    if (!reduce)
      crop.animate(
        [
          { opacity: 0.25, transform: 'scale(.98)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 400 },
      )
  }
  choice(
    '#parts',
    items.map((x) => x[0]),
    0,
    choose,
  )
  choose(0)
  $$('.pin').forEach(
    (el, i) =>
      (el.onclick = () => {
        choose(i)
        $('#workshop').scrollIntoView()
      }),
  )
  on('#back', () => choose(current - 1))
  on('#forward', () => choose(current + 1))
  on('#zoom', () =>
    dialog(
      'Rosso ’62 · Build 017',
      '<img src="velour.webp" alt="Side view of the restored coupé" id="large">',
    ),
  )
  bindForm('form', ({ model, year, scope, goals }) => {
    const brief = `Vellaro — restoration brief\n${year} ${model.trim()}\nScope: ${scope}\n\n${goals.trim()}`
    dialog(
      'Your brief',
      `<p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(brief)}</p><button id="export" class="btn">Download brief ↓</button><button id="edit" class="ghost">Continue editing</button>`,
    )
    on('#export', () => download('restoration-brief.txt', brief))
    on('#edit', closeSheet)
  })
})()
