'use strict'
;(function () {
  const lessons = ['Greetings', 'At the café', 'Getting around']
  const words = [
    ['¡Hola!', 'Hello'],
    ['Gracias', 'Thank you'],
    ['Buenos días', 'Good morning'],
    ['Hasta luego', 'See you later'],
    ['¿Cómo estás?', 'How are you?'],
    ['Agua', 'Water'],
    ['Un café', 'A coffee'],
    ['La cuenta', 'The bill'],
    ['Sin azúcar', 'Without sugar'],
    ['Por favor', 'Please'],
    ['A la derecha', 'To the right'],
    ['La estación', 'The station'],
    ['A la izquierda', 'To the left'],
    ['El tren', 'The train'],
    ['¿Dónde está?', 'Where is it?'],
  ]
  let saved = read('words', []),
    best = read('best', [0, 0, 0]),
    unit = 0,
    n = 0,
    score = 0,
    pick = -1,
    cheer = 0,
    talk = 0,
    items = []
  const update = () => {
    text('#saved', saved.length)
    store('words', saved)
    if ($('#save')) text('#save', saved.includes(unit * 5 + n) ? '★ Saved' : '☆ Save phrase')
  }
  function speak(i) {
    if (!window.speechSynthesis) {
      note('Speech is unavailable on this device.')
      return
    }
    const u = new SpeechSynthesisUtterance(words[i][0])
    u.lang = 'es-ES'
    u.rate = 0.82
    u.onstart = () => (talk = 1)
    u.onend = () => (talk = 0)
    u.onerror = () => {
      talk = 0
      note('Spanish audio is unavailable in this browser.')
    }
    speechSynthesis.cancel()
    speechSynthesis.speak(u)
  }
  function lesson() {
    text('#unit', lessons[unit])
    text('#position', `${Math.min(n + 1, 5)} / 5`)
    $('progress').value = n
    pick = -1
    cheer = 0
    if (n === 5) {
      best[unit] = Math.max(best[unit], score)
      store('best', best)
      cheer = 1
      text('#message', score === 5 ? '¡Perfecto!' : '¡Bien hecho!')
      html(
        '#quiz',
        `<h2>Lesson complete</h2><div class="phrase"><strong>${score} / 5</strong><b>Personal best · ${best[unit]} / 5</b></div><button id="next" class="btn">${unit === 2 ? 'Start again' : 'Next lesson'} →</button><button class="ghost" id="repeat">Practise again</button>`,
      )
      on('#repeat', () => start(unit))
      on('#next', () => start((unit + 1) % 3))
      return
    }
    let i = unit * 5 + n
    items = [i, unit * 5 + ((n + 2) % 5), unit * 5 + ((n + 1) % 5)]
    for (let j = items.length - 1; j > 0; j--) {
      const k = Math.floor(Math.random() * (j + 1))
      ;[items[j], items[k]] = [items[k], items[j]]
    }
    text('#message', n ? '¡Tú puedes!' : '¡Vamos! Let’s go.')
    html(
      '#quiz',
      `<h2>What does this mean?</h2><div class="phrase"><strong lang="es">${words[i][0]}</strong><div class="row"><button id="speak">▶ Listen</button><button id="save"></button></div></div><div class="answers">${items.map((a) => `<button aria-pressed="false">${words[a][1]}</button>`).join('')}</div><p id="feedback" role="status" hidden></p><button id="check" class="btn" disabled>Check answer</button>`,
    )
    update()
    on('#save', () => {
      saved = saved.includes(i) ? saved.filter((v) => v !== i) : [...saved, i]
      update()
    })
    on('#speak', () => speak(i))
    $$('.answers button').forEach(
      (el, j) =>
        (el.onclick = () => {
          pick = j
          act('.answers button', j)
          $('#check').disabled = false
        }),
    )
    $('#check').onclick = () => {
      const correct = items[pick] === i
      if (correct) {
        score++
        cheer = 1
      }
      $$('.answers button').forEach((b, j) => {
        b.disabled = true
        if (items[j] === i) b.classList.add('right')
        else if (j === pick) b.classList.add('wrong')
      })
      text('#message', correct ? '¡Muy bien!' : '¡Ánimo!')
      $('#feedback').hidden = false
      text('#feedback', correct ? 'Correct!' : `${words[i][0]} means “${words[i][1]}”.`)
      $('progress').value = n + 1
      text('#check', n === 4 ? 'See results →' : 'Continue →')
      $('#check').onclick = () => {
        n++
        lesson()
      }
    }
  }
  function start(u) {
    unit = u
    n = 0
    score = 0
    lesson()
    closeSheet()
  }
  function book() {
    dialog(
      'My wordbook',
      saved.length
        ? saved
            .map(
              (i) =>
                `<div class="between rule"><div><b lang="es">${words[i][0]}</b><br>${words[i][1]}</div><div class="row"><button class="link" data-play="${i}">Listen</button><button aria-label="Remove ${words[i][1]}" data-drop="${i}">✕</button></div></div>`,
            )
            .join('') + '<button class="btn" id="download">Download phrases</button>'
        : '<p>Choose “Save phrase” during a lesson to keep it here.</p>',
    )
    on('[data-play]', (e) => speak(+e.dataset.play))
    on('[data-drop]', (e) => {
      saved = saved.filter((x) => x !== Number(e.dataset.drop))
      update()
      book()
    })
    on('#download', () =>
      download('lunito-wordbook.txt', saved.map((i) => words[i].join(' — ')).join('\n')),
    )
  }
  on('#book', book)
  on('#lessons', () => {
    dialog(
      'Choose a lesson',
      lessons
        .map(
          (n, i) =>
            `<button class="between rule" data-u="${i}"><b>${i + 1}. ${n}</b><span>Best ${best[i]} / 5 →</span></button>`,
        )
        .join(''),
    )
    on('[data-u]', (b) => start(+b.dataset.u))
  })
  lesson()
  loop(
    (t) => paint(() => Art.luMascot(271, 265, 1.09, reduce || preview ? 0 : t % 10, talk, cheer)),
    preview || reduce ? 1 : 24,
  )
})()
