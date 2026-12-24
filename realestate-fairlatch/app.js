const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = (n) => '$' + Math.round(n).toLocaleString('en-US'), short = (n) => (n >= 1e6 ? '$' + (n / 1e6).toFixed(2).replace(/0$/, '') + 'm' : '$' + Math.round(n / 1000) + 'k');
const RATE = .044, factor = (years, r = RATE) => { const m = r / 12, n = years * 12; return m / (1 - (1 + m) ** -n); };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('fairlatch-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('fairlatch-' + k, JSON.stringify(v)); } catch {} } };
const known = (a) => (Array.isArray(a) ? a.filter((x) => HOMES.some((h) => h.id === x)) : []);
let saved = new Set(known(store.get('saved', []))), picked = [], onlySaved = false, must = new Set();
const AREAS = ['Harbour', 'Old Town', 'Fox Hill', 'The Meadows'], TYPES = [...new Set(HOMES.map((h) => h.t))], byId = (id) => HOMES.find((h) => h.id === id), num = (h) => HOMES.indexOf(h);
const words = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'], plural = (n, w = 'home') => `${n} ${w}${n === 1 ? '' : 's'}`;
const facts = (h) => `${plural(h.bd, 'bedroom')}, ${h.m2} m²`;
const press = (group, el) => $$('button', group).forEach((b) => b.setAttribute('aria-pressed', b === el));
const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 15.6 3.5 9.4A4.7 4.7 0 0 1 12 6.7a4.7 4.7 0 0 1 8.5 2.7c0 6.2-8.5 11.1-8.5 11.1z"/></svg>';

/* ---- search, map and list ---- */
$('#f-area').insertAdjacentHTML('beforeend', AREAS.map((a) => `<option>${a}</option>`).join('')); $('#f-type').insertAdjacentHTML('beforeend', TYPES.map((a) => `<option>${a}</option>`).join(''));
$('#must').innerHTML = [...new Set(HOMES.flatMap((h) => h.tags))].map((t) => `<button aria-pressed="false" data-tag="${t}">${t}</button>`).join('');
$('#pins').innerHTML = HOMES.map((h, i) => `<a class="pin" href="#/${h.id}" data-id="${h.id}" style="left:${PINS[i][0]}%;top:${PINS[i][1]}%" aria-label="${h.n}, ${facts(h)}, ${money(h.p)}"><span>${short(h.p)}</span><div class="peek"><img src="img/home-${i}.webp" alt="" loading="lazy" width="1200" height="900"><b>${h.n}</b><i>${facts(h)}</i></div></a>`).join('');
$('#grid').innerHTML = HOMES.map((h, i) => `<div class="card" data-id="${h.id}"><a href="#/${h.id}"><span class="pic"><img src="img/home-${i}.webp" alt="${h.n}, ${h.t.toLowerCase()}" width="1200" height="900" loading="lazy"><img class="alt" src="img/home-${i}b.webp" alt="" width="1200" height="900" loading="lazy"></span><span class="line"><b>${h.n}</b><b>${money(h.p)}</b></span><span class="sub">${h.t} in ${h.a}. ${facts(h)}</span></a><button class="save" aria-pressed="false" aria-label="Save ${h.n}">${heart}</button><label class="cmp"><input type="checkbox"> Compare</label></div>`).join('');
const beds = () => +$('#f-beds [aria-pressed=true]').dataset.v;
const matches = () => HOMES.filter((h) => (!$('#f-area').value || h.a === $('#f-area').value) && (!$('#f-type').value || h.t === $('#f-type').value) && h.bd >= beds() && h.p <= +$('#f-max').value && [...must].every((t) => h.tags.includes(t)) && (!onlySaved || saved.has(h.id)));
function list() {
  const m = matches(), k = $('#sort').value, order = { low: (a, b) => a.p - b.p, high: (a, b) => b.p - a.p, big: (a, b) => b.m2 - a.m2, m2: (a, b) => a.p / a.m2 - b.p / b.m2 }[k], show = order ? [...m].sort(order) : m;
  $('#maxv').textContent = +$('#f-max').value >= 1.2e6 ? 'any price' : money(+$('#f-max').value); $('#go').textContent = m.length ? `Show ${plural(m.length)}` : 'No homes fit';
  $('#homes-h').textContent = `${words[m.length]} ${onlySaved ? 'saved ' : ''}home${m.length === 1 ? '' : 's'}`;
  $$('.pin').forEach((p) => p.classList.toggle('off', !m.includes(byId(p.dataset.id))));
  $$('.card').forEach((c) => { const i = show.indexOf(byId(c.dataset.id)); c.hidden = i < 0; c.style.order = i; });
  let none = $('#none'); if (!m.length && !none) { $('#grid').insertAdjacentHTML('afterend', `<div id="none"><p></p><button class="btn">Clear the search</button></div>`); none = $('#none'); $('button', none).onclick = reset; }
  if (none) { none.hidden = m.length > 0; $('p', none).textContent = onlySaved && !saved.size ? 'Nothing saved yet. Tap the heart on a home and it will wait for you here.' : 'Nothing fits all of that. Try a higher price or one wish less.'; }
}
function reset() { $('#search').reset(); press($('#f-beds'), $('#f-beds button')); must.clear(); $$('#must button').forEach((b) => b.setAttribute('aria-pressed', false)); onlySaved = false; paintSaved(); list(); }
function paintSaved() { $('#savedbtn b').textContent = saved.size; $('#savedbtn').setAttribute('aria-pressed', onlySaved); $$('[data-id] .save, #home .save').forEach((b) => { const id = b.closest('[data-id]').dataset.id; b.setAttribute('aria-pressed', saved.has(id)); }); }
function toggleSave(id) { saved.has(id) ? saved.delete(id) : saved.add(id); store.set('saved', [...saved]); paintSaved(); list(); }
$('#search').addEventListener('input', list); $('#sort').addEventListener('input', list);
$('#search').addEventListener('submit', (e) => { e.preventDefault(); $('#homes').scrollIntoView({ behavior: 'smooth' }); });
$('#f-beds').onclick = (e) => { const b = e.target.closest('button'); if (b) { press($('#f-beds'), b); list(); } };
$('#must').onclick = (e) => { const t = e.target.dataset.tag; if (!t) return; must.has(t) ? must.delete(t) : must.add(t); e.target.setAttribute('aria-pressed', must.has(t)); list(); };
$('#savedbtn').onclick = () => { onlySaved = !onlySaved; paintSaved(); list(); if (location.hash.startsWith('#/')) { location.hash = '#homes'; } else $('#homes').scrollIntoView({ behavior: 'smooth' }); };
$('#grid').addEventListener('click', (e) => { const b = e.target.closest('.save'); if (b) toggleSave(b.closest('.card').dataset.id); });
$('#grid').addEventListener('mouseover', (e) => { const c = e.target.closest('.card'); $$('.pin').forEach((p) => p.classList.toggle('hot', !!c && p.dataset.id === c.dataset.id)); });

/* ---- compare ---- */
$('#grid').addEventListener('change', (e) => { const id = e.target.closest('.card').dataset.id; if (e.target.checked) { picked.push(id); if (picked.length > 3) picked.shift(); } else picked = picked.filter((x) => x !== id); tray(); });
function tray() { $$('.card').forEach((c) => ($('input', c).checked = picked.includes(c.dataset.id))); $('#tray').hidden = !picked.length || location.hash.startsWith('#/'); $('#trayimgs').innerHTML = picked.map((id) => `<img src="img/home-${num(byId(id))}.webp" alt="${byId(id).n}">`).join(''); $('#traytext').textContent = picked.length === 1 ? 'Pick one more to compare' : `${picked.length} homes picked`; $('#compare').disabled = picked.length < 2; }
$('#trayclear').onclick = () => { picked = []; tray(); };
const sunText = (list) => { if (!list.length) return 'No direct sun'; const t = (h) => `${Math.floor(h)}:${h % 1 ? '30' : '00'}`, runs = []; for (const h of list) { const L = runs[runs.length - 1]; if (L && h - L[1] <= .5) L[1] = h; else runs.push([h, h]); } return runs.map(([a, b]) => (a === b ? `Around ${t(a)}` : `${t(a)} to ${t(b)}`)).join(', '); };
$('#compare').onclick = () => {
  const hs = picked.map(byId), best = (f, hi) => { const v = hs.map(f), b = hi ? Math.max(...v) : Math.min(...v); return v.map((x) => x === b && new Set(v).size > 1); };
  const row = (name, f, val, hi) => { const w = val ? best(val, hi) : []; return `<tr><th scope="row">${name}</th>${hs.map((h, i) => `<td${w[i] ? ' class="win"' : ''}>${f(h)}</td>`).join('')}</tr>`; };
  const living = (h) => { const fs = floorsOf(h); for (const f of fs) { const i = f.rooms.findIndex((r) => r.t === 'living'); if (i >= 0) return sunHours(buildFloor(f), h.north, 'Spring')[i]; } return []; }, sun = new Map(hs.map((h) => [h.id, living(h)]));
  $('#cmptable').innerHTML = `<thead><tr><td></td>${hs.map((h) => `<th scope="col"><img src="img/home-${num(h)}.webp" alt="" width="1200" height="900"><a href="#/${h.id}">${h.n}</a></th>`).join('')}</tr></thead><tbody>${row('Price', (h) => money(h.p), (h) => h.p)}${row('Each month', (h) => money(h.p * .8 * factor(30)), (h) => h.p)}${row('Space', (h) => h.m2 + ' m²', (h) => h.m2, 1)}${row('Price per m²', (h) => money(h.p / h.m2), (h) => Math.round(h.p / h.m2))}${row('Bedrooms', (h) => h.bd, (h) => h.bd, 1)}${row('Bathrooms', (h) => h.ba, (h) => h.ba, 1)}${row('Living room sun in spring', (h) => sunText(sun.get(h.id)), (h) => sun.get(h.id).length, 1)}${row('Walk to the station', (h) => h.near[2][1] + ' min', (h) => h.near[2][1])}${row('Built', (h) => h.y)}${row('Also has', (h) => h.tags.join(', '))}</tbody>`; $('#cmp').showModal();
};
document.addEventListener('click', (e) => { if (e.target.closest('[data-close]') || e.target.closest('#cmp a')) $('#cmp').close(); });

/* ---- the floor plan with the sun in it ---- */
function mountPlan(box, h) {
  const fs = floorsOf(h), start = 0; box.innerHTML = `<div class="planstage"><canvas tabindex="0" role="img" aria-label="3D floor plan of ${h.n}. Use the left and right arrow keys to turn it."></canvas><div class="labels" aria-hidden="true"></div><div class="clock" aria-hidden="true"></div></div><div class="planbar"><label class="hour">Time of day<input type="range" min="5" max="21.5" step="0.25" value="15"></label><div class="seg season" role="group" aria-label="Season"><button aria-pressed="true">Summer</button><button aria-pressed="false">Spring</button><button aria-pressed="false">Winter</button></div>${fs.length > 1 ? `<div class="seg floors" role="group" aria-label="Floor">${fs.map((f, i) => `<button aria-pressed="${i === start}">${f.n}</button>`).join('')}</div>` : ''}<button class="plain flat" aria-pressed="false">From above</button></div><ul class="sunlist"></ul>`;
  const v = PlanView($('canvas', box), $('.labels', box)); if (!v) { $('.planstage', box).innerHTML = '<p class="nogl">This browser cannot draw the 3D plan. The room sizes are listed below.</p>'; }
  let floor = start, season = 'Summer', built = buildFloor(fs[floor]); const clock = () => { const t = +$('.hour input', box).value, mm = Math.round(t % 1 * 60); $('.clock', box).textContent = `${Math.floor(t)}:${String(mm).padStart(2, '0')}`; const up = sunAt(t, season, h.north).alt > .02; $('.planstage', box).classList.toggle('dark', !up); $('.clock', box).classList.toggle('set', !up); $('.hour input', box).setAttribute('aria-valuetext', $('.clock', box).textContent); v?.sun(t, season); };
  const facts2 = () => { const s = sunHours(built, h.north, season); $('.sunlist', box).innerHTML = fs[floor].rooms.map((r, i) => `<li><b>${r.n}</b><span>${r.w.toFixed(1)} × ${r.d.toFixed(1)} m</span><span>${r.t === 'terrace' ? 'Outdoors' : sunText(s[i])}</span></li>`).join(''); };
  const setFloor = (i) => { floor = i; built = v ? v.floor(fs[i], h.north) : buildFloor(fs[i]); facts2(); clock(); }; setFloor(start);
  $('.hour input', box).oninput = clock; $('.season', box).onclick = (e) => { const b = e.target.closest('button'); if (!b) return; press($('.season', box), b); season = b.textContent; facts2(); clock(); };
  if ($('.floors', box)) $('.floors', box).onclick = (e) => { const b = e.target.closest('button'); if (!b) return; press($('.floors', box), b); setFloor($$('button', $('.floors', box)).indexOf(b)); };
  $('.flat', box).onclick = (e) => { const on = e.target.getAttribute('aria-pressed') !== 'true'; e.target.setAttribute('aria-pressed', on); v?.top(on); }; return v;
}
const sunPick = ['round', 'quince', 'ropes', 'glass']; $('#sunpick').innerHTML = sunPick.map((id, i) => `<button aria-pressed="${!i}" data-id="${id}">${byId(id).n}</button>`).join('');
let sunView = null; const drawSun = (id) => { const h = byId(id); $('#sunbox').innerHTML = ''; const d = document.createElement('div'); $('#sunbox').append(d); sunView = mountPlan(d, h); d.insertAdjacentHTML('beforeend', `<a class="more" href="#/${id}">See ${h.n}</a>`); };
$('#sunpick').onclick = (e) => { const b = e.target.closest('button'); if (b) { press($('#sunpick'), b); drawSun(b.dataset.id); } };
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); drawSun(sunPick[0]); } }, { rootMargin: '600px' }).observe($('#sun'));

