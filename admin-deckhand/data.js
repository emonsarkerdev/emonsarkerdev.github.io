/* Sample data. Dates are counted from today, so the panel never looks out of date. */
const DAY = 864e5, TODAY = new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, at = (n) => iso(new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + n));
const PEOPLE = [
  ['ana', 'Ana Brandt', 'Project lead', 1], ['joel', 'Joel Mbeki', 'Architect', 3], ['sora', 'Sora Lind', 'Designer', 5], ['tariq', 'Tariq Hale', 'Engineer', 6],
  ['mina', 'Mina Costa', 'Site manager', 2], ['odd', 'Odd Farris', 'Buyer', 7], ['ruth', 'Ruth Adair', 'Accounts', 4], ['ken', 'Ken Yarrow', 'Engineer', 8]
].map(([id, n, r, c]) => ({ id, n, r, c }));
const STATUS = { track: ['On track', 'good'], risk: ['At risk', 'warn'], late: ['Late', 'bad'], plan: ['Planned', 'calm'], done: ['Finished', 'done'] };
const COLS = [['todo', 'To do'], ['doing', 'Doing'], ['check', 'To check'], ['done', 'Done']];
const KIND = ['Design', 'Build', 'Meetings'];
const seed = () => ({
  v: 1, me: 'ana', run: null, extra: 0,
  projects: [
    ['Harbour café', 'Port Ellin Council', 'track', 'ana', -52, 34, 84000, .58, ['ana', 'sora', 'mina']], ['Clinic extension', 'Northway Health', 'risk', 'joel', -70, 21, 310000, .81, ['joel', 'tariq', 'ruth']],
    ['Museum entrance', 'Tern Museum', 'late', 'mina', -96, -4, 128000, .97, ['mina', 'sora', 'ken']], ['School roof', 'Thornhill School', 'track', 'tariq', -20, 48, 96000, .22, ['tariq', 'odd']],
    ['Office on Mill Street', 'Fenwick Group', 'track', 'ana', -34, 75, 420000, .31, ['ana', 'joel', 'odd', 'ken']], ['Station kiosks', 'Rail South', 'plan', 'sora', 12, 80, 58000, 0, ['sora', 'odd']],
    ['Library lighting', 'Port Ellin Council', 'track', 'ken', -14, 26, 37000, .35, ['ken', 'ruth']], ['Boathouse repair', 'Sallow Rowing Club', 'risk', 'mina', -41, 12, 66000, .74, ['mina', 'tariq']],
    ['Market hall', 'Lower Fenwick', 'plan', 'joel', 28, 140, 540000, 0, ['joel', 'ana', 'mina', 'odd']], ['Garden pavilion', 'Oak Trust', 'done', 'sora', -120, -22, 42000, .94, ['sora', 'ken']],
    ['Bus shelter set', 'Rail South', 'done', 'odd', -88, -12, 29000, 1.04, ['odd', 'tariq']]
  ].map(([t, client, s, lead, a, b, budget, used, team], i) => ({ id: 'p' + (i + 1), t, client, s, lead, a: at(a), b: at(b), budget, spent: Math.round(budget * used / 100) * 100, team })),
  tasks: [
    ['Agree the tile sample', 'p1', 'doing', 'sora', 0], ['Order the coffee counter', 'p1', 'todo', 'mina', 3], ['Check the drain drawing', 'p1', 'check', 'ana', 1], ['Send the Friday report', 'p1', 'todo', 'ana', 1], ['Book the paint team', 'p1', 'done', 'mina', -3],
    ['Answer the fire officer', 'p2', 'doing', 'joel', -1], ['New price for the lift', 'p2', 'check', 'ruth', 2], ['Move the heating pipe', 'p2', 'todo', 'tariq', 5], ['Update the budget sheet', 'p2', 'todo', 'ruth', 4],
    ['Replace two glass panels', 'p3', 'doing', 'mina', -2], ['Walk round with the client', 'p3', 'todo', 'ana', 0], ['Fix the door closer', 'p3', 'todo', 'ken', 1],
    ['Measure the old beams', 'p4', 'done', 'tariq', -5], ['Get three roof prices', 'p4', 'doing', 'odd', 2], ['Plan the summer work', 'p4', 'todo', 'tariq', 9],
    ['Floor plan, version 4', 'p5', 'check', 'joel', 1], ['Desk layout with the client', 'p5', 'doing', 'ana', 6], ['Order steel for level 2', 'p5', 'todo', 'odd', 8], ['Cable route drawing', 'p5', 'todo', 'ken', 11],
    ['First sketch', 'p6', 'todo', 'sora', 14], ['Test the dimmers', 'p7', 'doing', 'ken', 0], ['Pay the lamp supplier', 'p7', 'todo', 'ruth', 2], ['Dry the lower floor', 'p8', 'doing', 'mina', 1], ['Ask for five more days', 'p8', 'todo', 'mina', 0], ['Visit the market traders', 'p9', 'todo', 'joel', 20]
  ].map(([t, p, c, who, d], i) => ({ id: 't' + (i + 1), t, p, c, who, d: at(d) })),
  hours: [[96, 148, 31], [104, 152, 28], [88, 171, 35], [92, 166, 30], [79, 183, 42], [101, 160, 33], [112, 149, 29], [98, 176, 38], [85, 192, 41], [94, 181, 36], [107, 168, 27], [63, 104, 19]],
  load: { ana: [38, 36, 41, 30, 22], joel: [44, 46, 40, 38, 40], sora: [28, 24, 30, 36, 38], tariq: [36, 40, 34, 30, 26], mina: [47, 45, 42, 32, 28], odd: [22, 26, 30, 34, 36], ruth: [30, 28, 24, 24, 20], ken: [34, 38, 36, 26, 18] },
  log: [['mina', 'marked Museum entrance as late', 'p3', 18], ['joel', 'moved Floor plan, version 4 to To check', 'p5', 47], ['ruth', 'added a new price for the lift', 'p2', 95], ['odd', 'asked two roofers for a price', 'p4', 180], ['sora', 'finished Garden pavilion', 'p10', 1500]]
});
