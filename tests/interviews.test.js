import test from 'node:test'
import assert from 'node:assert/strict'
import { surveys } from '../src/content.js'
import { interviewGroups } from '../src/interviews.js'
import { interviewSamples } from '../src/interview-samples.js'

test('each interview topic rotates four prompts per question before remixing all 64 triples', () => {
  const topics = new Set(surveys.map(([topic]) => topic))
  const prompts = new Set(surveys.flatMap(([, ...questions]) => questions))
  const ids = new Set()
  for (const { id, topic, items } of interviewGroups) {
    assert.ok(!ids.has(id), id)
    ids.add(id)
    assert.ok(!topics.has(topic), topic)
    topics.add(topic)
    assert.equal(items.length, 64, topic)
    assert.equal(new Set(items.map((row) => JSON.stringify(row))).size, 64, topic)
    for (const row of items) assert.equal(row.length, 3)
    for (let i = 0; i < 3; i++) {
      const questions = items.map((row) => row[i])
      assert.equal(new Set(questions).size, 4, topic)
      for (let offset = 0; offset < questions.length; offset += 4) {
        assert.equal(new Set(questions.slice(offset, offset + 4)).size, 4, topic)
      }
      for (const question of questions.slice(0, 4)) {
        assert.ok(!prompts.has(question), question)
        prompts.add(question)
      }
    }
  }
})

test('all new interview prompts resolve to distinct examples sized for their speaking time', () => {
  assert.equal(interviewSamples.size, interviewGroups.length * 12)
  assert.equal(new Set(interviewSamples.values()).size, interviewSamples.size)
  for (const { items } of interviewGroups) {
    for (const row of items) {
      row.forEach((question, i) => {
        const answer = interviewSamples.get(question)
        assert.ok(answer, question)
        assert.match(answer, /[.!?]$/)
        assert.notEqual(answer, question)
        const words = answer.split(/\s+/).length
        const [min, max] = i === 2 ? [42, 58] : [18, 30]
        assert.ok(words >= min && words <= max, question + ' — ' + words)
      })
    }
  }
  assert.match(
    interviewSamples.get('How far in advance would you buy train tickets for a holiday weekend?'),
    /month in advance/,
  )
  assert.match(interviewSamples.get('What kind of pet would you like to have, and why?'), /cat/)
  assert.match(
    interviewSamples.get(
      'A friend wants to mail something fragile. What steps would you recommend to make sure the package arrives in good condition?',
    ),
    /bubble wrap/,
  )
})
