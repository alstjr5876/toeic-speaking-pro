import test from 'node:test'
import assert from 'node:assert/strict'
import { opinions } from '../src/content.js'
import { opinionGroups, opinionTextByKey } from '../src/opinions.js'
import { opinionSamples } from '../src/opinion-samples.js'

test('Q11 topics offer distinct statements, open questions and complete sets of alternatives', () => {
  const seen = new Set(opinions)
  assert.equal(new Set(opinionGroups.map(({ id }) => id)).size, opinionGroups.length)
  for (const { id, items } of opinionGroups) {
    const formats = new Set()
    for (const question of items) {
      assert.ok(!seen.has(question), question)
      seen.add(question)
      const parts = question.split('\n\n')
      assert.equal(parts.pop(), 'Use specific reasons and examples to support your opinion.')
      const [prompt, detail] = parts
      assert.match(prompt, /\?$/)
      if (!detail) formats.add('open')
      else if (prompt.startsWith('Do you agree or disagree')) {
        formats.add('statement')
        assert.match(detail, /\.$/)
      } else {
        formats.add('choices')
        const options = detail.split('\n')
        assert.equal(new Set(options).size, 3, prompt)
        assert.equal(options.length, 3)
        for (const option of options) assert.match(option, /^• [A-Z]/)
      }
    }
    assert.equal(formats.size, 3, id)
  }
})

test('every new Q11 has a distinct one-minute sample keyed by its exact text', () => {
  const questions = opinionGroups.flatMap(({ items }) => items)
  assert.equal(opinionTextByKey.size, questions.length)
  assert.equal(opinionSamples.size, questions.length)
  assert.equal(new Set(opinionSamples.values()).size, questions.length)
  for (const question of questions) {
    const sample = opinionSamples.get(question)
    assert.ok(sample, question)
    const words = sample.split(/\s+/).length
    assert.ok(words >= 80 && words <= 108, question + ' — ' + words)
    assert.match(sample, /^[A-Z].*\.$/)
    assert.doesNotMatch(sample, /undefined|\{.+\}|  /)
    assert.ok(!question.includes(sample))
  }
  const sampleFor = (fragment) => opinionSamples.get(questions.find((q) => q.includes(fragment)))
  assert.match(sampleFor('A hotel needs a receptionist'), /languages.*airline/)
  assert.match(
    sampleFor('Which subject would benefit most from using virtual reality'),
    /architecture.*library/,
  )
  assert.match(sampleFor('A household with several people'), /calendar.*car/)
})
