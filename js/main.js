const account = 'perfumeish'
const formEndpoint = 'https://formspree.io/f/xzegayoe'
const $ = selector => document.querySelector(selector)
const themePreference = matchMedia('(prefers-color-scheme: dark)')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const state = { theme: null, status: 'loading', repos: [], language: '전체', errors: {} }

try { state.theme = localStorage.getItem('theme') } catch {}
function renderTheme() {
  const theme = state.theme || (themePreference.matches ? 'dark' : 'light')
  document.documentElement.dataset.theme = theme
  $('#theme').setAttribute('aria-pressed', theme === 'dark')
}
$('#theme').addEventListener('click', () => {
  state.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
  try { localStorage.setItem('theme', state.theme) } catch {}
  renderTheme()
})
themePreference.addEventListener('change', renderTheme)
renderTheme()

const menu = $('#menu')
const burger = $('#burger')
function closeMenu() {
  menu.classList.remove('active')
  burger.setAttribute('aria-expanded', 'false')
}
burger.addEventListener('click', () => {
  burger.setAttribute('aria-expanded', menu.classList.toggle('active'))
})
$('header').addEventListener('click', event => {
  if (event.target.closest('a')) closeMenu()
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('active')) {
    closeMenu()
    burger.focus()
  }
})
const links = document.querySelectorAll('nav a')
function renderScroll() {
  $('header').classList.toggle('scrolled', scrollY >= 60)
  $('#top').hidden = scrollY < 300
  const bottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 2
  const current = bottom ? '#contact' : [...links].filter(link =>
    $(link.hash).getBoundingClientRect().top <= 105).pop()?.hash
  links.forEach(link => {
    link.classList.toggle('current', link.hash === current)
    if (link.hash === current) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  })
}
window.addEventListener('scroll', renderScroll, { passive: true })
window.addEventListener('resize', renderScroll)
$('#top').addEventListener('click', () => window.scrollTo(0, 0))
renderScroll()

const observer = new IntersectionObserver(entries => {
  entries.forEach(({target, isIntersecting, intersectionRatio}) => {
    if (isIntersecting && intersectionRatio >= .2) {
      target.classList.remove('pending')
      observer.unobserve(target)
    }
  })
}, {threshold: .2})
document.querySelectorAll('.reveal').forEach(element => {
  element.classList.add('pending')
  observer.observe(element)
})
const title = $('.role').getAttribute('aria-label')
function type(count) {
  $('.role span').textContent = title.slice(0, count)
  if (count < title.length) setTimeout(() => type(count + 1), 66)
}
type(reduced.matches ? title.length : 1)