/* ---- what can I buy ---- */
$('#affrow').innerHTML = [...HOMES].sort((a, b) => a.p - b.p).map((h) => `<a href="#/${h.id}" data-p="${h.p}"><img src="img/home-${num(h)}.webp" alt="" width="1200" height="900" loading="lazy"><b>${short(h.p)}</b><span>${h.n}</span></a>`).join('');
function afford() { const d = +$('#a-dep').value, m = +$('#a-mon').value, max = d + m / factor(30), n = HOMES.filter((h) => h.p <= max).length; $('#a-depv').textContent = money(d); $('#a-monv').textContent = money(m); $('#a-max').textContent = money(Math.floor(max / 1000) * 1000); $$('#affrow a').forEach((a) => a.classList.toggle('no', +a.dataset.p > max)); $('#affrow').setAttribute('aria-label', `${n} of 12 homes fit`); }
$('.sliders').addEventListener('input', afford); afford();

/* ---- areas, people, selling ---- */
const AREA = { Harbour: ['Boats, wind and wet dogs. The only part of town where the chip shop opens before the bank.', '24% 64%'], 'Old Town': ['Tall, narrow and close to everything. Market on Wednesday and Saturday.', '60% 40%'], 'Fox Hill': ['Higher up, with a park and the two good schools. You will get used to the climb.', '94% 60%'], 'The Meadows': ['Bigger gardens and quieter roads, fifteen minutes from the station on foot.', '64% 84%'] };
$('#arealist').innerHTML = AREAS.map((a) => { const hs = HOMES.filter((h) => h.a === a), per = hs.reduce((s, h) => s + h.p, 0) / hs.reduce((s, h) => s + h.m2, 0); return `<button data-area="${a}"><span class="crop" style="background-position:${AREA[a][1]}"></span><b>${a}</b><span>${AREA[a][0]}</span><i>${plural(hs.length)}, about ${money(Math.round(per / 10) * 10)} per m²</i></button>`; }).join('');
$('#arealist').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; reset(); $('#f-area').value = b.dataset.area; list(); $('#homes').scrollIntoView({ behavior: 'smooth' }); };
$('#doors').innerHTML = PEOPLE.map(([n, a, d], i) => `<div class="door"><img src="img/door-${i}.webp" width="640" height="900" alt="The front door of ${n}" loading="lazy"><b>${n}</b><span>${d}</span><i>${a}, ${plural(HOMES.filter((h) => h.who === i).length)} for sale</i></div>`).join('');
$('#s-area').innerHTML = AREAS.map((a) => `<option>${a}</option>`).join(''); $('#s-type').innerHTML = TYPES.map((a) => `<option>${a}</option>`).join('');
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length, per = (h) => h.p / h.m2, all = mean(HOMES.map(per));
function value() {
  const a = $('#s-area').value, t = $('#s-type').value, m = +$('#s-m2').value, c = +$('#s-con [aria-pressed=true]').dataset.v, fa = mean(HOMES.filter((h) => h.a === a).map(per)) / all, ft = mean(HOMES.filter((h) => h.t === t).map(per)) / all, mid = all * Math.sqrt(fa) * ft * m * (m / 120) ** -.12 * c, lo = Math.round(mid * .94 / 5000) * 5000, hi = Math.round(mid * 1.06 / 5000) * 5000;
  $('#s-m2v').textContent = m + ' m²'; $('#s-out').textContent = `${money(lo)} to ${money(hi)}`; const x = (p) => Math.max(0, Math.min(100, (p - 100000) / 14000)); $('#s-scale').innerHTML = `<em style="left:${x(lo)}%;width:${Math.max(1.5, x(hi) - x(lo))}%"></em>` + HOMES.map((h) => `<u style="left:${x(h.p)}%"${h.t === t ? ' class="same"' : ''}></u>`).join('');
  $('#s-why').textContent = `Worked out from the twelve homes we are selling now. The dots are their prices; the white ones are the same kind as yours.`;
}
$('#value').addEventListener('input', value); $('#s-con').onclick = (e) => { const b = e.target.closest('button'); if (b) { press($('#s-con'), b); value(); } }; $('#value').onsubmit = (e) => e.preventDefault(); value();
$('#ask').onsubmit = (e) => { e.preventDefault(); $('#ask-note').textContent = `Thank you. An agent for ${$('#s-area').value} would now write to ${$('#ask-mail').value}. This is a demo, so nothing was sent.`; };

