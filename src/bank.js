import { readings, surveys, events, opinions } from './content.js'
import { photos } from './photos.js'

export const parts = ['', '지문 읽기', '사진 묘사', '질문에 답하기', '표 보고 답하기', '의견 제시하기']
const photoPrompt = 'Describe the picture in as much detail as you can.'
const partsByNumber = [0, 1, 1, 2, 2, 3, 3, 3, 4, 4, 4, 5]
const responseTimes = [0, 45, 45, 30, 30, 15, 15, 30, 15, 15, 30, 60]
const interviewTopics = new Map(
  surveys.flatMap(([topic, ...questions]) => questions.map((text) => [text, topic])),
)

// Neighboring photo IDs often show similar settings. Pair a photo from the
// first half of the collection with one from the second half instead.
const split = Math.ceil(photos.length / 2)
const photoOrder = photos
  .slice(0, split)
  .flatMap((photo, i) => (i + split < photos.length ? [photo, photos[i + split]] : [photo]))

function timing(num) {
  const part = partsByNumber[num]
  return {
    num,
    part,
    prep: part === 3 || part === 4 ? 3 : 45,
    resp: responseTimes[num],
    ...(part === 4 && { study: num === 8 ? 45 : 0 }),
  }
}

// Rotate the tie-break order every day. Among equally dated attempts, prefer
// unseen material, then the least recently seen. Count individual questions
// so focused practice and older V4 sessions also influence the next selection.
function chooser(sessions, day, variant) {
  const seen = new Map()
  for (const { questions, startedAt, updated, date } of sessions) {
    const stamp = startedAt || updated || Date.parse(date) || 1
    for (const q of questions) {
      const id = q.photo?.url || q.schedule?.title || interviewTopics.get(q.text) || q.text
      seen.set(id, Math.max(seen.get(id) || 0, stamp))
    }
  }
  return (pool, getID, count = 1) => {
    const offset = ((((day + variant) * count) % pool.length) + pool.length) % pool.length
    const rotated = pool.slice(offset).concat(pool.slice(0, offset))
    const lastSeen = (item) => seen.get(getID(item)) || 0
    return rotated.sort((a, b) => lastSeen(a) - lastSeen(b)).slice(0, count)
  }
}

export function buildSet(dateString, sessions = [], variant = 0) {
  const saved =
    !variant && sessions.find((s) => s.date === dateString && s.mode === 'daily' && s.questions.length === 11)
  if (saved) return structuredClone(saved.questions)
  const day = Date.parse(dateString + 'T00:00:00Z') / 86400000
  const pick = chooser(sessions, day, variant)
  const [survey] = pick(surveys, (s) => s[0])
  const [event] = pick(events, (e) => e.title)
  const { questions, ...schedule } = structuredClone(event)
  schedule.date = new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format((day + 21) * 86400000)
  const intro =
    'Imagine that a research company is conducting a survey about ' +
    survey[0] +
    '. You have agreed to participate in a telephone interview.'
  return [
    ...pick(readings, (t) => t, 2).map((text) => ({ text })),
    ...pick(photoOrder, (p) => p.url, 2).map((photo) => ({ text: photoPrompt, photo: { ...photo } })),
    ...survey.slice(1).map((text, i) => ({ text, ...(i === 0 && { intro }) })),
    ...questions.map((text) => ({ text, schedule })),
    { text: pick(opinions, (t) => t)[0] },
  ].map((q, i) => ({ ...timing(i + 1), ...q }))
}

function requireValid(ok, field) {
  if (!ok) throw new Error(field + ' 형식을 확인해 주세요.')
}

function cleanText(value, field, max = 1500) {
  requireValid(typeof value === 'string' && value.trim() && value.length <= max, field)
  return value.trim()
}

function https(value, field) {
  const text = cleanText(value, field, 2048)
  let url
  try {
    url = new URL(text)
  } catch {
    requireValid(false, field)
  }
  // Check the normalized length too. Percent-encoding can expand a URL that
  // would pass import but fail the same validation during a later restore.
  requireValid(url.protocol === 'https:' && !url.username && !url.password && url.href.length <= 2048, field)
  return url.href
}

function cleanPhoto(photo, field) {
  requireValid(photo?.url, field)
  const local = photos.find((p) => p.url === photo.url)
  if (local) return { ...local }
  const url = https(photo.url, field)
  return {
    url,
    source: photo.source == null ? url : https(photo.source, field),
    credit: photo.credit == null ? '출처' : cleanText(photo.credit, field, 160),
  }
}

function cleanSchedule(s) {
  const field = 'Part 4 일정표'
  requireValid(s && Array.isArray(s.rows) && s.rows.length >= 1 && s.rows.length <= 16, field)
  const cell = (value) => cleanText(value, field, 160)
  const schedule = { title: cell(s.title), date: cell(s.date), place: cell(s.place) }
  const width = s.headers?.length ?? 3
  if (s.headers !== undefined) {
    requireValid(Array.isArray(s.headers) && width >= 2 && width <= 4, field)
    schedule.headers = s.headers.map(cell)
  }
  schedule.rows = s.rows.map((row) => {
    requireValid(Array.isArray(row) && row.length === width, field)
    return row.map(cell)
  })
  if (s.note != null) schedule.note = cleanText(s.note, field, 600)
  else {
    requireValid(Number.isFinite(s.fee) && s.fee >= 0, field + ' 참가비')
    schedule.fee = s.fee
  }
  return schedule
}

// Backups can contain only the questions used in a focused practice session.
// Reconstruct just the fields the exam uses, including server-independent timings.
export function validateQuestions(input) {
  requireValid(Array.isArray(input) && input.length >= 1 && input.length <= 11, '문항 목록')
  let previous = 0
  let schedule
  return input.map((raw, i) => {
    const field = i + 1 + '번째 문항'
    requireValid(raw && typeof raw === 'object', field)
    const num = raw.num === undefined && input.length === 11 ? i + 1 : raw.num
    requireValid(Number.isInteger(num) && num > previous && num <= 11, field + ' 번호')
    previous = num
    const q = timing(num)
    requireValid(raw.part === undefined || raw.part === q.part, field + ' 파트')
    if (q.part === 2) {
      q.photo = cleanPhoto(raw.photo, field + ' 사진')
      q.text = photoPrompt
    } else q.text = cleanText(raw.text, field + ' 지문')
    if (q.num === 5 && raw.intro) q.intro = cleanText(raw.intro, field + ' 상황 설명', 600)
    if (q.part === 4) {
      if (raw.schedule != null || !schedule) {
        const next = cleanSchedule(raw.schedule)
        requireValid(!schedule || JSON.stringify(next) === JSON.stringify(schedule), 'Part 4 공통 일정표')
        schedule = next
      }
      q.schedule = schedule
    }
    return q
  })
}

export function validateSet(input) {
  const list = Array.isArray(input) ? input : input?.questions
  requireValid(list?.length === 11, '총 11문항의 문제 세트')
  const questions = validateQuestions(list)
  requireValid(questions[0].text !== questions[1].text, '서로 다른 Part 1 지문 두 개')
  requireValid(questions[2].photo.url !== questions[3].photo.url, '서로 다른 Part 2 사진 두 장')
  return questions
}
