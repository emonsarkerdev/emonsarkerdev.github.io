const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, soft = (t) => t * t * (3 - 2 * t);
const src = (n) => `img/${n}.webp`, usd = (n) => '$' + Math.round(n).toLocaleString('en-US'), slim = () => innerWidth <= 900;

/* ---------- content ---------- */
const SLABS = 5; $('#slabs').innerHTML = Array.from({ length: SLABS }, (_, i) => `<div class="slab" style="--i:${i}"><img src="img/hero.webp" alt="" fetchpriority="high"></div>`).join('');
$('#site').innerHTML = RISE.map((r, i) => `<img src="${src(r.img)}" width="1536" height="1024" alt="${esc(r.t)}" style="z-index:${i}" ${i ? 'loading="lazy"' : ''}>`).join('') + '<i id="level"></i>';
$('#stages').innerHTML = RISE.map((r) => `<li><h3>${r.t}</h3><p>${r.d}</p></li>`).join('');
$('#panels').innerHTML = DO.map((d, i) => `<button class="panel ${i ? '' : 'on'}" aria-expanded="${!i}" data-i="${i}"><img src="${src(d.img)}" alt="" loading="lazy"><span><b>${d.t}</b><em>${d.d}</em></span></button>`).join('');
$('#faq').innerHTML = ASK.map(([q, a], i) => `<details ${i ? '' : 'open'} name="faq"><summary>${q}<i></i></summary><p>${a}</p></details>`).join('');

/* ---------- projects and filter ---------- */
let kind = 'All'; const kinds = ['All', ...new Set(WORK.map((w) => w.k))];
const draw = () => { $('#filter').innerHTML = kinds.map((k) => `<button aria-pressed="${k === kind}">${k} <span>${k === 'All' ? WORK.length : WORK.filter((w) => w.k === k).length}</span></button>`).join(''); $('#grid').innerHTML = WORK.filter((w) => kind === 'All' || w.k === kind).map((w) => `<a class="job ${w.wide && kind === 'All' ? 'wide' : ''}" href="#/${w.id}" style="view-transition-name:job-${w.id}"><span class="pic"><img src="${src(w.img)}" width="1536" height="1024" alt="" loading="lazy"></span><b>${w.t}</b><span>${w.place}, ${w.year}</span></a>`).join(''); };
draw(); $('#filter').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const i = $$('#filter button').indexOf(b); kind = kinds[i]; const go = () => { draw(); $$('#filter button')[i].focus({ preventScroll: true }); again(); }; if (document.startViewTransition && !calm) document.startViewTransition(go).ready.catch(() => {}); else go(); };

/* ---------- services: the open panel takes the room ---------- */
const panels = $$('.panel'), open = (i) => panels.forEach((p, k) => { p.classList.toggle('on', k === i); p.setAttribute('aria-expanded', k === i); });
$('#panels').onclick = (e) => { const p = e.target.closest('.panel'); if (p) open(+p.dataset.i); }; if (matchMedia('(hover:hover) and (pointer:fine)').matches) panels.forEach((p, i) => p.addEventListener('pointerenter', () => !slim() && open(i)));

/* ---------- scroll engine: one smoothed scroll value drives everything ---------- */
const fx = []; let sy = scrollY, vh = innerHeight, last = performance.now(), dirty = true, py = scrollY;
const topOf = (e) => { let y = 0; for (; e; e = e.offsetParent) y += e.offsetTop; return y; }, on = (el, run) => fx.push({ el, run, y: 0, h: 0 });
const again = () => { vh = innerHeight; for (const f of fx) { f.y = topOf(f.el); f.h = f.el.offsetHeight; } dirty = true; };

/* the first photo is five concrete slabs that part at different speeds */
if (!calm) { const s = $$('.slab'), pull = [.05, .34, .16, .44, .24]; on($('.hero'), (f) => { const p = clamp((sy - f.y) / f.h); s.forEach((e, i) => (e.style.transform = `translateY(${-p * pull[i] * 100}%)`)); }); }

