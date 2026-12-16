import test from 'node:test'
import assert from 'node:assert/strict'
import { events } from '../src/content.js'
import { scheduleGroups } from '../src/schedules.js'

const day = Date.parse('2026-12-31') / 86400000
const programs = ({ size, make }) => Array.from({ length: size }, (_, i) => make(i, day))

test('Part 4 offers distinct five-entry programs and prompt triples independent of the calendar date', () => {
  const titles = new Set(events.map(({ title }) => title))
  const prompts = new Set(events.map(({ questions }) => JSON.stringify(questions)))
  assert.equal(new Set(scheduleGroups.map(({ id }) => id)).size, scheduleGroups.length)
  assert.ok(scheduleGroups.length >= 24)
  for (const group of scheduleGroups) {
    const { title } = group.make(0, day)
    assert.ok(!titles.has(title), title)
    titles.add(title)
    const selections = new Set()
    for (const [i, table] of programs(group).entries()) {
      assert.equal(table.title, title)
      assert.equal(table.headers.length, 3)
      assert.equal(table.rows.length, 5)
      assert.ok(table.rows.every((row) => row.length === table.headers.length && row.every(Boolean)))
      assert.equal(new Set(table.rows.map(([slot]) => slot)).size, 5)
      const subjects = table.rows.map(([, subject]) => subject)
      assert.equal(new Set(subjects).size, 5)
      selections.add(JSON.stringify(subjects.sort()))
      const key = JSON.stringify(table.questions)
      assert.ok(!prompts.has(key), key)
      prompts.add(key)
      const later = group.make(i, day + 1)
      assert.equal(Date.parse(later.date + ' UTC') - Date.parse(table.date + ' UTC'), 86400000)
      assert.deepEqual(later, { ...table, date: later.date })
    }
    assert.equal(selections.size, 72, title)
  }
})

test('Every generated Part 4 answer uses the displayed facts and the correct rows', () => {
  for (const { title, questions, samples, rows, note, place } of scheduleGroups.flatMap(programs)) {
    assert.equal(questions.length, 3, title)
    assert.equal(samples.length, 3, title)
    const source = [...rows.flat(), place, note].join(' ')
    const facts = (text) => text.match(/\$\d+|\b\d+:\d{2} [AP]M|\b[A-H]\d\b|Room \d+/g) ?? []
    const available = new Set(facts(source))
    samples.forEach((sample, i) => {
      assert.match(questions[i], /\?$/)
      assert.equal(sample.includes('{date}'), /\bdate\b/.test(questions[i]), questions[i])
      assert.doesNotMatch(sample.replace('{date}', ''), /[{}]|undefined|null|\s{2}/)
      assert.match(sample, /\.$/)
      const words = sample.split(' ').length
      assert.ok(i === 2 ? words >= 20 && words <= 50 : words >= 8 && words <= 28, sample)
      for (const fact of facts(sample)) assert.ok(available.has(fact), sample + ' — ' + source)
    })

    const lookup = rows.filter(([, name]) => questions[0].includes(name))
    const pair = rows.filter(([, name]) => samples[2].includes(name))
    assert.equal(lookup.length, 1, questions[0])
    assert.equal(pair.length, 2, samples[2])
    assert.ok(!pair.includes(lookup[0]), title)
    // Changes to the middle entry are covered by Q9. Q8 and Q10 must use unaffected rows.
    assert.ok(![...lookup, ...pair].includes(rows[2]), title)
    for (const [slot] of pair) assert.ok(samples[2].includes(slot), samples[2])
  }
})

test('Q9 corrections use the revised facts even when the original listing is still in the table', () => {
  const checks = [
    ['Talk canceled', /still on the schedule/, /canceled/],
    ['Online only', /speak in person/, /online only/],
    ['New arrival', /old itinerary/, /fifteen minutes later/],
    ['New room', /right room/, /has moved/],
    ['Fully booked', /space left/, /fully booked/],
    ['has withdrawn', /still coming/, /withdrawn/],
    ['has moved to booth', /still where/, /instead of/],
    ['New start time', /time changed/, /now begin/],
    ['Performance canceled', /going ahead/, /canceled/],
    ['Rain location', /If it rains/, /you’ll need to go/],
  ]
  const tables = scheduleGroups.flatMap(programs)
  for (const [update, prompt, response] of checks) {
    const matches = tables.filter((t) => t.note.includes(update) && prompt.test(t.questions[1]))
    assert.ok(matches.length > 0, update)
    for (const t of matches) {
      assert.match(t.samples[1], response)
      const revised = t.note.match(
        /(?:New arrival|New room|has moved|New start time|Rain location).*?(\d+:\d{2} [AP]M|Room \d+|[A-H]\d|\w+ Stage)\./,
      )
      if (revised) assert.ok(t.samples[1].includes(revised[1]), t.note)
    }
  }
})
