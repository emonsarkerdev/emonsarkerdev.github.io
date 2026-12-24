'use strict'
const $ = (s) => document.querySelector(s)
const cards = [...document.querySelectorAll('.card')]
const projects = cards.map((el) => ({
  id: el.querySelector('.view').dataset.page,
  name: el.querySelector('h3').textContent,
}))
const current = projects.find((p) => '#' + p.id === location.hash)
if (current) location.replace(current.id + '.html')
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches
let slide = 0
const resize = new ResizeObserver((entries) => {
  for (const { target, contentRect } of entries) {
    const frame = target.querySelector('iframe')
    if (frame) frame.style.transform = 'scale(' + contentRect.width / 1200 + ')'
  }
})
function mount(view) {
  const page = view.dataset.page
  if (view.firstElementChild?.dataset.page === page || !view.offsetWidth) return
  const f = document.createElement('iframe')
  f.tabIndex = -1
  f.title = page + ' preview'
  f.dataset.page = page
  f.setAttribute('inert', '')
  f.setAttribute('aria-hidden', 'true')
  f.src = page + '.html?preview&v=dfdb06dd7a00'
  f.style.transform = 'scale(' + view.offsetWidth / 1200 + ')'
  view.replaceChildren(f)
  resize.observe(view)
}
const nearby = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) mount(target)
      else if (target.childElementCount) {
        resize.unobserve(target)
        target.replaceChildren()
      }
    }
  },
  { rootMargin: '260px 0px' },
)
document.querySelectorAll('.view').forEach((el) => nearby.observe(el))
function move(delta) {
  slide = (slide + delta + 4) % 4
  const { name, id } = projects[slide],
    hero = $('#heroimg')
  hero.dataset.page = id
  mount(hero)
  $('.featured').href = id + '.html'
  $('#feature-link').href = id + '.html'
  $('#feature-link').setAttribute('aria-label', 'Open ' + name)
  $('.featured').setAttribute('aria-label', 'Open featured project ' + name)
  $('#now').textContent = '0' + (slide + 1) + ' / 04   ' + name
  if (!reduced)
    hero.animate(
      [
        { opacity: 0.5, transform: 'rotate(-3deg) scale(.97)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 400 },
    )
}
$('#prev').onclick = () => move(-1)
$('#next').onclick = () => move(1)
const buttons = [...document.querySelectorAll('[data-filter]')]
buttons.forEach(
  (b) =>
    (b.onclick = () => {
      for (const el of buttons) el.setAttribute('aria-pressed', el === b)
      for (const card of cards)
        card.hidden = b.dataset.filter !== 'All' && b.dataset.filter !== card.dataset.type
      $('h2 sup').textContent = cards.filter((c) => !c.hidden).length
    }),
)
