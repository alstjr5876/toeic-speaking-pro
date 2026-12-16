import { $, $$, copy, icon, iconButton, notify, modal, esc, dayKey, uid } from './ui.js'
import { parts, buildSet } from './bank.js'
import { initDB, loadAll, loadLibrary, saveLibrary, saveSession, deleteSession } from './storage.js'
import { dashboard, partOptions, records, notes, stats, phrases } from './study.js'
import { setup, microphoneDialog } from './exam-view.js'
import { review, stopSample } from './review.js'
import { settings } from './settings.js'

const menu = {
  home: ['홈', 'house'],
  history: ['학습 기록', 'rotate-ccw-clock'],
  notes: ['오답노트', 'book-bookmark'],
  phrases: ['만능문장', 'bookmark'],
  stats: ['학습 통계', 'chart-no-axes-column'],
}
const main = $('#main')
const library = { phrases: [], sets: [] }
let sessions = []
let engine,
  dispose,
  current,
  dbError = ''
let renderedDay
const unsaved = new Set()
const find = (id) => sessions.find((s) => s.id === id)
const theme = () => document.documentElement.dataset.theme
function applyTheme() {
  const dark = theme() === 'dark'
  $('#theme').innerHTML = icon(dark ? 'sun' : 'moon', 21)
  $('#theme').title = $('#theme').ariaLabel = dark ? '라이트 모드' : '다크 모드'
  $('meta[name=theme-color]').content = dark ? '#0c1019' : '#f5f7fa'
}

$('nav').innerHTML = Object.entries(menu)
  .map(
    ([page, [label, glyph]]) =>
      `<button class="bare" data-page="${page}">${icon(glyph, 21)}${label}</button>`,
  )
  .join('')
$('.tools').innerHTML =
  `<button class="secondary" id="mic" aria-label="마이크 테스트">${icon('mic', 17)}<span>마이크 테스트</span></button>
  ${iconButton('sun', '테마 변경', 'id="theme"')}${iconButton('settings', '설정 및 데이터', 'id="settings"')}`
applyTheme()

function storageMessage() {
  return (
    dbError ||
    (unsaved.size ? '브라우저 저장에 실패했어요. 창을 닫기 전에 결과에서 첨삭 자료 ZIP을 내려받으세요.' : '')
  )
}
function warn() {
  $('#storage-warning')?.remove()
  if (storageMessage() && !engine)
    main.insertAdjacentHTML(
      'afterbegin',
      `<p class="warning" id="storage-warning" role="alert">${esc(storageMessage())}</p>`,
    )
}

async function reload() {
  await initDB()
  const [data, items] = await Promise.all([loadAll(), loadLibrary()])
  Object.assign(library, items)
  sessions = [...sessions.filter((s) => unsaved.has(s.id)), ...data.filter((s) => !unsaved.has(s.id))]
  sessions.sort(
    (a, b) => b.date.localeCompare(a.date) || (b.startedAt || b.updated) - (a.startedAt || a.updated),
  )
  dbError = ''
}

async function save(s) {
  if (!find(s.id)) sessions.unshift(s)
  try {
    await saveSession(s)
    unsaved.delete(s.id)
  } catch {
    unsaved.add(s.id)
    if (engine) throw Error('저장 실패')
  }
  warn()
}
async function update(values) {
  const next = { ...library, ...values }
  await saveLibrary(next)
  Object.assign(library, next)
}