/* ---- one home ---- */
function days() { const out = [], d = new Date(); while (out.length < 6) { d.setDate(d.getDate() + 1); if (d.getDay() && !(d.getMonth() === 11 && d.getDate() === 25) && !(d.getMonth() === 0 && d.getDate() === 1)) out.push(new Date(d)); } return out; }
const spot = (c) => Math.max(0, Math.min(100, (c / 100 - .1) / .8 * 100)).toFixed(1); // centres a five-times crop
function openHome(h) {
  const i = num(h), el = $('#home'), a = PEOPLE[h.who], ds = days(), like = HOMES.filter((x) => x !== h).sort((x, y) => Math.abs(x.p - h.p) + (x.a === h.a ? 0 : 9e4) - Math.abs(y.p - h.p) - (y.a === h.a ? 0 : 9e4)).slice(0, 3);
  el.dataset.id = h.id; el.innerHTML = `
  <div class="gallery"><img src="img/home-${i}.webp" width="1200" height="900" alt="${h.n} from the front"><img src="img/home-${i}b.webp" width="1200" height="900" alt="${h.n} from the other side"></div>
  <div class="wrap homehead"><div><a class="back" href="#homes">All homes</a><h1 tabindex="-1">${h.n}</h1><p class="lead">${h.d}</p></div>
    <div class="buy"><strong>${money(h.p)}</strong><p>${h.t} in ${h.a}</p><div class="acts"><a class="btn" href="#visit">Book a visit</a><button class="save" aria-pressed="false" aria-label="Save ${h.n}">${heart}</button></div></div></div>
  <dl class="wrap facts"><div><dt>Bedrooms</dt><dd>${h.bd}</dd></div><div><dt>Bathrooms</dt><dd>${h.ba}</dd></div><div><dt>Space</dt><dd>${h.m2} m²</dd></div><div><dt>Built</dt><dd>${h.y}</dd></div><div><dt>Per m²</dt><dd>${money(h.p / h.m2)}</dd></div></dl>
  <section class="plan"><div class="wrap"><h2>Turn it around, move the sun</h2><div class="mount"></div></div></section>
  <section class="wrap loan"><div><h2>What it costs each month</h2><label>Deposit <output id="l-depv"></output><input type="range" id="l-dep" min="5" max="60" step="1" value="20"></label><label>Paid back over <output id="l-yrv"></output><input type="range" id="l-yr" min="10" max="35" step="1" value="30"></label><label>Interest <output id="l-rav"></output><input type="range" id="l-ra" min="2" max="8" step="0.1" value="4.4"></label></div>
    <div class="loanout"><strong id="l-out" role="status"></strong><p id="l-sum"></p><svg id="l-chart" viewBox="0 0 600 220" role="img" preserveAspectRatio="none"></svg><p class="fine" id="l-key"></p></div></section>
  <section class="wrap near"><div><h2>On foot from the door</h2><ul>${h.near.map(([n, m]) => `<li style="--m:${m}"><b>${n}</b><span>${m} min</span></li>`).join('')}</ul><div class="tagline">${h.tags.map((t) => `<span>${t}</span>`).join('')}</div></div><div class="spot" role="img" aria-label="${h.n} on the town map" style="background-position:${spot(PINS[i][0])}% ${spot(PINS[i][1] + 5)}%"></div></section>
  <section class="visit" id="visit"><div class="wrap"><img src="img/door-${h.who}.webp" width="640" height="900" alt="The front door of ${a[0]}" loading="lazy"><form id="book"><h2>${a[0].split(' ')[0]} has the keys</h2><p>${a[2]}</p>
    <fieldset class="days"><legend>Day</legend>${ds.map((d, j) => `<label><input type="radio" name="day" value="${j}" ${j ? '' : 'checked'}><span><b>${d.getDate()}</b>${d.toLocaleDateString('en-GB', { weekday: 'short' })}</span></label>`).join('')}</fieldset><fieldset class="times"><legend>Time</legend><div></div></fieldset>
    <div class="two"><label>Your name<input id="b-name" required autocomplete="name"></label><label>Email<input id="b-mail" type="email" required autocomplete="email"></label></div><button class="btn">Book the visit</button></form></div></section>
  <section class="wrap like"><h2>Near this in price</h2><div>${like.map((x) => `<a href="#/${x.id}"><img src="img/home-${num(x)}.webp" alt="" width="1200" height="900" loading="lazy"><span class="line"><b>${x.n}</b><b>${money(x.p)}</b></span><span class="sub">${facts(x)}</span></a>`).join('')}</div></section>`;
  $('.homehead .save', el).onclick = () => toggleSave(h.id); $('.btn', $('.acts', el)).onclick = (e) => { e.preventDefault(); $('#visit').scrollIntoView({ behavior: 'smooth' }); };
  mountPlan($('.mount', el), h);
  const loan = () => { const dep = $('#l-dep').value / 100, y = +$('#l-yr').value, r = $('#l-ra').value / 100, L = h.p * (1 - dep), m = L * factor(y, r), tot = m * y * 12; $('#l-depv').textContent = `${money(h.p * dep)} (${$('#l-dep').value}%)`; $('#l-yrv').textContent = `${y} years`; $('#l-rav').textContent = `${(+$('#l-ra').value).toFixed(1)}%`; $('#l-out').textContent = `${money(m)} a month`; $('#l-sum').textContent = `You borrow ${money(L)} and pay ${money(tot - L)} in interest over the ${y} years.`;
    const pts = []; let left = L; for (let k = 0; k <= y; k++) { pts.push(`${(k / y * 600).toFixed(1)},${(214 - left / h.p * 200).toFixed(1)}`); for (let q = 0; q < 12; q++) left = Math.max(0, left - (m - left * r / 12)); }
    let half = 0; left = L; while (left > L / 2 && half < 999) { left -= m - left * r / 12; half++; }
    $('#l-chart').innerHTML = `<rect width="600" height="214" y="0" class="own"/><polygon class="owe" points="0,214 ${pts.join(' ')} 600,214"/>`; $('#l-chart').setAttribute('aria-label', `Loan left each year, from ${money(L)} to zero over ${y} years`); $('#l-key').innerHTML = `<i class="k owe"></i>Still owed <i class="k own"></i>Yours. Half the loan is gone after ${Math.floor(half / 12)} years${half % 12 ? ` and ${half % 12} month${half % 12 === 1 ? '' : 's'}` : ''}.`; };
  $('.loan', el).addEventListener('input', loan); loan();
  const times = () => { const d = +$('input[name=day]:checked', el).value; $('.times div', el).innerHTML = ['9:30', '11:00', '13:30', '15:00', '16:30', '17:30'].map((t, k) => { const gone = (k * 7 + d * 5 + i * 3) % 4 === 0; return `<label><input type="radio" name="time" value="${t}" required ${gone ? 'disabled' : ''}><span>${t}</span></label>`; }).join(''); $('.times input:not(:disabled)', el).checked = true; }; $('.days', el).onchange = times; times();
  $('#book').onsubmit = (e) => { e.preventDefault(); const f = e.target, d = ds[+f.day.value], done = document.createElement('div'); done.className = 'booked'; done.tabIndex = -1; done.innerHTML = '<h2></h2><p></p><button class="btn" type="button">Change the time</button>'; $('h2', done).textContent = `See you ${d.toLocaleDateString('en-GB', { weekday: 'long' })} at ${f.time.value}`; $('p', done).textContent = `${$('#b-name').value.trim()}, ${a[0].split(' ')[0]} will meet you at ${h.n} on ${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}. This is a demo, so no email was sent to ${$('#b-mail').value}.`; f.hidden = true; f.after(done); done.focus(); $('button', done).onclick = () => { done.remove(); f.hidden = false; }; };
  paintSaved();
}
function route(first) {
  const id = location.hash.startsWith('#/') && location.hash.slice(2), h = id && byId(id); $('#front').hidden = !!h; $('#home').hidden = !h; document.body.classList.toggle('inhome', !!h); if (!h && $('#home').innerHTML) $('#home').innerHTML = '';
  if (h) { document.body.style.setProperty('--tone', TONE[num(h)]); openHome(h); document.title = `${h.n}, ${money(h.p)} | Fairlatch`; scrollTo({ top: 0, behavior: 'instant' }); if (first !== true) $('#home h1').focus({ preventScroll: true }); }
  else { document.title = 'Fairlatch: homes in Port Arden'; const t = location.hash.length > 1 && !id && document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView({ behavior: 'instant' }); else if (first !== true) scrollTo(0, 0); }
  tray(); head();
}
const TONE = ['#a9e3f1', '#f8e83f', '#cfeee3', '#f7d8c8', '#bde8f1', '#f6d5e2', '#e5f0cf', '#f7e750', '#f6dbe1', '#f7efa6', '#d7e8f2', '#c1ece4'];
const head = () => $('#head').classList.toggle('stuck', scrollY > 40); addEventListener('scroll', head, { passive: true }); addEventListener('hashchange', route);
const mw = $('#mapwrap'); mw.scrollLeft = (mw.scrollWidth - mw.clientWidth) * .42;
paintSaved(); list(); route(true);
if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion:no-preference)').matches) { document.documentElement.classList.add('anim'); }
