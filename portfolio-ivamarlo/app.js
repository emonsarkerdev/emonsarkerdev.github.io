const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const soft = (t) => t * t * (3 - 2 * t), src = (n) => `img/${n}.webp`, usd = (n) => '$' + Number(n).toLocaleString('en-US'), narrow = () => innerWidth <= 800;
const letters = (w) => [...w].map((c) => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('');

/* ---------- content ---------- */
$('.w1').innerHTML = letters('Iva'); $('.w2').innerHTML = letters('Marlo'); $('#giant').innerHTML = letters('Iva Marlo');
const now = new Date(), months = Array.from({ length: 6 }, (_, i) => new Date(now.getFullYear(), now.getMonth() + 1 + i, 1).toLocaleDateString('en-GB', { month: 'long' })); $('#month').textContent = months[1];
const pill = (n) => `<span class="pill" style="--bg:${WORK[n].bg}"><img src="${src(WORK[n].img)}" alt="" style="object-position:${WORK[n].at}"></span>`;
$('#say').innerHTML = `I make kettles ${pill(0)} headphones ${pill(1)} bikes ${pill(2)} and radios ${pill(3)} for companies that would rather make one good thing than ten quick ones.`;
$('#scenes').innerHTML = WORK.map((w, i) => `<a class="scene" href="#/${w.id}" data-i="${i}" style="--bg:${w.bg};--fg:${w.fg};--at:${w.at};z-index:${i + 1}"><img src="${src(w.img)}" width="1536" height="1024" alt="${esc(w.name)}, ${esc(w.what.toLowerCase())}" ${i ? 'loading="lazy"' : ''}><span class="big">${letters(w.name)}</span><span class="info"><b>${w.what} for ${w.client}</b><span>${w.line}</span><em>Read the story</em></span></a>`).join('') + `<div class="dots" aria-hidden="true">${WORK.map(() => '<i></i>').join('')}</div>`;
$('#list').innerHTML = HELP.map((h, i) => `<div class="row"><h3><button aria-expanded="${!i}" aria-controls="r${i}" data-i="${i}"><span>${h.t}</span><i></i></button></h3><div class="more" id="r${i}"><div><p>${h.d}</p><p class="cost"><b>From ${usd(h.p)}</b><span>${h.time}</span></p></div></div></div>`).join('');
$('#hpic').innerHTML = HELP.map((h) => `<img src="${src(h.img)}" alt="" loading="lazy">`).join('');
$('#path').innerHTML = PATH.map(([y, t, d]) => `<li><b>${y}</b><div><h3>${t}</h3><p>${d}</p></div></li>`).join('');
$('#said').innerHTML = SAID.map(([t, n, c, bg, fg]) => `<figure style="--bg:${bg};--fg:${fg}"><blockquote>${t}</blockquote><figcaption><b>${n}</b>${c}</figcaption></figure>`).join('');
$('#f-what').innerHTML = HELP.map((h) => `<option value="${h.p}">${h.t.toLowerCase()}</option>`).join(''); $('#f-when').innerHTML = months.map((m) => `<option>${m}</option>`).join('');

/* ---------- scroll engine: one smoothed scroll value drives everything ---------- */
const fx = []; let sy = scrollY, vh = innerHeight, vw = innerWidth, last = performance.now(), dirty = true;
const topOf = (e) => { let y = 0; for (; e; e = e.offsetParent) y += e.offsetTop; return y; };
const on = (sel, run) => { const el = typeof sel === 'string' ? $(sel) : sel; fx.push({ el, run, y: 0, h: 0 }); };
const size = () => { vh = innerHeight; vw = innerWidth; fit(); for (const f of fx) { f.y = topOf(f.el); f.h = f.el.offsetHeight; } dirty = true; };
const wide = (els, a, spread = 0, p = 0) => els.forEach((s, i) => (s.style.fontStretch = clamp(a + Math.sin(i * 1.3 + p) * spread, 50, 150) + '%'));

/* the name always fills the screen, whatever its width */
const h1 = $('#name'), giant = $('#giant');
function fit() {
  const set = (box, parts, room) => { box.style.fontSize = '100px'; parts.forEach((s) => (s.style.fontStretch = '')); const w = Math.max(...room.map((r) => r.reduce((n, e) => n + e.getBoundingClientRect().width, 0))); return w; };
  const one = set(h1, $$('span span', h1), narrow() ? [[$('.w1')], [$('.w2')]] : [[$('.w1'), $('.w2')]]);
  h1.style.fontSize = Math.min((narrow() ? vw - 36 : vw * .8) / one * 100, vh * .62) + 'px'; iva.style.left = narrow() ? '' : ($('.w1').getBoundingClientRect().right + $('.w2').getBoundingClientRect().left) / 2 + 'px';
  const g = set(giant, $$('span', giant), [$$('span', giant)]); giant.style.fontSize = (document.documentElement.clientWidth - 24) / g * 100 + 'px';
}

const w1 = $$('.w1 span'), w2 = $$('.w2 span'), iva = $('#iva');
if (!calm) {
  on('.hero', (f) => { const p = clamp((sy - f.y) / f.h), e = soft(p); w1.forEach((s, i) => (s.style.fontStretch = mix(100, 50, clamp(e * 1.6 - i * .12)) + '%')); w2.forEach((s, i) => (s.style.fontStretch = mix(100, 150, clamp(e * 1.6 - i * .08)) + '%')); h1.style.setProperty('--go', p); iva.style.setProperty('--p', e); });
  on('#say', (f) => { const p = (sy + vh * .8 - f.y) / (f.h + vh * .25); $$('.pill').forEach((e, i) => { const k = soft(clamp(p * 1.7 - i * .24)); e.style.setProperty('--k', k); }); });
}

/* projects: four full-screen scenes, each opens over the last one in its own shape */
const stage = $('#work'), scenes = $$('.scene'), dots = $$('.dots i'), pinned = () => !calm; stage.classList.toggle('pinned', pinned());
const shape = [null, (t) => `circle(${t * 125}% at 68% 58%)`, (t) => `polygon(${100 - t * 135}% 0,100% 0,100% 100%,${135 - t * 135}% 100%)`, (t) => { const k = (1 - t) * 50; return `inset(${k}% ${k * .7}% ${k}% ${k * .7}% round ${(1 - t) * 60}px)`; }];
let front = -1; const step = 1.25;
if (pinned()) {
  stage.style.setProperty('--n', (WORK.length - 1) * step + 1.45);
  on(stage, (f) => {
    const t = (sy - f.y) / vh / step; let now = 0;
    scenes.forEach((s, i) => {
      const r = i ? soft(clamp((t - i + .62) / .62)) : 1, next = i < 3 ? clamp((t - i - .38) / .62) : 0, near = r > 0 && next < 1; s.style.visibility = near ? 'visible' : 'hidden'; if (r > .55) now = i; if (!near) return;
      s.style.clipPath = r < 1 ? shape[i](r) : ''; const live = i ? clamp((t - i + .5) / 1) : clamp((t + .8) / 1.2);
      $('img', s).style.transform = `scale(${1.16 - live * .13 + next * .08})`; wide(s.big ||= $$('.big span', s), mix(50, 150, soft(live)), 14 * (1 - live), sy / 300); $('.info', s).style.opacity = clamp((r - .7) / .3) * (1 - clamp(next * 2.5));
    });
    if (now !== front) { front = now; scenes.forEach((s, i) => { s.style.pointerEvents = i === now ? '' : 'none'; }); dots.forEach((d, i) => d.classList.toggle('on', i === now)); $('.dots').style.color = WORK[now].fg; }
  });
  scenes.forEach((s, i) => s.addEventListener('focus', () => { if (s.matches(':focus-visible')) scrollTo({ top: topOf(stage) + i * step * vh, behavior: 'instant' }); }));
}

/* sketch to product: scrolling moves the line until a hand takes over */
const cut = $('#cut'), cmp = $('#cmp'); let mine = false; const slide = (v) => cmp.style.setProperty('--x', v + '%'); cut.oninput = () => { mine = true; slide(cut.value); }; slide(calm ? 50 : 8); if (calm) cut.value = 50;
if (!calm) on('#draw', (f) => { const p = clamp((sy - f.y) / (f.h - vh)), a = clamp((sy + vh - f.y) / vh); cmp.style.transform = `scale(${mix(.86, 1, soft(a))})`; if (!mine) { const v = mix(92, 8, soft(clamp((p - .08) / .8))); cut.value = v; slide(v); } });

/* about picture opens to the full width, years slide in, quote cards tilt */
if (!calm) {
  on('.wide', (f) => { const p = soft(clamp((sy + vh - f.y) / (vh * .9))); f.el.style.clipPath = `inset(${(1 - p) * 12}% ${(1 - p) * 18}% 0 round ${(1 - p) * 40}px)`; $('img', f.el).style.transform = `translateY(${(clamp((sy + vh - f.y) / (f.h + vh)) - .5) * 14}%) scale(1.16)`; });
  $$('#path li').forEach((li) => on(li, (f) => { const p = soft(clamp((sy + vh * .95 - f.y) / (vh * .3))); li.style.setProperty('--p', p); }));
  $$('#said figure').forEach((c, i) => on(c, (f) => { const p = clamp((sy + vh - f.y) / vh); c.style.transform = narrow() ? '' : `translateY(${(1 - soft(p)) * (90 + i * 60)}px) rotate(${(1 - soft(p)) * (i - 1) * 9 + (i - 1) * 1.6}deg)`; }));
}

/* ---------- the big footer name: letters widen near the pointer, or roll by themselves ---------- */
const gl = $$('span', giant); let px = null, seen = false; giant.parentElement.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') px = e.clientX; }); giant.parentElement.addEventListener('pointerleave', () => (px = null));
new IntersectionObserver(([e]) => (seen = e.isIntersecting)).observe(giant); const gw = gl.map(() => 100);
function roll(t) { const aim = gl.map((s, i) => { if (px === null) return 100 + Math.sin(t / 900 - i * .7) * 38; const r = s.getBoundingClientRect(), d = Math.abs(px - r.left - r.width / 2) / vw; return 150 - clamp(d * 3.2) * 95; }), sum = aim.reduce((a, b) => a + b, 0) / gl.length; gl.forEach((s, i) => { gw[i] += (clamp(aim[i] - sum + 100, 50, 150) - gw[i]) * .1; s.style.fontStretch = gw[i].toFixed(1) + '%'; }); }

/* ---------- header takes the colour that reads best on what is under it ---------- */
const head = $('#head'), inked = $$('[data-ink]'); let py = scrollY;
function ink() { if (page.open) return; const at = 40; let v = 'dark'; const r = stage.getBoundingClientRect(); if (r.top <= at && r.bottom > at) { v = pinned() ? (WORK[Math.max(0, front)].fg === '#fff' ? 'light' : 'dark') : 'dark'; if (!pinned()) for (const s of scenes) { const b = s.getBoundingClientRect(); if (b.top <= at && b.bottom > at) v = WORK[+s.dataset.i].fg === '#fff' ? 'light' : 'dark'; } } else for (const s of inked) { const b = s.getBoundingClientRect(); if (b.top <= at && b.bottom > at) v = s.dataset.ink; } head.dataset.v = v; }

const page = $('#page'), story = $('#story');
function frame(t) {
  const dt = Math.min(50, t - last), y = scrollY; last = t; const d = y - sy; sy = calm || Math.abs(d) < .3 ? y : sy + d * (1 - Math.exp(-dt / 80));
  if (dirty || y !== py || Math.abs(d) > .3) { dirty = false; for (const f of fx) if (f.y < sy + vh * 1.6 && f.y + f.h > sy - vh * .8) f.run(f); ink(); }
  if (Math.abs(y - py) > 1) { head.classList.toggle('up', y > py && y > vh * .5 && !head.matches(':focus-within')); head.classList.toggle('far', y > vh * .3); } py = y; if (!calm && seen) roll(t); requestAnimationFrame(frame);
}
document.fonts.load('900 100px Anybody').finally(() => { document.body.classList.add('ready'); size(); }); let bw = 0; new ResizeObserver(() => size()).observe($('main')); addEventListener('resize', size); requestAnimationFrame(frame);
if (!calm && matchMedia('(hover:hover) and (pointer:fine)').matches) $('.hero').addEventListener('pointermove', (e) => { const x = e.clientX / vw - .5, y = e.clientY / vh - .5; iva.style.setProperty('--mx', x * -18 + 'px'); iva.style.setProperty('--my', y * -10 + 'px'); h1.style.setProperty('--mx', x * 26 + 'px'); });

/* ---------- prices ---------- */
const rows = $$('#list button'), pics = $$('#hpic img'); const pick = (i) => { rows.forEach((b, k) => b.setAttribute('aria-expanded', k === i)); pics.forEach((p, k) => p.classList.toggle('on', k === i)); }; pick(0);
$('#list').onclick = (e) => { const b = e.target.closest('button'); if (b) pick(b.getAttribute('aria-expanded') === 'true' ? -1 : +b.dataset.i); };

/* ---------- the brief ---------- */
const what = $('#f-what'), money = $('#f-money'), out = $('#f-out'); const cash = () => { out.textContent = usd(money.value); money.style.setProperty('--v', (money.value - money.min) / (money.max - money.min) * 100 + '%'); }; money.oninput = cash; what.onchange = () => { money.value = what.value; cash(); }; cash();
const letter = () => `Hello Iva, I am ${$('#f-name').value.trim()} and I would like help with ${what.selectedOptions[0].text}. It is for ${$('#f-thing').value.trim()}, I can spend about ${out.textContent}, and I would like to start in ${$('#f-when').value}. Write to me at ${$('#f-mail').value.trim()}.`;
const note = $('#note'), tell = (t) => { note.textContent = t; note.focus(); };
$('#form').onsubmit = (e) => { e.preventDefault(); tell(`Thank you, ${$('#f-name').value.trim()}. This is a demo, so nothing was sent.`); };
$('#copy').onclick = async () => { if (!$('#form').reportValidity()) return; try { await navigator.clipboard.writeText(letter()); tell('Copied. You can paste it anywhere.'); } catch { tell(letter()); } };

/* ---------- project stories, each with its own address ---------- */
let back = null;
function route() {
  const i = WORK.findIndex((w) => location.hash === '#/' + w.id); if (i < 0) { if (page.open) page.close(); document.title = 'Iva Marlo, product designer'; return; }
  const w = WORK[i], n = WORK[(i + 1) % WORK.length]; document.title = `${w.name} | Iva Marlo`; page.style.cssText = `--bg:${w.bg};--fg:${w.fg};--nb:${n.bg};--nf:${n.fg}`;
  story.innerHTML = `<div class="top"><img src="${src(w.img)}" width="1536" height="1024" alt="${esc(w.name)}, ${esc(w.what.toLowerCase())}" style="object-position:${w.at}"><h2 id="p-h" tabindex="-1">${w.name}</h2></div><div class="body"><div><p class="lead">${w.line}</p>${w.text.map((t) => `<p>${t}</p>`).join('')}<dl>${[...w.facts, ['Year', w.year]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div><img src="${src(w.extra)}" alt="${esc(w.alt)}"></div><a class="next" href="#/${n.id}"><span>Next project</span><b>${n.name}</b></a>`;
  if (!page.open) { back = document.activeElement; page.showModal(); } page.scrollTop = 0; $('#p-h').focus({ preventScroll: true });
}
const shut = () => { history.replaceState(null, '', location.pathname + location.search); route(); back?.focus?.({ preventScroll: true }); dirty = true; };
$('#shut').onclick = shut; page.addEventListener('cancel', (e) => { e.preventDefault(); shut(); }); addEventListener('hashchange', route); route();