function launch(test) {
  stopSample()
  $$('audio').forEach((audio) => audio.pause())
  setup(test, {
    onSave: save,
    storageError: storageMessage(),
    onEnter(active) {
      engine = active
      dispose?.()
      dispose = null
      history.pushState({ page: 'exam' }, '')
    },
    onFinish(s) {
      engine = null
      document.body.classList.remove('testing')
      go({ page: 'review', id: s.id }, true)
    },
  })
}
let variant = 0
function newTest(part, extra = false) {
  const questions = buildSet(dayKey(), sessions, part || extra ? ++variant : 0)
  if (part)
    return launch({
      mode: 'focus',
      title: 'Part ' + part + ' · ' + parts[part],
      questions: questions.filter((q) => q.part === part),
    })
  launch({
    mode: extra ? 'extra' : 'daily',
    title: extra ? '추가 실전 모의고사' : '오늘의 실전 모의고사',
    questions,
  })
}
function retry(s, n) {
  const questions = n ? s.questions.filter((q) => q.num === n) : s.questions
  const title = n ? 'Q' + n + ' · ' + parts[questions[0].part] : s.date + ' 다시 풀기'
  launch({ mode: 'retry', title, questions })
}

function editPhrase(item = {}) {
  stopSample()
  const box = modal(
    item.id ? '문장 수정' : '만능문장 추가',
    `<form class="stack">
    <label>파트<select name="part">${partOptions(item.part)}</select></label>
    <label>영어 문장<textarea required lang="en" name="text" placeholder="One reason is that…">${esc(item.text)}</textarea></label>
    <label>뜻 또는 활용 메모<textarea name="meaning" placeholder="어떤 답변에 쓸 수 있나요?">${esc(item.meaning)}</textarea></label>
    <p class="warning" role="status"></p><button class="primary">저장</button>
  </form>`,
  )
  box.querySelector('form').onsubmit = async (event) => {
    event.preventDefault()
    const form = event.target
    const { part, text, meaning } = Object.fromEntries(new FormData(form))
    if (!text.trim()) {
      form.querySelector('p').textContent = '영어 문장을 입력하세요.'
      return
    }
    const phrase = {
      id: item.id || uid(),
      text: text.trim(),
      meaning: meaning.trim(),
      part: Number(part),
      updated: Date.now(),
    }
    try {
      await update({ phrases: [phrase, ...library.phrases.filter((p) => p.id !== item.id)] })
      box.close()
      if (current.page === 'phrases') render(current)
      notify('만능문장에 저장했어요.')
    } catch {
      form.querySelector('p').textContent = '저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.'
    }
  }
}

function render(state) {
  dispose?.()
  dispose = null
  let { page, id, num } = state
  if (page === 'review' && !find(id)) page = 'history'
  if (!Object.hasOwn(menu, page) && page !== 'review') page = 'home'
  current = { page, id, num }
  renderedDay = dayKey()
  document.title = (menu[page]?.[0] || '답변 복습') + ' · TOEIC SPEAKING PRO V5.1'
  $$('nav button').forEach((b) =>
    b.setAttribute(
      'aria-current',
      b.dataset.page === (page === 'review' ? 'history' : page) ? 'page' : 'false',
    ),
  )
  window.scrollTo(0, 0)
  if (page === 'home') {
    main.innerHTML = dashboard(sessions)
    $('#daily').onclick = () => newTest()
    $('#extra').onclick = () => newTest(null, true)
    $('#bank').onclick = showBank
  } else if (page === 'stats') main.innerHTML = stats(sessions)
  else if (page === 'review') {
    const s = find(id)
    dispose = review(s, { save, retry: () => retry(s), addPhrase: editPhrase, num })
  } else if (page === 'history') {
    main.innerHTML = `<div class="split section-title"><h1>학습 기록</h1><button class="secondary" id="settings-import">${icon('upload', 16)}문제 가져오기</button></div>
      <div class="filters actions"><input type="date" aria-label="날짜 선택" id="date">
        <button class="secondary" id="clear-date">전체 날짜</button></div>
      <div class="card records" id="history"></div>`
    const filter = () => {
      const date = $('#date').value
      $('#history').innerHTML = records(
        sessions.filter((s) => !date || s.date === date),
        true,
      )
    }
    $('#date').onchange = filter
    $('#clear-date').onclick = () => {
      $('#date').value = ''
      filter()
    }
    $('#settings-import').onclick = showBank
    filter()
  } else {
    const isNotes = page === 'notes'
    main.innerHTML = `<div class="split section-title"><h1>${menu[page][0]}</h1>
      ${isNotes ? '' : `<button class="primary" id="add">${icon('plus', 18)}문장 추가</button>`}</div>
      <select id="filter" class="filters" aria-label="파트 선택">${partOptions()}</select>
      <div class="stack" id="items"></div>`
    if (!isNotes) $('#add').onclick = () => editPhrase()
    const filter = () => {
      const part = Number($('#filter').value)
      $('#items').innerHTML = isNotes ? notes(sessions, part) : phrases(library.phrases, part)
    }
    $('#filter').onchange = filter
    filter()
  }
  warn()
}

