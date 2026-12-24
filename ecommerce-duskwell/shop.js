/* Duskwell: online store concept by Md Emon Sarker. Vanilla JS and one small WebGL shader, no libraries.
   The hero adds up six pictures of the same room, one per light source, so every lamp can be switched on its own. */
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
  root.classList.add('js');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const cash = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem('duskwell-' + k)) ?? d; } catch { return d; } };
  const put = (k, v) => { try { localStorage.setItem('duskwell-' + k, JSON.stringify(v)); } catch { /* private window: keep going without saving */ } };

  const LAMPS = [
    { id: 'pip', n: 'Pip', t: 'Table', p: 145, lm: 470, h: 38, w: 34, m: 'Blown glass, powder-coated steel', d: 'A round glass cap on a wide foot. It throws a soft pool of light downwards and stays out of your eyes.', use: 'bedroom sideboard dinner', c: [['Red', '#c9281c', '#ffd9c4', '#f0a9b4'], ['Blue', '#1f4fae', '#dfeaff', '#e8b23a'], ['Green', '#1d6b4a', '#f4f3d2', '#e7846a']] },
    { id: 'crane', n: 'Crane', t: 'Floor', p: 390, lm: 1100, h: 182, w: 110, m: 'Brushed steel, opal glass, cast iron foot', d: 'Stands behind the sofa and leans over it. The foot weighs 11 kilos, so nothing tips when someone brushes past.', use: 'sofa living reading', c: [['Pink', '#eeadb8', '#fff4e2', '#e6b84a'], ['Green', '#1d5a45', '#fff4e2', '#eba8b2'], ['Ink', '#1b2436', '#fff4e2', '#d95a3c']] },
    { id: 'totem', n: 'Totem', t: 'Table', p: 210, lm: 620, h: 46, w: 26, m: 'Opal glass, lacquered beech', d: 'Three glowing stones with coloured discs in between. Take it apart and stack it in another order.', use: 'shelf living bedroom', c: [['Pink and blue', '#eeadb8', '#1c4bad', '#e9724e'], ['Red and pink', '#b3202a', '#ee9db2', '#a9cfc0'], ['Green and lime', '#1d5a45', '#b9d14a', '#e9c0cc']] },
    { id: 'bell', n: 'Bell', t: 'Ceiling', p: 230, lm: 1300, h: 28, w: 52, m: 'Spun steel, enamel, white inside', d: 'Hang it low over the table. All the light lands on the food and the faces around it.', use: 'dining kitchen dinner', c: [['Yellow', '#e3a21f', '#eeadb8', '#8fb8dc'], ['Red', '#d3331f', '#f2d7c8', '#e79aa9'], ['Cream', '#efe6d8', '#c9281c', '#2d5d8f']] },
    { id: 'halo', n: 'Halo', t: 'Wall', p: 260, lm: 900, h: 62, w: 62, m: 'Acrylic tube, lacquered steel', d: 'A ring of light around a coloured plate. By day it is a picture. In the evening it lights the wall.', use: 'hall wall living', c: [['Blue and yellow', '#1c4bad', '#e3a21f', '#efb7bf'], ['Red', '#c9281c', '#e3a21f', '#a9c7d8'], ['Yellow', '#e3a21f', '#1d5a45', '#b8483a']] },
    { id: 'stilt', n: 'Stilt', t: 'Floor', p: 275, lm: 950, h: 150, w: 42, m: 'Steel, enamel shade, beech ball', d: 'Slim enough for the gap beside an armchair. Slide the ball to dim it.', use: 'reading armchair study', c: [['Yellow', '#e3a21f', '#c9281c', '#4f8f87'], ['Red', '#c9281c', '#1f4fae', '#efb7bf'], ['Navy', '#22355c', '#e3a21f', '#c9d6a0']] },
    { id: 'pleat', n: 'Pleat', t: 'Table', p: 165, lm: 540, h: 52, w: 43, m: 'Pleated cotton, glazed stoneware', d: 'Forty-four folds of cotton over a round glazed base. The light comes through the cloth and warms the room.', use: 'bedroom sideboard sofa', c: [['Blue and peach', '#2a5fc0', '#ff9f8a', '#eccb6a'], ['Cream and straw', '#efe6d8', '#ffd98c', '#b24a3a'], ['Wine and rose', '#8a1f2b', '#ffb9c8', '#a8cbb4']] },
    { id: 'moonrise', n: 'Moonrise', t: 'Table', p: 185, lm: 600, h: 40, w: 46, m: 'Opal glass, painted ash', d: 'A glass moon resting against two painted blocks. Turn the blocks around and it rises on the other side.', use: 'shelf desk children', c: [['Yellow and red', '#e3a21f', '#c43a24', '#9fc4de'], ['Pink and wine', '#e79ab0', '#8a1f2b', '#d9c9ee'], ['Blue and cream', '#2a5fc0', '#e8e2d6', '#d8512f']] },
    { id: 'tote', n: 'Tote', t: 'Portable', p: 95, lm: 280, h: 34, w: 21, m: 'Frosted acrylic, steel, rubber foot', d: 'Carry it out to the garden table. One charge lasts about twelve evenings on low.', use: 'garden balcony camping dinner', c: [['Red', '#d3331f', '#efe6d8', '#9cc3e6'], ['Green', '#1d6b4a', '#e3a21f', '#f0b0b8'], ['Navy', '#22355c', '#d3331f', '#e2ad3a']] },
  ];
  const by = (id) => LAMPS.find((l) => l.id === id);
  const PARTS = [['part-shade', 'Glass shade', 38], ['part-bulb', 'Warm bulb, 2700 K', 9], ['part-socket', 'Socket and switch', 14], ['part-foot', 'Steel foot', 46]];
  const look = Object.fromEntries(LAMPS.map((l) => [l.id, 0]));
  let saved = new Set(get('saved', []).filter(by)), onlySaved = false;
  let bag = get('bag', []).filter((x) => x && x.q > 0 && (by(x.id)?.c[x.v] || PARTS.some((p) => p[0] === x.id))), code = get('code', '');

  const pic = (l, v, lit = '') => `<span class="pic ${lit}" style="--img:url(img/${l.id}.webp);--v:${v};--c:${l.c[v][3]}"><i></i><i></i></span>`;
  function note(msg, undo) { const n = $('#note'); n.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button>Undo</button>' : ''}`; if (undo) $('button', n).onclick = () => { undo(); n.classList.remove('on'); }; const top = $('dialog[open]'); (top || document.body).append(n); n.classList.add('on'); clearTimeout(note.t); note.t = setTimeout(() => n.classList.remove('on'), 4500); }

  /* ---------- the room ---------- */
  const ROOM = [['pip', 1, .152, .55, 11, 20], ['totem', 0, .316, .555, 6, 17], ['bell', 0, .43, .355, 12, 13], ['halo', 0, .597, .34, 12, 21], ['crane', 0, .692, .525, 9, 17]];
  const want = [1, 0, 0, 0, 0, 0], now = [1, 0, 0, 0, 0, 0], day = $('#day');
  let paint = () => {}, running = false, box = { x: 0, y: 0, w: 1, h: 1 };
  function glow() { if (running) return; running = true; const step = () => { let busy = false; now.forEach((v, i) => { const d = want[i] - v; if (Math.abs(d) > .002) { now[i] += calm ? d : d * (i ? .16 : .09); busy = true; } else now[i] = want[i]; }); paint(); if (busy) requestAnimationFrame(step); else running = false; }; step(); }
  function lamp(i, on) { want[i + 1] = on ? 1 : 0; $$('#switches button')[i].setAttribute('aria-pressed', !!on); $$('#spots button')[i].setAttribute('aria-pressed', !!on); glow(); }
  function daylight(v) { want[0] = .02 + .98 * v * v; day.value = v * 100; glow(); }
  $('#switches').innerHTML = ROOM.map(([id]) => `<button aria-pressed="false"><i></i>${by(id).n}</button>`).join('');
  $('#spots').innerHTML = ROOM.map(([id]) => `<button aria-pressed="false" aria-label="Switch ${by(id).n}"><span>${by(id).n}, ${cash(by(id).p)}</span></button>`).join('');
  let touched = false; const flip = (i) => { touched = true; lamp(i, !want[i + 1]); };
  $$('#switches button').forEach((b, i) => (b.onclick = () => flip(i))); $$('#spots button').forEach((b, i) => (b.onclick = () => flip(i)));
  day.addEventListener('input', () => { touched = true; daylight(day.value / 100); });
  const set = ROOM.map(([id, v]) => ({ id, v })), setPrice = set.reduce((a, s) => a + by(s.id).p, 0);
  $('#roomset').textContent = `Add all five, ${cash(setPrice)}`;
  $('#roomset').onclick = () => { const old = JSON.stringify(bag); set.forEach((s) => add(s.id, s.v, 1, true)); note('Five lamps are in your basket', () => { bag = JSON.parse(old); keep(); }); };

  function place() { // lines the switch areas up with the picture, which is cropped to fit
    const r = $('.room').getBoundingClientRect(), s = Math.max(r.width / 16, r.height / 9), w = s * 16, h = s * 9, fx = innerWidth <= 900 ? .68 : .5;
    box = { x: (r.width - w) * fx, y: (r.height - h) * .5, w, h, W: r.width, H: r.height };
    $$('#spots button').forEach((b, i) => { const [, , x, y, bw, bh] = ROOM[i], px = box.x + x * w, on = px > 0 && px < r.width; b.hidden = !on; b.style.cssText = `left:${px}px;top:${box.y + y * h}px;width:${Math.max(48, bw / 100 * w)}px;height:${Math.max(48, bh / 100 * h)}px`; });
  }
  async function room() {
    const cv = $('#room'), g = cv.getContext('webgl', { alpha: false }); if (!g) return;
    const load = (i) => new Promise((ok, no) => { const m = new Image(); m.onload = () => ok(m); m.onerror = no; m.src = `img/room-${i}.webp`; });
    const imgs = await Promise.all([0, 1, 2, 4, 5, 3].map(load)) /* same order as ROOM: the crane was rendered third */;
    const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; }, p = g.createProgram();
    g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;uniform vec4 b;void main(){v=vec2(a.x,1.-a.y)*b.zw+b.xy;gl_Position=vec4(a*2.-1.,0,1);}'));
    g.attachShader(p, sh(g.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform sampler2D t0,t1,t2,t3,t4,t5;uniform float w[6];
      vec3 L(sampler2D t){vec3 c=texture2D(t,v).rgb;return c*c*4.;}
      void main(){vec3 c=L(t0)*mix(vec3(.75,.86,1.25),vec3(1),clamp(w[0]*1.6,0.,1.))*w[0]+L(t1)*w[1]+L(t2)*w[2]+L(t3)*w[3]+L(t4)*w[4]+L(t5)*w[5];c*=.8;
      c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);gl_FragColor=vec4(mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1);}`));
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return; g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 2, 0, 0, 2]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(p, 'a'), 2, g.FLOAT, false, 0, 0);
    imgs.forEach((m, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, m); g.uniform1i(g.getUniformLocation(p, 't' + i), i); });
    const uw = g.getUniformLocation(p, 'w'), ub = g.getUniformLocation(p, 'b');
    paint = () => { const d = Math.min(1.5, devicePixelRatio || 1), W = Math.round(box.W * d), H = Math.round(box.H * d); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } g.viewport(0, 0, W, H); g.uniform4f(ub, -box.x / box.w, -box.y / box.h, box.W / box.w, box.H / box.h); g.uniform1fv(uw, now); g.drawArrays(g.TRIANGLES, 0, 3); };
    paint(); cv.classList.add('ready');
  }
  place(); new ResizeObserver(() => { place(); paint(); }).observe($('.room'));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function evening(slow) { daylight(.22); for (let i = 0; i < 5; i++) { if (slow) await wait(420); if (touched) return; lamp(i, true); } }
  room().catch(() => { /* opened straight from a folder, or no WebGL: the still picture stays */ }).then(async () => { if (off()) return lightsOut(); if (!calm) await wait(700); if (!touched) evening(!calm); });

  /* ---------- the pull cord: day and night for the whole store ---------- */
  const cord = $('#cord'), off = () => root.dataset.lights === 'off';
  function lightsOut() { daylight(0); ROOM.forEach((_, i) => lamp(i, true)); }
  function cordState() { cord.setAttribute('aria-pressed', off()); $('#cordtext').textContent = off() ? 'Lights on' : 'Lights off'; }
  function pull() { touched = true; if (off()) delete root.dataset.lights; else root.dataset.lights = 'off'; try { localStorage.setItem('duskwell-lights', off() ? 'off' : 'on'); } catch { /* not saved */ } cordState(); if (off()) lightsOut(); else { daylight(1); ROOM.forEach((_, i) => lamp(i, false)); } }
  let y0 = null, moved = 0;
  cord.addEventListener('pointerdown', (e) => { y0 = e.clientY; moved = 0; cord.classList.add('drag'); cord.setPointerCapture(e.pointerId); });
  cord.addEventListener('pointermove', (e) => { if (y0 === null) return; moved = Math.max(0, Math.min(70, e.clientY - y0)); cord.style.setProperty('--pull', moved + 'px'); });
  const let_go = () => { if (y0 === null) return; y0 = null; cord.classList.remove('drag'); if (moved < 6) { cord.style.setProperty('--pull', '34px'); setTimeout(() => cord.style.removeProperty('--pull'), 160); } else cord.style.removeProperty('--pull'); };
  cord.addEventListener('pointerup', let_go); cord.addEventListener('pointercancel', let_go); cord.addEventListener('click', pull); cordState();

  /* ---------- shelf ---------- */
  const TYPES = ['All', ...new Set(LAMPS.map((l) => l.t))]; let type = 'All';
  $('#types').innerHTML = TYPES.map((t) => `<button aria-pressed="${t === 'All'}">${t}</button>`).join('');
  $('#types').onclick = (e) => { if (e.target.tagName !== 'BUTTON') return; type = e.target.textContent; shelf(); };
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.500S3.500 15.300 3.500 9.300A4.600 4.600 0 0 1 12 6.900a4.600 4.600 0 0 1 8.500 2.400c0 6-8.500 11.200-8.500 11.200z"/></svg>';
  const swatches = (l) => l.c.map((c, i) => `<button data-v="${i}" aria-pressed="${look[l.id] === i}" aria-label="${c[0]}" title="${c[0]}" style="--a:${c[1]};--b:${c[2]}"></button>`).join('');
  function shelf() {
    const q = $('#q').value.trim().toLowerCase(), max = +$('#max').value, s = +$('#sort').value;
    $('#maxv').textContent = cash(max); $$('#types button').forEach((b) => b.setAttribute('aria-pressed', b.textContent === type)); $('#saved').setAttribute('aria-pressed', onlySaved);
    let list = LAMPS.filter((l) => (type === 'All' || l.t === type) && l.p <= max && (!onlySaved || saved.has(l.id)) && q.split(/\s+/).every((w) => (l.n + l.t + l.m + l.d + l.use + l.c.map((c) => c[0])).toLowerCase().includes(w)));
    if (s) list.sort((a, b) => (s === 1 ? a.p - b.p : s === 2 ? b.p - a.p : b.lm - a.lm));
    $('#count').textContent = `${list.length} ${list.length === 1 ? 'lamp' : 'lamps'}${onlySaved ? ' you saved' : ''}, each in three colours`;
    $('#grid').innerHTML = list.map((l, i) => `<article class="card rise" data-id="${l.id}" style="--i:${i % 3}"><div class="frame"><button data-open aria-label="Open ${l.n}" style="display:block;width:100%">${pic(l, look[l.id])}</button><button class="heart" aria-pressed="${saved.has(l.id)}" aria-label="Save ${l.n}">${HEART}</button><button class="quick">Add to basket</button></div><div class="meta"><button class="t" data-open>${l.n}</button><span class="num">${cash(l.p)}</span><p>${l.t} lamp, ${l.lm.toLocaleString('en-US')} lumens</p><div class="sw" role="group" aria-label="${l.n} colours">${swatches(l)}</div></div></article>`).join('') || `<div class="none"><p class="t">${onlySaved && !saved.size ? 'Nothing saved yet' : 'No lamp fits that'}</p><button class="btn" id="clear">Show every lamp</button></div>`;
    rise();
  }
  $('#grid').addEventListener('click', (e) => {
    if (e.target.id === 'clear') { type = 'All'; onlySaved = false; $('#q').value = ''; $('#max').value = 420; return shelf(); }
    const card = e.target.closest('.card'); if (!card) return; const id = card.dataset.id, b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('heart')) { save(id); b.setAttribute('aria-pressed', saved.has(id)); if (onlySaved) shelf(); }
    else if (b.dataset.v) { look[id] = +b.dataset.v; $('.pic', card).style.setProperty('--v', look[id]); $$('.sw button', card).forEach((x, i) => x.setAttribute('aria-pressed', i === look[id])); }
    else if (b.classList.contains('quick')) add(id, look[id], 1); else location.hash = '#/lamp/' + id;
  });
  ['q', 'max', 'sort'].forEach((i) => $('#' + i).addEventListener('input', shelf));
  function save(id) { if (saved.has(id)) saved.delete(id); else saved.add(id); put('saved', [...saved]); $('#saved b').textContent = saved.size; }
  $('#saved b').textContent = saved.size; $('#saved').onclick = () => { onlySaved = !onlySaved; shelf(); if (onlySaved) $('#shop').scrollIntoView(); };
  function rise() { $$('.rise:not(.in)').forEach((e) => { if (e.getBoundingClientRect().top < innerHeight * .96) e.classList.add('in'); }); }
  addEventListener('scroll', rise, { passive: true }); addEventListener('resize', rise);

  /* ---------- one lamp ---------- */
  const lampBox = $('#lamp');
  function open(id) {
    const l = by(id); let q = 1, lit = off();
    const also = LAMPS.filter((x) => x.id !== id).sort((a, b) => (b.t !== l.t) - (a.t !== l.t) || Math.abs(a.p - l.p) - Math.abs(b.p - l.p)).slice(0, 2);
    const draw = () => { const v = look[id]; lampBox.innerHTML = `<button class="x">Close</button><div class="pp"><div class="stagepic">${pic(l, v, lit ? 'lit' : '')}<button class="night" aria-pressed="${lit}">${lit ? 'Switch it off' : 'Switch it on'}</button></div><div class="info"><h2 id="lamp-h">${l.n}</h2><p class="lead">${l.d}</p><p class="price num">${cash(l.p)}</p><div><p style="font-weight:600;margin-bottom:9px">Colour</p><div class="cols">${l.c.map((c, i) => `<button data-v="${i}" aria-pressed="${i === v}" style="--a:${c[1]};--b:${c[2]}">${c[0]}</button>`).join('')}</div></div>
      <div class="buy"><div class="step"><button data-q="-1" aria-label="One less">−</button><span class="num">${q}</span><button data-q="1" aria-label="One more">+</button></div><button class="btn" data-add>Add to basket</button><button class="btn alt" data-save aria-pressed="${saved.has(id)}" style="flex:0 1 auto">${saved.has(id) ? 'Saved' : 'Save'}</button></div>
      <table class="spec"><tr><td>Size</td><td>${l.h} cm high, ${l.w} cm wide</td></tr><tr><td>Brightness</td><td>${l.lm.toLocaleString('en-US')} lumens, warm 2700 K</td></tr><tr><td>Material</td><td>${l.m}</td></tr><tr><td>Delivery</td><td>${l.p >= 250 ? 'Free, three to five working days' : '$12, or free from $250'}</td></tr><tr><td>Returns</td><td>60 evenings</td></tr></table><div><p style="font-weight:600;margin-bottom:9px">Looks good beside it</p><div class="also">${also.map((a) => `<button data-go="${a.id}">${pic(a, look[a.id])}<span>${a.n}, ${cash(a.p)}</span></button>`).join('')}</div></div></div></div>`; };
    draw(); if (!lampBox.open) lampBox.showModal(); lampBox.scrollTop = 0;
    lampBox.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return; const top = lampBox.scrollTop;
      if (b.classList.contains('x')) return lampBox.close(); if (b.dataset.go) return (location.hash = '#/lamp/' + b.dataset.go);
      if (b.classList.contains('night')) { lit = !lit; $('.stagepic .pic').classList.toggle('lit', lit); b.textContent = lit ? 'Switch it off' : 'Switch it on'; b.setAttribute('aria-pressed', lit); return; }
      if (b.dataset.v) { look[id] = +b.dataset.v; $('.stagepic .pic').style.setProperty('--v', look[id]); $$('.cols button', lampBox).forEach((x, i) => x.setAttribute('aria-pressed', i === look[id])); return; }
      if (b.dataset.q) { q = Math.max(1, Math.min(9, q + +b.dataset.q)); $('.step span', lampBox).textContent = q; return; }
      if ('add' in b.dataset) add(id, look[id], q); if ('save' in b.dataset) { save(id); b.textContent = saved.has(id) ? 'Saved' : 'Save'; b.setAttribute('aria-pressed', saved.has(id)); } lampBox.scrollTop = top;
    };
  }
  lampBox.addEventListener('close', () => { if (location.hash.startsWith('#/lamp')) history.replaceState(null, '', location.pathname + location.search); shelf(); });
  function route() { const m = location.hash.match(/^#\/lamp\/(\w+)/); if (m && by(m[1])) open(m[1]); else if (lampBox.open) lampBox.close(); }
  addEventListener('hashchange', route);

  /* ---------- basket ---------- */
  const info = (x) => { const l = by(x.id); if (l) return { n: l.n, s: l.c[x.v][0], p: l.p, pic: pic(l, x.v) }; const p = PARTS.find((k) => k[0] === x.id); return { n: p[1], s: 'Spare part for Pip', p: p[2], pic: `<span class="pic" style="background:url(img/parts.webp) center/cover"></span>` }; };
  function sums(way = 'std') { const sub = bag.reduce((a, x) => a + info(x).p * x.q, 0), cut = code === 'DUSK10' ? Math.round(sub * 10) / 100 : 0, ship = !bag.length ? 0 : way === 'fast' ? 24 : sub - cut >= 250 ? 0 : 12; return { sub, cut, ship, total: sub - cut + ship, n: bag.reduce((a, x) => a + x.q, 0) }; }
  function keep() { put('bag', bag); put('code', code); const b = $('#bag b'); b.textContent = sums().n; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); if (basket.open) drawBag(); }
  function add(id, v, q = 1, quiet) { const old = JSON.stringify(bag), f = bag.find((x) => x.id === id && x.v === v); if (f) f.q = Math.min(9, f.q + q); else bag.push({ id, v, q }); keep(); if (!quiet) note(`${info({ id, v }).n} is in your basket`, () => { bag = JSON.parse(old); keep(); }); }
  const basket = $('#basket');
  const lines = (s) => `<div><span>Lamps and parts</span><span class="num">${cash(s.sub)}</span></div>${s.cut ? `<div><span>Code DUSK10</span><span class="num">−${cash(s.cut)}</span></div>` : ''}<div><span>Delivery</span><span class="num">${s.ship ? cash(s.ship) : 'Free'}</span></div><div class="big"><span>Total</span><span class="num">${cash(s.total)}</span></div>`;
  function drawBag() {
    const s = sums(), left = 250 - (s.sub - s.cut);
    basket.innerHTML = `<div><button class="x">Close</button><h2 id="bag-h">Basket</h2>${bag.length ? `<div class="free">${left > 0 ? `${cash(left)} more for free delivery` : 'Delivery is free'}<i style="--w:${Math.min(100, (1 - left / 250) * 100)}%"></i></div>${bag.map((x, i) => { const f = info(x); return `<div class="li">${f.pic}<div><b>${f.n}</b><p>${f.s}</p><div class="step"><button data-i="${i}" data-q="-1" aria-label="One less ${f.n}">−</button><span class="num">${x.q}</span><button data-i="${i}" data-q="1" aria-label="One more ${f.n}">+</button></div></div><div><span class="num">${cash(f.p * x.q)}</span><button class="link" data-i="${i}" data-rm>Remove</button></div></div>`; }).join('')}<div class="tot"><form class="code"><label style="flex:1"><span class="vh">Discount code</span><input type="text" name="c" placeholder="Code, try DUSK10" value="${esc(code)}" autocomplete="off"></label><button class="btn alt">Apply</button></form>${lines(s)}<button class="btn" data-pay>Go to checkout</button></div>` : `<p style="font-size:20px;margin-bottom:22px">Nothing here yet. Pip is a good first lamp.</p><button class="btn" data-shop>See the lamps</button>`}</div>`;
  }
  $('#bag').onclick = () => { drawBag(); basket.showModal(); };
  basket.addEventListener('click', (e) => {
    if (e.target === basket) return basket.close(); const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('x')) basket.close(); else if ('shop' in b.dataset) { basket.close(); $('#shop').scrollIntoView(); } else if ('pay' in b.dataset) { basket.close(); checkout(); }
    else if (b.dataset.i) { const old = JSON.stringify(bag), x = bag[b.dataset.i]; if ('rm' in b.dataset || x.q + +b.dataset.q < 1) { bag.splice(b.dataset.i, 1); keep(); note('Removed from your basket', () => { bag = JSON.parse(old); keep(); }); } else { x.q = Math.min(9, x.q + +b.dataset.q); const i = b.dataset.i, q = b.dataset.q; keep(); $(`[data-i="${i}"][data-q="${q}"]`, basket)?.focus(); } }
  });
  basket.addEventListener('submit', (e) => { e.preventDefault(); const c = new FormData(e.target).get('c').trim().toUpperCase(); if (c && c !== 'DUSK10') return note('That code is not active. Try DUSK10.'); code = c; keep(); note(c ? 'Ten percent off, enjoy' : 'Code removed'); });

  /* ---------- checkout: a sample, nothing leaves the browser ---------- */
  const payBox = $('#pay'), who = { name: '', mail: '', street: '', city: '', land: 'Bangladesh', way: 'std' }; let at = 0;
  const aside = () => `<aside><h3 style="font-size:24px;margin-bottom:12px">Your order</h3>${bag.map((x) => { const f = info(x); return `<div class="li">${f.pic}<div><b>${f.n}</b><p>${f.s}</p><p>Quantity ${x.q}</p></div><div class="num">${cash(f.p * x.q)}</div></div>`; }).join('')}<div class="tot" style="margin-top:14px">${lines(sums(who.way))}</div></aside>`;
  function checkout() { at = 0; drawPay(); payBox.showModal(); }
  function drawPay() {
    const names = ['Where to', 'Delivery', 'Check and place'], field = (k, l, a, t = 'text') => `<label>${l}<input type="${t}" name="${k}" value="${esc(who[k])}" autocomplete="${a}"></label>`;
    const std = sums('std').ship, body = [
      () => `${field('name', 'Full name', 'name')}${field('mail', 'Email for the receipt', 'email', 'email')}${field('street', 'Street and number', 'street-address')}<div class="two">${field('city', 'City', 'address-level2')}<label>Country<select name="land" autocomplete="country-name">${['Bangladesh', 'United States', 'United Kingdom', 'Germany', 'Australia', 'Canada'].map((c) => `<option ${c === who.land ? 'selected' : ''}>${c}</option>`).join('')}</select></label></div>`,
      () => [['std', 'Standard', 'Three to five working days', std ? cash(std) : 'Free'], ['fast', 'Next day', 'Ordered before four in the afternoon', '$24']].map((o) => `<label class="opt"><input type="radio" name="way" value="${o[0]}" ${who.way === o[0] ? 'checked' : ''}><span style="color:inherit"><b>${o[1]}</b><span>${o[2]}</span></span><b class="num">${o[3]}</b></label>`).join(''),
      () => `<div><div class="rev"><div><span>Send to</span>${esc(who.name)}<br>${esc(who.street)}, ${esc(who.city)}, ${who.land}</div><button type="button" class="link" data-at="0">Change</button></div><div class="rev"><div><span>Receipt to</span>${esc(who.mail)}</div><button type="button" class="link" data-at="0">Change</button></div><div class="rev"><div><span>Delivery</span>${who.way === 'fast' ? 'Next day' : 'Three to five working days'}</div><button type="button" class="link" data-at="1">Change</button></div></div><p>This is a sample store, so there is no payment step and no card is needed.</p>`,
    ][at]();
    payBox.innerHTML = `<button class="x">Close</button><div class="co"><form novalidate><h2 id="pay-h">${names[at]}</h2><ol class="steps" style="list-style:none;margin:0;padding:0">${names.map((n, i) => `<li ${i === at ? 'aria-current="step"' : ''}>${n}</li>`).join('')}</ol>${body}<p class="err" role="alert"></p><div class="row">${at ? '<button type="button" class="btn alt" data-back>Back</button>' : ''}<button class="btn">${['Choose delivery', 'Check the order', 'Place sample order, ' + cash(sums(who.way).total)][at]}</button></div></form>${aside()}</div>`;
    payBox.scrollTop = 0;
  }
  const take = () => new FormData($('form', payBox)).forEach((v, k) => (who[k] = String(v).trim()));
  payBox.addEventListener('change', (e) => { if (e.target.name === 'way') { who.way = e.target.value; $('aside', payBox).outerHTML = aside(); } });
  payBox.addEventListener('submit', (e) => {
    e.preventDefault(); take();
    if (at === 0) { const bad = [['name', !who.name, 'Add the name for the parcel.'], ['mail', !/^\S+@\S+\.\S+$/.test(who.mail), 'Check the email. It should look like name@mail.com.'], ['street', !who.street, 'Add the street and number.'], ['city', !who.city, 'Add the city.']].find((b) => b[1]); if (bad) { $('.err', payBox).textContent = bad[2]; $(`[name=${bad[0]}]`, payBox).focus(); return; } }
    if (at < 2) { at++; return drawPay(); }
    const no = 'DW-' + String(Date.now()).slice(-6), s = sums(who.way);
    payBox.innerHTML = `<button class="x">Close</button><div class="co"><div class="done"><h2 id="pay-h">Good evening, ${esc(who.name.split(' ')[0])}</h2><p style="font-size:21px;max-width:28em">Sample order <b>${no}</b> is placed for ${cash(s.total)}. In a real store the receipt would now be on its way to ${esc(who.mail)}.</p><div class="row"><button class="btn" data-print>Print receipt</button><button class="btn alt" data-end>Back to the lamps</button></div></div>${aside()}</div>`;
    bag = []; code = ''; keep(); payBox.scrollTop = 0;
  });
  payBox.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('x') || 'end' in b.dataset) payBox.close(); else if ('back' in b.dataset) { take(); at--; drawPay(); } else if (b.dataset.at) { at = +b.dataset.at; drawPay(); } else if ('print' in b.dataset) print(); });

  /* ---------- brightness ---------- */
  const USES = [['Reading', 160], ['Dinner', 90], ['Films', 45], ['Work', 220]], WALLS = [['White', 1], ['Coloured', 1.2], ['Dark', 1.45]]; let use = 1, wall = 0;
  function bright() {
    const m2 = +$('#size').value, need = Math.round(m2 * USES[use][1] * WALLS[wall][1] / 50) * 50; $('#sizev').textContent = m2 + ' m²';
    const chips = (id, a, on) => ($(id).innerHTML = a.map((x, i) => `<button aria-pressed="${i === on}" data-i="${i}">${x[0]}</button>`).join('')); chips('#uses', USES, use); chips('#walls', WALLS, wall);
    // the cheapest mix of up to three different lamps that is bright enough, or the brightest three
    let best = null; const pool = LAMPS, n = pool.length;
    for (let mask = 1; mask < 1 << n; mask++) { const s = pool.filter((_, i) => mask >> i & 1); if (s.length > 3) continue; const lm = s.reduce((a, l) => a + l.lm, 0), p = s.reduce((a, l) => a + l.p, 0), ok = lm >= need; if (!best || (ok && (!best.ok || p < best.p)) || (!ok && !best.ok && lm > best.lm)) best = { s, lm, p, ok }; }
    $('#answer').innerHTML = `<div><p style="font-weight:600">You need about</p><p class="lm num">${need.toLocaleString('en-US')}</p><p style="font-weight:600">lumens</p></div><div><p style="font-size:20px;max-width:26em;margin-bottom:16px">${best.ok ? `${best.s.map((l) => l.n).join(' and ').replace(' and ', best.s.length === 3 ? ', ' : ' and ')} ${best.s.length === 1 ? 'gives' : 'give'} you ${best.lm.toLocaleString('en-US')}.` : `Start with these three for ${best.lm.toLocaleString('en-US')} lumens and add more in the dark corners.`}</p><div class="picks">${best.s.map((l) => `<button data-go="${l.id}">${pic(l, look[l.id])}${l.n}<small>${cash(l.p)}</small></button>`).join('')}</div></div><button class="btn" data-all>Add ${best.s.length === 1 ? 'it' : best.s.length === 2 ? 'both' : 'all three'}, ${cash(best.p)}</button>`;
    $('#answer').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.go) location.hash = '#/lamp/' + b.dataset.go; else { const old = JSON.stringify(bag); best.s.forEach((l) => add(l.id, look[l.id], 1, true)); note('Added to your basket', () => { bag = JSON.parse(old); keep(); }); } };
  }
  $('#size').addEventListener('input', bright);
  const pickChip = (id, f) => $(id).addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; f(+b.dataset.i); bright(); $$(id + ' button')[b.dataset.i].focus(); });
  pickChip('#uses', (i) => (use = i)); pickChip('#walls', (i) => (wall = i));

  $('#parts').innerHTML = PARTS.map((p) => `<li><b>${p[1]}</b><span class="num">${cash(p[2])}</span><button class="btn" data-p="${p[0]}" aria-label="Add ${p[1]}">Add</button></li>`).join('');
  $('#parts').onclick = (e) => { const b = e.target.closest('[data-p]'); if (b) add(b.dataset.p, 0, 1); };
  $('#bag b').textContent = sums().n;
  shelf(); bright(); route();
}
