// Interactive illustrations by Md Emon Sarker. Coordinates are in design units.
const Art = (() => {
  'use strict'

  const PI = Math.PI,
    T = 2 * PI,
    { sin, cos, pow, abs, min, max, sqrt, floor, round, exp, hypot } = Math
  const vec = (x, y) => [x, y],
    V = new Map()
  let c, factory
  const F = (a, b, t) => a + (b - a) * t,
    clamp = (v, lo = 0, hi = 1) => max(lo, min(hi, v)),
    fract = (v) => v - floor(v),
    smooth = (t) => t * t * (3 - 2 * t),
    ease = (t) => ((t = clamp(t)), t * t * t * (10 + t * (6 * t - 15)))
  const step = (t, a, b) => ease((t - a) / (b - a)),
    pulses = (t, a, b, d, e) => step(t, a, b) - step(t, d, e),
    bounce = (v) => {
      let t = clamp(v)
      return 1 + (2.42 * (t - 1) ** 3 + 1.42 * (t - 1) ** 2)
    }
  const seed = (n) => fract(45113.391 * sin(532.276 * n + 71.11))
  const white = '#ffffff',
    ink = '#13131a',
    cream = '#fffaf1',
    lime = '#dbff48',
    orange = '#ff5726',
    violet = '#6942ff',
    paper = '#fcfcfa'
  const M = 'Mono',
    H = 'Tall',
    I = 'Fast'

  factory = (w, h) => {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    return canvas
  }
  function make(w, h, f, s = 1) {
    let old = c,
      obj = factory(round(w * s), round(h * s))
    c = obj.getContext('2d')
    c.scale(s, s)
    c.imageSmoothingEnabled = true
    c.imageSmoothingQuality = 'high'
    f(c)
    c = old
    return obj
  }
  function cache(name, w, h, paint, s = 1) {
    if (!V.has(name)) V.set(name, make(w, h, paint, s))
    return V.get(name)
  }
  function save(f) {
    c.save()
    f(c)
    c.restore()
  }
  function at(x, y, size, angle, f, sy = size) {
    c.save()
    c.translate(x, y)
    if (angle) c.rotate((angle * PI) / 180)
    if (size !== 1 || sy !== 1) c.scale(size, sy)
    f(c)
    c.restore()
  }
  function alpha(v, f) {
    if (v < 0.0005) return
    c.save()
    c.globalAlpha *= clamp(v)
    f(c)
    c.restore()
  }
  function shadow(dx, dy, blur, color, fn) {
    c.save()
    c.shadowColor = color
    c.shadowBlur = blur
    c.shadowOffsetX = dx
    c.shadowOffsetY = dy
    fn()
    c.restore()
  }
  function col(g, colors) {
    for (let [k, v] of colors.entries()) {
      if (Array.isArray(v)) g.addColorStop(v[0], v[1])
      else g.addColorStop(k / (colors.length - 1), v)
    }
    return g
  }
  const grad = (x, y, xx, yy, ...a) => col(c.createLinearGradient(x, y, xx, yy), a),
    rad = (x, y, r, ...a) => col(c.createRadialGradient(x, y, 0, x, y, r), a)
  function draw(fill, stroke, thick = 1) {
    if (fill) {
      c.fillStyle = fill
      c.fill()
    }
    if (stroke) {
      c.lineWidth = thick
      c.strokeStyle = stroke
      c.lineCap = 'round'
      c.lineJoin = 'round'
      c.stroke()
    }
  }
  function rr(x, y, w, h, r, fill, stroke, lw) {
    if (w <= 0 || h <= 0) return
    c.beginPath()
    c.roundRect(x, y, w, h, max(0, min(r, w / 2, h / 2)))
    draw(fill, stroke, lw)
  }
  function box(x, y, w, h, fill) {
    c.fillStyle = fill
    c.fillRect(x, y, w, h)
  }
  function oval(x, y, rx, ry, fill, stroke, lw = 1) {
    c.beginPath()
    c.ellipse(x, y, max(0.001, rx), max(0.001, ry), 0, 0, T)
    draw(fill, stroke, lw)
  }
  const dot = (x, y, r, f, s, lw) => oval(x, y, r, r, f, s, lw)
  function line(pts, color, lw = 2, close = false, fill = null) {
    c.beginPath()
    for (let i = 0; i < pts.length; i += 2) {
      if (i) c.lineTo(pts[i], pts[i + 1])
      else c.moveTo(pts[i], pts[i + 1])
    }
    if (close) c.closePath()
    draw(fill, color, lw)
  }
  function arc(x, y, r, start, end, col, lw) {
    c.beginPath()
    c.arc(x, y, r, start, end)
    draw(null, col, lw)
  }
  function d(str, f = null, s = null, w = 2) {
    let p = new Path2D(str)
    if (f) {
      c.fillStyle = f
      c.fill(p)
    }
    if (s) {
      c.strokeStyle = s
      c.lineJoin = 'round'
      c.lineCap = 'round'
      c.lineWidth = w
      c.stroke(p)
    }
  }
  function clip(x, y, w, h, r, fn) {
    c.save()
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.clip()
    fn(c)
    c.restore()
  }
  function text(s, x, y, size, color = ink, font = 'D7', tracking = 0, align = 'left', limit = 0) {
    c.font = size + 'px "' + font + '"'
    c.fillStyle = color
    c.textBaseline = 'alphabetic'
    c.textAlign = align
    c.letterSpacing = tracking + 'px'
    if (limit && c.measureText(s).width > limit) c.fillText(s, x, y, limit)
    else c.fillText(s, x, y)
  }
  const center = (s, x, y, size, color = ink, font = 'D7', tracking = 0, limit = 0) =>
    text(s, x, y, size, color, font, tracking, 'center', limit)
  const end = (s, x, y, size, color = ink, font = 'D7', tracking = 0, limit = 0) =>
    text(s, x, y, size, color, font, tracking, 'right', limit)
  function icon(k, x, y, size = 24, clr = ink, weight = 2) {
    at(x, y, size / 24, 0, () => {
      let p = (v) => d(v, null, clr, weight),
        t = (v) => d(v, clr)
      switch (k) {
        case 'go':
          p('M3 12H21 M14 5L21 12L14 19')
          break
        case 'ne':
          p('M4 20L20 4M5 4H20V19')
          break
        case 'prev':
          p('M14 4L6 12L14 20')
          break
        case 'next':
          p('M9 4L17 12L9 20')
          break
        case 'down':
          p('M5 9L12 16L19 9')
          break
        case 'back':
          p('M21 12H3M10 5L3 12L10 19')
          break
        case 'pin':
          p('M20 10C20 15 12 22 12 22C12 22 4 15 4 10A8 8 0 1 1 20 10Z')
          dot(12, 10, 2.45, null, clr, weight)
          break
        case 'bell':
          p('M5 11Q5 4 12 4Q19 4 19 11L21 17H3ZM10 20Q12 23 14 20M12 4V2')
          break
        case 'heart':
        case 'love': {
          let a = 'M12 21L4 13C-3 6 6 -1 12 6C18 -1 27 6 20 13Z'
          if (k === 'heart') p(a)
          else t(a)
          break
        }
        case 'home':
          p('M3 10L12 3L21 10V20Q21 21 19 21H15V14H9V21H5Q3 21 3 20Z')
          break
        case 'search':
          dot(10.5, 10.5, 7.5, null, clr, weight)
          p('M16 16L21 21')
          break
        case 'plus':
          p('M4 12H20M12 4V20')
          break
        case 'minus':
          p('M4 12H20')
          break
        case 'close':
          p('M5 5L19 19M5 19L19 5')
          break
        case 'tick':
          p('M3 12L9 18L21 5')
          break
        case 'user':
          dot(12, 8, 4.8, null, clr, weight)
          p('M3 21C3 13 21 13 21 21')
          break
        case 'ticket':
          p('M2 5H22V9C18 9 18 15 22 15V19H2V15C6 15 6 9 2 9ZM14 6V8M14 11V13M14 16V18')
          break
        case 'date':
          rr(3, 5, 18, 16, 3, null, clr, weight)
          p('M7 3V7M17 3V7M4 10H20M8 15H11')
          break
        case 'share':
          p('M12 15V2M6 8L12 2L18 8M4 12V21H20V12')
          break
        case 'play':
          t('M6 2L22 12L6 22Z')
          break
        case 'pause':
          rr(5, 3, 5, 18, 1, clr)
          rr(14, 3, 5, 18, 1, clr)
          break
        case 'bag':
          p('M4 8H20L21 22H3ZM8 10V6C8 0 16 0 16 6V10')
          break
        case 'arrowDown':
          p('M12 3V20M4 12L12 20L20 12')
          break
        case 'waves':
          p('M2 10V14M7 6V18M12 2V22M17 8V16M22 10V14')
          break
        case 'menu':
          p('M2 6H22M2 12H22M2 18H22')
          break
        case 'grid':
          for (let i of [3, 14]) for (let j of [3, 14]) rr(i, j, 7, 7, 1, null, clr, weight)
          break
        case 'skip':
          t('M3 4L16 12L3 20Z')
          p('M18 4V20')
          break
        case 'rewind':
          t('M21 4L8 12L21 20Z')
          p('M6 4V20')
          break
        case 'repeat':
          p('M18 2L22 6L18 10M22 6H8Q2 6 2 12M6 14L2 18L6 22M2 18H16Q22 18 22 12')
          break
        case 'tune':
          p('M2 7H5M10 7H22M2 17H15M20 17H22')
          dot(7.5, 7, 2.5, null, clr, weight)
          dot(17.5, 17, 2.5, null, clr, weight)
          break
        case 'clock':
          dot(12, 12, 9, null, clr, weight)
          p('M12 6V12L16 14')
          break
        case 'music':
          p('M8 17V6L21 3V15M8 10L21 7')
          oval(5, 18, 3.3, 2.5, clr)
          oval(18, 16, 3.3, 2.5, clr)
          break
        case 'folder':
          p('M2 20V4H10L13 7H22V20Z')
          break
        case 'speaker':
          p('M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18')
          break
        case 'mute':
          p('M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15')
          break
        case 'more':
          for (let n = 0; n < 3; n++) dot(4 + n * 8, 12, 1.8, clr)
          break
      }
    })
  }
  function sparkle(x, y, r, color, rot = 0) {
    at(x, y, r / 100, rot, () => d('M0 -100Q8 -8 100 0Q8 8 0 100Q-8 8 -100 0Q-8 -8 0 -100Z', color))
  }
  function timefit(t, start, end) {
    return clamp((t - start) / (end - start))
  }
  function mix(a, b, t) {
    t = clamp(t)
    const rgb = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16))
    let to = rgb(b)
    return (
      '#' +
      rgb(a)
        .map((v, i) =>
          round(F(v, to[i], t))
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    )
  }
  const many = (count, fn) => {
    for (let i = 0; i < count; i++) fn(i)
  }
  const span = (x, y, xx, yy, color, w = 2) => line([x, y, xx, yy], color, w)
  const fade = (t, a, b, e, f) => step(t, a, b) * (1 - step(t, e, f))
  const snub = (x) => 1 - pow(1 - clamp(x), 3)
  function poly(x, y, r, n, col, rot = -PI / 2, inner = r, stroke, sw = 1) {
    let v = []
    many(n * 2, (i) => {
      let h = i % 2 ? inner : r
      v.push(x + h * cos((i * PI) / n + rot), y + h * sin((i * PI) / n + rot))
    })
    line(v, stroke, sw, true, col)
  }
  function shadowBox(x, y, w, h, r, bg, shadowColor = '#00000029', size = 44, dy = 22, edge, lw = 1.7) {
    shadow(0, dy, size, shadowColor, () => rr(x, y, w, h, r, bg))
    if (edge) rr(x, y, w, h, r, null, edge, lw)
  }
  function ic(k, x, y, size, col, w = 2) {
    icon(k, x - size / 2, y - size / 2, size, col, w)
  }
  function dashLine(x, y, xx, yy, col, w = 1.5, dash = [7, 7]) {
    save(() => {
      c.setLineDash(dash)
      span(x, y, xx, yy, col, w)
    })
  }
  function frange(n, fn) {
    return Array.from({ length: n }, (_, i) => fn(i))
  }
  function clipShape(path, cb) {
    save(() => {
      c.clip(new Path2D(path))
      cb()
    })
  }
  function paintSurface(k, w, h, f, scale = 1) {
    c.drawImage(cache(k, w, h, f, scale), 0, 0, w, h)
  }
  function lens(x, y, r, fn, edge, lw = 3) {
    clip(x - r, y - r, 2 * r, 2 * r, r, fn)
    if (edge) dot(x, y, r, null, edge, lw)
  }
  function bez(a, b, c, d, f) {
    let q = 1 - f
    return q * q * q * a + 3 * q * q * f * b + 3 * q * f * f * c + f * f * f * d
  }
  function vals(v) {
    return v.map((i) => round(i * 1e3) / 1e3)
  }
  function pathStart(pts, ratio, color, width) {
    let t = clamp(ratio) * (pts.length - 1),
      i = floor(t),
      f = t - i,
      p = pts[i],
      q = pts[min(i + 1, pts.length - 1)],
      now = [F(p[0], q[0], f), F(p[1], q[1], f)]
    if (ratio > 0) line([...pts.slice(0, i + 1).flat(), ...now], color, width)
    return now
  }
  const tx = (str, x, y, s, fg = ink, f = 'D7', maxW = 0) =>
    text(str, x, y, s, fg, f, -0.037 * s, 'left', maxW)
  const tag = (s, x, y, size, fg, sp = 1.3) => text(s, x, y, size, fg, M, sp)
  const pair = (x, y, s, fn) => at(x, y, s, 0, fn)
  const settle = (t, a, b) => {
    let u = clamp((t - a) / (b - a))
    return u >= 1 ? 1 : 1 - (1 + 8 * u) * exp(-8 * u) * (1 - u * u)
  }
  function glyphRing(x, y, r, rows, fg, w = 2) {
    at(x, y, 1, 0, () => {
      for (let i = 0; i < rows; i++)
        at(0, 0, 1, (i * 360) / rows, () => span(0, -r + (i % 3 === 0 ? 19 : 9), 0, -r, fg, w))
    })
  }
  function keyline(x, y, w, fg) {
    span(x, y, x + w, y, fg, 1.6)
  }
  function textile(id, w, h, base, strength = 1) {
    c.drawImage(
      cache('txt' + id, w, h, () => {
        box(0, 0, w, h, base)
        alpha(strength, () => {
          for (let i = 0; i < h; i += 4.2) {
            box(0, i, w, 1, '#36201614')
            box(0, i + 2, w, 1, '#ffffff48')
          }
          for (let j = 0; j < w; j += 3.6) {
            box(j, 0, 1, h, '#572f1117')
            box(j + 1.7, 0, 0.8, h, '#ffffff33')
          }
          many((w * h) / 27, (i) => {
            let x = seed(i + 3) * w,
              y = seed(i + 7192) * h
            box(x, y, 2 + seed(i + 22), 1.3, seed(i) > 0.45 ? '#61350015' : '#ffffff48')
          })
        })
      }),
      0,
      0,
    )
  }
  function blitStatic(id, w, h, fn, x = 0, y = 0) {
    let data = cache(id, w, h, fn)
    c.drawImage(data, x, y)
  }

  // Fizzby • cylindrical label mapping with brushed metal, tab, rim and cold droplets.
  const fizzPal = [
    {
      name: 'Blood Orange',
      base: '#fa3b19',
      hi: '#ff8831',
      shade: '#9e2105',
      fruit: '#ff6b11',
      peel: '#ff9418',
      head: '#652018',
      bg: '#ffbd62',
      accent: '#ffdf60',
    },
    {
      name: 'Key Lime',
      base: '#24804d',
      hi: '#6ec340',
      shade: '#114b37',
      fruit: '#b0d82d',
      peel: '#80b70f',
      head: '#123e31',
      bg: '#c8ec66',
      accent: '#f4f75a',
    },
    {
      name: 'Pink Grapefruit',
      base: '#fe5282',
      hi: '#ff9abb',
      shade: '#9d1449',
      fruit: '#ff735e',
      peel: '#ffc23f',
      head: '#681639',
      bg: '#ffb5d4',
      accent: '#fff372',
    },
  ]
  const fCream = '#fff7df'
  function fWord(x, y, s, fg) {
    at(x, y, s, -6, () => {
      text('fizzby', 0, 0, 110, fg, 'Fo8', -7)
      sparkle(291, -74, 17, fg)
    })
  }
  function fWheelRaw(idx) {
    let p = fizzPal[idx],
      r = 182
    dot(0, 0, 183, p.peel)
    for (let i = 0; i < 430; i++) {
      let a = seed(i + 120) * T * 5,
        r = 166 + seed(1433 + i) * 15
      dot(r * cos(a), r * sin(a), 0.8 + seed(5021 + i) * 1.6, i % 3 ? '#fff7a864' : '#ff2c000f')
    }
    dot(0, 0, 168, '#ffe5b7')
    dot(0, 0, 161, '#fff9d2')
    let n = 10
    for (let i = 0; i < n; i++) {
      let aa = (T * i) / n + 0.005,
        ab = (T * (i + 1)) / n - 0.005,
        col =
          idx === 0
            ? mix(p.fruit, '#ff3721', seed(i))
            : idx === 1
              ? mix(p.fruit, '#e6ed5a', seed(i))
              : mix(p.fruit, '#ff3762', seed(i))
      save(() => {
        c.beginPath()
        c.moveTo(13 * cos((aa + ab) / 2), 13 * sin((aa + ab) / 2))
        c.arc(0, 0, 156 + seed(i + 11) * 3, aa, ab)
        c.closePath()
        draw(rad(0, 0, 161, p.hi, col, p.fruit), '#fff5c8', 1.7)
        c.clip()
        for (let j = 0; j < 100; j++) {
          let q = i * 191 + j,
            u = seed(q + 4406),
            a = F(aa, ab, seed(q + 210)) + u * 0.02,
            dist = 24 + u * 137
          at(dist * cos(a), dist * sin(a), 1, (a * 180) / PI, () =>
            oval(
              0,
              0,
              4 + seed(q) * 15,
              1 + seed(q + 2) * 2.7,
              j % 4 === 0
                ? '#ffffff66'
                : j % 4 === 1
                  ? '#fff1b435'
                  : j % 4 === 2
                    ? '#e3381712'
                    : '#fff9ce26',
            ),
          )
        }
      })
    }
    dot(0, 0, 18, '#fff3be')
    dot(0, 0, 8, '#ffdfa1')
    for (let j = 0; j < 4; j++) at(0, 0, 1, j * 93, () => oval(44, 14, 10, 4, '#fffee0'))
  }
  function fWheel(idx, x, y, s, r, k = 1, h = 0) {
    let mat = cache('citrus' + idx, 386, 386, () => at(193, 193, 1, 0, () => fWheelRaw(idx)), 1.5)
    at(x, y, s, r, () => {
      if (h > 0)
        for (let i = 0; i < 10; i++)
          oval(0, h * (1 - i / 10), 182, 182 * k, mix(fizzPal[idx].peel, '#842112', 0.32 * (1 - i / 10)))
      c.drawImage(mat, -193, -193 * k, 386, 386 * k)
    })
  }
  function fLabel(idx) {
    let p = fizzPal[idx]
    return cache(
      'fwrap' + idx,
      544,
      762,
      () => {
        box(0, 0, 544, 762, p.base)
        for (let i = 0; i < 10; i++) {
          at(272, 460, 1, 36 * i + 15, () => line([0, 0, -40, -500, 65, -500], null, 0, true, p.hi + '3d'))
        }
        center('SPARKLING  SODA', 272, 124, 22, fCream, 'D9', 2.1)
        at(46, 305, 1.47, 0, () => fWord(0, 0, 1, fCream))
        center(p.name.toUpperCase(), 272, 379, 30, p.accent, 'D9', -0.65)
        at(272, 524, 1, -12, () => {
          for (let i = 0; i < 14; i++) at(0, 0, 1, (i * 360) / 14, () => oval(0, -92, 28, 32, p.accent))
          dot(0, 0, 100, p.accent)
          dot(-31, -18, 10, p.shade)
          dot(31, -18, 10, p.shade)
          arc(0, 2, 50, 0.18, PI - 0.18, p.shade, 8)
          line([-54, 15, -44, 7], p.shade, 6)
          line([44, 7, 54, 15], p.shade, 6)
        })
        center('330 mL   /   11.2 FL OZ', 272, 705, 17, fCream, 'D7', 1.5)
        for (let i = 0; i < 21; i++) {
          let x = 18 + seed(i + 1) * 510
          if (x > 74 && x < 464) continue
          dot(x, 133 + seed(i + 3) * 525, 6 + seed(i + 60) * 11, null, p.accent, 2.6)
        }
      },
      1.52,
    )
  }
  function fWrapMap(idx) {
    let m = fLabel(idx),
      iw = m.width,
      ih = m.height,
      src = m.getContext('2d').getImageData(0, 0, iw, ih).data
    let w = 640,
      h = 1440
    return cache('fWrapped' + idx, w, h, () => {
      const out = c.createImageData(w, h),
        data = out.data
      for (let i = 0; i < w; i++) {
        let theta = Math.asin(clamp(((i + 0.5) / w) * 2 - 1, -1, 1)),
          x = floor((theta / PI + 0.5) * iw),
          off = 10 * cos(theta)
        for (let j = 0; j < h; j++) {
          let y = floor((((j / h) * 779 - off) / 769) * ih)
          if (y < 0 || y >= ih) continue
          let a = (y * iw + x) * 4,
            b = (j * w + i) * 4
          data[b] = src[a]
          data[b + 1] = src[a + 1]
          data[b + 2] = src[a + 2]
          data[b + 3] = src[a + 3]
        }
      }
      c.putImageData(out, 0, 0)
    })
  }
  function fTin(idx) {
    let p = fizzPal[idx]
    return cache(
      'fizzcan' + idx,
      410,
      854,
      () => {
        at(205, 425, 1, 0, () => {
          const steel = grad(
            -168,
            0,
            168,
            0,
            [0, '#565459'],
            [0.055, '#d9d7cd'],
            [0.11, '#686671'],
            [0.21, '#ffffff'],
            [0.32, '#898992'],
            [0.43, '#4a4850'],
            [0.6, '#c4c4cc'],
            [0.73, '#fffdf9'],
            [0.86, '#47464a'],
            [0.94, '#ebebea'],
            [1, '#848184'],
          )
          rr(-145, 353, 290, 47, 19, steel)
          oval(0, 389, 143, 14, steel)
          oval(0, 392, 137, 11, '#2c242682')
          let path =
            'M-148 -378 C-148 -342 -173 -341 -173 -305 L-173 323 C-173 354 -157 352 -146 381 Q0 405 146 381 C157 352 173 354 173 323 L173 -305 C173 -341 148 -342 148 -378 Q0 -357 -148 -378Z'
          d(path, p.base)
          save(() => {
            let outline = new Path2D(path)
            c.clip(outline)
            let mat = fWrapMap(idx)
            c.drawImage(mat, -173, -380, 346, 779)
            box(
              -175,
              -398,
              350,
              792,
              grad(
                -174,
                0,
                174,
                0,
                [0, '#280b1478'],
                [0.022, '#fff8ed5c'],
                [0.06, '#1905102e'],
                [0.105, '#1d070e49'],
                [0.19, '#4505050f'],
                [0.28, '#fff1d949'],
                [0.35, '#fff9ee1b'],
                [0.5, '#ffe8e000'],
                [0.72, '#3a001318'],
                [0.84, '#2909184b'],
                [0.91, '#1a05105f'],
                [0.97, '#ffe9bf35'],
                [1, '#10081798'],
              ),
            )
            box(
              -175,
              -380,
              350,
              779,
              grad(
                0,
                -380,
                0,
                399,
                [0, '#1e0c134f'],
                [0.025, '#260f1650'],
                [0.057, '#fffae740'],
                [0.09, '#ffead605'],
                [0.14, '#18091500'],
                [0.84, '#190a1d00'],
                [0.93, '#19001524'],
                [0.956, '#fffced4f'],
                [0.969, '#31071876'],
                [1, '#070412a8'],
              ),
            )
            for (let k = 0; k < 320; k++) {
              let u = seed(k + 37.2),
                x = 334 * (seed(k + 97.1) - 0.5),
                y = 675 * (seed(k + 45) - 0.5)
              if (abs(x) < 105 && y > -223 && y < 27 && k % 3) continue
              let size = 0.8 + u ** 5 * 6.9,
                w = size * (1 - 0.65 * (abs(x) / 175) ** 3)
              oval(x + 0.9, y + 1.3, w, size, '#2103103d')
              oval(x, y, w, size, grad(x, y - size, x, y + size, '#2b0d2854', '#44112410', '#fffcdd83'))
              oval(x - w * 0.26, y - size * 0.52, w * 0.34, size * 0.15, '#ffffffcd')
            }
          })
          rr(-151, -399, 302, 28, 9, steel)
          oval(0, -375, 151, 14, steel)
          oval(0, -392, 151, 18, steel, '#eee8da', 2)
          oval(0, -392, 142, 13, '#403e45')
          oval(0, -390, 138, 10, grad(-150, 0, 151, 0, '#918e87', '#f5f1ed', '#999594', '#fffdf0'))
          oval(-42, -391, 39, 5, '#6d6869')
          oval(22, -390, 45, 7, steel, '#9f9a94', 1.8)
          oval(39, -390, 16, 4, '#6a6769')
        })
      },
      1.32,
    )
  }
  function fizzProduct(i, x, y, s, r) {
    at(x, y, s, r, () => c.drawImage(fTin(i), -205, -425, 410, 854))
  }

  // Planroom. Projected 3D furniture, window, flooring and accessories in metric units.
  const prInk = '#153436',
    prGrey = '#687875',
    prTeal = '#017d6a',
    prPaper = '#f8faf6'
  const prFabric = ['#e1a345', '#427f74', '#bc6848', '#e5d8c9']
  const prNames = ['Saffron', 'Juniper', 'Terracotta', 'Oat']
  function prLogo(x, y, s, col) {
    at(x, y, s, 0, () => {
      line([0, 22, 34, 2, 67, 22, 34, 42], null, 0, true, col)
      line([1, 30, 31, 48, 31, 79, 1, 61], null, 0, true, col)
      line([38, 48, 67, 30, 67, 45, 38, 64], null, 0, true, col)
    })
  }
  function roomWorld(tilt = 1, turn = 0, sofa = prFabric[0], dx = 0, dy = 0, layout = {}) {
    let a = (0.66 + turn) * tilt,
      ca = cos(a),
      sa = sin(a),
      b = 0.99 * tilt,
      cb = cos(b),
      sb = sin(b),
      k = F(148, 124, tilt)
    let origin = [535, 556 + 88 * tilt]
    function P(x, y, z = 0) {
      x -= 3
      y -= 2
      return [origin[0] + k * (x * ca - y * sa), origin[1] + k * ((x * sa + y * ca) * cb - z * sb)]
    }
    function seg(arr, fg, lw = 1.2) {
      line(
        arr.flatMap((v) => P(...v)),
        fg,
        lw,
      )
    }
    function face(pts, fg, edge = 0) {
      line(
        pts.flatMap((v) => P(...v)),
        edge || fg,
        edge ? 0.85 : 0.65,
        true,
        fg,
      )
    }
    function plane(z, f) {
      save(() => {
        let o = P(0, 0, z)
        c.transform(ca * k, sa * k * cb, -sa * k, ca * k * cb, o[0], o[1])
        f()
      })
    }
    function cub(
      x,
      y,
      z,
      w,
      h,
      d,
      top,
      left = mix(top, '#29212b', 0.24),
      right = mix(top, '#311923', 0.12),
    ) {
      let a = x + w,
        b = y + h,
        u = z + d
      if (tilt > 0.005) {
        face(
          [
            [x, b, z],
            [a, b, z],
            [a, b, u],
            [x, b, u],
          ],
          left,
        )
        face(
          [
            [a, y, z],
            [a, b, z],
            [a, b, u],
            [a, y, u],
          ],
          right,
        )
      }
      face(
        [
          [x, y, u],
          [a, y, u],
          [a, b, u],
          [x, b, u],
        ],
        top,
      )
    }
    function pad(x, y, z, w, h, d, r, color) {
      let n = max(2, round(5 + d * 32 * tilt))
      for (let i = 0; i <= n; i++) {
        let frac = i / n,
          lift = z + d * frac,
          q = i === n ? 0.014 : 0
        plane(lift, () => {
          let base = mix(color, '#3b1d18', 0.17 + 0.13 * (1 - frac))
          let g =
            i === n
              ? grad(
                  x,
                  y,
                  x + w * 0.36,
                  y + h,
                  mix(color, '#ffffff', 0.2),
                  color,
                  mix(color, '#46322e', 0.077),
                )
              : grad(x, y, x + w, y + h, base, mix(base, '#130a15', 0.08), mix(base, white, 0.08))
          rr(x + q, y + q, w - 2 * q, h - 2 * q, r, g)
          if (i === n)
            rr(
              x + q + 0.015,
              y + q + 0.015,
              w - 2 * q - 0.03,
              h - 2 * q - 0.03,
              r - 0.013,
              null,
              mix(color, white, 0.35),
              0.008,
            )
        })
      }
    }
    function cyl(x, y, z, r, h, color, top = color, r2 = r) {
      let a = P(x, y, z),
        b = P(x, y, z + h)
      let g = grad(
        a[0] - r * k,
        a[1],
        a[0] + r * k,
        a[1],
        mix(color, '#180815', 0.35),
        color,
        mix(color, white, 0.31),
        mix(color, '#43212a', 0.17),
      )
      oval(a[0], a[1], r * k, r * k * cb, g)
      if (tilt > 0.01) {
        line(
          [a[0] - r * k, a[1], b[0] - r2 * k, b[1], b[0] + r2 * k, b[1], a[0] + r * k, a[1]],
          null,
          0,
          true,
          g,
        )
      }
      oval(b[0], b[1], r2 * k, r2 * k * cb, top)
    }
    function stain(x, y, w, h, o = 0.21, z = 0.005) {
      plane(z, () =>
        at(
          x,
          y,
          1,
          0,
          () => {
            oval(
              0,
              0,
              w,
              w,
              rad(
                0,
                0,
                w,
                '#291911' +
                  round(255 * o)
                    .toString(16)
                    .padStart(2, '0'),
                '#1a0e0400',
              ),
            )
          },
          h / w,
        ),
      )
    }
    function plant(x, y, z, r, height, pot) {
      stain(x, y, r * 2, r * 1.6, 0.25, z + 0.005)
      cyl(x, y, z, r * 0.66, r * 1.33, pot, mix(pot, '#100a00', 0.65), r)
      for (let j = 0; j < 17; j++) {
        let a = j * 2.401,
          phi = cos(a),
          th = sin(a),
          v = (cos(j * 3.3) + 1) / 2
        let xx = x + phi * r * (0.35 + v * 1.16),
          yy = y + th * r * (0.35 + v * 1.15),
          zz = z + height * (0.65 + 0.31 * seed(j + 44))
        let u = P(x, y, z + 1.27 * r),
          tip = P(xx, yy, zz)
        let dx = tip[0] - u[0],
          dy = tip[1] - u[1],
          lens = max(6, hypot(dx, dy) * 0.58),
          width = k * r * (0.22 + seed(j + 33) * 0.14)
        line([...u, ...tip], '#365332', 1.25)
        at(tip[0], tip[1], 1, (Math.atan2(dy, dx) * 180) / PI, () => {
          let path =
            'M' +
            -lens * 0.64 +
            ' 0 Q' +
            -lens * 0.15 +
            ' ' +
            -width * 1.56 +
            ' ' +
            lens * 0.51 +
            ' 0 Q' +
            -lens * 0.04 +
            ' ' +
            width * 1.35 +
            ' ' +
            -lens * 0.64 +
            ' 0'
          d(path, grad(0, -width, 0, width, j % 3 ? '#2a4e38' : '#0d3f2d', j % 2 ? '#84a25b' : '#486e46'))
          line([-lens * 0.58, 0, lens * 0.24, 0], '#c5d58173', 0.74)
        })
      }
    }
    const wood = '#b7774c',
      cream = '#f2eee2',
      charcoal = '#34383b'
    const floorTones = [
      ['#d9b587', '#edcfaa', '#c49e6d'],
      ['#ab795a', '#c69474', '#865334'],
      ['#d0c7bc', '#f1e8db', '#b6a598'],
    ][layout.floor || 0]
    // Floating slab, oak planks and back walls
    plane(-0.18, () => {
      for (let j = 1; j <= 12; j++) {
        let l = j * 0.033
        rr(-l, -l + 0.13, 6 + l * 2, 4 + l * 2, l, '#1d4a3f05')
      }
    })
    cub(-0.09, -0.09, -0.17, 6.18, 4.18, 0.17, '#e7cfaa', '#bb9372', '#d3a67b')
    plane(0.001, () => {
      clip(0, 0, 6, 4, 0, () => {
        for (let r = 0; r < 22; r++) {
          for (let j = -1; j < 6; j++) {
            let x = j * 1.6 + seed(12 + r) * 1.5,
              y = r * 0.194
            rr(
              x,
              y,
              1.6,
              0.194,
              0,
              mix(floorTones[0], floorTones[1], seed(j * 32 + r)),
              floorTones[2],
              0.004,
            )
            for (let i = 0; i < 4; i++) {
              let start = x + seed(i + j) * 0.7
              line([start, y + 0.02 + 0.038 * i, start + 0.76, y + 0.02 + 0.038 * i], '#ac683f25', 0.004)
            }
          }
        }
      })
    })
    let wt = 2.5
    cub(-0.09, -0.09, 0, 6.18, 0.12, wt, '#f9f7ef', '#edeae2', '#cbc7bd')
    cub(-0.09, 0.03, 0, 0.12, 4.06, 0.56, '#fcf8ee', '#ccc6bc', '#dad8ce')
    cub(-0.09, 0.03, 0.56, 0.12, 0.68, 1.94, '#fdfbf7', '#c3c1b5', '#d9d7ce')
    cub(-0.09, 3.38, 0.56, 0.12, 0.71, 1.94, '#fdfbf7', '#bbbbaf', '#d9d7ce')
    cub(-0.09, 0.71, 2.28, 0.12, 2.67, 0.22, '#fdfbf7', '#bbb7a7', '#d9d7ce')
    if (tilt > 0.01) {
      // Garden window on the left
      let glass = (y, z) => P(-0.02, y, z)
      let pt = glass(0.7, 2.25)
      let sky = grad(pt[0], pt[1], pt[0], pt[1] + k * 2.25, '#91bee0', '#dbedec', '#9db7a7', '#648f6e')
      face(
        [
          [-0.02, 0.71, 0.56],
          [-0.02, 3.38, 0.56],
          [-0.02, 3.38, 2.28],
          [-0.02, 0.71, 2.28],
        ],
        sky,
      )
      for (let i = 0; i < 7; i++)
        cub(
          -0.012,
          0.77 + i * 0.37,
          0.57,
          0.013,
          0.31,
          0.23 + 0.08 * cos(i * 9),
          i % 2 ? '#d6d9cf' : '#b0bcb4',
        )
      for (let y of [0.71, 1.59, 2.46, 3.335]) cub(-0.03, y, 0.56, 0.095, 0.045, 1.72, cream)
      cub(-0.03, 0.71, 1.86, 0.09, 2.67, 0.049, cream)
      cub(-0.03, 0.7, 0.54, 0.17, 2.72, 0.047, '#eae4da')
      cub(0.03, 0.03, 0, 5.95, 0.052, 0.1, cream)
      cub(0.03, 0.03, 0, 0.055, 3.95, 0.1, cream)
      // Art prints aligned with wall
      for (let j = 0; j < 2; j++) {
        let x = 1.98 + j * 0.86
        cub(x, 0.03, 1.19, 0.72, 0.065, 0.96, wood, '#664634', '#8b6247')
        face(
          [
            [x + 0.03, 0.098, 1.23],
            [x + 0.69, 0.098, 1.23],
            [x + 0.69, 0.098, 2.11],
            [x + 0.03, 0.098, 2.11],
          ],
          '#fffbf3',
        )
        save(() => {
          let o = P(x + 0.11, 0.101, 1.35)
          c.transform(ca * k, sa * k * cb, 0, -k * sb, o[0], o[1])
          clip(0, 0, 0.5, 0.67, 0, () => {
            box(0, 0, 0.5, 0.67, j ? '#f8e3ba' : '#ffe8cc')
            dot(j ? 0.32 : 0.17, 0.47, 0.115, j ? '#e98639' : '#c25835')
            dot(0.04, -0.07, j ? 0.49 : 0.34, j ? '#c65936' : '#395441')
            dot(0.47, -0.099, 0.34, j ? '#305552' : '#e89537')
          })
        })
      }
      plane(0.01, () => {
        for (let j = 0; j < 3; j++)
          line(
            [0.02, 0.81 + 0.91 * j, 2.44, 1.13 + 0.91 * j, 2.48, 1.9 + 0.91 * j, 0.02, 1.58 + 0.91 * j],
            null,
            0,
            true,
            '#fffbcb55',
          )
      })
    }
    // Sideboard, ceramic vases, books
    if (layout.console !== false) {
      stain(5, 0.44, 1.4, 0.58)
      cub(4.33, 0.17, 0.07, 1.52, 0.51, 0.5, wood, '#aa7145', '#966338')
      for (let i = 0; i < 4; i++) {
        cub(4.34 + i * 0.38, 0.681, 0.09, 0.355, 0.015, 0.44, '#cb9761', '#c18b57', '#915327')
        seg(
          [
            [4.52 + i * 0.38, 0.71, 0.39],
            [4.52 + i * 0.38, 0.71, 0.43],
          ],
          '#7c5840',
          2,
        )
      }
      cub(4.31, 0.14, 0.56, 1.57, 0.57, 0.054, '#ce935a')
      cub(4.49, 0.23, 0.62, 0.51, 0.31, 0.06, prTeal)
      cub(4.52, 0.29, 0.68, 0.45, 0.29, 0.075, '#eadabd')
      plant(5.55, 0.36, 0.62, 0.147, 1.09, '#c76443')
    }
    plant(0.53, 0.54, 0.01, 0.242, 1.6, '#b66c44')
    // Woven rug
    if (layout.rug !== false) {
      stain(3.2, 2.38, 2.25, 1.5)
      plane(0.026, () => {
        rr(1.25, 1.06, 3.42, 2.41, 0.09, '#f5efe0', '#d4c8b3', 0.018)
        for (let i = 0; i < 70; i++) {
          let x = 1.29 + 0.048 * i
          line([x, 3.45, x - 0.009, 3.52], '#f4ebdd', 0.022)
        }
        for (let j = 0; j < 5; j++) {
          rr(
            1.35 + 0.08 * j,
            1.16 + 0.08 * j,
            3.22 - 0.16 * j,
            2.21 - 0.16 * j,
            0.115,
            null,
            j % 2 ? '#d7cebd' : '#c9b39e',
            0.013,
          )
        }
        for (let i = 0; i < 7; i++) {
          let x = 1.91 + i * 0.35
          line([x, 1.75, x + 0.18, 2.25, x, 2.74, x - 0.17, 2.25], null, 1, true, '#e4d4bd')
        }
      })
    }
    function shiftTo(x, y) {
      const origin = P(0, 0),
        target = P(x, y)
      c.save()
      c.translate(target[0] - origin[0], target[1] - origin[1])
    }
    // Three-seat sofa
    let offset = P(dx, dy),
      zero = P(0, 0)
    c.save()
    c.translate(offset[0] - zero[0], offset[1] - zero[1])
    stain(2.8, 0.83, 2.22, 0.88, 0.41, 0.038)
    for (let i of [1.55, 3.94]) for (let j of [0.31, 1]) cyl(i, j, 0.008, 0.044, 0.2, '#483021')
    pad(1.34, 0.17, 0.16, 2.82, 1.02, 0.22, 0.085, mix(sofa, prInk, 0.12))
    pad(1.36, 0.15, 0.34, 2.78, 0.24, 0.55, 0.08, sofa)
    for (let j = 0; j < 3; j++) {
      let x = 1.558 + j * 0.798
      pad(x, 0.357, 0.35, 0.779, 0.825, 0.19, 0.073, sofa)
      pad(x, 0.296, 0.532, 0.779, 0.238, 0.427, 0.08, mix(sofa, white, 0.12))
    }
    for (let x of [1.324, 3.96]) pad(x, 0.287, 0.359, 0.211, 0.914, 0.375, 0.073, sofa)
    for (let [x, s] of [
      [1.63, '#fcf4d6'],
      [3.56, '#315957'],
    ])
      pad(x, 0.54, 0.525, 0.36, 0.198, 0.36, 0.081, s)
    c.restore()
    // A freestanding task light
    cyl(1.02, 0.62, 0.006, 0.226, 0.043, charcoal)
    cyl(1.02, 0.62, 0.05, 0.019, 1.56, charcoal)
    cyl(1.02, 0.62, 1.41, 0.27, 0.3, '#eac88d', '#f9e3b3', 0.153)
    // Lounge seat
    shiftTo(((layout.chairX ?? 18) - 18) / 100, ((layout.chairY ?? 211) - 211) / 100)
    stain(0.79, 2.77, 0.9, 0.97, 0.29, 0.029)
    pad(0.21, 2.14, 0.14, 1.04, 1.24, 0.32, 0.12, '#e7dfcd')
    pad(0.18, 2.12, 0.37, 0.25, 1.28, 0.46, 0.1, '#eee6dd')
    for (let y of [2.11, 3.23]) pad(0.39, y, 0.42, 0.9, 0.173, 0.215, 0.068, '#e6d6c4')
    pad(0.44, 2.32, 0.46, 0.78, 0.91, 0.1, 0.13, '#fff3dc')
    pad(0.43, 2.57, 0.56, 0.215, 0.43, 0.41, 0.073, '#c16d42')
    c.restore()
    // Oval coffee table and its contents
    shiftTo(((layout.tableX ?? 206) - 206) / 100, ((layout.tableY ?? 179) - 179) / 100)
    stain(2.93, 2.14, 1.27, 0.73, 0.36, 0.042)
    for (let x of [2.44, 3.32]) cyl(x, 2.19, 0.042, 0.136, 0.31, '#654338')
    pad(2.06, 1.79, 0.34, 1.71, 0.828, 0.108, 0.4, '#ab6e40')
    cub(2.56, 2, 0.456, 0.37, 0.38, 0.052, prInk)
    cub(2.6, 2.05, 0.51, 0.374, 0.366, 0.054, '#edd9b6')
    cyl(3.31, 2.139, 0.46, 0.154, 0.13, cream, '#79533c', 0.105)
    cyl(3.31, 2.139, 0.59, 0.084, 0.085, cream, '#8d693d')
    c.restore()
    plant(5.46, 3.41, 0, 0.254, 1.67, '#d38055')
    if (tilt < 0.025)
      alpha(1 - tilt / 0.025, () => {
        let [x, y] = P(0, 4.24)
        line([x, y, x + 6 * k, y], prTeal, 1.6)
        line([x, y - 6, x, y + 6], prTeal, 1.5)
        line([x + 6 * k, y - 6, x + 6 * k, y + 6], prTeal, 1.6)
        rr(x + 3 * k - 54, y - 20, 108, 40, 5, white)
        center('6.00 m', x + 3 * k, y + 6, 18, prTeal, M)
        let [xx, yy] = P(-0.25, 0)
        at(xx, yy, 1, 90, () => {
          line([0, 0, 4 * k, 0], prTeal, 1.3)
          rr(2 * k - 49, -17, 98, 34, 6, white)
          center('4.00 m', 2 * k, 6, 18, prTeal, M)
        })
      })
  }

  // Layerlift / helically fluted open vessel. Orthographic projection and software depth buffer.
  // The slicer, cutaway and print preview all use the same surface and layer height.
  const ll = {
    bg: '#191b1e',
    shade: '#222428',
    raised: '#303238',
    edge: '#3d4045',
    orange: '#ff7434',
    gray: '#b0b4bb',
    dim: '#8e939d',
    hot: '#fff0bc',
  }
  const llMat = [
    ['#632113', '#fd5715', '#ffb459', '#fff5cb'],
    ['#102b60', '#297acd', '#81e8fa', '#e4fffc'],
    ['#431433', '#cc3876', '#ffa6a2', '#ffd7b4'],
    ['#203541', '#61747a', '#e7e5d9', '#fffdf5'],
  ]
  function llRGB(hex) {
    return [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16))
  }
  function llRadius(h, a, v = 0) {
    let shape =
      v === 0
        ? 154 + 75 * sin(PI * min(1, h * 1.36)) - 50 * sin(PI * clamp((h - 0.55) / 0.59)) + 35 * h * h
        : v === 1
          ? 130 + 80 * sin(PI * h) + 21 * cos(2 * PI * h)
          : 177 - 47 * cos(h * PI)
    let n = [16, 9, 21][v],
      w = n * (a + h * [1.54, -1.87, 1.16][v])
    return shape + (v === 1 ? 23 : 15) * (0.64 * cos(w) + 0.3 * cos(2 * w) + 0.06 * cos(3 * w))
  }
  function llPoint(h, a, rot = 0, v = 0, inset = 0) {
    let r = llRadius(h, a, v) - inset
    return [
      294 + cos(a + rot) * r,
      686 - 602 * h + 0.325 * sin(a + rot) * r,
      (500 * sin(a + rot) * r) / 250 + 170 * h,
    ]
  }
  function llMesh(q = 1, rot = 0, material = 0, variant = 0, start = 0) {
    const W = 588,
      Ht = 793
    let b = make(W, Ht, () => {
      let image = c.createImageData(W, Ht),
        p = image.data,
        zbuf = new Float32Array(W * Ht).fill(-1e4)
      let palette = llMat[material].map(llRGB),
        cols = frange(256, (i) => {
          let v = i / 255,
            seg = v < 0.46 ? 0 : v < 0.82 ? 1 : 2,
            p = seg === 0 ? v / 0.46 : seg === 1 ? (v - 0.46) / 0.36 : (v - 0.82) / 0.18
          return palette[seg].map((a, j) => round(F(a, palette[seg + 1][j], p)))
        })
      function vertex(h, a, inner, lip = false) {
        let [x, y, z] = llPoint(h, a, rot, variant, inner)
        let r = llRadius(h, a, variant) - inner,
          dr = (llRadius(h, a + 0.002, variant) - llRadius(h, a - 0.002, variant)) / 0.004
        let dz = (llRadius(h + 0.002, a, variant) - llRadius(h - 0.002, a, variant)) / 2.408,
          u = a + rot - Math.atan2(dr, r)
        let nx = cos(u),
          nz = sin(u),
          ny = -dz
        let ln = hypot(nx, nz, ny),
          brightness = (-0.64 * nx + 0.55 * nz + 0.57 * ny) / ln
        let glint =
          pow(max(0, (-0.36 * nx + 0.86 * nz + 0.36 * ny) / ln), 32) +
          0.48 * pow(max(0, (0.96 * nx + 0.24 * nz + 0.14 * ny) / ln), 25)
        let col = inner
          ? 0.062 + 0.44 * pow(clamp((h - q + 0.35) / 0.35), 2) * (0.6 + 0.4 * cos(u + 0.2))
          : 0.21 +
            0.44 * brightness +
            0.32 * glint +
            0.1 * (h + 0.44 * cos(a + rot * 1.15)) +
            0.18 * (1 - abs(nz))
        if (lip) col = 0.83 + 0.07 * cos(u * 2.1)
        return [x, y, z, clamp(col, 0.01, 0.999) * 255, h]
      }
      function tri(a, b, d) {
        let x0 = a[0],
          y0 = a[1],
          x1 = b[0],
          y1 = b[1],
          x2 = d[0],
          y2 = d[1],
          dx = x0 - x2,
          dy = y0 - y2,
          gx = x1 - x2,
          gy = y1 - y2
        let det = dx * gy - dy * gx
        if (abs(det) < 1e-6) return
        let xS = max(0, Math.ceil(min(x0, x1, x2))),
          xE = min(W - 1, floor(max(x0, x1, x2))),
          yS = max(0, Math.ceil(min(y0, y1, y2))),
          yE = min(Ht - 1, floor(max(y0, y1, y2)))
        let ax = gy / det,
          ay = -gx / det,
          bx = -dy / det,
          by = dx / det
        for (let j = yS; j <= yE; j++) {
          let h = j - y2,
            i = xS - x2,
            tt = ax * i + ay * h,
            ss = bx * i + by * h
          for (let k = xS; k <= xE; k++, ss += bx, tt += ax) {
            let rs = 1 - tt - ss
            if (tt < -0.00001 || ss < -0.00001 || rs < -0.00001) continue
            let n = j * W + k,
              z = tt * a[2] + ss * b[2] + rs * d[2]
            if (z < zbuf[n]) continue
            zbuf[n] = z
            let hh = tt * a[4] + ss * b[4] + rs * d[4],
              sh = tt * a[3] + ss * b[3] + rs * d[3]
            let color = cols[clamp(round(sh + 3.4 * cos(hh * T * 193)), 0, 255)]
            p[n * 4] = color[0]
            p[n * 4 + 1] = color[1]
            p[n * 4 + 2] = color[2]
            p[n * 4 + 3] = 255
          }
        }
      }
      let N = 156
      function ring(h, inner, lip) {
        return frange(N + 1, (i) => vertex(h, (i * T) / N, inner, lip))
      }
      function connect(r, s) {
        for (let i = 0; i < N; i++) {
          tri(r[i], r[i + 1], s[i])
          tri(s[i + 1], s[i], r[i + 1])
        }
      }
      for (let k of [11, 0]) {
        let low = k ? max(start, q - 0.35) : start,
          n = max(1, Math.ceil((q - low) * 70))
        let r = ring(low, k)
        for (let j = 1; j <= n; j++) {
          let s = ring(min(q, low + j / 70), k)
          connect(r, s)
          r = s
        }
      }
      connect(ring(q, 0, true), ring(q, 11, true))
      if (q < 0.35 && start === 0) {
        let center = [294, 686, 0, 33, 0],
          row = ring(0, 11)
        for (let i = 0; i < N; i++) tri(center, row[i], row[i + 1])
      }
      c.putImageData(image, 0, 0)
    })
    return b
  }
  function llDraw(x, y, scale, q, rot, mat, v, st = 0, label = '') {
    let draw = () => c.drawImage(llMesh(q, rot, mat, v, st), 0, 0)
    at(x, y, scale, 0, () => {
      if (label) paintSurface('LL-' + label, 588, 793, draw)
      else draw()
    })
  }
  function llWire(x, y, scale, rot, v = 0, t = 0, e = 1, color = '#9dacc575') {
    at(x, y, scale, 0, () => {
      for (let k = 0; k <= 22; k++) {
        let h = F(t, e, k / 22)
        line(frange(169, (i) => llPoint(h, (i * T) / 168, rot, v).slice(0, 2)).flat(), color, 1.35)
      }
      many(48, (j) =>
        line(
          frange(66, (i) =>
            llPoint(F(t, e, i / 65), (j * T) / 48 - 0.75 * F(t, e, i / 65), rot, v).slice(0, 2),
          ).flat(),
          color,
          1.35,
        ),
      )
    })
  }

  // Independent watchmaker. A 24-hour wheel, a 12-hour hand and a midnight date jump.
  const orWine = '#330e20',
    orPaper = '#f8e9d2',
    orGold = '#f8c790',
    orPale = '#fff7e7'
  function orMark(x, y, s, fg) {
    at(x, y, s, 0, () => {
      oval(-6, 0, 14, 23, null, fg, 2.6)
      oval(6, 0, 14, 23, null, fg, 2.6)
      sparkle(0, 0, 9, fg)
    })
  }
  function orRim(x = 0, w = 400) {
    return grad(
      x - w,
      -w,
      x + w,
      w,
      '#68361c',
      '#efc389',
      '#fff7dc',
      '#865239',
      '#fff1c9',
      '#c48144',
      '#f7be8a',
      '#502917',
      '#fff2b7',
      '#b07645',
    )
  }
  function orCase() {
    for (let f of [-1, 1])
      at(0, 0, 1, f < 0 ? 180 : 0, () => {
        rr(
          -165,
          224,
          330,
          685,
          36,
          grad(
            -169,
            0,
            169,
            0,
            '#100812',
            '#4e2b27',
            '#864737',
            '#371c20',
            '#1a0910',
            '#422425',
            '#0f0708',
          ),
        )
        clip(-156, 234, 312, 679, 20, () => {
          many(7400, (i) => {
            let x = seed(32 + i) * 312 - 156,
              y = 230 + seed(2345 + i) * 689
            oval(
              x,
              y,
              seed(i + 281) * 4 + 0.3,
              seed(i + 901) * 1.7 + 0.18,
              seed(i + 6) > 0.6 ? '#efbf7b1e' : '#0000002b',
            )
          })
          for (let side of [-1, 1]) dashLine(side * 141, 266, side * 141, 900, '#edbe7b8a', 3.3, [12, 8])
        })
        rr(-152, 332, 304, 51, 16, '#1d0a0e', '#ae6e49', 2)
        for (let side of [-1, 1])
          at(
            0,
            0,
            side,
            0,
            () => {
              d(
                'M144 265L153 415Q185 431 205 409L244 246Z',
                grad(136, 0, 221, 0, '#2c100a', '#eac194', '#613318', '#ffe0b4', '#874d31'),
                orGold,
                1.5,
              )
              d('M164 296L171 413L187 402L220 259Z', '#f7dfb864')
            },
            1,
          )
      })
    rr(336, -44, 58, 88, 9, orRim(356, 58))
    for (let i = 0; i < 18; i++) rr(359, -43 + i * 5, 37, 2.8, 1.4, '#351621a0')
    span(391, -38, 391, 38, '#faddac', 3)
    shadow(-17, 22, 32, '#1603159e', () => dot(0, 6, 365, '#532819'))
    dot(0, 0, 365, orRim())
    dot(0, 0, 360, null, '#fff2cc', 2.6)
    dot(0, 0, 351, grad(0, -344, 0, 344, '#50220c', '#d6aa72', '#fffad9', '#8b501f', '#fff0b8'))
    dot(0, 0, 346, orRim())
    dot(0, 0, 333, '#140d16', '#62371e', 6)
    dot(0, 0, 329, rad(43, 35, 327, '#5f4461', '#352138', '#1c1027', '#150d17'))
    for (let i = 0; i < 1200; i++) {
      let q = (i * T) / 1200
      span(
        36 * sin(q),
        36 * cos(q),
        320 * sin(q),
        320 * cos(q),
        seed(i) > 0.56 ? '#ffdab219' : '#00000520',
        1.06,
      )
    }
    dot(0, 0, 313, null, '#eecc9c', 1.6)
    dot(0, 0, 274, null, '#b1906770', 1.6)
    many(60, (i) =>
      at(0, 0, 1, 6 * i, () => {
        span(0, -305, 0, i % 5 ? -296 : -285, i % 5 ? '#dba882' : orPale, i % 5 ? 1.9 : 4.4)
        if (i % 5 === 0 && i % 15 !== 0) {
          shadow(1, 5, 5, '#04020a', () =>
            line([-7, -271, 7, -271, 2, -223, -2, -223], orGold, 1, true, orRim(2, 40)),
          )
          span(0, -266, 0, -237, orPale, 3)
        }
      }),
    )
    center('XII', 0, -226, 59, orPaper, 'Bod', -3)
    center('IX', -241, 19, 55, orPaper, 'Bod', -3)
    center('VI', 0, 267, 58, orPaper, 'Bod', -2)
    rr(208, -22, 62, 44, 4, '#7a452e', orGold, 2)
    rr(211, -19, 56, 38, 3, orPaper)
    orMark(0, -182, 0.65, orGold)
    center('ORRIVEN', 0, -122, 29, orPale, 'Bod', 4.2)
    center('A U T O M A T I C', 0, -92, 12, orGold, 'D6', 1)
    dot(0, 131, 83, '#0e0c1c', orRim(0, 130), 5)
    many(24, (i) => at(0, 131, 1, i * 15, () => span(0, -78, 0, i % 3 ? -74 : -71, orGold, 1.6)))
  }
  function orWatch(x, y, s, rot, h = 10.13, sw = 0, m = 0, day = 12) {
    at(x, y, s, rot, () => {
      c.drawImage(
        cache('orCase', 850, 1710, () => at(423, 855, 1, 0, orCase)),
        -423,
        -855,
      )
      center(String(day), 239, 12, 31, orWine, 'D8', -1.7)
      at(0, 131, 1, h * 15 - 180, () => {
        lens(0, 0, 68, () => {
          box(
            -72,
            -74,
            144,
            148,
            grad(0, -67, 0, 69, '#74371d', '#e9a760', '#ffdf9d', '#745986', '#202445', '#121124'),
          )
          many(28, (i) => {
            let a = seed(i + 2) * 112 - 56,
              b = seed(i + 777) * 52 + 3
            sparkle(a, b, seed(i + 276) * 3 + 1, orPale)
          })
          many(13, (i) => at(0, -39, 1, (i * 360) / 13, () => span(0, -14, 0, -18, orWine, 1.55)))
          dot(0, -39, 11, orWine)
          dot(0, 36, 15, orPaper)
          dot(-6, 32, 14, '#2d2448')
        })
      })
      span(-65, 131, 65, 131, '#f0b979', 1.75)
      poly(0, 68, 6, 3, orPale, PI / 2)
      function hand(deg, len, w) {
        at(0, 0, 1, deg, () => {
          let p = [0, -len, w, -len * 0.67, w * 0.48, 31, -w * 0.48, 31, -w, -len * 0.67]
          shadow(3, 6, 8, '#12091fc9', () =>
            line(p, '#fde5bb', 1.7, true, grad(-w, 0, w, 0, '#a36839', '#fff3d7', '#905229', '#f2c292')),
          )
          line([0, -len, 0, 18, -w * 0.43, 21, -w, -len * 0.67], null, 1, true, '#fff1c7')
        })
      }
      hand(h * 30, 193, 12)
      hand((h % 1) * 360, 277, 8.2)
      at(0, 0, 1, sw * 6, () => {
        span(0, 72, 0, -302, '#e99965', 3.1)
        dot(0, 64, 9, '#281427', orGold, 3)
      })
      dot(0, 0, 15, orRim(0, 24))
      dot(0, 0, 7, '#412331', orGold, 2)
      lens(0, 0, 332, () => {
        let f = 64 * sin((sw * PI) / 6) * m
        box(
          -332,
          -332,
          664,
          664,
          grad(
            -325 + f,
            -270,
            295 + f,
            298,
            [0, '#fff3cd35'],
            [0.25, '#ffe9d108'],
            [0.37, '#fffde81a'],
            [0.386, '#ffe9d100'],
            [0.71, '#00000004'],
            [1, '#8389c42c'],
          ),
        )
      })
    })
  }

  // A tropical macaw rig with an articulated wing, beak, tuft and pupils.
  const luV = '#5125bc',
    luD = '#2b124b',
    luLil = '#e6dcff',
    luEgg = '#fffcf4',
    luY = '#ffdc4d',
    luG = '#19b478',
    luO = '#ff5951'
  function luStar(x, y, s, r = 0, bg = luY) {
    at(x, y, s, r, () => {
      poly(0, 0, 62, 5, bg, -PI / 2, 36)
      oval(-12, -4, 3.6, 7, luD)
      oval(12, -4, 3.6, 7, luD)
      arc(0, 3, 9, 0.42, 2.68, luD, 3)
    })
  }
  function luMascot(x, y, s, t = 0, talk = 0, cheer = 0) {
    let l = sin(t * PI),
      bob = 5 * l + cheer * 13 * sin(t * T),
      beak = talk * (0.19 + 0.81 * abs(sin(t * PI * 4.6))),
      blink =
        1 -
        0.95 *
          (fade(t, 1.31, 1.4, 1.45, 1.54) +
            fade(t, 5.22, 5.3, 5.34, 5.46) +
            fade(t, 8.69, 8.77, 8.83, 8.92))
    const green = '#60ed97',
      cyan = '#008970',
      dk = '#102642'
    at(x, y, s, -5 + 2 * sin((t * PI) / 2), () => {
      oval(0, 196, 118, 13, '#35178035')
      for (let j of [-1, 1])
        at(23, 110, 0.98, -56 + j * 8 + 4 * l, () => {
          d('M-15 0 Q-32 107 5 158Q30 115 17 4Z', j > 0 ? cyan : '#0fa189')
          d('M-9 124L5 158L16 119Z', luY)
        })
      for (let j of [-1, 1])
        at(45 * j, 177, 1, 0, () => {
          span(0, -39 + bob * 0.19, 0, 6, '#ee9223', 13)
          for (let k of [-1, 0, 1]) span(-5, 0, k * 18 - 5, 10 - abs(k) * 6, '#ffae29', 13)
        })
      at(0, bob, 1, 0, () => {
        at(-84, -13, 1, 25 + 11 * l - 126 * cheer, () => {
          d('M1 10 Q-59 39 -36 126 Q-8 117 4 85 Q8 111 27 110 Q45 33 1 10Z', cyan)
          d('M-31 30Q-63 74 -37 120 Q-10 81 -15 52Z', green)
        })
        d(
          'M-101 -41 C-170 130 -45 180 41 161 Q141 142 115 -57Z',
          grad(10, -10, 40, 179, '#00b581', '#009873', '#00786b'),
        )
        oval(-17, 55, 87, 101, grad(-40, 18, -21, 158, '#fff16a', '#ffda42', '#ff9e2e'))
        for (let k = 0; k < 3; k++) arc(-26 + k * 26, 89 + 15 * (k % 2), 10, 0.5, 2.67, '#ef902e', 4.7)
        let wing = -19 + 13 * cos(t * PI) - 101 * cheer - 18 * talk * sin(t * PI * 2)
        at(84, 10, 1, wing, () => {
          d('M-14 -8C38 -22 67 42 37 133Q12 131 8 97Q-6 112 -20 103Q-54 64 -34 16Z', cyan)
          d(
            'M-17 -11Q58 -25 37 113Q17 87 17 68Q15 88 1 87Q-22 65 -13 38Q-25 52 -36 45Q-53 -2 -17 -11Z',
            grad(-21, 0, 39, 114, green, '#15c67a'),
          )
          d('M-16 2Q25 -6 29 52Q16 40 9 28 Q3 36 -4 34 Q-22 25 -16 2Z', '#b6f86d')
        })
        at(-1, -61 + 3 * sin(t * PI * 2), 1, -4 * sin((t * PI) / 2), () => {
          at(20, -89, 1, 4 * l, () => {
            d('M-29 4 Q-79 -85 10 -28 Q20 -79 46 -35Q76 -52 75 -23 Q66 11 21 21Z', '#24c880')
          })
          d(
            'M-131 -18 C-116 -149 107 -143 130 -30 C167 132 -158 145 -131 -18Z',
            grad(-67, -95, 25, 102, '#c2f765', '#85f16a', '#17c888'),
          )
          d(
            'M-86 53C-152 12 -101 -84 -33 -48 C20 -82 96 -66 100 10 Q100 78 0 93 Q-70 87 -86 53Z',
            grad(0, -66, 0, 99, '#fffdf8', '#ffeec4'),
          )
          for (let j of [-1, 1]) {
            let x = -9 + j * 56
            at(
              x,
              3,
              1,
              0,
              () => {
                oval(0, 0, 16.4, 24.1, dk)
                dot(-5, -8, 5.5, white)
                dot(6, 5, 2.6, '#aceffc')
              },
              blink,
            )
            oval(x + j * 17, 38, 15.5, 8, '#ff995e')
            arc(x - 4, -22, 18, 3.86, 5.41, dk, 6)
          }
          at(-13, 33, 1, 0, () => {
            at(
              0,
              12,
              1 + beak * 0.06,
              -8 * beak,
              () => {
                oval(-2, 9, 29, 19 + beak * 11, '#481c43')
                oval(-6, 19 + beak * 9, 15, 6 + beak * 2, '#ff7976')
                d('M-29 7Q-11 39 26 12 Q-11 56 -29 7Z', '#f27225')
              },
              1 + beak * 0.34,
            )
            d(
              'M-43 8Q-32 -23 -4 -22Q26 -21 33 9Q-6 3 -35 26Z',
              grad(-10, -28, 12, 18, '#ffcc32', '#ff762a'),
            )
            d('M-39 6Q-22 -23 -9 -15Q-15 0 -39 6Z', '#ffeb81')
          })
        })
      })
    })
  }

  // A connected room humidifier and companion app.
  const huInk = '#183d3b',
    huMint = '#b8efd8',
    huFog = '#f3f5f0',
    huGold = '#d5984a',
    huD = '#102c2b',
    huGreen = '#167f69'
  function huMark(x, y, s, fg) {
    at(x, y, s, 0, () => {
      for (let j = 0; j < 3; j++) d('M' + 12 * j + ' -1c18 -19 -13 -25 5 -46', null, fg, 5.4)
      tx('hushair', 56, -1, 64, fg, 'G8')
    })
  }
  function huDeviceBase() {
    let ivory = grad(
      -273,
      0,
      265,
      43,
      '#93a596',
      '#c6cabb',
      '#e6e7db',
      '#fffff9',
      '#f0eee2',
      '#b4baac',
      '#729087',
    )
    let oak = grad(-243, 0, 273, 10, '#814d32', '#cea274', '#f2cc93', '#bf8046', '#96633e', '#805135')
    oval(0, 241, 256, 64, '#16342a')
    d('M-252 173H252V233C252 317 -252 317 -252 233Z', oak)
    many(95, (j) => {
      let a = (PI * (0.5 + j)) / 95,
        x = 251 * cos(a),
        y = 235 + 58 * sin(a)
      span(x, y - 28, x + sin(j), y, '#48250e41', 1.8)
    })
    d(
      'M-265 -198 C-265 -231 -244 -253 -202 -259 H202Q265 -251 265 -198V188C265 300 -265 300 -265 188Z',
      ivory,
    )
    clipShape('M-265 33Q-1 197 265 33V188C265 300 -265 300 -265 188Z', () => {
      many(21, (j) =>
        many(87, (i) => {
          let u = ((i + (j % 2) * 0.5 + 0.5) / 87) * PI,
            a = sin(u),
            x = 264 * cos(u),
            y = 47 + 77 * a + 7.15 * j
          oval(x, y + 1.17, 1.86 * a, 1.68, '#fafffaad')
          oval(x, y, 1.92 * a, 1.82, '#2e443b9d')
        }),
      )
    })
    oval(0, -217, 263, 66, '#a4b8ab', '#fcfff8', 3)
    oval(0, -218, 250, 59, oak, '#c6b9a2', 2)
    many(25, (j) => oval(0, -218, 244 - j * 6, 57 - j * 1.17, null, j % 3 ? '#65452442' : '#fad5aa3b', 1.2))
    oval(0, -217, 113, 29, '#e4d6b7', '#654129', 1.5)
    oval(0, -218, 103, 25, grad(0, -245, 0, -194, '#162f27', '#638275'), '#e7ebde', 4)
    for (let i = 0; i < 7; i++) oval(0, -217, 20 + 10 * i, 4 + i * 2.58, null, '#abc5b8', 1.5)
    rr(-66, -134, 132, 178, 56, grad(-60, -113, 51, 26, '#34504c', '#07221f'), '#fffff7', 3)
    ic('waves', 0, -94, 24, huMint)
    text('hushair', 0, 91, 24, '#49665f', 'G8', -0.9, 'center')
  }
  function huDevice(x, y, s, t, target, mode = 0, amt = 0.9, m = 1) {
    at(x, y, s, -2, () => {
      oval(-12, 242, 421, 100, rad(-22, 247, 378, '#173b2c66', '#29473626', '#183d3b00'))
      c.drawImage(
        cache('hushUnit', 560, 620, () => at(280, 300, 1, 0, huDeviceBase)),
        -280,
        -300,
      )
      center(round(target) + '%', 0, -29, 43, huMint, 'G8', -2.3)
      center(amt ? ['AUTO', 'BOOST', 'SLEEP'][mode] : 'OFF', 0, 8, 13, '#a7d5c4', M, 1.43)
      let lcol = mode === 2 ? '#a999fe' : mode === 1 ? '#75fbff' : '#b8ffbd'

      if (amt) oval(0, -217, 97, 23, null, lcol, 2.7)
      alpha(amt, () => {
        many(m ? 26 : 11, (j) => {
          let a = seed(j * 26.45) * 6.28,
            points = []
          let n = m ? 33 : 22
          for (let p = 0; p <= n; p++) {
            let u = p / n,
              z = u * u,
              h = 250 + seed(j + 67) * 168
            let phase = u * 7 + a - (PI * t) / 3,
              dx = (20 + 103 * z) * sin(phase) + cos(a) * 33 * (1 - u) + 48 * z
            points.push(dx, -217 - u * h + 4 * cos(a))
          }
          line(
            points,
            grad(0, -212, 0, -597, '#ffffff0e', m ? '#ffffff16' : '#ffffff2a', '#ffffff00'),
            10 + seed(j + 77) * 22,
          )
        })
      })
    })
  }

  // Threadwing. The decorative veins and wing panels use paired cubic splines.
  // Each satin stitch travels between those splines with alternating direction.
  const twBlue = '#142c62',
    twDark = '#19274a',
    twSky = '#d8e5fb',
    twSoft = '#fdf8ed'
  const twColors = [
    ['#172e57', '#267eaa', '#64c8c6', '#ff6e47', '#edab2f', '#faf1ce'],
    ['#411744', '#9c3f74', '#fa97b9', '#e25244', '#ff9857', '#fff1ab'],
    ['#181b3c', '#575cca', '#b4b3ff', '#44b880', '#f9bc45', '#fff3ec'],
  ]
  let twMap = null
  function twPath() {
    if (twMap) return twMap
    let parts = []
    function leaf(a, b, l, r, tone, res, size = 2.9) {
      let p = [],
        prev
      for (let j = 0; j < res; j++) {
        let q = j / (res - 1),
          xy = (v) => [bez(a[0], v[0], v[2], b[0], q), bez(a[1], v[1], v[3], b[1], q)]
        let u = xy(l),
          v = xy(r)
        if (j % 2) [u, v] = [v, u]
        p.push([u, v, tone, size, seed(823 * j + parts.length * 467)])
      }
      parts.push(p)
    }
    for (let s of [1, -1]) {
      const L = (a, b, l, r, col, N, w) => {
        let f = (v) => v.map((el, j) => (j % 2 ? el : el * s))
        leaf(f(a), f(b), f(l), f(r), col, N, w)
      }
      L([11, 18], [181, 245], [28, 173, 74, 314], [419, 84, 221, 34], 0, 172, 4.7)
      L([8, 56], [310, -251], [5, -130, 173, -240], [230, 89, 373, -133], 0, 220, 5.65)
    }
    for (let s of [1, -1]) {
      const L = (a, b, l, r, col, N, w) => {
        let f = (v) => v.map((el, j) => (j % 2 ? el : el * s))
        leaf(f(a), f(b), f(l), f(r), col, N, w)
      }
      L([28, 62], [130, 217], [31, 160, 61, 225], [98, 89, 132, 146], 2, 92)
      L([42, 56], [206, 178], [134, 93, 164, 203], [183, 58, 209, 126], 1, 90)
      L([95, 46], [243, 111], [181, 45, 204, 115], [200, 5, 240, 44], 3, 85)
      L([26, 18], [142, -175], [30, -80, 91, -141], [66, -3, 145, -94], 1, 108)
      L([46, 21], [236, -210], [120, -80, 145, -175], [191, -14, 249, -135], 2, 146)
      L([75, 27], [271, -105], [176, -9, 231, -96], [230, 23, 278, -90], 1, 108)
      L([37, 17], [106, -87], [37, -33, 72, -83], [63, -7, 93, -59], 4, 60)
      L([66, 23], [185, -125], [119, -20, 123, -85], [160, -21, 184, -84], 5, 82)
      L([115, 16], [219, -42], [160, 4, 183, -21], [185, 18, 212, -29], 3, 71)
    }
    for (let s of [-1, 1]) {
      for (let j = 0; j < 8; j++) {
        let q = j / 7,
          x = s * (257 + 39 * sin(PI * q) - 37 * q * q),
          y = -213 + 207 * q,
          r = 7 + 4 * sin(q * PI)
        leaf(
          [x, y - r],
          [x, y + r],
          [x - r * 1.6, y - r * 0.8, x - r * 1.6, y + r * 0.8],
          [x + r * 1.6, y - r * 0.8, x + r * 1.6, y + r * 0.8],
          j % 2 ? 5 : 4,
          15,
          2.5,
        )
      }
      for (let j = 0; j < 6; j++) {
        let a = j * 0.28 + 0.29,
          x = s * (122 + 108 * cos(a)),
          y = 82 + 147 * sin(a),
          r = 8 + 5 * sin(a * 2)
        leaf(
          [x, y - r],
          [x, y + r],
          [x - r * 1.4, y - r * 0.6, x - r * 1.4, y + r * 0.6],
          [x + r * 1.4, y - r * 0.6, x + r * 1.4, y + r * 0.6],
          j % 2 ? 3 : 4,
          14,
          2.5,
        )
      }
    }
    leaf([0, -65], [0, 190], [-35, -42, -17, 171], [35, -42, 17, 171], 0, 134, 3.6)
    for (let i = 0; i < 8; i++) {
      let y = i * 20 - 24
      leaf([-12, y], [12, y], [-12, y - 12, 12, y - 12], [-11, y + 7, 11, y + 7], 4, 16, 2.45)
    }
    for (let s of [1, -1]) {
      let path = []
      many(69, (j) => {
        let pos = (k) => [s * (10 + 70 * k * k), -54 - 92 * sin(1.92 * k)]
        path.push([pos(j / 69), pos((j + 1) / 69), 0, 5, seed(j + 2)])
      })
      parts.push(path)
      leaf(
        [s * 80, -153],
        [s * 80, -129],
        [s * 62, -147, s * 62, -129],
        [s * 98, -147, s * 98, -129],
        3,
        21,
        2,
      )
    }
    return (twMap = parts.flat())
  }
  function twStrip(p, colors) {
    let [a, b, k, w, v] = p,
      col = colors[k]
    span(...a, ...b, mix(col, '#190a0f', 0.21 + v * 0.24), w + 0.9)
    span(...a, ...b, mix(col, white, 0.08 + v * 0.14), w * 0.73)
    span(
      F(a[0], b[0], 0.12 + v * 0.36),
      F(a[1], b[1], 0.12 + v * 0.36),
      F(a[0], b[0], 0.83),
      F(a[1], b[1], 0.83),
      mix(col, white, 0.24 + v * 0.32),
      0.88,
    )
  }
  function twButterfly(x, y, s, palette = 0, q = 1, rot = 0) {
    let v = twPath(),
      n = floor(q * v.length),
      chunk = n === v.length ? n : floor(n / 156) * 156,
      key = 'tw-' + palette + '-' + chunk
    if (V.size > 14) clearStitches()
    at(x, y, s, rot, () => {
      c.drawImage(
        cache(key, 710, 608, () =>
          at(355, 305, 1, 0, () => {
            for (let j = 0; j < chunk; j++) twStrip(v[j], twColors[palette])
          }),
        ),
        -355,
        -305,
      )
      for (let j = chunk; j < n; j++) twStrip(v[j], twColors[palette])
    })
    let z = v[min(n, v.length - 1)][1]
    return [x + s * z[0], y + s * z[1]]
  }
  function twHoop(x, y, sc, col = 0) {
    at(x, y, sc, 0, () => {
      c.drawImage(
        cache('twhoop' + col, 960, 978, () =>
          at(480, 505, 1, 0, () => {
            const brass = grad(-58, 0, 62, 2, '#755728', '#f2d472', '#94702e', '#f3d898', '#b88034')
            shadow(-4, 14, 20, '#0b202942', () => dot(0, 0, 439, '#7d532a'))
            rr(-48, -471, 96, 47, 5, brass)
            rr(-73, -467, 146, 18, 5, brass, '#825920', 2)
            rr(-81, -471, 42, 24, 4, brass)
            many(8, (i) => span(-79 + i * 5, -469, -79 + i * 5, -449, '#553b286f', 1.5))
            dot(
              0,
              0,
              441,
              grad(-370, -425, 404, 401, '#af6c35', '#ecc18b', '#92572b', '#e9aa65', '#8a4717', '#f2c67f'),
              '#88572e',
              1.7,
            )
            many(8, (i) => dot(0, 0, 421 + 2.6 * i, null, i % 2 ? '#fff3cd62' : '#69310e4a', 1.38))
            lens(
              0,
              0,
              413,
              () => {
                at(-417, -417, 1, 0, () =>
                  textile('tw' + col, 834, 834, [twSoft, '#f7d3dc', '#f1e8d4'][col], 0.88),
                )
                dot(0, 0, 414, rad(0, 0, 420, [0, '#61381000'], [0.93, '#77401600'], [1, '#62442c36']))
              },
              '#85541f',
              3,
            )
          }),
        ),
        -480,
        -505,
      )
    })
  }

  // A three-cue stage previsualisation with independent fixtures, pan, colour and beam spread.
  const cpBase = '#101017',
    cpSurface = '#1b1b27',
    cpInk = '#f6f5fb',
    cpEdge = '#343444',
    cpMuted = '#b4adc5',
    cpHot = '#ddff64'
  const cpTones = [
    ['#ff4caa', '#6235ff', '#57ccff'],
    ['#ff5b25', '#ffbd46', '#ff347d'],
    ['#2be396', '#01d6f8', '#354cff'],
  ]
  function cpBrand(x, y, s = 1) {
    at(x, y, s, 0, () => {
      for (let k = 0; k < 5; k++)
        at(0, 3, 1, (k - 2) * 18, () => rr(-4, -53 + abs(k - 2) * 4, 8, 34 - abs(k - 2) * 4, 4, cpHot))
      rr(-14, -6, 28, 9, 3, cpHot)
      tx('Cuepath', 56, 0, 48, white, 'G8')
    })
  }
  function cpTruss(x, y, w) {
    box(x, y, w, 21, '#100f1b')
    for (let j = 0; j < floor(w / 32); j++) {
      span(x + j * 32, y, x + (j + 1) * 32, y + 21, '#414050', 2.8)
      span(x + j * 32, y + 21, x + (j + 1) * 32, y, '#292839', 3.5)
    }
    span(x, y, x + w, y, '#514964', 4)
    span(x, y + 21, x + w, y + 21, '#353346', 5)
  }
  function cpBeam(x1, y1, x2, y2, w, color, amt = 1) {
    let a = Math.atan2(y2 - y1, x2 - x1),
      h = Math.hypot(x2 - x1, y2 - y1)
    alpha(amt, () => {
      save(() => {
        c.globalCompositeOperation = 'lighter'
        at(x1, y1, 1, (a * 180) / PI - 90, () => {
          for (let [z, v] of [
            [1.29, '16'],
            [1.09, '29'],
            [0.89, '48'],
            [0.64, '43'],
            [0.4, '1a'],
          ]) {
            let g = grad(0, 1, 0, h, [0, color + v], [0.65, color + v], [1, color + '0d'])
            line([-8 * z, 0, 8 * z, 0, w * z, h, -w * z, h], null, 0, true, g)
          }
        })
        at(
          x2,
          y2,
          1,
          0,
          () => dot(0, 0, w * 2.1, rad(0, 0, w * 2.1, color + 'b5', color + '39', color + '00')),
          0.185,
        )
        oval(x2, y2, w * 0.9, w * 0.092, color + '5f')
      })
    })
    at(x1, y1, 1, ((a - PI * 0.5) * 180) / PI, () => {
      rr(-17, -38, 34, 40, 7, '#080911', '#575264', 1.35)
      rr(-19, -13, 38, 14, 4, '#151623')
      oval(0, -1, 15, 6, color)
      oval(0, 1, 10, 4, white)
      dot(0, 1, 36, rad(0, 0, 36, color + '88', color + '00'))
    })
  }
  function cpInstrument() {
    let base = '#0b0915',
      edge = '#625777'
    for (let j of [-1, 1]) {
      at(j * 162, -15, 1, 0, () => {
        span(0, -120, 0, 3, '#0d0d19', 5)
        line([-26, 15, 0, -12, 26, 15], base, 4)
        oval(0, -116, 45, 6, edge)
        oval(0, -120, 44, 6, base)
      })
      at(j * 195, -3, 1, 0, () => {
        rr(-32, -74, 71, 68, 8, base, edge, 1)
        span(0, -9, -21, 11, base, 7)
        span(0, -9, 21, 11, base, 7)
      })
      at(94 * j, -64, 1, j * -9, () => {
        rr(-46, -32, 92, 61, 8, base, edge, 2)
        oval(0, -31, 46, 6, edge)
        many(5, (i) => span(i * 18 - 36, -26, i * 18 - 36, 21, '#382e46', 3))
      })
    }
    dot(0, -47, 71, '#090913', edge, 4)
    dot(0, -47, 62, null, '#2e263d', 2)
    poly(0, -48, 28, 7, '#cfbaff', -0.2, 8)
    for (let k of [319, -327]) {
      span(k, -173, k, 8, '#080815', 7)
      line([k - 22, 10, k, -15, k + 26, 10], base, 6)
      span(k - 13, -170, k + 32, -180, base, 12)
      dot(k + 32, -180, 10, base)
      span(k - 19, -166, k - 17, -151, edge, 2)
    }
  }
  function cpStage(t, m, locked = -1, intensity = 1, width = 1, lights = 255) {
    let v = locked < 0 ? step(t, 2.92, 4.27) + step(t, 6.99, 8.45) + step(t, 10.62, 12) : locked
    let a = floor(v) % 3,
      q = v - floor(v),
      colors = cpTones[a].map((e, j) => mix(e, cpTones[(a + 1) % 3][j], q))
    clip(0, 0, 1200, 685, 0, () => {
      blitStatic('cpStage', 1200, 685, () => {
        box(0, 0, 1200, 685, rad(612, 398, 584, '#321842', '#140f29', '#05060d'))
        for (let j = 0; j < 15; j++) {
          let h = 235 + 98 * cos((PI * j) / 7)
          rr(154 + j * 60, 537 - h, 54, h, 3, '#100c26', '#382452', 2.4)
        }
        box(0, 540, 1200, 145, grad(0, 541, 0, 685, '#362042', '#100e23', '#060710'))
        many(17, (j) => span(600 + (j - 8) * 62, 539, 600 + (j - 8) * 102, 685, '#928da416', 2))
        for (let y of [557, 581, 617, 671]) keyline(0, y, 1200, '#bba9e01c')
        cpTruss(17, 45, 1174)
        cpTruss(194, 131, 811)
        for (let x of [44, 1156]) at(x, 61, 1, 90, () => cpTruss(0, 0, 491))
      })
      save(() => {
        c.globalCompositeOperation = 'lighter'
        for (let i = 0; i < 15; i++) {
          let z = 235 + 98 * cos((PI * i) / 7)
          let tone = colors[floor(i / 5)]
          box(
            164 + i * 60,
            547 - z,
            32,
            z - 21,
            grad(0, 537 - z, 0, 535, tone + '00', tone + '23', tone + '81'),
          )
          if (m) many(16, (j) => dot(179 + i * 60, 531 - j * 9, 2.42, tone + 'b6'))
        }
      })
      for (let i = 0; i < 8; i++) {
        let x = 123 + i * 136,
          side = i < 4 ? 1 : -1,
          d = i < 4 ? i : 7 - i
        let y = i % 2 ? 98 : 180,
          swing = cos((v * T) / 3 + d * 0.61) + (m ? 0.102 * sin((t * PI) / 2 + i * 0.8) : 0),
          target = 600 - side * (83 + d * 127) + swing * side * 311
        if (lights & (1 << i))
          alpha(intensity, () =>
            cpBeam(
              x,
              y,
              target,
              567 + d * 17,
              width * (51 + 21 * sin((v * T) / 3 + i) ** 2),
              colors[(d + (i > 3 ? 1 : 0)) % 3],
              1,
            ),
          )
      }
      for (let i of [-1, 1]) {
        let col = colors[i > 0 ? 0 : 2]
        for (let j = 0; j < 4; j++) {
          let x = 599 + i * (356 + 46 * j)
          dot(x, 472, 39, rad(x, 472, 39, col + 'cc', col + '00'))
          dot(x, 472, 6.4, white)
        }
      }
      at(604, 537, 0.92, 0, cpInstrument)
      for (let j of [-1, 1])
        at(595 + j * 452, 605, 1, 0, () => {
          line([-61, 0, -35, -52, 59, -52, 91, 0], null, 0, true, '#090812')
          span(-34, -51, 56, -51, '#695779', 3.2)
          many(6, (k) => span(-25, -37 + k * 4, 39, -37 + k * 4, '#201e2b', 2))
        })
    })
    return colors
  }

  // A climbing gym landing page with an animated wall guide.
  const cxBlack = '#181818',
    cxIvory = '#faf6ed',
    cxOrange = '#ff5525',
    cxCyan = '#1264dd',
    cxLime = '#b2ed36'
  const cxRoutes = [
    [
      [112, 465],
      [193, 394],
      [110, 323],
      [177, 242],
      [102, 170],
      [187, 81],
    ],
    [
      [341, 463],
      [297, 378],
      [377, 306],
      [301, 251],
      [343, 153],
      [272, 72],
    ],
    [
      [495, 464],
      [570, 389],
      [468, 356],
      [535, 283],
      [464, 208],
      [549, 136],
      [447, 76],
    ],
  ]
  const cxTones = [cxOrange, cxCyan, '#77ba1a']
  function cxLogo(x, y, s, col) {
    at(x, y, s, 0, () => {
      line([0, 0, 49, -76, 67, -76, 82, -50, 65, -22, 54, -40, 29, 0], null, 0, true, col)
      line([51, 0, 91, -67, 124, 0, 97, 0, 89, -22, 78, 0], null, 0, true, col)
      text('CRUXDEN', 127, 0, 98, col, I, -3.9)
    })
  }
  function cxHold(x, y, j, color, s = 1) {
    let a = seed(j * 577 + 1),
      r = a * 107 - 47,
      z = [
        'M-29 3C-30 -16 -5 -28 19 -13Q43 -2 21 13C8 24 -22 26 -29 3Z',
        'M-30 6Q-31 -13 -9 -12L18 -23Q30 -22 29 -4L14 21Q-5 27 -30 6Z',
        'M-22 -20Q-11 -26 5 -18C44 -11 22 24 0 22Q-33 15 -22 -20Z',
      ][j % 3]
    at(x, y, s, r, () => {
      at(4, 7, 1, 0, () => d(z, '#1616213b'))
      d(z, grad(-6, -20, 7, 25, mix(color, '#ffffff', 0.5), color, mix(color, '#0c0714', 0.61)))
      d('M-17 0 Q-9 -12 11 -12', null, '#ffffff50', 2.5)
      dot(0, 2, 4.4, '#170d16b5')
      dot(0.9, 3, 1.9, '#ffffff9f')
    })
  }
  function cxRoute(x, y, s, n, pr = 1) {
    at(x, y, s, 0, () => {
      blitStatic('cxWall', 663, 540, () => {
        box(0, 0, 663, 540, '#e0d6c6')
        line([0, 0, 212, 0, 292, 147, 103, 540, 0, 540], null, 0, true, '#d2c9ba')
        line([395, 0, 663, 0, 663, 238, 466, 327], null, 0, true, '#cbc4ba')
        line([466, 327, 663, 238, 663, 540, 340, 540], null, 0, true, '#e6dfd6')
        line([0, 0, 292, 147, 395, 0], null, 0, true, '#efe9dd')
        line([0, 268, 291, 146, 467, 326, 102, 540], null, 0, true, '#eae2d5')
        many(20, (i) => many(16, (j) => dot(28 + i * 32, 29 + j * 32, 2.14, '#86796d79')))
        for (let i = 0; i < 3; i++)
          cxRoutes[i].forEach(([px, py], j) => cxHold(px, py, 10 * i + j, '#a49b92', 0.93))
      })
      let points = cxRoutes[n],
        cur = pathStart(points, pr, cxBlack, 5.4)
      pathStart(points, pr, white, 2)
      points.forEach(([px, py], j) => {
        let q = clamp((pr * (points.length - 1) - j + 0.6) / 0.62)
        cxHold(px, py, n * 10 + j, mix('#998f87', cxTones[n], 0.32 + 0.68 * q), 0.97 + 0.19 * sin(q * PI))
      })
      dot(...cur, 16, cxBlack, white, 2)
      dot(...cur, 5, white)
      for (let j of [0, points.length - 1]) {
        let [px, py] = points[j],
          pos = py + (j ? -41 : 52)
        rr(px - 39, pos - 13, 78, 26, 5, cxBlack)
        center(j ? 'TOP' : 'START', px, pos + 5, 14, white, 'D9', 0.8)
      }
    })
  }

  // Nivara. A folding paper invitation, with the flap passing behind the insert.
  const nvCream = '#f8efd9',
    nvRed = '#79172e',
    nvGold = '#ad813c',
    nvDeep = '#3c2022',
    nvForest = '#233f35'
  function nvFlower(x, y, s, rot = 0, col = nvRed) {
    at(x, y, s, rot, () => {
      for (let j = 0; j < 9; j++)
        at(0, 0, 1, 40 * j, () => {
          d('M0 0C-5 -10 -31 -29 -11 -46Q0 -40 11 -46C31 -29 5 -10 0 0Z', col, '#e0b16a', 1.1)
          span(0, -9, 0, -33, '#fddeb152', 1.45)
        })
      dot(0, 0, 12, nvGold)
      many(9, (k) => dot(cos(k * 2.4) * k, sin(k * 2.4) * k, 2, nvCream))
    })
  }
  function nvSprig(x, y, s, rot = 0) {
    at(x, y, s, rot, () => {
      d('M0 0 Q98 -120 15 -277', null, '#a38244', 3.6)
      for (let j = 0; j < 5; j++) {
        let u = 0.1 + 0.158 * j,
          a = 2 * (1 - u) * u * 98 + 15 * u * u,
          b = -2 * (1 - u) * u * 120 - 277 * u * u
        for (let k of [-1, 1])
          at(a, b, 1, 49 * k + 12 - j * 7, () => {
            d('M0 0Q-25 -32 2 -72Q23 -40 0 0Z', j % 2 ? '#61745a' : '#234d43', '#c79e5b', 1.75)
            span(0, -4, 1, -61, '#ccb576', 1.3)
          })
      }
      nvFlower(16, -263, 0.94, 14)
      nvFlower(91, -125, 0.76, -14, '#bc5447')
      nvFlower(-26, -166, 0.61, 4, '#f4d8b2')
    })
  }
  function nvBadge(x, y, r, fg, bg) {
    dot(x, y, r, bg, fg, 1.8)
    dot(x, y, r * 0.83, null, fg, 1)
    center('A', x - 8, y + r * 0.18, 0.87 * r, fg, 'Bod', -2)
    center('R', x + 10, y + 0.37 * r, 0.84 * r, fg, 'BoIt', -2)
  }
  function nvPaper(x, y, op, z, seal) {
    at(x, y, 1, 0, () => {
      let later = cos(op * PI)
      function flap() {
        if (abs(later) < 0.004) return
        at(
          0,
          0,
          1,
          0,
          () => {
            d(
              'M-295 0L-16 178Q0 191 16 178L295 0Z',
              later < 0 ? '#6c1121' : grad(0, 0, 0, 194, '#9f2039', '#6e142a'),
              '#d5a76a',
              1.8,
            )
            d('M-261 0L0 165L261 0', null, '#bf9258', 1.5)
            if (later < 0) {
              d('M-224 0L0 138L224 0Z', '#933b41', '#d5a369', 1.5)
              nvFlower(0, 58, 0.69, 0, nvRed)
            }
          },
          later,
        )
      }
      shadow(0, 23, 31, '#5a160e43', () => rr(-295, 0, 590, 262, 7, '#65122a'))
      if (later < 0) flap()
      keyline(-294, 0, 588, '#dcb45d')
      let top = 6 - z * 285
      clip(-299, -324, 598, 581, 0, () =>
        at(0, top, 1, 0, () => {
          shadowBox(-260, 0, 520, 341, 4, '#fff8e5', '#26030357', 17, 6)
          rr(-246, 15, 492, 310, 1, null, nvGold, 1.4)
          center('SATURDAY', 0, 59, 16, nvRed, 'G8', 4.2)
          center('18 December', 0, 125, 62, nvRed, 'BoIt', -2)
          center('2 0 2 7', 0, 159, 20, nvGold, 'D8', 1.1)
          keyline(-148, 185, 296, '#c69758')
          center('The Garden Court', 0, 229, 32, nvDeep, 'Bod', -0.7)
          center('DHAKA    ·    5 PM', 0, 265, 15, nvForest, 'G8', 2.4)
          nvFlower(-211, 51, 0.38, 16)
          nvFlower(211, 51, 0.38, -16)
        }),
      )
      d(
        'M-295 0L1 184L295 0V260H-295Z',
        grad(-280, 30, 280, 247, '#942439', '#6c122b', '#9e2741'),
        '#b16c46',
        2,
      )
      d(
        'M-295 260L-20 102Q2 88 24 102L295 260Z',
        grad(0, 111, 0, 260, '#7a1128', '#a0273a'),
        '#be884f',
        1.4,
      )
      if (later >= 0) flap()
      alpha(1 - seal, () =>
        at(0, 166 - seal * 39, 1 + seal * 0.32, seal * 18, () => {
          shadow(1, 5, 8, '#32081e90', () =>
            poly(0, 0, 54, 17, grad(-33, -42, 41, 37, '#edcc81', '#9e6120', '#ffe2aa'), 0, 51),
          )
          nvBadge(0, 0, 45, '#8a5115', '#ddab59')
        }),
      )
    })
  }

  function paint(canvas, fn) {
    c = canvas.getContext('2d')
    c.resetTransform()
    c.clearRect(0, 0, canvas.width, canvas.height)
    c.save()
    try {
      fn(c)
    } finally {
      c.restore()
    }
  }
  function soda(i, t) {
    const p = fizzPal[i]
    for (let j = 0; j < 16; j++)
      at(452, 477, 1, j * 22.5 + t * 2, () => oval(0, -246, 48, 158, p.accent + '68'))
    oval(432, 868, 351, 46, rad(433, 869, 320, p.shade + '66', p.shade + '00'))
    fWheel(i, 663, 311, 1.04, 34 + t * 6, 0.93, 18)
    fizzProduct(i, 440, 463, 0.96, 13 + sin(t * 1.4) * 3)
    fWheel(i, 218, 749, 0.95, -31 - t * 9, 0.82, 19)
    for (let j = 0; j < 28; j++) {
      let x = 85 + seed(j) * 698,
        y = 870 - fract(seed(j + 4) + t * 0.08) * 805
      if (abs(x - 420) > 208) dot(x, y, seed(j + 30) * 10 + 3, '#ffffff28', '#ffffff80', 2)
    }
  }
  function vessel(q, rot, mat, v) {
    const x = 380,
      y = 720
    for (let i = -9; i <= 9; i++) {
      span(x - 295 + i * 13, y - 90 + i * 10, x + 295 + i * 13, y + 90 + i * 10, '#ffffff1f', 1.3)
      span(x + i * 32 - 114, y + i * 10 - 90, x + i * 32 + 114, y + i * 10 + 90, '#ffffff1f', 1.3)
    }
    if (q < 1) llWire(86, 24, 1, rot, v, q, 1, '#a2b0cd61')
    llDraw(86, 24, 1, q, rot, mat, v)
  }
  function section(q, rot, mat, v) {
    const col = llMat[mat][1]
    for (let j = 0; j < 3; j++)
      line(
        frange(361, (i) => {
          const a = (i * T) / 360,
            r = (llRadius(q, a, v) - j * 6) * 0.55
          return [160 + cos(a + rot) * r, 160 + sin(a + rot) * r]
        }).flat(),
        col,
        2,
        true,
      )
  }
  function hoop(p, q, r = 0) {
    twHoop(490, 501, 0.998, p)
    twButterfly(490, 513, 1, p, q, r)
  }
  function invitation(z) {
    const t = clamp(z)
    nvPaper(360, 365, step(t, 0.12, 0.58), step(t, 0.45, 1), step(t, 0, 0.22))
  }
  function clearStitches() {
    for (const key of V.keys()) if (key.startsWith('tw-')) V.delete(key)
  }
  return {
    clearStitches,
    paint,
    soda,
    fizzProduct,
    roomWorld,
    prFabric,
    prNames,
    vessel,
    section,
    orWatch,
    luMascot,
    huDevice,
    hoop,
    twColors,
    twPath,
    cpStage,
    cpTones,
    cxRoute,
    invitation,
  }
})()