function go(state, replace = false) {
  history[replace ? 'replaceState' : 'pushState'](state, '')
  render(state)
  main.focus({ preventScroll: true })
}
window.addEventListener('popstate', (e) => {
  if (engine) {
    history.pushState({ page: 'exam' }, '')
    $('#stop').click()
  } else render(e.state || { page: 'home' })
})
window.addEventListener('beforeunload', (e) => {
  if (engine || unsaved.size) {
    e.preventDefault()
    e.returnValue = true
  }
})
window.addEventListener('pagehide', () => {
  engine?.dispose()
})
window.addEventListener('pageshow', (e) => {
  if (e.persisted && engine) location.reload()
})

// A phone can keep the standalone app alive past midnight in Korea.
function refreshDay() {
  if (document.hidden || engine || $('#modal').open) return
  if (['home', 'stats'].includes(current?.page) && renderedDay !== dayKey()) render(current)
}
document.addEventListener('visibilitychange', refreshDay)
setInterval(refreshDay, 60000)

function showBank() {
  openSettings()
  $('#question-bank').scrollIntoView()
}
function openSettings() {
  stopSample()
  settings({
    library,
    update,
    reload: async () => {
      await reload()
      render(current)
    },
    launch,
    unsaved: !!storageMessage(),
  })
}

document.addEventListener('click', async (event) => {
  const button = event.target.closest('button')
  if (!button || engine || button.disabled) return
  const d = button.dataset
  if (button.id === 'theme') {
    document.documentElement.dataset.theme = theme() === 'dark' ? 'light' : 'dark'
    applyTheme()
    try {
      localStorage.setItem('tsp-theme', theme())
    } catch {
      /* session only */
    }
  }
  if (button.id === 'mic') {
    stopSample()
    $$('audio').forEach((audio) => audio.pause())
    microphoneDialog()
  }
  if (button.id === 'settings') openSettings()
  if ('close' in d) $('#modal').close()
  if (d.page) go({ page: d.page })
  if (d.part) newTest(Number(d.part))
  if (d.review) go({ page: 'review', id: d.review, num: Number(d.num) })
  if (d.drill) retry(find(d.drill), Number(d.num))
  if (d.delete && confirm('이 기록의 녹음과 오답노트까지 삭제할까요? 삭제 후에는 복구할 수 없어요.')) {
    try {
      await deleteSession(d.delete)
      unsaved.delete(d.delete)
      sessions = sessions.filter((s) => s.id !== d.delete)
      render(current)
    } catch {
      notify('기록을 삭제하지 못했어요.')
    }
  }
  if (d.copy) copy(library.phrases.find((p) => p.id === d.copy).text)
  if (d.edit) editPhrase(library.phrases.find((p) => p.id === d.edit))
  if (d.remove && confirm('저장한 문장을 삭제할까요?')) {
    try {
      await update({ phrases: library.phrases.filter((p) => p.id !== d.remove) })
      render(current)
    } catch {
      notify('문장을 삭제하지 못했어요.')
    }
  }
})

try {
  await reload()
} catch (error) {
  dbError =
    error.name === 'Error' ? error.message : '저장소를 열 수 없어요. 종료 후 첨삭 자료를 다운로드하세요.'
}
go(history.state || { page: 'home' }, true)
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js', { type: 'module', updateViaCache: 'none' }).catch(() => {
    notify('오프라인 파일을 준비하지 못했어요. 인터넷 연결을 확인하세요.')
  })
}
