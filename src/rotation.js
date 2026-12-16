import { readings, surveys, events, opinions } from './content.js'
import { passageGroups } from './passages.js'
import { interviewGroups } from './interviews.js'
import { scheduleGroups } from './schedules.js'
import { opinionGroups } from './opinions.js'
import { photos } from './photos.js'
import { scenes } from './scenes.js'

// Interleave the original V5 material with the new scenarios. A topic has
// one turn regardless of whether it has one prompt or dozens of variants.
function mix(groups, classics) {
  const result = []
  const length = Math.max(groups.length, classics.length)
  for (let i = 0; i < length; i++) {
    if (groups[i]) result.push(groups[i])
    if (classics[i]) result.push(classics[i])
  }
  return result
}
const singles = (items) => items.map((text) => ({ items: [text] }))
const passages = mix(passageGroups, singles(readings))
const prompts = mix(opinionGroups, singles(opinions))
const interviews = mix(
  interviewGroups,
  surveys.map(([topic, ...items]) => ({ topic, items: [items] })),
)
const legacyDate = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', dateStyle: 'long' })
const schedules = mix(
  scheduleGroups.map((g) => ({ ...g, title: g.make(0, 0).title })),
  events.map((event) => ({
    title: event.title,
    size: 1,
    make: (_, day) => ({ ...event, date: legacyDate.format((day + 21) * 86400000) }),
  })),
)
const pictures = photos.map((photo, i) => ({ photo, ...scenes[i] }))
const total = (groups) => groups.reduce((n, g) => n + (g.size ?? g.items.length), 0)
export const bankCounts = {
  passages: total(passages),
  photos: photos.length,
  interviews: total(interviews),
  interviewTopics: interviews.length,
  schedules: total(schedules),
  scheduleTopics: schedules.length,
  opinions: total(prompts),
}

// Resolve past attempts by their actual content. V4/V5 backups and imported
// questions have no generator IDs. A single focused item still counts.
const topicOf = new Map()
for (const group of [...passages, ...prompts, ...interviews]) {
  for (const text of group.items.flat()) topicOf.set(text, group)
}
const pairKey = (a, b) => [a, b].sort().join('\n')
export const tableKey = (s) => JSON.stringify([s.title, s.place, s.headers, s.rows, s.note ?? s.fee])
const tripleKey = (lines) => JSON.stringify(lines)
function usage(sessions) {
  const seen = new Map()
  for (const { questions, startedAt, updated, date } of sessions) {
    const stamp = startedAt || updated || Date.parse(date) || 1
    const mark = (key) => seen.set(key, Math.max(seen.get(key) || 0, stamp))
    const interview = []
    const images = []
    let table
    for (const q of questions) {
      if (q.photo) {
        mark(q.photo.url)
        images.push(q.photo.url)
        continue
      }
      mark(q.text)
      if (topicOf.has(q.text)) mark(topicOf.get(q.text))
      if (q.part === 3) interview.push(q.text)
      if (q.schedule && !table) {
        table = q.schedule
        mark(table.title)
        mark(tableKey(table))
      }
    }
    if (interview.length === 3) mark(tripleKey(interview))
    if (images.length === 2) mark(pairKey(...images))
  }
  return (key) => seen.get(key) || 0
}

// Stable tie breaks make the exam reproducible for a given date and history.
// Old variants are used only after all topics run out of unseen material.
function rotate(pool, offset) {
  const i = ((offset % pool.length) + pool.length) % pool.length
  return pool.slice(i).concat(pool.slice(0, i))
}
function order(pool, offset, age) {
  return rotate(pool, offset).sort((a, b) => age(a) - age(b))
}

function chooseText(groups, last, seed, count) {
  const result = []
  const repeats = []
  for (const group of order(groups, seed * count, last)) {
    // Adjacent authored versions within a passage group change almost all
    // the sections. Keep their order until the group has been exhausted.
    const items = rotate(group.items, Math.floor((seed * count) / groups.length))
    const fresh = items.find((text) => !last(text))
    if (fresh) result.push(fresh)
    else repeats.push(order(group.items, 0, last)[0])
    if (result.length === count) break
  }
  return result.concat(repeats.sort((a, b) => last(a) - last(b))).slice(0, count)
}

function chooseInterview(last, seed) {
  let fallback
  for (const group of order(interviews, seed, last)) {
    // Avoid reusing even one of the three lines before attempting a remix.
    const items = rotate(group.items, Math.floor(seed / interviews.length))
    const selected = items.find((lines) => lines.every((text) => !last(text)))
    if (selected) return { topic: group.topic, lines: selected }
    if (fallback?.stamp === 0) continue
    for (const lines of items) {
      const stamp = last(tripleKey(lines))
      const recent = Math.max(...lines.map(last))
      if (!fallback || stamp < fallback.stamp || (stamp === fallback.stamp && recent < fallback.recent))
        fallback = { topic: group.topic, lines, stamp, recent }
    }
  }
  return fallback
}

function chooseSchedule(last, seed, day) {
  let fallback
  for (const group of order(schedules, seed, (g) => last(g.title))) {
    let best
    for (let i = 0; i < group.size; i++) {
      const table = group.make((((seed + i) % group.size) + group.size) % group.size, day)
      const stamp = last(tableKey(table))
      if (stamp) {
        if (!fallback || stamp < fallback.stamp) fallback = { table, stamp }
        continue
      }
      const recent = Math.max(...table.questions.map(last))
      if (!recent) return table
      if (!best || recent < best.recent) best = { table, recent }
    }
    if (best) return best.table
  }
  return fallback.table
}

function choosePhotos(last, seed) {
  const age = (p) => last(p.photo.url)
  // Shift parity after each cycle so every image can lead a paper, even on
  // devices where storage is unavailable and no attempt history survives.
  const offset = 2 * seed + Math.floor((2 * seed) / pictures.length)
  const [first, ...rest] = order(pictures, offset, age)
  // Exhaust unseen photos first. Once the collection has cycled, allow a
  // small window among the oldest images so pairs don't stay fixed forever.
  const pool = !age(rest[0]) ? rest.filter((p) => !age(p)) : rest.slice(0, 8)
  const paired = (p) => last(pairKey(first.photo.url, p.photo.url))
  const similarity = (p) => 2 * Number(first.activity === p.activity) + Number(first.setting === p.setting)
  const [second] = pool.sort((a, b) => paired(a) - paired(b) || similarity(a) - similarity(b))
  return [first.photo, second.photo]
}

export function drawMaterials(day, sessions, variant) {
  const last = usage(sessions)
  const seed = day + variant
  return {
    texts: chooseText(passages, last, seed, 2),
    photos: choosePhotos(last, seed),
    interview: chooseInterview(last, seed),
    event: chooseSchedule(last, seed, day),
    opinion: chooseText(prompts, last, seed, 1)[0],
  }
}