/* a building rises: every photo is uncovered from the ground up, behind a level line */
const rise = $('#rise'), imgs = $$('#site img'), stages = $$('#stages li'), level = $('#level'), week = $('#week'), N = RISE.length;
if (calm) rise.classList.add('still');
else {
  rise.style.setProperty('--n', N); let was = -1;
  on(rise, (f) => {
    const t = clamp((sy - f.y) / (f.h - vh)) * (N - 1) * 1.04, i = Math.min(N - 1, Math.floor(t)), part = i >= N - 1 ? 1 : soft(clamp((t - i - .28) / .72));
    imgs.forEach((m, k) => { m.style.visibility = k <= i + 1 ? 'visible' : 'hidden'; m.style.clipPath = k === i + 1 ? `inset(${(1 - part) * 100}% 0 0 0)` : ''; });
    level.style.top = (1 - part) * 100 + '%'; level.style.opacity = i < N - 1 && part > .005 && part < .995 ? 1 : 0;
    week.textContent = Math.round(i >= N - 1 ? RISE[N - 1].w : mix(RISE[i].w, RISE[i + 1].w, part)); const k = Math.min(N - 1, i + (part > .5 && i < N - 1 ? 1 : 0)); if (k !== was) { was = k; stages.forEach((s, j) => { s.classList.toggle('on', j === k); s.classList.toggle('done', j < k); }); }
    $('#r-h').style.opacity = 1 - clamp(t * 3); rise.style.setProperty('--p', t / (N - 1));
  });
  on($('.crew'), (f) => { const p = clamp((sy + vh - f.y) / (f.h + vh)); $('.cpic img').style.transform = `translateY(${(p - .5) * 12}%) scale(1.14)`; $('.cpic').style.clipPath = `inset(${(1 - soft(clamp(p * 2.6))) * 100}% 0 0 0)`; });
}

/* ---------- things that arrive once ---------- */
const roll = (e) => { const n = +e.dataset.n, s = String(n); e.setAttribute('aria-label', n); e.innerHTML = [...s].map((d, i) => `<span class="reel" aria-hidden="true"><span style="--to:${d};--d:${i * .12}s">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((x) => `<i>${x}</i>`).join('')}</span></span>`).join(''); };
if (!calm) { $$("#facts b").forEach(roll); const fit = () => $$(".reel>span").forEach((s) => { const d = s.children[+s.style.getPropertyValue("--to")]; s.parentNode.style.width = d.getBoundingClientRect().width / parseFloat(getComputedStyle(s).fontSize) + "em"; }); fit(); document.fonts.ready.then(fit); }
const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .2 }); $$('#facts, .job, .pout').forEach((e) => seen.observe(e));

/* ---------- header ---------- */
const head = $('#head'), menu = $('#menu'), setMenu = (v) => { head.classList.toggle('open', v); menu.setAttribute('aria-expanded', v); };
menu.onclick = () => setMenu(!head.classList.contains('open')); $('#nav').onclick = (e) => e.target.closest('a') && setMenu(false); addEventListener('keydown', (e) => { if (e.key === 'Escape' && head.classList.contains('open')) { setMenu(false); menu.focus(); } });
function frame(t) {
  const dt = Math.min(50, t - last), y = scrollY, d = y - sy; last = t; sy = calm || Math.abs(d) < .3 ? y : sy + d * (1 - Math.exp(-dt / 80));
  if (dirty || y !== py || Math.abs(d) > .3) { dirty = false; for (const f of fx) if (f.y < sy + vh * 1.5 && f.y + f.h > sy - vh * .5) f.run(f); }
  if (Math.abs(y - py) > 1) { head.classList.toggle('up', y > py && y > vh * .5 && !head.classList.contains('open') && !head.matches(':focus-within')); head.classList.toggle('far', y > 40); } py = y; requestAnimationFrame(frame);
}
new ResizeObserver(again).observe($('main')); addEventListener('resize', again); again(); head.classList.toggle('far', scrollY > 40); requestAnimationFrame(frame);