document.querySelectorAll('.github').forEach(link => {
  link.href = 'https://github.com/' + account
  link.textContent = 'GitHub @' + account + ' ↗'
})
const highlights = new Map([
  ['mini_npu', ['Mini NPU', '3×3 패턴과 두 필터의 곱을 누적해 십자와 X 모양을 구분합니다.', 'chip']],
  ['quiz-game', ['영화 퀴즈', '감독과 배우를 맞히고, 직접 문제를 추가해 최고 점수에 도전하는 콘솔 게임입니다.', 'film']],
  ['development-workctation', ['Docker 워크스테이션', 'Windows에서 NGINX 서버를 띄우고 포트 연결과 데이터 보존을 검증했습니다.', 'stack']],
  ['python-quiz-m2', ['Python 기초 퀴즈', '새로 등록한 문제를 파일에 저장하는 객체 지향 퀴즈 프로그램입니다.']]
])
state.expanded = false
const more = $('#more')
more.addEventListener('click', () => {
  state.expanded = !state.expanded
  renderProjects()
  if (!state.expanded) $('#projects').scrollIntoView()
  else list.querySelectorAll('a')[3]?.focus()
})
const list = $('#repos')
const filters = $('#filters')
function card({name, description, language, stargazers_count}) {
  const article = document.createElement('article')
  article.innerHTML = `<h3><a></a></h3><p></p><span>★ ${Number(stargazers_count)} · <b></b></span>`
  const link = article.querySelector('a')
  link.href = `https://github.com/${account}/${encodeURIComponent(name)}`
  const [title, summary, cover] = highlights.get(name) || []
  if (cover) article.classList.add(cover)
  link.textContent = (title || name) + ' ↗'
  link.setAttribute('aria-label', (title || name) + ' GitHub 저장소')
  article.querySelector('p').textContent = summary || description || 'GitHub에서 코드 보기'
  article.querySelector('b').textContent = language
  return article
}
function renderProjects() {
  const {status, repos, language} = state
  more.hidden = true
  if (status === 'loading') {
    filters.replaceChildren()
    list.textContent = '프로젝트 로딩 중...'
  } else if (status === 'error') {
    list.innerHTML = '<div>프로젝트를 불러올 수 없습니다. <button>다시 시도</button></div>'
    $('#repos button').addEventListener('click', loadProjects)
  } else if (!repos.length) {
    list.textContent = '표시할 프로젝트가 없습니다'
  } else {
    filters.querySelectorAll('button').forEach(button =>
      button.setAttribute('aria-pressed', button.textContent === language))
    const visible = repos.filter(repo => language === '전체' || repo.language === language)
    const compact = language === '전체' && visible.length > 3
    more.hidden = !compact
    more.textContent = state.expanded ? '주요 프로젝트만 보기 ↑' : '저장소 ' + (visible.length - 3) + '개 더 보기 ↓'
    more.setAttribute('aria-expanded', state.expanded)
    list.replaceChildren(...(compact && !state.expanded ? visible.slice(0, 3) : visible).map(card))
  }
}
async function loadProjects() {
  state.status = 'loading'
  renderProjects()
  try {
    const response = await fetch(`https://api.github.com/users/${account}/repos?sort=updated&per_page=100`, {signal: AbortSignal.timeout(12000)})
    if (!response.ok) throw new Error(response.status)
    const data = await response.json()
    state.repos = data.map(repo => ({...repo, language: repo.language || '기타'}))
    const priority = name => highlights.has(name) ? [...highlights.keys()].indexOf(name) : highlights.size
    state.repos.sort((a,b) => priority(a.name) - priority(b.name))
    state.status = 'success'
    if (data.length) {
      const languages = new Set(['전체', ...state.repos.map(repo => repo.language)])
      languages.forEach(language => {
        const button = document.createElement('button')
        button.classList.add('filter')
        button.textContent = language
        button.addEventListener('click', () => {
          state.expanded = false
          state.language = language
          renderProjects()
        })
        filters.append(button)
      })
    }
  } catch {
    state.status = 'error'
  }
  renderProjects()
}
loadProjects()

const form = $('form')
if (!formEndpoint) {
  $('#contactNote').textContent = '미리보기에서는 입력 내용을 확인할 수 있습니다. 이메일은 전송되지 않습니다.'
  form.querySelector('button').textContent = '입력 확인하기 ↗'
}
const fields = [...form.querySelectorAll('[required]')]
const feedback = $('[role=status]')
function validate(field) {
  const {id, value} = field
  let error = ''
  if (!value.trim()) error = '필수 입력 항목입니다.'
  else if (id === 'email' && (field.validity.typeMismatch || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value))) {
    error = '이메일 형식을 확인해 주세요.'
  }
  state.errors[id] = error
  $('#' + id + 'Error').textContent = state.errors[id]
  field.setAttribute('aria-invalid', Boolean(error))
  return !error
}
fields.forEach(field => field.addEventListener('input', () => {
  feedback.textContent = ''
  validate(field)
}))
form.addEventListener('submit', async event => {
  event.preventDefault()
  const invalid = fields.filter(field => !validate(field))
  if (invalid.length) return invalid[0].focus()
  if (!formEndpoint) {
    feedback.textContent = '입력 확인 완료. 미리보기에서는 이메일이 전송되지 않습니다.'
    return
  }
  const submit = form.querySelector('button')
  submit.disabled = true
  fields.forEach(field => field.readOnly = true)
  feedback.textContent = '전송 중…'
  try {
    const response = await fetch(formEndpoint, {
      method: 'POST', body: new FormData(form), headers: {Accept: 'application/json'},
      signal: AbortSignal.timeout(15000)
    })
    if (!response.ok) throw new Error(response.status)
    form.reset()
    feedback.textContent = '메시지를 보냈습니다. 감사합니다!'
  } catch {
    feedback.textContent = '전송을 확인할 수 없습니다. 잠시 후 다시 시도해 주세요.'
  } finally {
    submit.disabled = false
    fields.forEach(field => field.readOnly = false)
  }
})

