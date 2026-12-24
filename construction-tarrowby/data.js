/* All content lives here: change a text, a price or a project without touching the code. */
const RISE = [
  { img: 'rise-1', t: 'Bare ground', w: 0, d: 'We test the soil, mark the corners and agree the price. After this day it does not change without your signature.' },
  { img: 'rise-2', t: 'Foundations', w: 14, d: 'Concrete goes in, steel stands up. You get a photo report every Friday, starting now.' },
  { img: 'rise-3', t: 'The frame', w: 38, d: 'Five floors in 24 weeks. You can walk through your rooms before they have walls, and still move a door.' },
  { img: 'rise-4', t: 'Closed and dry', w: 64, d: 'Glass and timber go on. From here rain no longer matters, and the inside teams move in.' },
  { img: 'rise-5', t: 'The keys', w: 92, d: 'We hand over a clean building, all the drawings and one phone number for the next ten years.' }
];
const DO = [
  { t: 'Public buildings', d: 'Schools, libraries and clinics that stay open while we work next door.', img: 'school' },
  { t: 'Bridges and roads', d: 'Crossings, retaining walls and streets, with night work where traffic needs it.', img: 'bridge' },
  { t: 'Homes', d: 'Rows and small blocks in timber or brick, from six homes to sixty.', img: 'homes' },
  { t: 'Water and tunnels', d: 'Culverts, flood walls and service tunnels, built around what is already there.', img: 'tunnel' },
  { t: 'Repair and renewal', d: 'Old frames made safe, warm and useful again, often with people still inside.', img: 'steel' }
];
const WORK = [
  { id: 'library', k: 'Public', t: 'Millrace Library', img: 'rise-5', wide: 1, place: 'Port Ellin', year: 2025, size: '4,100 m²', time: '92 weeks', p: ['The town wanted a library people could see into from the bus stop. The curved front is 64 glass panels between timber ribs, and no two panels are the same.', 'We built the ribs in a dry hall 12 miles away and lifted each one in under twenty minutes. The street was closed for four mornings instead of three months.'] },
  { id: 'bridge', k: 'Civil', t: 'Sallow Bridge', img: 'bridge', place: 'River Sallow', year: 2024, size: '118 m long', time: '61 weeks', p: ['The old bridge carried 9,000 people a day, so it could not close.', 'We built the new one beside it on temporary legs and slid it into place over one weekend. The first bus crossed on Monday at 5:40.'] },
  { id: 'school', k: 'Public', t: 'Thornhill School', img: 'school', place: 'Thornhill', year: 2024, size: '2,800 m²', time: '58 weeks', p: ['Four hundred pupils stayed on site during the whole build.', 'All loud work happened before nine or in the holidays. The playground moved three times, and the children voted on where.'] },
  { id: 'homes', k: 'Homes', t: 'Orchard Row', img: 'homes', place: 'Lower Fenwick', year: 2023, size: '24 homes', time: '49 weeks', wide: 1, p: ['Twenty-four timber homes on a street that floods every few years.', 'The ground floors stand 90 centimetres up, with bikes and bins below. The heating bill of the first winter was a third of the street average.'] },
  { id: 'tunnel', k: 'Civil', t: 'Cooper Street Tunnel', img: 'tunnel', place: 'Port Ellin', year: 2022, size: '640 m', time: '74 weeks', p: ['A new tunnel for water, power and data, eleven metres under a shopping street.', 'Not one shop closed. The only sign of us was a green door and very good coffee sales.'] }
];
const KINDS = [
  { t: 'House', r: 1900, min: 80, max: 600, v: 180 }, { t: 'Public building', r: 2650, min: 300, max: 8000, v: 2400 },
  { t: 'Block of homes', r: 2100, min: 400, max: 6000, v: 1800 }, { t: 'Warehouse', r: 950, min: 400, max: 9000, v: 2600 }
];
const LEVEL = [{ t: 'Simple', f: .88 }, { t: 'Good', f: 1 }, { t: 'Special', f: 1.3 }];
const PARTS = [['Ground', .12, .15], ['Frame', .31, .27], ['Closing', .24, .25], ['Inside', .26, .27], ['Outside', .07, .06]];
const ASK = [
  ['Who do I call when something is wrong?', 'One person. Your site manager gives you a mobile number on the first day, and it stays the same until ten years after the keys.'],
  ['What happens if it takes longer than planned?', 'We pay for each week we cause. Bad weather is already in the plan, with 14 lost days for every winter.'],
  ['Can we stay in the building while you work?', 'Often, yes. We have done it in schools, clinics and offices. We split the work into zones and do the loud part when you are out.'],
  ['Do you also do the drawings?', 'We can. If you already have an architect, we work from their drawings and tell you early what will be hard or expensive.']
];
