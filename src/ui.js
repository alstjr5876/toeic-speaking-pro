export const $ = (selector) => document.querySelector(selector)
export const $$ = (selector) => [...document.querySelectorAll(selector)]
export function esc(value = '') {
  return String(value).replace(
    /[&<>"']/g,
    (ch) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[ch],
  )
}
export function icon(name, size = 20) {
  return `<svg width="${size}" height="${size}" class="icon" aria-hidden="true"><use href="./assets/icons.svg#${name}"/></svg>`
}
export const iconButton = (name, label, attrs = '') =>
  `<button type="button" class="bare icon-btn" title="${label}" aria-label="${label}" ${attrs}>${icon(name, 21)}</button>`

export const partIcons = ['', 'book-open', 'image', 'messages-square', 'calendar-range', 'mic']
export const ranges = ['', 'Q1–2', 'Q3–4', 'Q5–7', 'Q8–10', 'Q11']
export function partBadge(part) {
  return `<span class="badge p${part}">${icon(partIcons[part] || 'audio-lines', 23)}</span>`
}
export const dayKey = (now = new Date()) =>
  new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Seoul',
    dateStyle: 'short',
  }).format(now)
export const shiftDay = (day, n) => new Date(Date.parse(day) + n * 86400000).toISOString().slice(0, 10)
export const dateLabel = (day) =>
  new Intl.DateTimeFormat('ko-KR', {
    dateStyle: 'full',
    timeZone: 'Asia/Seoul',
  }).format(new Date(day))
export const fmt = (seconds) =>
  [Math.floor(seconds / 60), seconds % 60].map((n) => String(n).padStart(2, '0')).join(':')
export const responded = (s) => Object.values(s.answers).filter((a) => a.status && a.status !== 'skipped')
export const uid = () => crypto.randomUUID?.() || Date.now() + '-' + Math.random().toString(36).slice(2)
export const sessionTitle = (s) => s.title || '실전 모의고사'

let toastTimer
export function notify(message) {
  const box = $('#toast')
  box.textContent = message
  box.hidden = false
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    box.hidden = true
  }, 3600)
}

export function modal(title, html) {
  const box = $('#modal')
  box.innerHTML = `<div class="split"><h2 id="modal-title">${esc(title)}</h2>${iconButton('x', '닫기', 'data-close')}</div>${html}`
  if (!box.open) box.showModal()
  box.scrollTop = 0
  return box
}
export const empty = (glyph, title, body) => `<div class="empty">
  ${icon(glyph, 30)}<div><strong>${title}</strong><p>${body}</p></div></div>`
export async function copy(text) {
  try {
    await navigator.clipboard.writeText(text)
    notify('클립보드에 복사했어요.')
  } catch {
    modal(
      '직접 복사하기',
      '<p>복사 권한이 없어 텍스트를 선택했어요. 길게 누른 후 복사하세요.</p><textarea id="fallback" readonly aria-label="복사할 내용"></textarea>',
    )
    $('#fallback').value = text
    $('#fallback').focus()
    $('#fallback').select()
  }
}

export function material(q) {
  if (q.photo) {
    const p = q.photo
    const license =
      p.licenseUrl && /^https:\/\//i.test(p.licenseUrl)
        ? ` · <a href="${esc(p.licenseUrl)}" target="_blank" rel="noopener noreferrer">License</a>`
        : ''
    return `<figure><img src="${esc(p.url)}" alt="Question ${q.num} photograph" referrerpolicy="no-referrer">
      <figcaption><a href="${esc(p.source || p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.credit || 'Photo')}</a>${license}</figcaption></figure>`
  }
  if (q.schedule) {
    const s = q.schedule
    const row = (cells, tag) => '<tr>' + cells.map((v) => `<${tag}>${esc(v)}</${tag}>`).join('') + '</tr>'
    return `<section class="schedule" lang="en"><h3>${esc(s.title)}</h3>
      <p>${esc(s.date)} · ${esc(s.place)}</p>
      <table><thead>${row(s.headers || ['Time', 'Session', 'Speaker'], 'th')}</thead>
      <tbody>${s.rows.map((r) => row(r, 'td')).join('')}</tbody></table>
      <b>${esc(s.note || (s.fee != null ? 'Registration fee: $' + s.fee + ' (lunch included)' : ''))}</b></section>`
  }
  return q.intro ? `<p lang="en" class="muted">${esc(q.intro)}</p>` : ''
}
