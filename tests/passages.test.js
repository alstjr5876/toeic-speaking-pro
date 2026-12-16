import assert from 'node:assert/strict'
import test from 'node:test'
import { events, readings } from '../src/content.js'
import { passageGroups } from '../src/passages.js'
import { eventSamples } from '../src/event-samples.js'

test('Every Part 1 variant is unique and fits the 45-second reading slot', () => {
  const seen = new Set(readings)
  const topics = new Set()
  assert.ok(passageGroups.length >= 36)
  for (const { id, items } of passageGroups) {
    assert.ok(!topics.has(id), id)
    topics.add(id)
    assert.equal(items.length, 32, id)
    for (const passage of items) {
      assert.ok(!seen.has(passage), id + ' duplicates ' + passage)
      seen.add(passage)
      assert.match(passage, /^[A-Z][^{}]*[.!?]$/)
      assert.doesNotMatch(passage, /\s{2}|undefined|null/)
      const words = passage.split(' ').length
      assert.ok(words >= 60 && words <= 77, id + ' has ' + words + ' words')
    }
  }
})

test('Consecutive variants of each reading share at most two complete sentences, including wraparound', () => {
  const sentences = (text) => text.split(/(?<=[.!?]) /)
  for (const { id, items } of passageGroups) {
    let previous = new Set(sentences(items.at(-1)))
    for (const passage of items) {
      const current = sentences(passage)
      assert.ok(current.filter((line) => previous.has(line)).length <= 2, id)
      previous = new Set(current)
    }
  }
})

test('V5 Part 4 samples cover all prompts and quote times and prices from that event', () => {
  assert.equal(eventSamples.length, events.length)
  for (const [i, { title, questions, rows, note }] of events.entries()) {
    const source = [...rows.flat(), note].join(' ')
    const samples = eventSamples[i]
    assert.equal(samples?.length, questions.length, title)
    for (const [index, sample] of samples.entries()) {
      const words = sample.split(' ').length
      assert.ok(words > 0 && words <= (index === 2 ? 55 : 28), title)
      assert.match(sample, /^[A-Z][^{}]*[.!]$/)
      for (const fact of sample.match(/\$\d+|\d+:\d{2} [AP]M/g) ?? []) {
        assert.ok(source.includes(fact), title + ' is missing ' + fact)
      }
    }
  }
})
