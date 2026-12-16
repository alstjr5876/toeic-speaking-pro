import test from 'node:test'
import assert from 'node:assert/strict'
import { buildSet, validateQuestions, validateSet } from '../src/bank.js'
import { readings, surveys, events, opinions } from '../src/content.js'
import { photos } from '../src/photos.js'
import { scenes } from '../src/scenes.js'
import { interviewGroups } from '../src/interviews.js'
import { opinionGroups } from '../src/opinions.js'
import { scheduleGroups } from '../src/schedules.js'
import { sampleFor } from '../src/models.js'
import { bankCounts } from '../src/rotation.js'
import { exampleSet, generatorPrompt, parseSet } from '../src/generator.js'
import { reviewText } from '../src/export.js'

function check(q, minimum) {
  const answer = sampleFor(q)
  assert.ok(answer && answer.split(/\s+/).length >= minimum, JSON.stringify(q))
  assert.doesNotMatch(answer, /undefined|\{date\}|\[object Object\]/)
  return answer
}

test('Both the V5 archive and the expanded bank have models for every photo, interview and opinion', () => {
  assert.equal(scenes.length, photos.length)
  for (const text of readings) assert.equal(sampleFor({ part: 1, text }), text)
  const descriptions = photos.map((photo) => check({ part: 2, photo }, 40))
  assert.equal(new Set(descriptions).size, photos.length)
  const triples = [...surveys.map((s) => s.slice(1)), ...interviewGroups.flatMap((g) => g.items)]
  assert.equal(triples.length, bankCounts.interviews)
  const answers = new Map()
  for (const triple of triples)
    triple.forEach((text, i) => answers.set(text, check({ part: 3, num: i + 5, text }, i === 2 ? 38 : 14)))
  assert.equal(new Set(answers.values()).size, answers.size)
  const prompts = [...opinions, ...opinionGroups.flatMap((g) => g.items)]
  assert.equal(prompts.length, bankCounts.opinions)
  assert.equal(new Set(prompts.map((text) => check({ part: 5, num: 11, text }, 75))).size, prompts.length)
})

test('Every table resolves after serialization and uses the date on the saved test', () => {
  const originals = events.map((event) => ({ ...event, date: 'May 8, 2026' }))
  const generated = scheduleGroups.flatMap((g) => Array.from({ length: g.size }, (_, i) => g.make(i, 21000)))
  assert.equal(originals.length + generated.length, bankCounts.schedules)
  for (const { questions, samples, ...schedule } of [...originals, ...generated]) {
    const set = validateQuestions(questions.map((text, i) => ({ num: i + 8, text, schedule })))
    set.forEach((q, i) => {
      const answer = check(q, 5)
      if (samples) assert.equal(answer, samples[i].replace('{date}', schedule.date))
    })
  }
  const { questions, samples, ...schedule } = generated[0]
  const q = { part: 4, num: 8, schedule, text: questions[0] }
  assert.equal(sampleFor({ ...q, text: 'Unrelated question' }), undefined)
  assert.equal(sampleFor({ ...q, schedule: { ...schedule, place: 'New venue' } }), undefined)
  assert.equal(sampleFor({ part: 2, photo: { url: 'https://example.org/not-in-bank.jpg' } }), undefined)
  assert.equal(sampleFor({ part: 3, text: 'An unrelated interview question?' }), undefined)
})

test('The test paper has no built-in key and feedback exports only include learner responses', () => {
  const date = '2026-07-22'
  for (let i = 0; i < 100; i++) {
    const questions = buildSet(date, [], i)
    assert.doesNotMatch(JSON.stringify(questions), /"samples"|"modelAnswer"/)
    questions.forEach((q) => check(q, 5))
  }
  const questions = validateSet(exampleSet())
  const session = { date, questions, answers: { 11: { num: 11, transcript: 'The student response.' } } }
  for (const withPrompt of [true, false]) {
    const text = reviewText(session, withPrompt)
    assert.match(text, /The student response/)
    for (const q of questions.slice(2)) assert.ok(!text.includes(sampleFor(q)))
  }
})

test('Prompt, pasted code block and file use the same validated schema with optional model answers', () => {
  const prompt = generatorPrompt()
  const raw = prompt.slice(prompt.indexOf('{'))
  const set = parseSet(raw)
  assert.equal(set.questions.length, 11)
  set.questions.forEach((q) => check(q, 5))
  assert.deepEqual(parseSet('\ufeff```json\n' + raw + '\n``` '), set)
  assert.deepEqual(parseSet(JSON.stringify(set)), set)
  assert.throws(() => parseSet('```json\n{}\n```\nnot JSON'), /JSON/)
  assert.throws(() => parseSet('한'.repeat(700000)), /2MB/)
  for (const bad of [42, {}, '', 'x'.repeat(1501)]) {
    const broken = exampleSet()
    broken.questions[10].modelAnswer = bad
    assert.throws(() => validateSet(broken), /모범답안/)
  }
})
