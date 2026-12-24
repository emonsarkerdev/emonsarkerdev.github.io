'use strict'
;(function () {
  let isOpen = false,
    amount = 0,
    stop
  const draw = () => paint(() => Art.invitation(amount))
  Promise.all(['BoIt', 'Bod', 'G8'].map((f) => document.fonts.load('32px ' + f))).then(draw)
  on('#seal', (b) => {
    isOpen = !isOpen
    b.setAttribute('aria-expanded', isOpen)
    text('#seal span', isOpen ? 'Close invitation ↑' : 'Open invitation ↓')
    stop?.()
    const initial = amount
    stop = tween(1.6, (t) => {
      amount = initial + ((isOpen ? 1 : 0) - initial) * t
      draw()
    })
  })
  on('#calendar', () =>
    appointment(
      'anika-and-rafi',
      'Anika and Rafi — invitation concept',
      new Date('2027-12-18T17:00:00+06:00'),
      new Date('2027-12-18T22:00:00+06:00'),
      'Fictional event · The Garden Court · Dhaka',
    ),
  )
  function reply() {
    dialog(
      'Will you join us?',
      `<p>18 December 2027 · The Garden Court</p><form id="rsvp"><label>Your name<input name="name" maxlength="70" required autocomplete="off"></label><label>Your reply<select name="response"><option>Joyfully attending</option><option>Unable to attend</option></select></label><div id="guests" class="stack"><label>Guests including you<select name="guests"><option>1</option><option>2</option><option>3</option><option>4</option></select></label><label>Meal preference<select name="meal"><option>Standard</option><option>Vegetarian</option><option>Vegan</option></select></label></div><label>A note to the couple<textarea name="note" maxlength="500"></textarea></label><button class="btn">Preview reply</button><small>Fictional invitation. Download your response privately. Nothing is sent or stored.</small></form>`,
    )
    on('[name=response]', (s) => ($('#guests').hidden = s.selectedIndex === 1), 'change')
    bindForm('#rsvp', (d) => {
      const receipt = `Anika & Rafi · 18 December 2027\n${d.name}\n${d.response}\n${$('#guests').hidden ? '' : d.guests + ' attending · ' + d.meal + '\n'}${d.note}`
      const f = $('#rsvp')
      f.hidden = true
      f.insertAdjacentHTML(
        'afterend',
        `<div class="stack" id="answer"><p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(receipt)}</p><button class="btn" id="save">Download reply</button><button class="link" id="revise">Edit reply</button><small>This reply has not been sent.</small></div>`,
      )
      on('#save', () => download('nivara-reply.txt', receipt))
      on('#revise', () => {
        $('#answer').remove()
        f.hidden = false
      })
    })
  }
  on('.reply', reply)
})()
