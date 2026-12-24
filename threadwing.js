'use strict'
;(function () {
  const paths = Art.twPath(),
    n = paths.length,
    palettes = structuredClone(Art.twColors)
  const saved = read('palette', null)
  let k = saved?.k || 0,
    rotation = saved?.rotation || 0,
    position = n,
    playing = false,
    speed = 1
  if (saved) Art.twColors[k] = saved.colors
  const colors = () => Art.twColors[k]
  const labels = [
    ['Ink', 'Ocean', 'Seafoam', 'Paprika', 'Ochre', 'Linen'],
    ['Plum', 'Berry', 'Rose', 'Peony', 'Apricot', 'Butter'],
    ['Midnight', 'Twilight', 'Lilac', 'Jade', 'Amber', 'Pearl'],
  ]
  $('#rotate').value = rotation
  $('#stitches').max = n
  function draw() {
    let count = Math.floor(position)
    text('#counter', count.toLocaleString('en') + ' / ' + n.toLocaleString('en'))
    text('#deg', rotation + '°')
    $('#stitches').value = count
    text('#play', playing ? 'Ⅱ Pause' : count >= n ? '▶ Replay' : '▶ Play')
    $$('.thread').forEach((el, i) => el.classList.toggle('active', count < n && paths[count][2] === i))
    paint(() => Art.hoop(k, Math.min(1, (count + 0.001) / n), rotation))
  }
  function select(i) {
    k = i
    html(
      '#threads',
      colors()
        .map(
          (color, j) =>
            `<label class="thread"><small>${pad(j + 1)}</small><input type="color" value="${color}" aria-label="Thread ${j + 1} colour"><b>${labels[k][j]}</b><small>${paths.filter((p) => p[2] === j).length}</small></label>`,
        )
        .join(''),
    )
    $$('.thread input').forEach(
      (el, j) =>
        (el.oninput = () => {
          colors()[j] = el.value
          Art.clearStitches()
          draw()
        }),
    )
    draw()
  }
  choice('#swatch', ['Coast', 'Bloom', 'Dusk'], k, select)
  select(k)
  on(
    '#stitches',
    (b) => {
      playing = false
      position = +b.value
      draw()
    },
    'input',
  )
  on('#speed', (b) => (speed = +b.value), 'change')
  on(
    '#rotate',
    (b) => {
      rotation = +b.value
      draw()
    },
    'input',
  )
  on('#play', () => {
    if (position >= n) position = 0
    playing = !playing
    draw()
  })
  on('#reset', () => {
    Art.twColors[k] = [...palettes[k]]
    rotation = 0
    $('#rotate').value = 0
    Art.clearStitches()
    select(k)
  })
  on('#save', () => {
    if (store('palette', { k, colors: colors(), rotation })) note('Palette and rotation saved')
  })
  on('#export', () => {
    playing = false
    draw()
    dialog(
      'Export artwork',
      `<p>${Math.floor(position)} visible stitches · ${rotation}°</p><button id="raster" class="btn">Hoop image · PNG</button><button id="vector" class="ghost">Vector paths · SVG</button><button id="list" class="ghost">Thread list · CSV</button><small>For artwork review only. Machine embroidery requires a separate stitch file.</small>`,
    )
    on('#raster', () => png('#art', 'papillon'))
    on('#list', () =>
      download(
        'thread-list.csv',
        'Thread,Colour,Stitches\n' +
          colors()
            .map(
              (c, i) =>
                `${i + 1},${c},${paths.slice(0, Math.floor(position)).filter((x) => x[2] === i).length}`,
            )
            .join('\n'),
        'text/csv',
      ),
    )
    on('#vector', () => {
      const pt = (pair) => pair.map((x) => x.toFixed(2)).join(' ')
      const body = paths
        .slice(0, Math.floor(position))
        .map(
          ([a, b, i, w]) => `<path d="M${pt(a)} L${pt(b)}" stroke="${colors()[i]}" stroke-width="${w}"/>`,
        )
        .join('\n')
      download(
        'papillon.svg',
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-416 -416 832 832" width="160mm" height="160mm"><g transform="rotate(${rotation})" stroke-linecap="round">${body}</g></svg>`,
        'image/svg+xml',
      )
    })
  })
  if (!preview)
    loop((t, dt) => {
      if (!playing) return
      position = Math.min(n, position + (dt * speed * n) / 12)
      if (position >= n) playing = false
      draw()
    }, 24)
})()
