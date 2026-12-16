import assert from 'node:assert/strict'
import test from 'node:test'
import { existsSync } from 'node:fs'
import { buildSet, validateQuestions, validateSet } from '../src/bank.js'
import { readings, surveys, events, opinions } from '../src/content.js'
import { photos } from '../src/photos.js'
import { interviewGroups } from '../src/interviews.js'
import { bankCounts, tableKey } from '../src/rotation.js'

const date = '2026-04-02'
const dateAt = (i) => new Date(Date.parse(date) + i * 86400000).toISOString().slice(0, 10)

test('Each built-in set respects the 11-question format, timings and import schema', () => {
  const collected = new Set()
  for (let i = 0; i < 365; i++) {
    const set = buildSet(dateAt(i))
    assert.deepEqual(
      set.map((q) => q.num),
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    )
    assert.deepEqual(
      set.map((q) => q.part),
      [1, 1, 2, 2, 3, 3, 3, 4, 4, 4, 5],
    )
    assert.deepEqual(
      set.map((q) => q.prep),
      [45, 45, 45, 45, 3, 3, 3, 3, 3, 3, 45],
    )
    assert.deepEqual(
      set.map((q) => q.resp),
      [45, 45, 30, 30, 15, 15, 30, 15, 15, 30, 60],
    )
    assert.deepEqual(
      set.filter((q) => q.study).map((q) => [q.num, q.study]),
      [[8, 45]],
    )
    assert.equal(set[7].schedule, set[8].schedule)
    assert.equal(set[8].schedule, set[9].schedule)
    assert.ok(set[4].intro)
    assert.deepEqual(validateSet(JSON.parse(JSON.stringify(set))), set)
    for (const q of set) collected.add(q.photo?.url ?? q.schedule?.title ?? q.text)
  }
  for (const original of [
    ...readings,
    ...photos.map((p) => p.url),
    ...surveys.flatMap((s) => s.slice(1)),
    ...events.map((e) => e.title),
    ...opinions,
  ])
    assert.ok(collected.has(original), 'Original V5 material dropped: ' + original)
  assert.ok(events.every((e) => e.questions.length === 3 && e.rows.length >= 4))
  assert.ok(photos.every((p) => p.credit && p.source && existsSync(new URL('../' + p.url, import.meta.url))))
})

test('All 65 Part 1 passages have 60–77 words for a 45-second reading', () => {
  assert.equal(readings.length, 65)
  for (const [i, text] of readings.entries()) {
    const count = text.trim().split(/\s+/).length
    assert.ok(count >= 60 && count <= 77, 'Passage ' + (i + 1) + ' has ' + count + ' words')
  }
})

test('A month of daily exams has no repeats even across a calendar boundary', () => {
  const history = []
  const ids = new Set()
  for (let i = 0; i < 32; i++) {
    const date = dateAt(i)
    const questions = buildSet(date, history)
    for (const q of questions) {
      if (q.num === 9 || q.num === 10) continue
      const id = q.photo?.url ?? q.schedule?.title ?? q.text
      assert.ok(!ids.has(id), 'Repeated question: ' + id)
      ids.add(id)
    }
    history.push({ date, mode: 'daily', questions, updated: Date.parse(date) })
  }
})

test('Daily replay is stable, but extra practice and focused history affect new selections', () => {
  const questions = buildSet(date)
  const daily = { date, mode: 'daily', questions }
  assert.deepEqual(buildSet(date), questions)
  assert.deepEqual(buildSet(date, [daily]), questions)
  assert.notDeepEqual(buildSet(date, [daily], 1), questions)
  assert.notDeepEqual(buildSet(date, [], 1), questions)
  const copy = buildSet(date, [daily])
  copy[7].schedule.rows[0][0] = 'Changed'
  assert.notDeepEqual(copy, questions)
  // A single question from each group is enough to mark the group as seen.
  const previous = [{ mode: 'focus', date, questions: [questions[2], questions[5], questions[8]] }]
  const fresh = buildSet(date, previous)
  assert.equal(fresh[0].text, questions[0].text)
  assert.notEqual(fresh[2].photo.url, questions[2].photo.url)
  assert.notEqual(fresh[4].intro, questions[4].intro)
  assert.notEqual(fresh[7].schedule.title, questions[7].schedule.title)
})

