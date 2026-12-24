const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), wide = () => innerWidth > 960, ease = (t) => 1 - (1 - t) ** 3;
const src = (n) => `img/${n}.webp`, alts = Object.fromEntries([...SLIDES.map((s) => [s.img, s.alt]), ...WORK.map((w) => [w.img, w.a[0]])]);

/* ---------- content ---------- */
$('#slides').innerHTML = SLIDES.map((s, i) => `<div class="slide" id="slide-${i}"><img src="${src(s.img)}" width="1536" height="1024" alt="${esc(s.alt)}" style="object-position:${s.at}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}></div>`).join('');
$('#pick').innerHTML = SLIDES.map((s, i) => `<button data-i="${i}" aria-label="Slide ${i + 1}: ${esc(s.title.join(' '))}"><img src="${src(s.img)}" alt="" style="object-position:${s.at}"><svg viewBox="0 0 84 84" aria-hidden="true"><rect x="2" y="2" width="80" height="80" rx="18" pathLength="100"/></svg></button>`).join('');
const clients = CLIENTS.map(([n, d]) => `<li><svg viewBox="0 0 24 22" aria-hidden="true"><path d="${d}"/></svg>${esc(n)}</li>`).join(''); $('#clients').innerHTML = clients; $('#clients').insertAdjacentHTML('afterend', `<ul aria-hidden="true">${clients}</ul>`.repeat(3));
$('#cards').innerHTML = SERVICES.map((s, i) => `<article class="card c${i}" style="--i:${i}"><div class="face"><img src="${src(s.img)}" width="1536" height="1024" alt="" loading="lazy" style="object-position:${s.at}"><div><h3>${s.t}</h3><p>${s.d}</p><ul>${s.l.map((x) => `<li>${x}</li>`).join('')}</ul></div></div></article>`).join('');
$('#rail').innerHTML = WORK.map((w) => `<a class="job" href="#/work/${w.id}"><span class="pic"><img src="${src(w.img)}" width="1536" height="1024" alt="${esc(w.a[0])}" loading="lazy"></span><span class="cap"><b>${w.t}</b><span>${w.k}</span></span></a>`).join('') + '<a class="job more" href="#contact"><b>Your company here</b><span>Tell us what is stuck</span><i></i></a>';
$('#steps').innerHTML = STEPS.map(([w, t, d]) => `<li><em>${w}</em><h3>${t}</h3><p>${d}</p></li>`).join('');
$('#people').innerHTML = PEOPLE.map(([i, n, r, s]) => `<figure class="rise"><div><img src="${src(i)}" width="1024" height="1536" alt="Portrait of ${n}" loading="lazy"><p>${s}</p></div><figcaption><b>${n}</b>${r}</figcaption></figure>`).join('');
$('#posts').innerHTML = POSTS.map((p) => `<a class="post rise" href="#/note/${p.id}"><span class="pic"><img src="${src(p.img)}" width="1536" height="1024" alt="" loading="lazy"></span><b>${p.t}</b><span>${p.m} minute read</span></a>`).join('');
$('#big').innerHTML = ['Strategy', 'Operations', 'Money', 'People'].map((w, i) => `<span>${w}</span><img src="${src(WORK[i].img)}" alt="" loading="lazy">`).join('').repeat(2);
$('#topics').innerHTML = [...SERVICES.map((s) => s.t), 'Not sure yet'].map((t, i) => `<label><input type="radio" name="topic" value="${t}" ${i ? '' : 'checked'}><span>${t}</span></label>`).join('');
const dates = []; for (let d = new Date(), i = 1; dates.length < 5; i++) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i); if (x.getDay() % 6 && !['11-25', '11-26', '0-1'].includes(x.getMonth() + '-' + x.getDate())) dates.push(x); }
$('#days').innerHTML = dates.map((d, i) => `<label><input type="radio" name="day" value="${i}" ${i ? '' : 'checked'}><span>${d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</span></label>`).join('');
$('#hours').innerHTML = ['9:00', '11:30', '14:00', '16:30'].map((t, i) => `<label><input type="radio" name="hour" value="${t}" ${i ? '' : 'checked'}><span>${t}</span></label>`).join('');

