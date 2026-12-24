/* All content of the site lives here: change a text or add a project without touching the code. */
const WORK = [
  { id: 'pip', name: 'Pip', what: 'Electric kettle', client: 'Tarn Home', year: 2025, bg: '#1f7a4f', fg: '#fff', img: 'pip', at: '66%', line: 'A kettle you can fill, lift and pour with one hand.',
    facts: [['Client', 'Tarn Home'], ['Time', '9 months'], ['My part', 'Research, form, parts for the factory']],
    text: ['Tarn Home asked for a kettle that older customers would not be afraid of. I spent two weeks in kitchens, watching people pour. Almost everyone used a second hand to steady the weight.', 'So the handle grew. The whole hand fits through it and stays close to the body, and a full kettle feels lighter than it is. The brass button is as wide as a thumb and clicks loud enough to hear.', 'We made fourteen foam models before the first metal one. The factory uses 11 parts, down from 19.'], extra: 'pip-use', alt: 'The green kettle pouring hot water into a white cup' },
  { id: 'hush', name: 'Hush', what: 'Headphones', client: 'Lowtide Audio', year: 2024, bg: '#f59ab5', fg: '#22101a', img: 'hush', at: '66%', line: 'Headphones that come apart with a coin.',
    facts: [['Client', 'Lowtide Audio'], ['Time', '14 months'], ['My part', 'Form, repair idea, packaging']],
    text: ['Most headphones are thrown away because of one worn cushion. Lowtide wanted a pair people would keep for ten years.', 'Every part of Hush comes off with a coin. Cushions, band and battery are sold on their own and arrive in an envelope.', 'The band is one strip of spring steel, so there is no hinge to break. It comes in pink and in teal.'], extra: 'hush-teal', alt: 'The same headphones in deep teal' },
  { id: 'tuck', name: 'Tuck', what: 'Folding bike', client: 'Fernway Cycles', year: 2023, bg: '#9fd0f5', fg: '#0f2233', img: 'tuck', at: '62%', line: 'Folds in eight seconds, and stands up on its own.',
    facts: [['Client', 'Fernway Cycles'], ['Time', '18 months'], ['My part', 'Fold, frame drawing, colour']],
    text: ['Fernway sells to people who take a train and then ride the last two miles. They fold a bike twice a day, often in the rain.', 'Tuck has one lever where others have three. You pull it, the back wheel swings under, and the bike stands by itself while you find your ticket.', 'I tested the fold with 40 commuters on a station platform. The slowest took eleven seconds on the first try.'], extra: 'hands', alt: 'Hands shaping a pale foam model in the workshop' },
  { id: 'dial', name: 'Dial', what: 'Table radio', client: 'Kitebox', year: 2022, bg: '#e8482c', fg: '#fff', img: 'dial', at: '66%', line: 'One big dial. Nothing else to learn.',
    facts: [['Client', 'Kitebox'], ['Time', '7 months'], ['My part', 'Form, dial, sound test']],
    text: ['Kitebox had a clever radio with nine buttons, and customers kept returning it.', 'We took all nine away. You turn the dial to pick a station and press it to stop. That is the whole manual, and it is printed under the box.', 'Returns fell from one in eight to one in fifty in the first year.'], extra: 'bench', alt: 'Iva Marlo drawing at the workbench' }
];
const HELP = [
  { t: 'Products', p: 6500, d: 'From a first question to drawings the factory can use. You get models to hold at every step.', time: '3 to 9 months', img: 'pip' },
  { t: 'Prototypes', p: 1800, d: 'A working model in foam, wood or print, so you can test the idea before you pay for tools.', time: '2 to 4 weeks', img: 'hands' },
  { t: 'Colour and finish', p: 1200, d: 'Colours, materials and surfaces that belong together, with samples from real suppliers.', time: '2 weeks', img: 'hush-teal' },
  { t: 'Second opinion', p: 400, d: 'One day with your product and your team. You get a short list of what to change first.', time: '1 day', img: 'dial' }
];
const PATH = [[2022, 'Opened my own workshop', 'Two rooms above a bakery.'], [2017, 'Led the kitchen team at Oddfellow Works', 'Six people, 21 products.'], [2013, 'Junior designer at Bramble & Rowe', 'Mostly door handles. I still like door handles.'], [2012, 'Finished my design degree', 'Final project: a stool for short people.']];
const SAID = [
  ['Iva asked my mother more questions than us. That is why the kettle works.', 'Signe Aldous', 'Tarn Home', '#1f7a4f', '#fff'],
  ['We stopped arguing about colours, because there was a model on the table.', 'Pavel Orne', 'Lowtide Audio', '#f59ab5', '#22101a'],
  ['Nine buttons went in. One dial came out.', 'Dara Whitlock', 'Kitebox', '#e8482c', '#fff']
];