/* ---------- rough price ---------- */
const chips = (box, name, list, k) => ($(box).innerHTML = list.map((x, i) => `<label><input type="radio" name="${name}" value="${i}" ${i === k ? 'checked' : ''}><span>${x.t}</span></label>`).join('')); chips('#kinds', 'kind', KINDS, 1); chips('#levels', 'level', LEVEL, 1);
const area = $('#size'), picked = (n) => +$(`[name=${n}]:checked`).value; let guess = '';
function price(fresh) {
  const k = KINDS[picked('kind')], l = LEVEL[picked('level')]; if (fresh) { area.min = k.min; area.max = k.max; area.step = 10; area.value = k.v; } const a = +area.value;
  const mid = a * k.r * l.f * (a > 1500 ? .94 : 1), step = mid > 2e6 ? 50000 : 5000, r = (n) => Math.round(n / step) * step, weeks = Math.round((12 + Math.sqrt(a) * 1.15) * (l.f > 1 ? 1.12 : 1)), end = new Date(); end.setMonth(end.getMonth() + 3); end.setDate(end.getDate() + weeks * 7);
  $('#s-out').textContent = a.toLocaleString('en-US') + ' m²'; area.style.setProperty('--v', (a - k.min) / (k.max - k.min) * 100 + '%'); $('#cost').textContent = `${usd(r(mid * .9))} to ${usd(r(mid * 1.12))}`; const done = end.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  $('#when').textContent = `and about ${weeks} weeks of work. If we start in three months, you get the keys in ${done}.`;
  $('#bar').innerHTML = PARTS.map(([t, m, w], i) => `<div style="flex:${w};--i:${i}"><i></i><b>${t}</b><span>${Math.max(1, Math.round(weeks * w))} wks</span></div>`).join(''); guess = `${k.t}, ${a.toLocaleString('en-US')} m², ${l.t.toLowerCase()} finish. Rough price ${$('#cost').textContent}.`;
}
price(true); $('#kinds').onchange = () => price(true); $('#levels').onchange = area.oninput = () => price(); $('#take').onclick = () => { $('#f-what').value = guess; };
const note = $('#note'); $('#form').onsubmit = (e) => { e.preventDefault(); note.textContent = `Thank you, ${$('#f-name').value.trim()}. We would call you to pick a morning. This is a demo, so nothing was sent.`; note.focus(); };

/* ---------- project pages, each with its own address ---------- */
const page = $('#page'); let back = null;
function route() {
  const i = WORK.findIndex((w) => location.hash === '#/' + w.id); if (i < 0) { if (page.open) page.close(); document.title = 'Tarrowby: construction for towns'; return; } const w = WORK[i], n = WORK[(i + 1) % WORK.length]; document.title = `${w.t} | Tarrowby`;
  $('#story').innerHTML = `<div class="ph"><img src="${src(w.img)}" width="1536" height="1024" alt="${esc(w.t)}"></div><div class="body"><div><h2 id="t-h" tabindex="-1">${w.t}</h2><dl>${[['Place', w.place], ['Finished', w.year], ['Size', w.size], ['Built in', w.time]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div><div>${w.p.map((t) => `<p>${t}</p>`).join('')}<a class="next" href="#/${n.id}"><img src="${src(n.img)}" alt=""><span>Next project<b>${n.t}</b></span></a></div></div>`;
  if (!page.open) { back = document.activeElement; page.showModal(); } page.scrollTop = 0; $('#t-h').focus({ preventScroll: true });
}
const shut = () => { history.replaceState(null, '', location.pathname + location.search); route(); back?.focus?.({ preventScroll: true }); }; $('#shut').onclick = shut; page.addEventListener('cancel', (e) => { e.preventDefault(); shut(); }); addEventListener('hashchange', route); route();