test('After exhaustion, the least recently used interview is selected even if records are unsorted', () => {
  const triples = [...surveys.map((s) => s.slice(1)), ...interviewGroups.flatMap((g) => g.items)]
  const history = triples.map((triple, index) => ({
    questions: triple.map((text, i) => ({ num: i + 5, part: 3, text })),
    updated: 1000 + index,
  }))
  const questions = buildSet(date, history.reverse())
  assert.deepEqual(
    questions.slice(4, 7).map((q) => q.text),
    triples[0],
  )
})

test('One year of saved exams rotates actual content without relying on dates or IDs', () => {
  const history = []
  const passages = new Set(),
    interviews = new Set(),
    tables = new Set(),
    opinions = new Set()
  const seenPhoto = new Map(),
    shortQuestions = new Set()
  for (let i = 0; i < 365; i++) {
    const date = dateAt(i)
    const questions = buildSet(date, history)
    for (const q of questions.slice(0, 2)) passages.add(q.text)
    for (const { photo } of questions.slice(2, 4)) {
      if (seenPhoto.has(photo.url)) assert.ok(i - seenPhoto.get(photo.url) >= 28)
      seenPhoto.set(photo.url, i)
    }
    const lines = questions.slice(4, 7).map((q) => q.text)
    lines.forEach((text) => shortQuestions.add(text))
    if (i < 105) assert.equal(shortQuestions.size, (i + 1) * 3)
    interviews.add(JSON.stringify(lines))
    tables.add(tableKey(questions[7].schedule))
    opinions.add(questions[10].text)
    assert.equal(opinions.size, Math.min(i + 1, bankCounts.opinions))
    history.push({ date, mode: 'daily', questions, startedAt: Date.parse(date) })
  }
  assert.equal(passages.size, 730)
  assert.equal(interviews.size, 365)
  assert.equal(tables.size, 365)
  assert.equal(seenPhoto.size, photos.length)
  assert.deepEqual(buildSet(dateAt(365), history), buildSet(dateAt(365), history.reverse()))
})

test('Import normalizes timings, preserves local photo credit and strips extra fields', () => {
  const original = buildSet(date)
  const questions = structuredClone(original)
  questions[0] = { text: questions[0].text, sampleAnswer: 'do not show', resp: 90, prep: 0 }
  questions[2].photo.source = 'javascript:alert(1)'
  questions[2].photo.credit = 'Incorrect'
  delete questions[8].schedule
  delete questions[9].schedule
  assert.deepEqual(validateSet({ title: '내 세트', questions }), original)
  assert.deepEqual(validateQuestions([questions[7], questions[9]]), [original[7], original[9]])
  questions[2].photo = { url: 'https://example.org/picture.webp' }
  assert.equal(validateSet(questions)[2].photo.source, 'https://example.org/picture.webp')
})

test('Reject missing questions, invalid schedules, unexpected local paths and unsafe image links', () => {
  for (const change of [
    (q) => {
      q.length = 10
    },
    (q) => {
      q[0].text = '   '
    },
    (q) => {
      q[1].num = 9
    },
    (q) => {
      q[2].part = 4
    },
    (q) => {
      q[2].photo.url = '../private.jpg'
    },
    (q) => {
      q[2].photo.url = 'http://example.org/image.png'
    },
    (q) => {
      q[2].photo.url = 'https://example.org/' + '가'.repeat(300)
    },
    (q) => {
      q[2].photo = { url: 'https://example.org/img', source: 'javascript:alert(1)' }
    },
    (q) => {
      q[3].photo = q[2].photo
    },
    (q) => {
      q[7].schedule.rows[0].pop()
    },
    (q) => {
      q[9].schedule = { ...q[7].schedule, place: 'Other' }
    },
    (q) => {
      q[10].text = 'a'.repeat(1501)
    },
  ]) {
    const questions = buildSet(date)
    change(questions)
    assert.throws(() => validateSet(questions), /형식/)
  }
  assert.throws(() => validateSet(null))
})