/* ---------- hero slider ---------- */
let at = -1, clock = 0, held = calm, hover = false, over = false; const LONG = 6500, slides = $$('.slide'), picks = $$('#pick button');
function show(i) {
  i = (i + SLIDES.length) % SLIDES.length; if (i === at) return; const s = SLIDES[i], was = at; at = i; clock = 0;
  slides.forEach((e, k) => { e.classList.toggle('was', k === was); e.classList.toggle('on', k === i); e.setAttribute('aria-hidden', k !== i); }); picks.forEach((b, k) => { b.setAttribute('aria-current', k === i); b.style.setProperty('--p', 0); });
  $('#h-title').innerHTML = s.title.map((l, k) => `<span class="ln"><span style="--d:${k * .09}s">${l}</span></span>`).join(' '); $('#h-text').textContent = s.text; const a = $('#h-link'); $('span', a).textContent = s.go[0]; a.href = s.go[1]; for (const e of [$('#h-text'), a]) if (!calm) e.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: 320, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
}
$('#pick').onclick = (e) => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); }; const hold = $('#hold'), setHold = (v) => { held = v; hold.setAttribute('aria-pressed', v); hold.textContent = v ? 'Play' : 'Pause'; }; hold.onclick = () => setHold(!held); setHold(held);
$('#pick').addEventListener('focusin', () => (hover = true)); $('#pick').addEventListener('focusout', () => (hover = false)); let sx = null; $('.frame').addEventListener('pointerdown', (e) => (sx = e.target.closest('a,button') ? null : e.clientX)); addEventListener('pointerup', (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 60) show(at + (e.clientX < sx ? 1 : -1)); sx = null; }); show(0);

/* ---------- scroll engine: positions are measured once, then everything follows one smoothed scroll value ---------- */
const fx = []; let sy = scrollY, vh = innerHeight, vel = 0, last = performance.now();
const topOf = (e) => { let y = 0; for (; e; e = e.offsetParent) y += e.offsetTop; return y; };
const on = (el, run, measure) => { const o = { el, run, measure, y: 0, h: 0 }; fx.push(o); return o; };
const size = () => { vh = innerHeight; document.documentElement.style.setProperty('--vh', vh + 'px'); for (const f of fx) f.measure?.(f); for (const f of fx) { f.y = topOf(f.el); f.h = f.el.offsetHeight; } };
const through = (f, a = 1, b = 0) => clamp((sy + vh * a - f.y) / (f.h + vh * (a - b))); // 0 when the top reaches a, 1 when the bottom reaches b
if (!calm) {
  on($('.hero'), (f) => { const p = clamp(sy / f.h); $('#slides').style.transform = `translateY(${p * 22}%) scale(${1 + p * .06})`; $('.copy').style.transform = `translateY(${p * -90}px)`; $('.copy').style.opacity = 1 - p * 1.5; $('.frame').style.borderRadius = `${28 + p * 26}px`; });
  for (const e of $$('.fill')) { e.setAttribute('aria-label', e.textContent); e.innerHTML = e.textContent.split(' ').map((w) => `<span aria-hidden="true">${w}</span>`).join(' '); const w = $$('span', e); on(e, (f) => { const p = clamp((sy + vh * .82 - f.y) / (f.h + vh * .3)) * (w.length + 3); w.forEach((s, i) => (s.style.opacity = .16 + .84 * clamp((p - i) / 3))); }); }
  for (const e of $$('.par')) { const i = $('img', e); on(e, (f) => (i.style.transform = `translateY(${(through(f) - .5) * 16}%) scale(1.18)`)); }
  $$('.card').forEach((e, i, all) => { const face = $('.face', e); if (all[i + 1]) on(all[i + 1], (f) => { const p = wide() ? clamp((sy + vh - (f.y0 ?? f.y)) / (vh * .8)) : 0; face.style.transform = `scale(${1 - p * .055})`; face.style.setProperty('--dim', p * .5); }, (f) => { f.y0 = undefined; const c = $('#cards'); let y = topOf(c); for (let k = 0; k <= i; k++) y += all[k].offsetHeight + parseFloat(getComputedStyle(all[k]).marginBottom); f.y0 = y; }); });
  on($('.voice'), (f) => { const p = ease(clamp((sy + vh - f.y) / (vh * .85))); $('.vwrap').style.transform = wide() ? `scale(${.78 + p * .22})` : ''; });
}
on($('.road'), (f) => { const p = calm ? 1 : clamp((sy + vh * .72 - f.y) / (wide() ? vh * .5 : f.h)); $('#road').style.transform = wide() ? `scaleX(${p})` : `scaleY(${p})`; $$('#steps li').forEach((l, i) => l.classList.toggle('on', p > (i + .15) / 4)); });
/* work: the page scrolls down, the photos travel sideways */
const work = $('#work'), rail = $('#rail'), pinned = () => wide() && !calm && innerHeight > 560; let travel = 0;
on(work, (f) => { if (!travel) return; const p = clamp((sy - f.y) / travel); rail.style.transform = `translateX(${-p * travel}px)`; $$('.job .pic img', rail).forEach((i, k) => (i.style.transform = `scale(1.2) translateX(${(p * 4.2 - k) * 4}%)`)); }, () => { const was = pinned(); work.classList.toggle('pinned', was); work.style.height = ''; rail.style.transform = ''; travel = was ? rail.scrollWidth - innerWidth : 0; if (travel) work.style.height = vh + travel + 'px'; });
const jump = (d) => { const step = $('.job').offsetWidth + 24; travel ? scrollBy({ top: d * step, behavior: calm ? 'auto' : 'smooth' }) : rail.scrollBy({ left: d * step, behavior: calm ? 'auto' : 'smooth' }); }; $('#w-prev').onclick = () => jump(-1); $('#w-next').onclick = () => jump(1);
rail.addEventListener('focusin', (e) => { if (!travel) return; rail.scrollLeft = 0; $('.pin').scrollLeft = 0; const j = e.target.closest('.job'); if (j && e.target.matches(':focus-visible')) scrollTo({ top: topOf(work) + clamp(j.offsetLeft - 60, 0, travel) }); });
/* endless rows, pushed along by the scroll speed */
const rows = [[$('.run'), .045, 4], [$('#big'), -.06, 2]].map(([e, v, n]) => ({ e, v, n, x: 0, w: 1 })); on($('.clients'), () => {}, () => rows.forEach((r) => (r.w = r.e.scrollWidth / r.n)));

