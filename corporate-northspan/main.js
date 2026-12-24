/* Northspan: corporate website concept by Md Emon Sarker. Vanilla JS, no libraries. All pictures are drawn in code. */
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement; root.classList.add('js', 'ready');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  /* ---------- hero: one bridge, a whole day ---------- */
  const cv = $('#sky'), g = cv.getContext('2d'), hour = $('#hour');
  let W = 0, H = 0, H24 = +hour.value, seen = true;
  // hour, sky top, sky low, far hills, near hills, water, structure
  const DAY = [[5, '#16304f', '#d98a83', '#5a5f7d', '#27405a', '#38536f', '#152a3d'], [7.5, '#5b9cc4', '#ffd9a8', '#8fb0bd', '#466f7d', '#86b3c2', '#1d4350'], [12, '#2f8fcb', '#c9ebf5', '#8bbccb', '#3f7d86', '#4fa3bd', '#174b5c'], [16, '#3f86b4', '#ffe0a3', '#92a9ae', '#47707a', '#7eabb4', '#17414f'], [18.3, '#1f3d66', '#ff8b55', '#8a5f77', '#40415f', '#9b6470', '#14283b'], [20, '#0b1c36', '#6b4a77', '#363c5f', '#1c2c47', '#2f3d60', '#0b1a2b'], [23, '#050e1d', '#132c48', '#142740', '#0b1b30', '#0e2138', '#050e1a']].map((r) => [r[0], ...r.slice(1).map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)))]);
  const rgb = (c, a = 1) => `rgba(${c.map(Math.round)},${a})`;
  function light(h) { let i = DAY.findIndex((d) => d[0] >= h); if (i < 1) i = 1; const a = DAY[i - 1], b = DAY[i], t = clamp((h - a[0]) / (b[0] - a[0])); return a.slice(1).map((c, k) => c.map((v, j) => mix(v, b[k + 1][j], t))); }
  const cars = Array.from({ length: 46 }, (_, i) => ({ x: (i * .6180339) % 1, v: .016 + (i * 7 % 5) * .003, d: i % 2 ? 1 : -1, big: i % 9 === 0 }));
  const stars = Array.from({ length: 130 }, (_, i) => [(i * .7548776) % 1, (i * .5698402) % 1 * .5, .5 + i % 3 * .45]);
  const hills = (base, amp, seed) => { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) { const u = x / W * 6 + seed; g.lineTo(x, base - amp * (.55 + .3 * Math.sin(u) + .17 * Math.sin(u * 2.3 + 1) + .07 * Math.sin(u * 5.1))); } g.lineTo(W, H); g.closePath(); g.fill(); };

  function bridge(deck, col, night) {
    const s = clamp(W / 1500, .62, 1.5), hgt = H * (W < 700 ? .24 : .43), xs = [W * (W < 700 ? .68 : .77)];
    const span = W * (W < 700 ? .66 : .44);
    g.strokeStyle = rgb(col, .85); g.lineWidth = 1.5 * s;
    for (const x of xs) for (let i = 1; i <= 18; i++) for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x, deck - hgt + (18 - i) * 7 * s); g.lineTo(x + d * span * i / 18, deck); g.stroke(); }
    g.fillStyle = rgb(col);
    for (const x of xs) {
      g.beginPath(); g.moveTo(x - 5 * s, deck - hgt - 34 * s); g.lineTo(x + 5 * s, deck - hgt - 34 * s); g.lineTo(x + 17 * s, deck); g.lineTo(x + 25 * s, deck + H * .13); g.lineTo(x - 25 * s, deck + H * .13); g.lineTo(x - 17 * s, deck); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.moveTo(x - 5 * s, deck - hgt - 34 * s); g.lineTo(x, deck - hgt - 34 * s); g.lineTo(x - 5 * s, deck + H * .13); g.lineTo(x - 25 * s, deck + H * .13); g.lineTo(x - 17 * s, deck); g.closePath(); g.fill(); g.fillStyle = rgb(col);
      if (night > .1) { g.fillStyle = `rgba(255,70,60,${night})`; g.beginPath(); g.arc(x, deck - hgt - 40 * s, 4 * s, 0, 7); g.fill(); g.fillStyle = rgb(col); }
    }
    g.fillRect(0, deck, W, 13 * s); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(0, deck, W, 2.5 * s); g.fillStyle = rgb(col);
    for (let x = W * .04; x < W; x += W * .12) if (xs.every((p) => Math.abs(p - x) > W * .07)) g.fillRect(x, deck + 10 * s, 9 * s, H * .13);
    if (night > .05) for (let x = 0; x < W; x += 58 * s) { g.fillStyle = rgb(col); g.fillRect(x, deck - 20 * s, 2 * s, 20 * s); const r = g.createRadialGradient(x, deck - 20 * s, 0, x, deck - 20 * s, 24 * s); r.addColorStop(0, `rgba(255,214,120,${night * .9})`); r.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = r; g.fillRect(x - 24 * s, deck - 44 * s, 48 * s, 48 * s); }
    return s;
  }

  // the headline switches between dark and white, whichever reads better on the sky behind it
  const lum = (c) => c.reduce((a, v, i) => { v /= 255; return a + (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4) * [.2126, .7152, .0722][i]; }, 0);
  function tone() { const [a, b] = light(H24), mid = lum(a.map((v, i) => mix(v, b[i], .45))); root.classList.toggle('dark-text', (mid + .05) / (lum([10, 37, 48]) + .05) > 1.05 / (mid + .05)); }

  function paint(t = 0) {
    tone(); const [top, low, far, near, water, col] = light(H24), deck = H * .755, sea = H * .85, night = clamp((H24 - 17.6) / 2) + clamp((6.4 - H24) / 1.4);
    let k = g.createLinearGradient(0, 0, 0, sea); k.addColorStop(0, rgb(top)); k.addColorStop(1, rgb(low)); g.fillStyle = k; g.fillRect(0, 0, W, H);
    if (night > .2) for (const [x, y, r] of stars) { g.fillStyle = `rgba(255,255,255,${(night - .2) * .8})`; g.fillRect(x * W, y * H, r * 1.5, r * 1.5); }
    const a = (H24 - 6) / 12.6, sx = W * mix(.08, .93, a), sy = sea - Math.sin(clamp(a, -.1, 1.1) * Math.PI) * H * .72;
    if (a > -.06 && a < 1.06) { const R = H * .055, glow = g.createRadialGradient(sx, sy, R * .5, sx, sy, R * 8); glow.addColorStop(0, 'rgba(255,240,196,.75)'); glow.addColorStop(.25, 'rgba(255,214,140,.22)'); glow.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = glow; g.fillRect(0, 0, W, H); g.fillStyle = '#fff5d8'; g.beginPath(); g.arc(sx, sy, R, 0, 7); g.fill(); }
    g.fillStyle = rgb(far); hills(sea, H * .23, 1.2); g.fillStyle = rgb(near); hills(sea, H * .115, 4.4);
    if (night > .05) for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,216,140,${night * (.35 + i % 4 * .18)})`; g.fillRect((i * .618 % 1) * W, sea - 4 - (i * .381 % 1) * H * .035, 2.5, 2.5); }
    k = g.createLinearGradient(0, sea, 0, H); k.addColorStop(0, rgb(low.map((v, i) => mix(v, water[i], .45)))); k.addColorStop(1, rgb(water.map((v) => v * .72))); g.fillStyle = k; g.fillRect(0, sea, W, H);
    for (let i = 0; i < 46; i++) { const y = sea + (H - sea) * (i / 46) ** 1.4, w = 30 + i * 4.2, near2 = 1 - clamp(Math.abs((i * .618 % 1) * W - sx) / (W * .5)); g.fillStyle = `rgba(255,240,205,${.07 + near2 * .22})`; g.fillRect(((i * .618 + Math.sin(t / 2600 + i) * .006) % 1) * W - w / 2, y, w, 1.2 + i * .045); }
    const s = bridge(deck, col, night);
    for (const c of cars) {
      const x = ((c.x + c.d * c.v * t / 1000) % 1 + 1) % 1 * (W + 80) - 40, w = (c.big ? 30 : 15) * s, h = (c.big ? 11 : 6) * s, y = deck - h - (c.d > 0 ? 0 : 2 * s);
      g.fillStyle = rgb(col.map((v, i) => mix(v, c.big ? 230 : 120, .35 * (1 - night)))); g.fillRect(x, y, w, h);
      if (night > .05) { const fx = c.d > 0 ? x + w : x, b = g.createLinearGradient(fx, 0, fx + c.d * 46 * s, 0); b.addColorStop(0, `rgba(255,244,200,${night * .85})`); b.addColorStop(1, 'rgba(255,244,200,0)'); g.fillStyle = b; g.fillRect(c.d > 0 ? fx : fx - 46 * s, y + h * .3, 46 * s, 3 * s); g.fillStyle = `rgba(255,60,40,${night})`; g.fillRect(c.d > 0 ? x - 2 : x + w, y + h * .4, 3 * s, 2.5 * s); }
    }
  }
  function size() { const d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); paint(performance.now()); }
  const clockText = () => { const h = Math.floor(H24), m = Math.floor((H24 - h) * 60); $('#time').textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; };
  let touched = calm, from = 0;
  hour.addEventListener('input', () => { touched = true; H24 = +hour.value; clockText(); if (calm) paint(); });
  function loop(t) {
    if (seen && !document.hidden) { if (!touched) { from ||= t; const p = clamp((t - from) / 5200), e = 1 - (1 - p) ** 3; H24 = mix(9, 18.1, e); hour.value = H24; clockText(); if (p === 1) touched = true; } paint(t); }
    requestAnimationFrame(loop);
  }
  new ResizeObserver(size).observe(cv); new IntersectionObserver((e) => (seen = e[0].isIntersecting)).observe(cv); size();
  if (!calm) requestAnimationFrame(loop);

  /* ---------- drawn project scenes, 1200 x 700 ---------- */
  let uid = 0;
  const sky = (a, b, inner) => { const id = 'k' + uid++; return `<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><g><path fill="url(#${id})" d="M-60-60h1320v820H-60z"/>${inner}</g>`; };
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const SCENE = {
    arch: () => sky('#ffcf70', '#ff9d6b', `<circle cx="870" cy="210" r="86" fill="#fff0c4"/><path fill="#d9776a" d="M-60 480 160 300l150 120 190-190 220 230 160-130 380 200v250H-60z"/><path fill="#8d4a5f" d="M-60 560 130 440l260 110 330-90 540 120v200H-60z"/><path fill="#26596a" d="M-60 590h1320v170H-60z"/><g stroke="#fff" fill="none"><path stroke-width="20" d="M90 520Q600-60 1110 520"/>${rep(17, (i) => { const x = 150 + i * 56.25, u = (x - 90) / 1020; return `<path stroke-width="4" d="M${x} 505V${520 - 1160 * u * (1 - u)}"/>`; })}</g><path fill="#fff" d="M-60 498h1320v24H-60z"/><path fill="#d8d3d6" d="M-60 516h1320v8H-60z"/><path stroke="#ffe1a0" stroke-opacity=".55" stroke-width="5" d="M700 618h330M760 644h250M820 672h130"/>`),
    rail: () => sky('#8fd0dd', '#e8f5e4', `<path fill="#6fa9a4" d="M-60 420 200 200l210 170L640 160l270 230 350-160v560H-60z"/><path fill="#397777" d="M-60 560 220 410l330 130 310-110 400 130v220H-60z"/><g class="train"><path fill="#fff" d="M0 262h560q56 0 74 38l8 20H0z"/><path fill="#0a2530" d="M20 274h560l18 18H20z"/><path fill="#ffd21f" d="M0 304h636l6 16H0z"/>${rep(3, (i) => `<path stroke="#0a2530" stroke-width="4" d="M${150 + i * 145} 262v58"/>`)}</g><path fill="#eef2ea" d="M-60 320h1320v30H-60z"/>${rep(8, (i) => { const x = -60 + i * 176; return `<path fill="#eef2ea" d="M${x} 340h176v360h-24V470q0-90-64-90t-64 90v230H${x}z"/><path fill="#b9cfc7" d="M${x} 350h12v350H${x}z"/>`; })}<path fill="#1c5355" d="M-60 660q300-70 640-20t680-30v150H-60z"/>`),
    port: () => sky('#14324f', '#ff8a66', `<circle cx="300" cy="380" r="70" fill="#ffd9a0"/><path fill="#6a4a68" d="M-60 480h260l40-50h120l30 50h870v60H-60z"/><path fill="#1c3b56" d="M-60 520h1320v240H-60z"/><path stroke="#ffc48c" stroke-opacity=".6" stroke-width="5" d="M200 552h230M240 580h160M180 612h260"/><g class="bob"><path fill="#c0382c" d="M90 500h800l-60 110H160z"/><path fill="#8d231c" d="M108 535h764l-42 75H160z"/>${rep(27, (i) => `<path fill="${['#ffd21f', '#e8f0ee', '#2f8f9d', '#f06a45'][i * 7 % 4]}" d="M${210 + i % 9 * 62} ${455 - Math.floor(i / 9) * 45}h58v41h-58z"/>`)}<path fill="#fff" d="M786 330h72v170h-72z"/><path fill="#14324f" d="M794 346h56v18h-56z"/></g>${rep(2, (i) => { const x = 470 + i * 400; return `<g fill="none" stroke="#ffd21f" stroke-width="15"><path d="M${x} 640V180M${x + 130} 640V180M${x - 330} 196h560M${x + 65} 60v136M${x + 65} 66 ${x - 300} 196M${x + 65} 66l150 130M${x} 420h130M${x} 200l130 220"/></g><g class="hook" style="animation-delay:${-i * 3}s"><path stroke="#fff" stroke-width="4" d="M${x - 190} 200v66M${x - 150} 200v66"/><path fill="#fff" d="M${x - 206} 264h72v42h-72z"/></g>`; })}<path fill="#0a1d2f" d="M-60 632h1320v130H-60z"/>`),
    tunnel: () => sky('#0a2530', '#103c4a', `${rep(9, (i) => { const r = 620 - i * 62; return `<circle cx="600" cy="370" r="${r}" fill="${['#1a5565', '#154a59'][i % 2]}" stroke="#2a7183" stroke-width="${7 - i * .5}"/>${rep(4, (k) => { const a = [-2.5, -2.05, -1.09, -.64][k]; return `<circle cx="${600 + Math.cos(a) * r * .93}" cy="${370 + Math.sin(a) * r * .93}" r="${13 - i * 1.1}" fill="#ffd21f"/>`; })}`; })}<circle cx="600" cy="370" r="84" fill="#ffefb0"/><path fill="#0a2530" d="M-60 760 530 420h140l590 340z"/><path stroke="#c7d6d8" stroke-width="10" d="M330 760 578 420M870 760 622 420"/>${rep(8, (i) => { const y = 432 + i * i * 5.4, w = 30 + (y - 420) * 1.35; return `<path stroke="#48727d" stroke-width="${3 + i * 1.4}" d="M${600 - w} ${y}H${600 + w}"/>`; })}<g fill="#0a2530"><circle cx="568" cy="352" r="10"/><path d="M556 364h24l5 62h-34z"/><circle cx="632" cy="348" r="10"/><path d="M620 360h24l5 66h-34z"/></g><path fill="#ffd21f" d="M556 370h24l2 26h-28zM620 366h24l2 28h-28zM558 350a10 10 0 0 1 20 0zM622 346a10 10 0 0 1 20 0z"/>`),
    water: () => sky('#4e8fae', '#dbeef0', `<path fill="#7eaebb" d="M-60 400h1320v60H-60z"/><path fill="#fff" fill-opacity=".85" d="M150 170q30-56 90-34 40-60 104-14 62-4 60 48zM760 116q24-42 72-26 34-42 82-8 48 0 46 34z"/><path fill="#17566b" d="M-60 440h1320v320H-60z"/>${rep(4, (i) => { const x = 40 + i * 300; return `<path fill="#e4ecec" d="M${x - 34} 250q34-60 68 0v350h-68z"/><path fill="#a9c0c5" d="M${x} 222q18 4 34 28v350H${x}z"/><path fill="#ffd21f" d="M${x - 20} 270h40v18h-40z"/>${i < 3 ? `<path fill="#f5f9f8" d="M${x + 34} 470q116-150 232 0v44H${x + 34}z"/><path fill="none" stroke="#a9c0c5" stroke-width="7" d="M${x + 34} 488q116-120 232 0M${x + 92} 424v90M${x + 150} 402v112M${x + 208} 424v90"/><path stroke="#dff2f3" stroke-width="7" stroke-opacity=".8" d="M${x + 50} 530h200M${x + 70} 552h150"/>` : ''}`; })}<path fill="#0d4154" d="M-60 610q160-26 330 0t330 0 330 0 330 0v160H-60z"/>`),
  };
  const art = (k) => `<svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${SCENE[k]()}</svg>`;

  const JOBS = [
    { a: 'arch', n: 'Marrow Arch', w: 'Marrow Valley', s: 'Bridges', y: 2024, v: '510 m', t: '31 months', p: 'One steel arch carries the valley road, so no pier stands in the river. The two halves were built on opposite banks and lowered until they met in the middle.' },
    { a: 'rail', n: 'Tern Valley Viaduct', w: 'Tern Valley', s: 'Rail', y: 2023, v: '1.9 km', t: '44 months', p: 'The line crosses farmland on slim concrete arches. Cattle and tractors pass underneath, and the fields below were handed back within a season.' },
    { a: 'port', n: 'Port Ellery east quay', w: 'Port Ellery', s: 'Ports and water', y: 2025, v: '740 m quay', t: '27 months', p: 'Longer ships needed a deeper berth. We extended the quay in four sections so the port could keep unloading beside us the whole time.' },
    { a: 'tunnel', n: 'Harrow Hill tunnel', w: 'Harrow Hill', s: 'Tunnels', y: 2022, v: '3.4 km', t: '52 months', p: 'A twin rail tunnel under a town that never noticed. Sensors in 400 basements let the crew slow the machine before anyone upstairs felt it.' },
    { a: 'water', n: 'Saltmere barrier', w: 'Saltmere', s: 'Ports and water', y: 2025, v: '3 gates', t: '38 months', p: 'Three rising gates stay flat on the river bed until a storm tide is forecast. Boats sail over them on every other day of the year.' },
  ];
  const rail = $('#rail'), work = $('#work'); let pick = 'All';
  function wide() { return !calm && innerWidth > 800; }
  function fit() { $('#site').setAttribute('viewBox', innerWidth < 760 ? '100 -170 740 1070' : '0 0 1600 900'); if (!wide()) { work.style.removeProperty('--h'); rail.style.transform = ''; return; } work.style.setProperty('--h', Math.max(0, rail.scrollWidth - innerWidth) + innerHeight + 'px'); scrolled(); }
  function jobs() {
    $('#filters').innerHTML = ['All', ...new Set(JOBS.map((j) => j.s))].map((s) => `<button aria-pressed="${s === pick}">${s}</button>`).join('');
    rail.innerHTML = JOBS.map((j, i) => pick === 'All' || j.s === pick ? `<button class="job" data-i="${i}">${art(j.a)}<span><b>${j.n}</b><small>${j.s}, ${j.y}<br>${j.v}</small></span></button>` : '').join('');
    rail.scrollLeft = 0; fit();
  }
  $('#filters').addEventListener('click', (e) => { if (e.target.tagName !== 'BUTTON') return; pick = e.target.textContent; jobs(); if (wide()) scrollTo({ top: work.offsetTop, behavior: 'instant' }); $$('#filters button').find((b) => b.textContent === pick).focus({ preventScroll: true }); });
  const sheet = $('#sheet');
  function show(html) { sheet.innerHTML = html + '<button class="close">Close</button>'; sheet.showModal(); sheet.scrollTop = 0; }
  sheet.addEventListener('click', (e) => { if (e.target === sheet || e.target.closest('.close')) sheet.close(); else if (e.target.closest('a')) sheet.close(); });
  rail.addEventListener('click', (e) => { const b = e.target.closest('.job'); if (!b) return; const j = JOBS[b.dataset.i]; show(`${art(j.a)}<div><h2 id="sheet-h">${j.n}</h2><p>${j.p}</p><dl><div><dt>Size</dt><dd>${j.v}</dd></div><div><dt>Time on site</dt><dd>${j.t}</dd></div><div><dt>Opened</dt><dd>${j.y}</dd></div></dl><a class="cta" href="#contact">Discuss a similar project</a></div>`); });
  rail.addEventListener('focusin', (e) => { const b = e.target.closest('.job'); if (!b || !wide() || !b.matches(':focus-visible')) return; scrollTo({ top: work.offsetTop + b.offsetLeft - rail.firstElementChild.offsetLeft, behavior: 'instant' }); });

  /* ---------- the bridge that builds itself ---------- */
  const STEPS = [['Find solid ground', 'Drill rigs bring up samples from 60 metres down. The layer they find decides where the towers stand.', 'Months 1 to 5'], ['Sink the foundations', 'Steel casings go in, the water is pumped out, and concrete is poured on the dry river bed.', 'Months 6 to 13'], ['Raise the towers', 'A mould climbs the tower four metres at a time, pouring as it goes.', 'Months 14 to 21'], ['Hang the deck', 'Each new section is lifted from a barge and tied back with two cables, left and right, so the tower never leans.', 'Months 22 to 29'], ['Load it, then open it', 'Forty loaded trucks park on the span overnight. If it moves as predicted, the barriers come down.', 'Month 30']];
  $('#steps').innerHTML = STEPS.map((s, i) => `<li class="${i ? '' : 'on'}"><b>${s[0]}</b><p>${s[1]}</p><small>${s[2]}</small></li>`).join('');
  const T = [470, 1130], DK = 610;
  $('#site').innerHTML = `<defs><linearGradient id="bs" x2="0" y2="1"><stop stop-color="#f7c59d"/><stop offset="1" stop-color="#fbe6c8"/></linearGradient></defs><path fill="url(#bs)" d="M0-500h1600V900H0z"/><circle cx="1240" cy="330" r="96" fill="#fff3d6"/><path fill="#e5a288" d="M0 600 230 430l180 110 260-190 280 210 230-120 420 180v200H0z"/><path fill="#c27a72" d="M0 690 260 560l340 100 380-90 620 110v120H0z"/><path fill="#2f6f80" d="M0 735h1600v165H0z"/><path fill="#7a4e3c" d="M0 660h90q60 10 90 80l40 160H0zM1600 650h-110q-60 14-90 90l-40 160h240z"/><path fill="#24566a" d="M0 800h1600v100H0z"/>
    <g id="drill">${T.map((x) => `<g stroke="#0a2530" stroke-width="7" fill="none"><path d="M${x - 44} 730 ${x} 520l44 210M${x - 28} 660h56M${x} 520v210"/></g><path fill="#ffd21f" d="M${x - 70} 726h140v20h-140z"/>`).join('')}</g>
    <g id="pipes">${T.map((x) => [-46, 0, 46].map((o) => `<rect x="${x + o - 11}" y="735" width="22" height="165" fill="#0a2530"/>`).join('')).join('')}</g>
    <g id="feet">${T.map((x) => `<path fill="#e9e4da" d="M${x - 92} 712h184v48h-184z"/><path fill="#b9b3a8" d="M${x} 712h92v48h-92z"/>`).join('')}</g>
    <g id="towers">${T.map((x) => `<path fill="#fff" d="M${x - 9} 330h18l24 280 14 104h-94l14-104z"/><path fill="#cfcac0" d="M${x} 330h9l24 280 14 104h-47z"/>`).join('')}</g>
    <g id="ropes" stroke="#0a2530" stroke-width="3.500">${T.map((x) => rep(11, (i) => [-1, 1].map((d) => `<path data-i="${i}" d="M${x} ${348 + (10 - i) * 10} ${x + d * (30 * (i + 1))} ${DK}"/>`).join(''))).join('')}</g>
    <g id="deck">${T.map((x) => rep(12, (i) => [-1, 1].map((d) => `<g data-i="${i}"><rect x="${d > 0 ? x + i * 27.6 : x - (i + 1) * 27.6}" y="${DK}" width="26.800" height="20" fill="#0a2530"/></g>`).join(''))).join('')}<g data-i="12"><rect x="0" y="${DK}" width="140" height="20" fill="#0a2530"/><rect x="1460" y="${DK}" width="140" height="20" fill="#0a2530"/></g></g>
    <g id="trucks">${rep(20, (i) => `<g transform="translate(${60 + i * 76} ${DK - 27})"><path fill="${i % 3 ? '#fff' : '#ffd21f'}" d="M0 0h38v21H0z"/><path fill="#c3382c" d="M40 5h11l6 8v8H40z"/><circle cx="11" cy="23" r="5"/><circle cx="46" cy="23" r="5"/></g>`)}</g>`;
  const S = Object.fromEntries(['drill', 'pipes', 'feet', 'towers', 'ropes', 'deck', 'trucks'].map((i) => [i, $('#' + i)]));
  function build(p) {
    const at = (a, b) => clamp((p - a) / (b - a)), step = Math.min(4, Math.floor(p * 5));
    $$('#steps li').forEach((l, i) => l.classList.toggle('on', i === step));
    S.drill.style.opacity = 1 - at(.18, .23); S.pipes.setAttribute('transform', `translate(0 ${(1 - at(.17, .29)) * -190})`); S.pipes.style.opacity = at(.16, .19);
    S.feet.setAttribute('transform', `translate(0 ${(1 - at(.29, .38)) * 60})`); S.feet.style.opacity = at(.29, .33);
    S.towers.style.clipPath = `inset(${(1 - at(.38, .59)) * 100}% 0 0 0)`; const d = at(.6, .8) * 13;
    $$('[data-i]', S.deck).forEach((e) => { const q = clamp(d - e.dataset.i); e.style.opacity = q ? 1 : 0; e.setAttribute('transform', `translate(0 ${(1 - q) * 130})`); });
    $$('[data-i]', S.ropes).forEach((e) => (e.style.opacity = clamp(d - 1 - e.dataset.i)));
    S.trucks.setAttribute('transform', `translate(${(1 - at(.81, .95)) * -1650} 0)`);
  }

  /* ---------- scroll ---------- */
  let last = 0, wait = false;
  function scrolled() {
    wait = false; const y = scrollY, head = $('#head');
    head.classList.toggle('solid', y > innerHeight * .75); head.classList.toggle('away', y > last && y > innerHeight && !root.classList.contains('open')); last = y;
    if (wide()) { const far = Math.max(0, rail.scrollWidth - innerWidth), p = clamp((y - work.offsetTop) / (far || 1)); rail.style.transform = `translate3d(${-p * far}px,0,0)`; $('#prog').style.setProperty('--p', mix(.12, 1, p)); }
    const b = $('#build'); build(clamp((y - b.offsetTop) / (b.offsetHeight - innerHeight)));
  }
  addEventListener('scroll', () => { if (!wait) { wait = true; requestAnimationFrame(scrolled); } }, { passive: true }); addEventListener('resize', fit);
  function reveal() { $$('.up:not(.in),#figures:not(.in)').forEach((e) => { if (e.getBoundingClientRect().top < innerHeight * .92) { e.classList.add('in'); if (e.id === 'figures' && !calm) count(); } }); }
  addEventListener('scroll', reveal, { passive: true }); addEventListener('resize', reveal); reveal();
  function count() { const t0 = performance.now(), all = $$('#figures dd'); (function f(t) { const p = clamp((t - t0) / 1500), e = 1 - (1 - p) ** 4; all.forEach((d) => (d.textContent = Math.round(d.dataset.n * e).toLocaleString('en-US'))); if (p < 1) requestAnimationFrame(f); })(t0); }

  /* ---------- content ---------- */
  $('#serv').innerHTML = [['Survey and planning', 'We measure the ground, the water and the traffic before anyone draws a line. You get two or three workable routes, each with its cost, risks and effect on the neighbours.', ['Ground and river surveys', 'Route comparison', 'Permits and public hearings']], ['Structural design', 'Our engineers sit beside the people who will pour the concrete, so the drawings can be built with the machines we have.', ['Bridges and viaducts', 'Tunnels and stations', 'Quays and flood barriers']], ['Construction', 'One team and one site manager stay with the job from the first fence to the last lamp.', ['Marine and river work', 'Lifting and steelwork', 'Building beside live traffic']], ['Care after opening', 'Sensors in the structure tell us when something shifts. We inspect, repair and report for as long as you need.', ['Yearly inspections', 'Repairs at night', 'Strengthening older bridges']]].map((s, i) => `<details name="s" ${i ? '' : 'open'}><summary>${s[0]}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M2 12h20" stroke="currentColor" stroke-width="3"/></svg></summary><div class="sv"><p>${s[1]}</p><ul>${s[2].map((x) => `<li>${x}</li>`).join('')}</ul></div></details>`).join('');
  const ROLES = [['Bridge engineer', 'Design', 'Oslo', 'You will check cable forces on two bridges now in construction, and spend one week a month on site.'], ['Site manager, marine works', 'Site', 'Rotterdam', 'You will run a crew of 40 on a quay that stays open to ships while you build it.'], ['Tunnel geologist', 'Survey', 'Santiago', 'You will read the ground ahead of the machine and tell the crew when to slow down.'], ['Crane operator', 'Site', 'Singapore', 'You will place 90-tonne deck sections from a barge, working with the same lift team each day.'], ['Rail alignment designer', 'Design', 'Oslo', 'You will set the curves and gradients for a 60-kilometre line through hill country.'], ['Survey drone pilot', 'Survey', 'Rotterdam', 'You will map river banks and structures and turn the flights into models engineers can use.']];
  const fillSel = (id, k, all) => ($(id).innerHTML = [all, ...new Set(ROLES.map((r) => r[k]))].map((x) => `<option>${x}</option>`).join('')); fillSel('#team', 1, 'Every team'); fillSel('#office', 2, 'Every office');
  function roles() { const t = $('#team'), o = $('#office'); $('#roles').innerHTML = ROLES.map((r, i) => (!t.selectedIndex || r[1] === t.value) && (!o.selectedIndex || r[2] === o.value) ? `<button class="role" data-i="${i}"><b>${r[0]}</b><span>${r[1]}</span><span>${r[2]}</span><span>View role</span></button>` : '').join('') || '<p>No open role matches both choices. Try every office.</p>'; }
  $('.selects').addEventListener('change', roles); roles();
  $('#roles').addEventListener('click', (e) => { const b = e.target.closest('.role'); if (!b) return; const r = ROLES[b.dataset.i]; show(`<div><h2 id="sheet-h">${r[0]}</h2><p>${r[3]}</p><dl><div><dt>Team</dt><dd>${r[1]}</dd></div><div><dt>Office</dt><dd>${r[2]}</dd></div><div><dt>Type</dt><dd>Full time</dd></div></dl><p>This is a sample vacancy, so applications are not collected.</p></div>`); });
  $('#stories').innerHTML = [['water', '2026-12-08', 'Saltmere barrier holds back its first storm tide', 'The gates rose at 02:40 and the town stayed dry.'], ['port', '2026-11-19', 'Second crane lands at Port Ellery', 'It arrived upright on a ship, already assembled.'], ['tunnel', '2026-10-02', 'What 400 basement sensors taught us', 'The quietest shift was the one after lunch.']].map((n) => `<article>${art(n[0])}<time datetime="${n[1]}">${new Date(n[1] + 'T12:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</time><h3>${n[2]}</h3><p>${n[3]}</p></article>`).join('');
  const OFF = [['Oslo', 'Europe/Oslo', 'Head office and bridge design'], ['Rotterdam', 'Europe/Amsterdam', 'Ports and marine works'], ['Santiago', 'America/Santiago', 'Tunnels and mining access'], ['Singapore', 'Asia/Singapore', 'Rail and stations']];
  const clocks = () => ($('#offices').innerHTML = OFF.map((o) => `<div><b>${o[0]}</b><time>${new Date().toLocaleTimeString('en-GB', { timeZone: o[1], hour: '2-digit', minute: '2-digit' })}</time><p>${o[2]}</p></div>`).join('')); clocks(); setInterval(clocks, 15000);

  /* ---------- brief form: made on the device, nothing is sent ---------- */
  $('#kinds').innerHTML = ['Bridge', 'Railway', 'Tunnel', 'Port or barrier'].map((k, i) => `<label><input type="radio" name="kind" value="${k}" ${i ? '' : 'checked'}><span>${k}</span></label>`).join('');
  const len = $('#len'), metres = () => (len.value >= 1000 ? (len.value / 1000).toLocaleString('en-US') + ' km' : len.value + ' m'); len.addEventListener('input', () => ($('#lenv').textContent = metres()));
  $('#form').addEventListener('submit', (e) => {
    e.preventDefault(); const who = $('#who'), mail = $('#mail'), bad = !who.value.trim() ? who : !mail.checkValidity() ? mail : null;
    $('#err').textContent = bad ? (bad === who ? 'Add your name so the brief has an owner.' : 'Check the email address. It should look like name@company.com.') : ''; if (bad) return bad.focus();
    const rows = [['Project', $('[name=kind]:checked').value], ['Rough length', metres()], ['Contact', `${who.value.trim()}, ${mail.value}`], ['About the site', $('#more').value.trim() || 'Not given yet']];
    show(`<div><h2 id="sheet-h">Your brief is ready</h2>${rows.map((r) => `<p><b>${r[0]}</b><br>${esc(r[1])}</p>`).join('')}<p>This is a concept site, so nothing was sent. Save the brief if you want to keep it.</p><button class="cta" id="keep">Download brief</button></div>`);
    $('#keep').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map((r) => r.join(': ')).join('\r\n')], { type: 'text/plain' })); a.download = 'project-brief.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  });

  const menu = $('#menu'), toggle = (on) => { root.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); menu.textContent = on ? 'Close' : 'Menu'; document.body.style.overflow = on ? 'hidden' : ''; };
  menu.addEventListener('click', () => toggle(!root.classList.contains('open'))); $('#nav').addEventListener('click', (e) => { if (e.target.closest('a')) toggle(false); }); addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('open')) { toggle(false); menu.focus(); } });
  jobs(); scrolled(); clockText();
}
