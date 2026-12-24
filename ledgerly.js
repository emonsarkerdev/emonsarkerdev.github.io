'use strict'
;(function () {
  const day = (n) => {
    let d = new Date()
    d.setDate(d.getDate() + n)
    return iso(d)
  }
  const sample = [
    'Fieldwork',
    'Casa North',
    'Lucent Lab',
    'Westline',
    'River Studio',
    'Oblique',
    'Westline',
    'Fieldwork',
    'Casa North',
  ].map((client, i) => ({
    id: 1084 - i,
    client,
    issued: day(-[0, 5, 15, 20, 34, 63, 92, 121, 151][i]),
    due: day(14 - [0, 5, 15, 20, 34, 63, 92, 121, 151][i]),
    lines:
      i === 0
        ? [
            ['Art direction', 1, 1200],
            ['Animation scene', 2, 150],
          ]
        : [
            [
              i % 2 ? 'Visual identity' : 'Website design',
              1,
              [0, 4200, 2400, 800, 7120, 6800, 3650, 2310, 3570][i],
            ],
          ],
    state: i === 0 ? 'Draft' : i === 2 ? 'Sent' : 'Paid',
    notes: '',
    tax: 0,
  }))
  let space = read('space', 'sample'),
    invoices,
    company = read('company', 'Studio Emon'),
    mode = 0,
    selected = null
  const f = $('#edit'),
    field = (k) => f.elements.namedItem(k),
    sum = (lines) => lines.reduce((a, [, q, p]) => a + Math.round(q * p * 100), 0) / 100
  const amount = (b) => {
    const cents = Math.round(sum(b.lines) * 100)
    return (cents + Math.round((cents * Math.round(b.tax * 100)) / 10000)) / 100
  }
  const total = (arr) => arr.reduce((v, b) => v + amount(b), 0)
  const status = (b) => (b.state === 'Sent' && b.due < day(0) ? 'Overdue' : b.state)
  const stateCell = (b) => `<span class="pill ${status(b)}">${status(b)}</span>`
  const by = (s) => invoices.filter((b) => b.state === s)
  function report() {
    let now = new Date(),
      n = +$('#months').value
    return Array.from({ length: n }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() + 1 - n + i, 1),
        m = iso(d).slice(0, 7)
      const items = invoices.filter((b) => b.issued.startsWith(m) && b.state !== 'Draft')
      return [m, total(items), total(items.filter((b) => b.state === 'Paid'))]
    })
  }
  function chart() {
    const a = report(),
      peak = Math.max(1, ...a.map((x) => x[1])),
      x = (i) => 65 + (i * 516) / (a.length - 1),
      y = (v) => 147 - (132 * v) / peak
    const line = (n) => a.map((m, i) => x(i) + ',' + y(m[n])).join(' ')
    html(
      '#chart',
      `<svg viewBox="0 0 600 182" role="img" aria-label="Invoiced and paid amounts by issue month">${[0, 0.5, 1].map((v) => `<text x="0" y="${y(v * peak) + 5}" fill="#66728c" font-size="13">$${Intl.NumberFormat('en', { notation: 'compact' }).format(peak * v)}</text><path d="M65 ${y(peak * v)}h516" stroke="#dfe4f4" stroke-dasharray="4 5"/>`).join('')}<polygon points="65,147 ${line(1)} 581,147" fill="#394bff0c"/>${['#384bfd', '#ef664b'].map((color, j) => `<polyline points="${line(j + 1)}" stroke="${color}" stroke-width="${j ? 2 : 4}" fill="none"/>${a.map((b, i) => `<circle cx="${x(i)}" cy="${y(b[j + 1])}" r="${j ? 3 : 5}" fill="${color}"><title>${b[0]} · ${fmt(b[j + 1])}</title></circle>`).join('')}`).join('')}${a.map((b, i) => `<text x="${x(i)}" y="174" text-anchor="middle" fill="#66728c" font-size="13">${new Date(b[0] + '-01T12:00').toLocaleDateString('en', { month: 'short' })}</text>`).join('')}</svg>`,
    )
  }
  let exported = []
  function refresh() {
    const query = $('#search').value.toLowerCase().trim(),
      filter = $('#statusfilter').value
    const matching = invoices.filter(
      (b) =>
        (b.client + ' INV-' + b.id).toLowerCase().includes(query) &&
        (mode === 2 || status(b) === filter || filter === 'All statuses'),
    )
    const list = mode === 0 ? matching.slice(0, 5) : matching
    text('#paid', fmt(total(by('Paid'))))
    text('#open', fmt(total(by('Sent'))))
    text('#drafts', fmt(total(by('Draft'))))
    chart()
    let headers, rows
    if (mode === 2) {
      headers = ['Client', 'Invoices', 'Paid', 'Outstanding', 'Drafts']
      rows = [...new Set(list.map((b) => b.client))].map((name) => {
        const a = list.filter((b) => b.client === name)
        return [
          name,
          a.length,
          ...['Paid', 'Sent', 'Draft'].map((s) => fmt(total(a.filter((b) => b.state === s)))),
        ]
      })
    } else if (mode === 3) {
      headers = ['Issue month', 'Invoiced', 'Paid', 'Unpaid']
      rows = report()
        .reverse()
        .map(([m, v, w]) => [m, fmt(v), fmt(w), fmt(v - w)])
    } else {
      headers = ['Client', 'Invoice', 'Due date', 'Status', 'Amount']
      rows = list.map((b) => [b.client, 'INV-' + b.id, b.due, status(b), fmt(amount(b))])
    }
    exported = [headers, ...rows]
    html(
      'thead',
      '<tr>' + headers.map((n) => `<th>${n}</th>`).join('') + (mode < 3 ? '<th>Action</th>' : '') + '</tr>',
    )
    html(
      'tbody',
      rows
        .map(
          (r, i) =>
            `<tr>${r.map((v, j) => `<td data-title="${headers[j]}">${j === 0 ? '<strong>' + esc(v) + '</strong>' : mode < 2 && j === 3 ? stateCell(list[i]) : esc(v)}</td>`).join('')}${mode < 3 ? `<td class="action"><button data-index="${i}">${mode === 2 ? 'View invoices' : 'Edit ↗'}</button></td>` : ''}</tr>`,
        )
        .join('') || '<tr><td colspan="6">No results. Create an invoice or clear your filters.</td></tr>',
    )
    on('[data-index]', (el) => {
      let i = +el.dataset.index
      if (mode === 2) {
        view(1)
        $('#search').value = rows[i][0]
        refresh()
      } else edit(list[i])
    })
    text(
      '#summary',
      rows.length +
        ' ' +
        (mode === 2 ? 'client' : mode === 3 ? 'month' : 'invoice') +
        (rows.length === 1 ? '' : 's') +
        (mode < 2 ? ' · ' + fmt(total(list)) : ''),
    )
  }
  function view(n) {
    mode = n
    $('#all-invoices').hidden = n !== 0
    act('#views button', n)
    text('h1', ['Overview', 'Invoices', 'Clients', 'Reports'][n])
    text('#listtitle', ['Recent invoices', 'All invoices', 'Client balances', 'Monthly breakdown'][n])
    $('#dash').hidden = n === 1 || n === 2
    $('#search').hidden = n === 3
    $('#statusfilter').hidden = n >= 2
    $('#search').value = ''
    $('#statusfilter').selectedIndex = 0
    refresh()
  }
  function changeSpace() {
    invoices = read(space, space === 'sample' ? structuredClone(sample) : [])
    text('#blank', space === 'sample' ? 'Open personal workspace' : 'View sample workspace')
    text(
      '#local',
      space === 'sample'
        ? 'Sample workspace · Changes saved on this device'
        : 'Personal workspace · Local storage only',
    )
    store('space', space)
    view(0)
  }
  on('#blank', () => {
    space = space === 'sample' ? 'personal' : 'sample'
    changeSpace()
  })
  $$('#views button').forEach((b, i) => (b.onclick = () => view(i)))
  on('#search,#statusfilter,#months', refresh, 'input')
  on('#all-invoices', () => {
    view(1)
    $('#search').focus({ preventScroll: true })
  })
  on('#export', () =>
    download(
      'ledgerly.csv',
      '\ufeff' +
        exported
          .map((r) =>
            r
              .map(
                (v) =>
                  '"' +
                  String(v)
                    .replace(/^[=+@\-\t\r]/, "'$&")
                    .replaceAll('"', '""') +
                  '"',
              )
              .join(','),
          )
          .join('\r\n'),
      'text/csv;charset=utf-8',
    ),
  )
  function addLine([name = '', q = 1, p = 0] = []) {
    const el = document.createElement('div')
    el.className = 'line'
    el.innerHTML = `<label>Service<input required maxlength="100" value="${esc(name)}"></label><label>Qty<input type="number" min="1" max="9999" value="${q}" required></label><label>Rate ($)<input type="number" step=".01" min="0" max="9999999" value="${p}" required></label><button type="button" aria-label="Remove line">×</button>`
    $('#lines').append(el)
    el.querySelector('button').onclick = () => {
      if ($$('.line').length > 1) {
        el.remove()
        calc()
      } else note('An invoice needs at least one line.')
    }
  }
  const collect = () => ({
    id: selected,
    client: field('client').value.trim(),
    issued: field('issued').value,
    due: field('due').value,
    tax: +field('tax').value,
    state: field('state').value,
    notes: field('notes').value,
    lines: $$('.line').map((el) => {
      let [n, q, p] = el.querySelectorAll('input')
      return [n.value.trim(), +q.value, +p.value]
    }),
  })
  function calc() {
    field('due').min = field('issued').value
    text('#amount', fmt(amount(collect())))
  }
  let focusFrom = null
  function edit(b) {
    focusFrom = document.activeElement
    $('#copy-invoice').hidden = !b
    $('.port').inert = true
    $('.foot').inert = true
    $('#drawer').hidden = false
    $('main').inert = true
    $('header').inert = true
    selected = b?.id ?? Math.max(1000, ...invoices.map((x) => x.id)) + 1
    text('#formtitle', 'INV-' + selected)
    const initial = b || {
      client: '',
      issued: day(0),
      due: day(14),
      tax: 0,
      state: 'Draft',
      lines: [['', 1, 0]],
      notes: '',
    }
    html(
      '#clients',
      [...new Set(invoices.map((x) => x.client))]
        .map((n) => `<option value="${esc(n)}"></option>`)
        .join(''),
    )
    for (const k of ['client', 'issued', 'due', 'tax', 'state', 'notes']) field(k).value = initial[k]
    html('#lines', '')
    initial.lines.forEach(addLine)
    calc()
    $('#drawer').scrollTop = 0
    field('client').focus()
  }
  function exit() {
    $('#drawer').hidden = true
    $('main').inert = false
    $('header').inert = false
    $('.port').inert = false
    $('.foot').inert = false
    ;(focusFrom?.isConnected ? focusFrom : $('#create')).focus({ preventScroll: true })
  }
  on('#copy-invoice', () => {
    selected = Math.max(1000, ...invoices.map((x) => x.id)) + 1
    text('#formtitle', 'INV-' + selected)
    field('issued').value = day(0)
    field('due').value = day(14)
    field('state').value = 'Draft'
    $('#copy-invoice').hidden = true
    calc()
    note('New draft created. Save to keep it.')
  })
  on('#exit', exit)
  on('#create', () => edit())
  on('#item', () => {
    addLine()
    calc()
    $('.line:last-child input').focus()
  })
  on('#edit', calc, 'input')
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('#drawer').hidden) exit()
  })
  bindForm('#edit', () => {
    const b = collect()
    if (!b.client || b.lines.some(([n]) => !n)) {
      note('Enter a client and a service on every line.')
      return
    }
    invoices = [b, ...invoices.filter((x) => x.id !== b.id)]
    const saved = store(space, invoices)
    exit()
    view(1)
    if (saved) note('INV-' + b.id + ' saved on this device')
  })
  on('#print', () => {
    if (!f.reportValidity()) return
    const b = collect()
    if (!b.client || b.lines.some(([name]) => !name)) {
      note('Enter a client and a service on every line.')
      return
    }
    html(
      '#bill',
      `<h1>${esc(company)}</h1><div class="between"><h2>INV-${b.id}</h2><b>${status(b)}</b></div><p>Bill to: ${esc(b.client)}\nIssued: ${b.issued}\nDue: ${b.due}</p><table><thead><tr><th>Service</th><th>Qty</th><th>Rate</th><th>Total</th></tr></thead><tbody>${b.lines.map(([n, q, p]) => `<tr><td>${esc(n)}</td><td>${q}</td><td>${fmt(p)}</td><td>${fmt(q * p)}</td></tr>`).join('')}</tbody></table><p>Subtotal ${fmt(sum(b.lines))}\nTax (${b.tax}%) ${fmt(amount(b) - sum(b.lines))}</p><h2>Total ${fmt(amount(b))}</h2><p>${esc(b.notes)}</p>`,
    )
    printPage()
  })
  on('#company', () => {
    dialog(
      'Studio settings',
      `<form id="co"><label>Business name on invoices<input name="name" required maxlength="70" value="${esc(company)}"></label><p>USD · Data stays on this device. Use the personal workspace for your own invoices.</p><button class="btn">Save settings</button></form>`,
    )
    bindForm('#co', (d) => {
      company = d.name.trim() || 'Studio Emon'
      store('company', company)
      closeSheet()
    })
  })
  changeSpace()
})()