const head = $('#head'); let py = scrollY;
function frame(now) {
  const dt = Math.min(50, now - last), y = scrollY; last = now; const d = y - sy; sy = calm || Math.abs(d) < .3 ? y : sy + d * (1 - Math.exp(-dt / 85)); vel += ((y - py) / dt - vel) * .1;
  if (y !== py || Math.abs(d) > .3 || frame.dirty) { for (const f of fx) f.run(f); frame.dirty = false; head.classList.toggle('solid', y > vh * .72); head.classList.toggle('up', y > vh && y > py + 2 ? true : y < py - 2 || y <= vh ? false : head.classList.contains('up')); }
  py = y; if (!calm) for (const r of rows) { r.x = (r.x + dt * (Math.abs(r.v) + Math.min(.6, Math.abs(vel) * .12))) % r.w; r.e.style.transform = `translateX(${r.v < 0 ? r.x - r.w : -r.x}px)`; }
  if (!held && !hover && !document.hidden && y < vh * .6) { clock += dt; picks[at].style.setProperty('--p', clamp(clock / LONG) * 100); if (clock > LONG) show(at + 1); } requestAnimationFrame(frame);
}
const again = () => { size(); frame.dirty = true; }; new ResizeObserver(again).observe(document.body); addEventListener('resize', again); again(); requestAnimationFrame(frame);

/* things that arrive once */
const seen = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { seen.unobserve(e.target); e.target.classList.add('on'); if (e.target.dataset.n) count(e.target); } }, { rootMargin: '0px 0px -8% 0px', threshold: .12 });
const arrive = (r = document) => { $$('.rise, [data-n]', r).forEach((e) => { const k = [...e.parentNode.children].filter((c) => c.classList.contains('rise')).indexOf(e); e.style.setProperty('--d', Math.max(0, k) * .09 + 's'); seen.observe(e); }); };
function count(e) { if (calm) return; const n = +e.dataset.n, s = e.dataset.s || '', t0 = performance.now(); const go = (t) => { const p = clamp((t - t0) / 1500); e.textContent = Math.round(n * ease(p)) + s; if (p < 1) requestAnimationFrame(go); }; go(t0); }
/* a round "Open" label follows the mouse over the projects */
if (matchMedia('(hover:hover) and (pointer:fine)').matches && !calm) { const c = document.createElement('div'); c.className = 'cursor'; c.textContent = 'Open'; c.setAttribute('aria-hidden', 'true'); document.body.append(c); rail.addEventListener('pointermove', (e) => { c.style.translate = `${e.clientX}px ${e.clientY}px`; c.classList.toggle('on', !!e.target.closest('.job:not(.more) .pic')); }); rail.addEventListener('pointerleave', () => c.classList.remove('on')); addEventListener('scroll', () => c.classList.remove('on'), { passive: true }); }

