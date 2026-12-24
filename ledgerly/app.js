/* Ledgerly: billing workspace. Vanilla JS, no build step. Money is stored in cents. */
{
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const icon = (n) => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const TODAY = '2026-12-24', MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
  const utc = (d) => Date.parse(d + 'T00:00Z');
  const addDays = (d, n) => new Date(utc(d) + n * 864e5).toISOString().slice(0, 10);
  const gap = (a, b) => Math.round((utc(b) - utc(a)) / 864e5);
  const day = (d) => `${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]}`;
  const full = (d) => `${day(d)} ${d.slice(0, 4)}`;
  const KEY = 'ledgerly-workspace-4';

  const SERVICES = [['Brand identity', 240000], ['Website design', 320000], ['Store setup', 280000], ['Product photo editing', 45000], ['Packaging artwork', 130000], ['Monthly site care', 35000], ['Landing page', 95000], ['Campaign graphics', 70000]];
  const COLORS = ['#ffb59a', '#a9c4ff', '#ffd66b', '#b5e3cd', '#e5c1f5', '#ffc2d1', '#c9d2dc', '#d9e58c'];

  function seed() {
    const clients = [['Fieldwork Goods', 'Nora Vance', 'Portland, US'], ['Casa North', 'Elio Marsh', 'Porto, Portugal'], ['Lucent Lab', 'Priya Anand', 'Singapore'], ['Westline Cycles', 'Tom Reyes', 'Denver, US'], ['River Studio', 'Hana Ito', 'Kyoto, Japan'], ['Odd Pantry', 'Marta Lind', 'Malmö, Sweden'], ['Harbour & Co', 'Isaac Cole', 'Leith, UK'], ['Sunday Press', 'Ada Brooks', 'Austin, US']]
      .map(([name, person, place], i) => ({ id: 'c' + i, name, person, place, email: person.split(' ')[0].toLowerCase() + '@' + name.toLowerCase().replace(/[^a-z]/g, '') + '.example', color: COLORS[i] }));
    let s = 41;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const invoices = [];
    for (let k = 0; k < 44; k++) {
      const issued = addDays('2026-01-06', Math.round(k * 8.1));
      const terms = [14, 14, 30][Math.floor(rnd() * 3)];
      const soon = { 40: '2026-12-28', 41: '2027-01-04' }[k], due = soon || addDays(issued, terms);
      const items = Array.from({ length: 1 + Math.floor(rnd() * 3) }, () => { const v = SERVICES[Math.floor(rnd() * 8)]; return { d: v[0], q: v[1] < 50000 ? 1 + Math.floor(rnd() * 3) : 1, p: v[1] }; });
      const pay = addDays(issued, Math.round(4 + rnd() * (terms + 5)));
      const late = soon || [33, 36, 38].includes(k);
      invoices.push({ id: 'INV-' + (1041 + k), client: 'c' + Math.floor(rnd() * 8), issued, due, items, tax: 5, disc: k % 9 === 4 ? 10 : 0, note: 'Thank you for your business.', draft: k > 41, paid: k <= 41 && !late && pay <= TODAY ? pay : null, reminded: null });
    }
    const cats = ['Software', 'Contractors', 'Equipment', 'Travel', 'Office'];
    const what = [['Design software', 'Hosting renewal', 'Font licence'], ['Retouching support', 'Copywriter'], ['Studio light', 'External drive'], ['Client visit', 'Train tickets'], ['Desk rental', 'Printing']];
    const expenses = [];
    for (let k = 0; k < 34; k++) { const c = Math.floor(rnd() * 5); expenses.push({ id: 'e' + k, date: addDays('2026-01-04', Math.round(k * 10.4)), cat: cats[c], what: what[c][Math.floor(rnd() * what[c].length)], amount: Math.round((40 + rnd() * [300, 3200, 900, 700, 900][c]) * 100) }); }
    return { clients, invoices, expenses, set: { name: 'Studio Emon', place: 'Dinajpur, Bangladesh', brand: '#e8500f', goal: 15000000, theme: 'light' } };
  }

  let db;
  try { db = JSON.parse(localStorage.getItem(KEY)) || seed(); } catch { db = seed(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* private mode: keep working in memory */ } };
  const ui = { tab: 'All', q: '', sort: 'issued', dir: -1, sel: new Set(), client: 'c0', months: 12, edit: null };

  const cash = (c, dp = 2) => (c < 0 ? '−' : '') + '$' + (Math.abs(c) / 100).toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
  const client = (id) => db.clients.find((c) => c.id === id) || { name: 'Removed client', person: '', place: '', email: '', color: '#ddd' };
  const calc = (v) => { const sub = v.items.reduce((a, i) => a + Math.round(i.q * i.p), 0), disc = Math.round(sub * v.disc / 100), tax = Math.round((sub - disc) * v.tax / 100); return { sub, disc, tax, total: sub - disc + tax }; };
  const total = (v) => calc(v).total;
  const status = (v) => v.draft ? 'Draft' : v.paid ? 'Paid' : v.due < TODAY ? 'Overdue' : 'Sent';
  const tag = (s) => `<span class="tag ${s}">${icon({ Paid: 'check', Overdue: 'alert', Sent: 'clock', Draft: 'draft' }[s])}${s}</span>`;
  const sum = (a, f = (x) => x) => a.reduce((t, x) => t + f(x), 0);
  const live = () => db.invoices.filter((v) => !v.draft);
  const open = () => live().filter((v) => !v.paid);
  const initials = (n) => n.split(' ').map((w) => w[0]).filter((c) => /\w/.test(c)).slice(0, 2).join('');

  let undoState;
  function toast(msg, undo) {
    $('#toast').innerHTML = `<span>${esc(msg)}</span>${undo ? '<button data-act="undo">Undo</button>' : ''}`;
    $('#toast').classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => $('#toast').classList.remove('on'), 5000);
  }
  function change(msg, fn) { undoState = JSON.stringify(db); fn(); save(); render(); toast(msg, true); }

  /* ---------- charts ---------- */
  function months() {
    return MONTHS.map((m, i) => { const k = '2026-' + String(i + 1).padStart(2, '0'); return { m, inv: sum(live().filter((v) => v.issued.startsWith(k)), total), got: sum(live().filter((v) => (v.paid || '').startsWith(k)), total), exp: sum(db.expenses.filter((e) => e.date.startsWith(k)), (e) => e.amount) }; });
  }
  function bars(svg, data, series) {
    const W = svg.clientWidth, H = svg.clientHeight, L = 48, B = 30, T = 8, ph = H - B - T;
    const top = Math.max(1, ...data.flatMap((d) => series.map((s) => d[s.k])));
    const step = [1e5, 2e5, 25e4, 5e5, 1e6, 2e6, 25e5, 5e6].find((x) => top / x <= 4) || 1e7, max = Math.ceil(top / step) * step;
    const y = (v) => T + ph - v / max * ph, bw = (W - L) / data.length, w = Math.min(24, (bw - (bw < 34 ? 5 : 12)) / series.length - 2);
    let h = '';
    for (let v = 0; v <= max; v += step) h += `<line class="grid" x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 10}" y="${y(v) + 4}" text-anchor="end">${v ? '$' + v / 1e5 + 'k' : '$0'}</text>`;
    data.forEach((d, i) => {
      const x0 = L + i * bw, start = x0 + (bw - series.length * (w + 2)) / 2;
      h += `<g tabindex="0" data-tip="${esc(JSON.stringify([d.m + ' 2026', ...series.map((s) => [s.n, cash(d[s.k], 0)])]))}"><rect class="hit" x="${x0}" y="${T}" width="${bw}" height="${ph}"/>`;
      series.forEach((s, j) => { const hh = d[s.k] / max * ph, r = Math.min(4, hh), x = start + j * (w + 2), b = T + ph; if (hh > 0) h += `<path fill="var(--${s.c})" d="M${x} ${b}V${b - hh + r}q0 ${-r} ${r} ${-r}H${x + w - r}q${r} 0 ${r} ${r}V${b}z"/>`; });
      h += `<text x="${x0 + bw / 2}" y="${H - 8}" text-anchor="middle">${W < 480 && data.length > 6 ? d.m[0] : d.m}</text></g>`;
    });
    svg.innerHTML = h;
  }
  const SER = [{ k: 'inv', n: 'Invoiced', c: 's1' }, { k: 'got', n: 'Collected', c: 's2' }];
  const legend = (s) => `<div class="legend">${s.map((x) => `<span><i style="--c:var(--${x.c})"></i>${x.n}</span>`).join('')}</div>`;
  let charts = [];
  const ro = new ResizeObserver(() => charts.forEach((f) => f()));
  ro.observe($('#view'));

  /* ---------- pages ---------- */
  const pages = {
    home() {
      const got = sum(live().filter((v) => v.paid), total), owed = sum(open(), total), late = open().filter((v) => status(v) === 'Overdue');
      const paid = live().filter((v) => v.paid), avg = paid.length ? Math.round(sum(paid, (v) => gap(v.issued, v.paid)) / paid.length) : 0;
      const ages = [['Not due yet', (d) => d <= 0], ['1 to 15 days late', (d) => d > 0 && d < 16], ['16 to 30 days late', (d) => d > 15 && d < 31], ['Over 30 days late', (d) => d > 30]].map(([n, f]) => [n, open().filter((v) => f(gap(v.due, TODAY)))]);
      const most = Math.max(1, ...ages.map((a) => sum(a[1], total)));
      const feed = live().flatMap((v) => [v.paid && [v.paid, v, 'paid'], [v.issued, v, 'sent']]).filter(Boolean).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 6);
      charts = [() => bars($('#c1'), months().slice(-ui.months), SER)];
      return `<div class="between"><div><h1>Thursday, 24 December</h1></div><select class="field" style="width:auto" id="months" aria-label="Chart period"><option value="12">Full year</option><option value="6" ${ui.months === 6 ? 'selected' : ''}>Last 6 months</option></select></div>
      <section class="kpis"><div><span>Collected in 2026</span><strong class="num">${cash(got, 0)}</strong><small>${paid.length} invoices paid</small></div>
        <button data-act="tab" data-v="Open"><span>Outstanding</span><strong class="num">${cash(owed, 0)}</strong><small>${open().length} open invoices</small></button>
        <button data-act="tab" data-v="Overdue"><span>Overdue</span><strong class="num">${cash(sum(late, total), 0)}</strong><small>${late.length} need a reminder</small></button>
        <div><span>Average time to pay</span><strong>${avg} days</strong><small>From issue to payment</small></div></section>
      <div class="g2"><section class="panel"><div class="between"><h2>Invoiced and collected</h2>${legend(SER)}</div><svg class="chart" id="c1" role="group" aria-label="Monthly invoiced and collected amounts. The Reports page has the same figures in a table."></svg></section>
        <section class="panel"><h2>Who owes you, by age</h2><div class="age">${ages.map(([n, a], i) => `<button data-act="tab" data-v="${i ? 'Overdue' : 'Sent'}"><div><span>${n}</span><b class="num">${cash(sum(a, total), 0)}</b></div><i class="bar" style="--w:${sum(a, total) / most * 100}%;--c:var(--${i ? 's2' : 's1'})"></i></button>`).join('')}</div></section></div>
      <section class="panel"><h2>Due in the next two weeks</h2><div class="days">${Array.from({ length: 14 }, (_, i) => { const d = addDays(TODAY, i), a = open().filter((v) => v.due === d); return `<div class="${a.length ? 'has' : ''} ${i ? '' : 'now'}">${'Sun Mon Tue Wed Thu Fri Sat'.split(' ')[new Date(utc(d)).getUTCDay()]}<b>${+d.slice(8)}</b>${a.map((v) => `<button data-act="open" data-id="${v.id}">${cash(total(v), 0)}</button>`).join('')}</div>`; }).join('')}</div></section>
      <div class="g2 even"><section class="panel"><h2>Needs a reminder</h2><div class="list">${late.map((v) => `<div><span class="ava">${initials(client(v.client).name)}</span><button class="grow" style="text-align:left" data-act="open" data-id="${v.id}"><b>${esc(client(v.client).name)}</b><small>${v.id}, ${gap(v.due, TODAY)} days late</small></button><b class="num">${cash(total(v))}</b><button class="btn alt sm" data-act="remind" data-id="${v.id}" ${v.reminded ? 'disabled' : ''}>${v.reminded ? 'Noted' : 'Log reminder'}</button></div>`).join('') || '<p class="empty"><b>Nobody is late</b>Every sent invoice is inside its terms.</p>'}</div></section>
        <section class="panel"><h2>Latest activity</h2><div class="list">${feed.map(([d, v, k]) => `<button data-act="open" data-id="${v.id}"><span class="ava">${icon(k === 'paid' ? 'check' : 'invoices')}</span><span class="grow"><b>${esc(client(v.client).name)}</b> ${k === 'paid' ? 'paid' : 'was sent'} ${v.id}<small>${full(d)}</small></span><b class="num">${cash(total(v))}</b></button>`).join('')}</div></section></div>`;
    },

    invoices() {
      const tabs = ['All', 'Open', 'Overdue', 'Sent', 'Paid', 'Draft'], inTab = (v, t) => t === 'All' || (t === 'Open' ? !v.draft && !v.paid : status(v) === t);
      const val = { id: (v) => v.id, client: (v) => client(v.client).name, issued: (v) => v.issued, due: (v) => v.due, total };
      const rows = db.invoices.filter((v) => inTab(v, ui.tab) && (v.id + client(v.client).name + v.items.map((i) => i.d)).toLowerCase().includes(ui.q.toLowerCase())).sort((a, b) => (val[ui.sort](a) > val[ui.sort](b) ? 1 : -1) * ui.dir);
      ui.rows = rows;
      const th = (k, n, c = '') => `<th class="${c}" ${ui.sort === k ? `aria-sort="${ui.dir > 0 ? 'ascending' : 'descending'}"` : ''}><button data-act="sort" data-v="${k}">${n} ${ui.sort === k ? (ui.dir > 0 ? '↑' : '↓') : ''}</button></th>`;
      return `<div class="between"><h1>Invoices</h1><button class="btn alt" data-act="csv">Export CSV</button></div>
      <div class="between"><div class="tabs">${tabs.map((t) => `<button data-act="tab" data-v="${t}" aria-pressed="${ui.tab === t}">${t}<span>${db.invoices.filter((v) => inTab(v, t)).length}</span></button>`).join('')}</div><input class="field" style="width:min(300px,100%)" id="q" type="search" placeholder="Filter this list" aria-label="Filter this list" value="${esc(ui.q)}"></div>
      ${ui.sel.size ? `<div class="bulk"><span>${ui.sel.size} selected, ${cash(sum(db.invoices.filter((v) => ui.sel.has(v.id)), total))}</span><button class="btn sm" data-act="bulkpaid">Mark paid</button><button class="btn alt sm" data-act="csv">Export</button><button class="btn alt sm" data-act="bulkdel">Delete</button></div>` : ''}
      <section class="panel">${rows.length ? `<table><thead><tr><th><input type="checkbox" id="all" aria-label="Select all" ${rows.every((v) => ui.sel.has(v.id)) ? 'checked' : ''}></th>${th('client', 'Client')}${th('id', 'Number', 'hide')}${th('issued', 'Issued', 'hide')}${th('due', 'Due', 'hide')}<th>Status</th>${th('total', 'Amount', 'r')}</tr></thead><tbody>${rows.map((v) => `<tr data-id="${v.id}" class="${ui.sel.has(v.id) ? 'sel' : ''}"><td><input type="checkbox" data-sel="${v.id}" aria-label="Select ${v.id}" ${ui.sel.has(v.id) ? 'checked' : ''}></td><td><button data-act="open" data-id="${v.id}" style="padding:0;text-align:left"><b>${esc(client(v.client).name)}</b></button><div class="mute hide">${esc(v.items[0]?.d || 'No items')}${v.items.length > 1 ? ` and ${v.items.length - 1} more` : ''}</div></td><td class="hide num">${v.id}</td><td class="hide">${day(v.issued)}</td><td class="hide">${day(v.due)}</td><td>${tag(status(v))}</td><td class="r num"><b>${cash(total(v))}</b></td></tr>`).join('')}</tbody></table>` : '<div class="empty"><b>No invoices match</b>Clear the filter or choose another tab.</div>'}</section>
      <p class="foot">${rows.length} invoices, ${cash(sum(rows, total))} in total</p>`;
    },

    edit() {
      const v = ui.edit;
      return `<div class="between"><h1>${ui.isNew ? 'New invoice' : 'Edit ' + v.id}</h1><div class="row"><button class="btn alt" data-act="saveDraft">Save draft</button><button class="btn" data-act="issue">Save and mark sent</button></div></div>
      <div class="edit"><section class="panel form"><div class="f3 stack"><label>Client<select class="field" data-e="client">${db.clients.map((c) => `<option value="${c.id}" ${c.id === v.client ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label><label>Issue date<input class="field" type="date" data-e="issued" value="${v.issued}"></label><label>Due date<input class="field" type="date" data-e="due" value="${v.due}"></label></div>
        <h2>Items</h2><div class="form" style="gap:9px" id="lines">${v.items.map((it, i) => `<div class="line"><input class="field" list="svc" data-l="${i}" data-k="d" value="${esc(it.d)}" aria-label="Item ${i + 1} description" placeholder="Description"><input class="field r" type="number" min="0" step="any" data-l="${i}" data-k="q" value="${it.q}" aria-label="Item ${i + 1} quantity"><input class="field r" type="number" min="0" step="0.01" data-l="${i}" data-k="p" value="${it.p / 100}" aria-label="Item ${i + 1} price"><span class="row" style="gap:4px;flex-wrap:nowrap"><button class="ibtn mv" data-act="up" data-i="${i}" aria-label="Move item ${i + 1} up" ${i ? '' : 'disabled'}>${icon('up')}</button><button class="ibtn" data-act="rm" data-i="${i}" aria-label="Remove item ${i + 1}">${icon('x')}</button></span></div>`).join('')}</div>
        <datalist id="svc">${SERVICES.map((s) => `<option value="${s[0]}">${cash(s[1])}</option>`).join('')}</datalist>
        <div class="row"><button class="btn alt sm" data-act="add">Add a blank item</button><select class="field" style="width:auto;height:38px" id="cat" aria-label="Add from your services"><option value="">Add from services</option>${SERVICES.map((s, i) => `<option value="${i}">${s[0]}, ${cash(s[1], 0)}</option>`).join('')}</select></div>
        <div class="f3"><label>Discount %<input class="field" type="number" min="0" max="100" data-e="disc" value="${v.disc}"></label><label>Tax %<input class="field" type="number" min="0" max="100" step="any" data-e="tax" value="${v.tax}"></label></div>
        <label>Note<textarea class="field" data-e="note">${esc(v.note)}</textarea></label></section><div id="live">${paper(v)}</div></div>`;
    },

    clients() {
      const c = client(ui.client), mine = db.invoices.filter((v) => v.client === c.id).sort((a, b) => b.issued.localeCompare(a.issued)), ok = mine.filter((v) => !v.draft);
      charts = [() => bars($('#c2'), MONTHS.map((m, i) => ({ m, inv: sum(ok.filter((v) => +v.issued.slice(5, 7) === i + 1), total) })), [SER[0]])];
      return `<div class="between"><h1>Clients</h1></div><div class="cl"><section class="panel names">${db.clients.map((k) => `<button data-act="client" data-v="${k.id}" aria-pressed="${k.id === c.id}"><span class="ava" style="--c:${k.color}">${initials(k.name)}</span><span><b>${esc(k.name)}</b><small>${cash(sum(live().filter((v) => v.client === k.id), total), 0)} billed</small></span></button>`).join('')}</section>
      <div class="form" style="gap:22px"><section class="hero" style="--c:${c.color}"><div class="between"><span>${esc(c.person)}, ${esc(c.place)}</span><button class="btn sm" data-act="newfor">New invoice</button></div><h2>${esc(c.name)}</h2><div class="f3"><div>Billed<strong class="num">${cash(sum(ok, total), 0)}</strong></div><div>Still owed<strong class="num">${cash(sum(ok.filter((v) => !v.paid), total), 0)}</strong></div><div>Invoices<strong>${ok.length}</strong></div></div></section>
      <section class="panel"><h2>Billed by month</h2><svg class="chart" style="height:230px" id="c2" role="group" aria-label="Amount billed to this client by month"></svg></section>
      <section class="panel"><h2>Invoice history</h2><div class="list">${mine.map((v) => `<button data-act="open" data-id="${v.id}"><span class="grow"><b>${v.id}</b><small>${full(v.issued)}</small></span>${tag(status(v))}<b class="num">${cash(total(v))}</b></button>`).join('') || '<p class="empty"><b>No invoices yet</b>Create the first one above.</p>'}</div></section></div></div>`;
    },

    expenses() {
      const by = {}; db.expenses.forEach((e) => (by[e.cat] = (by[e.cat] || 0) + e.amount));
      const cats = Object.entries(by).sort((a, b) => b[1] - a[1]), all = sum(db.expenses, (e) => e.amount);
      return `<h1>Expenses</h1><div class="g2 even"><section class="panel"><p class="mute">Spent in 2026</p><p class="big num">${cash(all)}</p><div class="hb">${cats.map(([n, a]) => `<div><span>${esc(n)}</span><i class="bar" style="--w:${a / cats[0][1] * 100}%"></i><b class="r num">${cash(a, 0)}</b></div>`).join('')}</div></section>
      <form class="panel form" id="exp"><h2>Add an expense</h2><label>What was it for?<input class="field" name="what" required maxlength="60" placeholder="Stock photo licence"></label><div class="f3 stack"><label>Amount<input class="field" name="amount" type="number" min="0.01" step="0.01" required></label><label>Date<input class="field" name="date" type="date" value="${TODAY}" min="2026-01-01" max="2026-12-31" required></label><label>Category<select class="field" name="cat">${['Software', 'Contractors', 'Equipment', 'Travel', 'Office'].map((c) => `<option>${c}</option>`).join('')}</select></label></div><div><button class="btn">Add expense</button></div></form></div>
      <section class="panel"><table><thead><tr><th>Expense</th><th class="hide">Category</th><th>Date</th><th class="r">Amount</th><th><span hidden>Remove</span></th></tr></thead><tbody>${[...db.expenses].sort((a, b) => b.date.localeCompare(a.date)).map((e) => `<tr><td><b>${esc(e.what)}</b></td><td class="hide">${esc(e.cat)}</td><td>${day(e.date)}</td><td class="r num"><b>${cash(e.amount)}</b></td><td class="r"><button data-act="delexp" data-id="${e.id}" aria-label="Remove ${esc(e.what)}">${icon('x')}</button></td></tr>`).join('')}</tbody></table></section>`;
    },

    reports() {
      const m = months(), q = [0, 1, 2, 3].map((i) => m.slice(i * 3, i * 3 + 3)), t = (k) => sum(m, (x) => x[k]);
      const byC = db.clients.map((c) => [c.name, sum(live().filter((v) => v.client === c.id), total)]).sort((a, b) => b[1] - a[1]);
      const sv = {}; live().forEach((v) => v.items.forEach((i) => (sv[i.d] = (sv[i.d] || 0) + Math.round(i.q * i.p)))); const byS = Object.entries(sv).sort((a, b) => b[1] - a[1]).slice(0, 8);
      const S = [SER[1], { k: 'exp', n: 'Spent', c: 's1' }];
      charts = [() => bars($('#c3'), m, S)];
      const hb = (rows) => `<div class="hb">${rows.map(([n, a]) => `<div><span>${esc(n)}</span><i class="bar" style="--w:${a / (rows[0][1] || 1) * 100}%"></i><b class="r num">${cash(a, 0)}</b></div>`).join('')}</div>`;
      return `<div class="between"><h1>Reports</h1><button class="btn alt" data-act="csvm">Export months as CSV</button></div>
      <section class="panel"><div class="between"><div><p class="mute">Collected minus spent, 2026</p><p class="big num">${cash(t('got') - t('exp'))}</p></div>${legend(S)}</div><svg class="chart" id="c3" role="group" aria-label="Collected and spent by month. The table below has the same figures."></svg></section>
      <section class="panel scroll"><h2>By quarter</h2><table><thead><tr><th></th>${q.map((_, i) => `<th class="r">Q${i + 1}</th>`).join('')}<th class="r">Year</th></tr></thead><tbody>${[['Invoiced', (x) => x.inv], ['Collected', (x) => x.got], ['Spent', (x) => x.exp], ['Net cash', (x) => x.got - x.exp]].map(([n, f]) => `<tr><td><b>${n}</b></td>${q.map((a) => `<td class="r num">${cash(sum(a, f), 0)}</td>`).join('')}<td class="r num"><b>${cash(sum(m, f), 0)}</b></td></tr>`).join('')}</tbody></table></section>
      <div class="g2 even"><section class="panel"><h2>Billed by client</h2><p class="mute">Including tax and discounts</p>${hb(byC)}</section><section class="panel"><h2>Billed by service</h2><p class="mute">Before tax and discounts</p>${hb(byS)}</section></div>`;
    },

    settings() {
      const s = db.set;
      return `<h1>Settings</h1><div class="edit"><section class="panel form"><h2>Your invoice</h2><label>Business name<input class="field" data-s="name" maxlength="40" value="${esc(s.name)}"></label><label>Location<input class="field" data-s="place" maxlength="60" value="${esc(s.place)}"></label><div><p style="font-weight:600;font-size:14px;margin-bottom:10px">Invoice colour</p><div class="sw">${[['Orange', '#e8500f'], ['Blue', '#2b5fd9'], ['Ink', '#17181c'], ['Pine', '#0b7a4b'], ['Plum', '#8a2b6b'], ['Red', '#c3131b']].map(([n, c]) => `<button data-act="brand" data-v="${c}" style="--c:${c}" aria-label="${n}" aria-pressed="${s.brand === c}"></button>`).join('')}</div></div><label>Goal for the year, in dollars<input class="field" type="number" min="1" data-s="goal" value="${s.goal / 100}"></label><h2>Data</h2><p class="mute">Changes stay in this browser. Resetting brings back the sample workspace.</p><div><button class="btn alt" data-act="reset">Reset sample data</button></div></section><div id="live">${paper(db.invoices[40] || db.invoices[0])}</div></div>`;
    },
  };

  function paper(v) {
    if (!v) return '';
    const c = client(v.client), t = calc(v), s = db.set;
    return `<article class="paper" style="--brand:${s.brand}"><div class="between"><div><b style="font-size:18px">${esc(s.name)}</b><small>${esc(s.place)}</small></div><h2>Invoice</h2></div>
      <div class="to"><div><small>Billed to</small><b>${esc(c.name)}</b><small>${esc(c.person)}<br>${esc(c.place)}</small></div><div><small>Number</small><b>${v.id}</b></div><div><small>Issued</small><b>${full(v.issued)}</b><small style="margin-top:8px">Due</small><b>${full(v.due)}</b></div></div>
      <table><thead><tr><th>Item</th><th class="r">Qty</th><th class="r">Price</th><th class="r">Total</th></tr></thead><tbody>${v.items.map((i) => `<tr><td>${esc(i.d) || '<span class="mute">Untitled item</span>'}</td><td class="r num">${i.q}</td><td class="r num">${cash(i.p)}</td><td class="r num">${cash(Math.round(i.q * i.p))}</td></tr>`).join('')}</tbody></table>
      <div class="sum num"><div><span>Subtotal</span><span>${cash(t.sub)}</span></div>${t.disc ? `<div><span>Discount ${v.disc}%</span><span>${cash(-t.disc)}</span></div>` : ''}<div><span>Tax ${v.tax}%</span><span>${cash(t.tax)}</span></div><div class="tot"><span>Total</span><span>${cash(t.total)}</span></div></div><p class="mute" style="margin-top:34px">${esc(v.note)}</p></article>`;
  }

  let back;
  function drawer(id) {
    const v = db.invoices.find((x) => x.id === id); if (!v) return;
    if ($('#drawer').hidden) back = document.activeElement;
    ui.open = id;
    const steps = [[full(v.issued), v.draft ? 'Draft created' : 'Sent to ' + client(v.client).name], v.reminded && [full(v.reminded), 'Reminder logged'], v.paid ? [full(v.paid), 'Paid in full'] : !v.draft && [full(v.due), v.due < TODAY ? 'Payment was due' : 'Payment due']].filter(Boolean);
    $('#drawer').innerHTML = `<div role="dialog" aria-modal="true" aria-label="${v.id}"><div class="between noprint"><div class="row"><h1>${v.id}</h1>${tag(status(v))}</div><button class="ibtn" data-act="close" aria-label="Close">${icon('x')}</button></div><div class="dgrid">${paper(v)}<aside class="panel noprint form"><div><p class="mute">Total</p><p class="big num">${cash(total(v))}</p></div>${v.draft ? `<button class="btn" data-act="send" data-id="${id}">Mark as sent</button>` : v.paid ? `<button class="btn alt" data-act="unpay" data-id="${id}">Mark as unpaid</button>` : `<button class="btn" data-act="pay" data-id="${id}">Mark as paid</button>`}<button class="btn alt" data-act="edit" data-id="${id}">Edit</button><button class="btn alt" data-act="dup" data-id="${id}">Duplicate</button><button class="btn alt" data-act="print">Print or save PDF</button><h2>History</h2><ol class="time">${steps.map((s) => `<li><b>${esc(s[1])}</b><small>${s[0]}</small></li>`).join('')}</ol></aside></div></div>`;
    $('#drawer').hidden = false; document.body.style.overflow = 'hidden'; $('#drawer .ibtn').focus();
  }
  function shut() { ui.open = null; $('#drawer').hidden = true; document.body.style.overflow = ''; if (back?.isConnected) back.focus(); }

  const NAV = [['home', 'Overview'], ['invoices', 'Invoices'], ['clients', 'Clients'], ['expenses', 'Expenses'], ['reports', 'Reports'], ['settings', 'Settings']];
  const route = () => (pages[location.hash.slice(1)] ? location.hash.slice(1) : 'home');
  function render() {
    let r = route(); if (r === 'edit' && !ui.edit) r = 'invoices';
    charts = []; document.documentElement.dataset.theme = db.set.theme;
    const late = open().filter((v) => status(v) === 'Overdue').length, got = sum(live().filter((v) => v.paid), total), pc = Math.round(got / db.set.goal * 100);
    $('#nav').innerHTML = NAV.map(([k, n]) => `<a href="#${k}" aria-label="${n}${k === 'invoices' && late ? `, ${late} overdue` : ''}" ${r === k || (r === 'edit' && k === 'invoices') ? 'aria-current="page"' : ''}>${icon(k)}${n}${k === 'invoices' && late ? `<b>${late}</b>` : ''}</a>`).join('');
    $('#goal').innerHTML = `Goal for 2026<strong>${pc}%</strong><i style="--w:${Math.min(100, pc)}%"></i>${cash(got, 0)} of ${cash(db.set.goal, 0)}`;
    $('#view').innerHTML = pages[r]() + '<p class="foot">Sample workspace with made-up clients. Nothing is sent or charged.</p>';
    charts.forEach((f) => f());
    if (ui.open) drawer(ui.open);
  }
  const go = (h) => { if (location.hash === '#' + h) render(); else location.hash = h; };
  addEventListener('hashchange', () => { ui.sel.clear(); if (ui.open) shut(); render(); scrollTo(0, 0); });

  const nextId = () => 'INV-' + (Math.max(1000, ...db.invoices.map((v) => +v.id.slice(4))) + 1);
  function start(v, isNew) { if (ui.open) shut(); ui.edit = structuredClone(v); ui.isNew = isNew; go('edit'); }
  const fresh = (c = 'c0') => ({ id: nextId(), client: c, issued: TODAY, due: addDays(TODAY, 14), items: [{ d: 'Website design', q: 1, p: 320000 }], tax: 5, disc: 0, note: 'Thank you for your business.', draft: true, paid: null, reminded: null });
  function store(draft) {
    const v = ui.edit;
    if (!v.items.length || v.items.some((i) => !i.d.trim())) return toast('Give every item a description first.');
    if (!v.issued || !v.due || v.due < v.issued) return toast('The due date must be on or after the issue date.');
    v.draft = draft; const i = db.invoices.findIndex((x) => x.id === v.id);
    change(`${v.id} saved as ${draft ? 'a draft' : 'sent'}`, () => { if (i < 0) db.invoices.push(v); else db.invoices[i] = v; ui.edit = null; ui.tab = 'All'; }); go('invoices');
  }
  function file(name, rows) {
    const cell = (x) => { x = String(x); if (/^[=+\-@]/.test(x) && isNaN(x)) x = "'" + x; return '"' + x.replace(/"/g, '""') + '"'; };
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); toast(name + ' downloaded');
  }
  const one = (id, msg, f) => change(msg, () => f(db.invoices.find((v) => v.id === id)));

  const act = {
    palette: () => palette(), new: () => start(fresh(), true), newfor: () => start(fresh(ui.client), true),
    theme: () => { db.set.theme = db.set.theme === 'dark' ? 'light' : 'dark'; save(); render(); },
    tab: (d) => { ui.tab = d.v; ui.sel.clear(); go('invoices'); }, sort: (d) => { ui.dir = ui.sort === d.v ? -ui.dir : 1; ui.sort = d.v; render(); },
    open: (d) => drawer(d.id), close: shut, print: () => print(), client: (d) => { ui.client = d.v; render(); },
    pay: (d) => one(d.id, d.id + ' marked as paid', (v) => (v.paid = TODAY)), unpay: (d) => one(d.id, d.id + ' marked as unpaid', (v) => (v.paid = null)), send: (d) => one(d.id, d.id + ' marked as sent', (v) => (v.draft = false)), remind: (d) => one(d.id, 'Reminder logged for ' + d.id, (v) => (v.reminded = TODAY)),
    edit: (d) => start(db.invoices.find((v) => v.id === d.id), false), dup: (d) => start({ ...structuredClone(db.invoices.find((v) => v.id === d.id)), id: nextId(), issued: TODAY, due: addDays(TODAY, 14), draft: true, paid: null, reminded: null }, true),
    bulkpaid: () => change(`${ui.sel.size} invoices marked as paid`, () => { db.invoices.forEach((v) => { if (ui.sel.has(v.id) && !v.paid) { v.paid = TODAY; v.draft = false; } }); ui.sel.clear(); }),
    bulkdel: () => change(`${ui.sel.size} invoices deleted`, () => { db.invoices = db.invoices.filter((v) => !ui.sel.has(v.id)); ui.sel.clear(); }),
    csv: () => file('invoices.csv', [['Number', 'Client', 'Issued', 'Due', 'Status', 'Total'], ...(ui.sel.size ? db.invoices.filter((v) => ui.sel.has(v.id)) : ui.rows).map((v) => [v.id, client(v.client).name, v.issued, v.due, status(v), (total(v) / 100).toFixed(2)])]),
    csvm: () => file('months.csv', [['Month', 'Invoiced', 'Collected', 'Spent'], ...months().map((m) => [m.m, m.inv / 100, m.got / 100, m.exp / 100])]),
    delexp: (d) => change('Expense removed', () => (db.expenses = db.expenses.filter((e) => e.id !== d.id))),
    add: () => { ui.edit.items.push({ d: '', q: 1, p: 0 }); render(); [...document.querySelectorAll('[data-k=d]')].pop().focus(); }, rm: (d) => { ui.edit.items.splice(d.i, 1); render(); }, up: (d) => { const a = ui.edit.items, i = +d.i; [a[i - 1], a[i]] = [a[i], a[i - 1]]; render(); },
    saveDraft: () => store(true), issue: () => store(false), brand: (d) => { db.set.brand = d.v; save(); render(); },
    reset: () => change('Sample data restored', () => { db = seed(); }), undo: () => { if (undoState) { db = JSON.parse(undoState); undoState = null; save(); render(); toast('Change undone'); } },
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (b) return act[b.dataset.act](b.dataset);
    if (e.target.id === 'drawer') return shut();
    const tr = e.target.closest('tr[data-id]'); if (tr && !e.target.closest('input')) drawer(tr.dataset.id);
  });
  document.addEventListener('input', (e) => {
    const t = e.target, d = t.dataset;
    if (t.id === 'q') { ui.q = t.value; const p = t.selectionStart; render(); $('#q').focus(); $('#q').setSelectionRange(p, p); }
    else if (d.e) { ui.edit[d.e] = ['tax', 'disc'].includes(d.e) ? Math.min(100, Math.max(0, +t.value || 0)) : t.value; if (ui.edit.issued && ui.edit.due) $('#live').innerHTML = paper(ui.edit); }
    else if (d.l) { const it = ui.edit.items[d.l]; it[d.k] = d.k === 'd' ? t.value : d.k === 'p' ? Math.round(Math.max(0, +t.value || 0) * 100) : Math.max(0, +t.value || 0); $('#live').innerHTML = paper(ui.edit); }
    else if (d.s) { db.set[d.s] = d.s === 'goal' ? Math.max(100, Math.round(+t.value * 100) || 100) : t.value; save(); $('#live').innerHTML = paper(db.invoices[40] || db.invoices[0]); }
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.id === 'months') { ui.months = +t.value; render(); } else if (t.id === 'all') { ui.rows.forEach((v) => (t.checked ? ui.sel.add(v.id) : ui.sel.delete(v.id))); render(); } else if (t.dataset.sel) { ui.sel[t.checked ? 'add' : 'delete'](t.dataset.sel); render(); } else if (t.id === 'cat' && t.value) { const s = SERVICES[t.value]; ui.edit.items.push({ d: s[0], q: 1, p: s[1] }); render(); } else if (t.dataset.s === 'goal') render();
  });
  document.addEventListener('submit', (e) => { if (e.target.id !== 'exp') return; e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); change('Expense added', () => db.expenses.push({ id: 'e' + Date.now(), date: f.date, cat: f.cat, what: f.what.trim() || 'Expense', amount: Math.round(+f.amount * 100) })); });

  /* ---------- tooltip ---------- */
  function tip(e) {
    const g = e.target.closest?.('[data-tip]'), el = $('#tip'); if (!g) { el.hidden = true; return; }
    const [h, ...r] = JSON.parse(g.dataset.tip); el.innerHTML = `<b>${esc(h)}</b>${r.map(([n, v]) => `<div><span>${esc(n)}</span><span class="num">${esc(v)}</span></div>`).join('')}`; el.hidden = false;
    const b = g.getBoundingClientRect(), x = e.clientX ?? b.right, y = e.clientY ?? b.top; el.style.left = Math.max(8, Math.min(innerWidth - el.offsetWidth - 10, x + 16)) + 'px'; el.style.top = Math.max(8, y - el.offsetHeight - 12) + 'px';
  }
  document.addEventListener('pointermove', tip); document.addEventListener('focusin', tip);

  /* ---------- command palette ---------- */
  function palette() {
    const p = $('#pal'); let at = 0, hits = [];
    const all = [['New invoice', 'Action', act.new], ['Switch theme', 'Action', act.theme], ...NAV.map(([k, n]) => [n, 'Page', () => go(k)]), ...db.clients.map((c) => [c.name, 'Client', () => { ui.client = c.id; go('clients'); }]), ...[...db.invoices].reverse().map((v) => [`${v.id} ${client(v.client).name}`, `${status(v)}, ${cash(total(v))}`, () => drawer(v.id)])];
    p.innerHTML = '<input id="pq" aria-label="Search" placeholder="Search invoices, clients or actions" autocomplete="off"><div></div>';
    const draw = () => { const q = $('#pq').value.toLowerCase(); hits = all.filter((a) => (a[0] + a[1]).toLowerCase().includes(q)).slice(0, 9); at = Math.max(0, Math.min(at, hits.length - 1)); $('div', p).innerHTML = hits.map((h, i) => `<button class="${i === at ? 'on' : ''}" data-h="${i}"><b>${esc(h[0])}</b><small>${esc(h[1])}</small></button>`).join('') || '<p class="empty"><b>Nothing found</b>Try a client name or an invoice number.</p>'; };
    const run = (i) => { if (hits[i]) { p.close(); hits[i][2](); } };
    p.oninput = () => { at = 0; draw(); }; p.onclick = (e) => { const b = e.target.closest('[data-h]'); if (b) run(+b.dataset.h); else if (e.target === p) p.close(); };
    p.onkeydown = (e) => { if (e.key === 'ArrowDown') at++; else if (e.key === 'ArrowUp') at--; else if (e.key === 'Enter') { e.preventDefault(); return run(at); } else return; e.preventDefault(); draw(); };
    draw(); p.showModal();
  }
  addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (!$('#pal').open) palette(); }
    else if (e.key === 'Escape' && ui.open && !$('#pal').open) shut();
    else if (e.key === 'Tab' && ui.open && !$('#pal').open) { const f = [...$('#drawer').querySelectorAll('button:not(:disabled)')], a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  });
  render();
}