/* ---------- quotes, prices, menu, form ---------- */
let q = -1; const quote = (i) => { const first = q < 0; q = (i + QUOTES.length) % QUOTES.length; const [t, n, r, pic, x] = QUOTES[q], im = $('.vwrap img'); if (!first) { im.src = src(pic); im.alt = alts[pic]; if (!calm) im.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-out' }); } im.style.setProperty('--x', x); $('#quote').innerHTML = t.split(' ').map((w, k) => `<span class="w"><span style="--d:${k * .018}s">${w}</span></span>`).join(' '); $('#q-who').innerHTML = `<b>${n}</b>${r}`; }; $('#q-prev').onclick = () => quote(q - 1); $('#q-next').onclick = () => quote(q + 1); quote(0);
let term = 0; const usd = (n) => '$' + Math.round(n).toLocaleString('en-US'); function plans() { $('#plans').innerHTML = PLANS.map((p, i) => { const each = p.p, all = p.p * p.m, off = all * .9; return `<article class="plan rise on ${i === 1 ? 'hot' : ''}"><h3>${p.t}</h3><p>${p.d}</p><strong>${term ? usd(off) : usd(each)}</strong><small>${term ? `once, instead of ${usd(all)}` : p.m === 1 ? 'one payment' : `a month, ${p.m} payments`}</small><a class="btn" href="#contact"><span>Start with this</span><b></b></a><ul>${p.l.map((x) => `<li>${x}</li>`).join('')}</ul></article>`; }).join(''); }
$('#terms').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; term = +b.dataset.t; $$('#terms button').forEach((x) => x.setAttribute('aria-pressed', x === b)); plans(); }; plans(); arrive();
const menu = $('#menu'), setMenu = (v) => { head.classList.toggle('open', v); menu.setAttribute('aria-expanded', v); }; menu.onclick = () => setMenu(!head.classList.contains('open')); $('#nav').onclick = (e) => e.target.closest('a') && setMenu(false); addEventListener('keydown', (e) => { if (e.key === 'Escape' && head.classList.contains('open')) { setMenu(false); menu.focus(); } });
const val = (n) => $(`[name=${n}]:checked`).value, when = () => `${dates[+val('day')].toLocaleDateString('en-GB', { weekday: 'long' })} at ${val('hour')}`; const label = () => ($('#f-go').textContent = `Call me ${when()}`); $('#form').onchange = label; label();
$('#form').onsubmit = (e) => { e.preventDefault(); $('#f-note').textContent = `Thank you, ${$('#f-name').value.trim()}. We would call you on ${when()} about ${val('topic').toLowerCase() === 'not sure yet' ? 'whatever is stuck' : val('topic').toLowerCase()}. This is a demo, so nothing was sent.`; $('#f-note').focus(); };

/* ---------- project stories and articles, each with its own address ---------- */
const page = $('#page'), pg = $('#pg'); let back = null;
function route() {
  const [, kind, id] = location.hash.match(/^#\/(work|note)\/([a-z]+)$/) || [], list = kind === 'work' ? WORK : POSTS, i = kind ? list.findIndex((x) => x.id === id) : -1; if (i < 0) { if (page.open) page.close(); document.title = 'Halvorne: consulting for growing companies'; return; }
  const x = list[i], n = list[(i + 1) % list.length], hi = Math.max(x.before, x.after); document.title = `${x.t} | Halvorne`;
  pg.innerHTML = `<div class="ph"><img src="${src(x.img)}" width="1536" height="1024" alt="${esc(alts[x.img] || '')}"><h2 id="pg-h" tabindex="-1">${kind === 'work' ? x.k : x.t}</h2></div><div class="pb"><aside>${kind === 'work' ? `<b class="who">${x.t}</b><dl>${x.f.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>` : `<b class="who">${x.m} minute read</b>`}</aside><div>${kind === 'work' ? `<div class="bars"><p>${x.unit[0] === '%' ? 'Orders late' : x.unit[0].toUpperCase() + x.unit.slice(1)}</p>${[['Before', x.before], ['After', x.after]].map(([a, v], k) => `<div class="${k ? 'aft' : ''}"><span>${a}</span><i style="--w:${v / hi * 100}%"></i><b>${v}${x.unit[0] === '%' ? '%' : ''}</b></div>`).join('')}</div>` : ''}${x.p.map((t) => `<p>${t}</p>`).join('')}<a class="next" href="#/${kind}/${n.id}"><span>Next ${kind === 'work' ? 'project' : 'note'}</span><b>${kind === 'work' ? n.k : n.t}</b></a></div></div>`;
  if (!page.open) { back = document.activeElement; page.showModal(); } page.scrollTop = 0; $('#pg-h').focus({ preventScroll: true });
}
const shut = () => { history.replaceState(null, '', location.pathname + location.search); route(); back?.focus?.({ preventScroll: true }); }; $('#pg-x').onclick = shut; page.addEventListener('cancel', (e) => { e.preventDefault(); shut(); }); addEventListener('hashchange', route); route();
