import test from 'node:test'
import assert from 'node:assert/strict'
import { createExam } from '../src/exam.js'
import { testMicrophone } from '../src/media.js'

function replace(t, name, value) {
  const original = Object.getOwnPropertyDescriptor(globalThis, name)
  Object.defineProperty(globalThis, name, { value, configurable: true })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, name, original)
    else delete globalThis[name]
  })
}

function clock(t) {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'] })
  t.mock.method(performance, 'now', () => Date.now())
  return async (ms) => {
    // Jump to the next boundary in one tick to exercise throttled timers.
    t.mock.timers.tick(ms)
    await new Promise((resolve) => setImmediate(resolve))
  }
}

const questions = [
  [1, 45, 45],
  [1, 45, 45],
  [2, 45, 30],
  [2, 45, 30],
  [3, 3, 15],
  [3, 3, 15],
  [3, 3, 30],
  [4, 3, 15, 45],
  [4, 3, 15],
  [4, 3, 30],
  [5, 45, 60],
].map(([part, prep, resp, study], i) => ({
  part,
  prep,
  resp,
  study,
  num: i + 1,
  text: 'Example prompt ' + (i + 1),
  photo: part === 2 ? { url: 'photo.jpg' } : undefined,
}))

function setup(list, options = {}, overrides = {}) {
  const session = { answers: {}, questions: list, complete: false }
  const states = [],
    saves = [],
    finished = [],
    notices = []
  const exam = createExam({
    session,
    options,
    onState: (state) => states.push(state),
    onSave: (value) => saves.push(structuredClone(value)),
    onFinish: (value) => finished.push(value),
    onNotice: (message) => notices.push(message),
    ...overrides,
  })
  return { exam, session, states, saves, finished, notices, state: () => states.at(-1) }
}

test('all 11 questions advance at the exact study, preparation and response deadlines', async (t) => {
  const tick = clock(t)
  replace(
    t,
    'Image',
    class {
      set src(url) {
        this.onload()
      }
    },
  )
  const { exam, state, session, finished, saves } = setup(questions)
  await exam.start()
  for (const q of questions) {
    for (const [phase, duration] of [
      ['study', q.study],
      ['prep', q.prep],
      ['answer', q.resp],
    ]) {
      if (!duration) continue
      assert.equal(state().phase, phase)
      assert.equal(state().remaining, duration)
      assert.equal(state().question.num, q.num)
      await tick(duration * 1000 - 1)
      assert.equal(state().phase, phase)
      assert.equal(state().remaining, 1)
      await tick(1)
    }
    assert.equal(session.answers[q.num].seconds, q.resp)
    assert.equal(session.answers[q.num].status, 'practiced')
  }
  assert.equal(Date.now(), 618000)
  assert.equal(finished.length, 1)
  assert.equal(saves.length, 12)
  assert.equal(saves.at(-1).complete, true)
  await tick(60000)
  assert.equal(finished.length, 1)
})

test('double next skips one question; stop cancels the remaining timer and saves once', async (t) => {
  const tick = clock(t)
  const { exam, state, session, finished, saves } = setup(questions)
  await exam.start()
  await Promise.all([exam.next(), exam.next()])
  assert.equal(state().index, 1)
  assert.equal(session.answers[1].status, 'skipped')
  await tick(45000)
  await tick(10500)
  await exam.stop()
  await tick(90000)
  assert.equal(finished.length, 1)
  assert.equal(saves.length, 3)
  assert.equal(session.complete, false)
  assert.equal(session.answers[2].seconds, 10.5)
})

test('failed photo load waits for retry, then preparation starts automatically', async (t) => {
  const tick = clock(t)
  const requests = []
  replace(
    t,
    'Image',
    class {
      set src(url) {
        requests.push(this)
      }
    },
  )
  const { exam, state } = setup(questions.slice(2, 4))
  await exam.start()
  await tick(15000)
  assert.equal(state().phase, 'photo-error')
  exam.retryPhoto()
  requests[1].onload()
  await tick(0)
  assert.equal(state().phase, 'prep')
  await exam.next()
  requests[2].onerror()
  await tick(0)
  exam.continueWithoutPhoto()
  assert.equal(state().phase, 'prep')
  await exam.stop()
})

test('Part 1 speaks only directions; Part 4 allows study time, then reads Q10 twice', async (t) => {
  const tick = clock(t)
  const spoken = []
  replace(
    t,
    'SpeechSynthesisUtterance',
    class {
      constructor(text) {
        this.text = text
      }
    },
  )
  replace(t, 'speechSynthesis', {
    speak(line) {
      spoken.push(line.text)
      line.onend()
    },
  })
  const { exam, state } = setup(
    [questions[0], questions[7], questions[9]].map((q) => ({ ...q, modelAnswer: 'Private model answer.' })),
    { voice: true },
  )
  await exam.start()
  assert.match(spoken[0], /Read the text/)
  assert.doesNotMatch(spoken[0], /Example prompt/)
  await exam.next()
  await tick(0)
  assert.equal(state().phase, 'study')
  assert.ok(!spoken.some((line) => line.includes(questions[7].text)))
  await tick(45000)
  assert.equal(state().phase, 'prep')
  assert.ok(spoken.at(-1).includes(questions[7].text))
  await exam.next()
  await tick(0)
  assert.equal(spoken.filter((line) => line.includes(questions[9].text)).length, 2)
  assert.ok(spoken.every((line) => !line.includes('Private model answer')))
  await exam.stop()
})

function fakeMic(t) {
  const track = {
    stop() {
      this.stopped = true
    },
  }
  const stream = { getTracks: () => [track], getAudioTracks: () => [track] }
  replace(t, 'navigator', { mediaDevices: { getUserMedia: async () => stream } })
  const recorders = [],
    recognizers = []
  replace(
    t,
    'MediaRecorder',
    class {
      mimeType = 'audio/webm'
      start() {
        this.state = 'recording'
        recorders.push(this)
      }
      chunk(text) {
        this.ondataavailable({ data: new Blob([text]) })
      }
      stop() {
        this.state = 'inactive'
        setTimeout(() => {
          this.chunk('final')
          this.onstop()
        }, 50)
      }
    },
  )
  replace(
    t,
    'SpeechRecognition',
    class {
      start(audio) {
        this.audio = audio
        recognizers.push(this)
      }
      result(text, final) {
        this.onresult({ results: [{ 0: { transcript: text }, isFinal: final }] })
      }
      stop() {
        this.onend()
      }
    },
  )
  return { track, recorders, recognizers }
}

test('permission denial rejects start before saving an empty attempt', async (t) => {
  fakeMic(t)
  navigator.mediaDevices.getUserMedia = async () => {
    throw new DOMException('', 'NotAllowedError')
  }
  const { exam, saves, states } = setup(questions, { record: true })
  await assert.rejects(exam.start(), /마이크 권한/)
  assert.equal(saves.length, 0)
  assert.equal(states.length, 0)
})

test('recognizer failure preserves chunks and waits for final recorder data even on error', async (t) => {
  const tick = clock(t)
  const { track, recorders, recognizers } = fakeMic(t)
  const { exam, state, saves, session, finished } = setup(questions, { record: true, transcribe: true })
  await exam.start()
  await tick(45000)
  assert.equal(state().recording, true)
  assert.equal(recognizers[0].audio, track)
  recognizers[0].onerror({ error: 'network' })
  recognizers[0].onend()
  await tick(5000)
  recorders[0].chunk('first-')
  await tick(0)
  assert.equal(await saves.at(-1).answers[1].blob.text(), 'first-')
  recorders[0].onerror()
  const closing = exam.stop()
  await tick(49)
  assert.equal(finished.length, 0)
  await tick(1)
  await closing
  const answer = session.answers[1]
  assert.equal(answer.transcriptStatus, 'network')
  assert.equal(answer.recordingStatus, 'partial')
  assert.equal(await answer.blob.text(), 'first-final')
  assert.equal(track.stopped, true)
})

test('final recognition after stop replaces draft and cannot leak into the next question', async (t) => {
  const tick = clock(t)
  const { recognizers } = fakeMic(t)
  const { exam, session, state } = setup(questions.slice(4, 6), { record: true, transcribe: true })
  await exam.start()
  await tick(3000)
  const first = recognizers[0]
  first.result('I think', false)
  first.stop = () =>
    setTimeout(() => {
      first.result('I think so.', true)
      first.onend()
    }, 100)
  await tick(15000)
  await tick(100)
  assert.equal(session.answers[5].transcript, 'I think so.')
  assert.equal(session.answers[5].transcriptStatus, 'ok')
  assert.equal(state().question.num, 6)
  await tick(3000)
  first.result('stale', true)
  recognizers[1].result('I agree.', false)
  recognizers[1].stop = () => {} // no end event
  const closing = exam.stop()
  await tick(2000)
  await closing
  assert.equal(session.answers[6].transcript, 'I agree.')
  assert.equal(session.answers[6].transcriptStatus, 'partial')
  assert.equal(session.answers[6].recordingStatus, 'ok')
})

test('5s mic and 8s combined tests return audio and release tracks', async (t) => {
  const tick = clock(t)
  const { track, recorders, recognizers } = fakeMic(t)
  for (const transcribe of [false, true]) {
    track.stopped = false
    const pending = testMicrophone({ transcribe })
    await tick(0)
    if (transcribe) recognizers[0].result('A test', true)
    await tick((transcribe ? 8000 : 5000) - 1)
    assert.equal(recorders.at(-1).state, 'recording')
    await tick(1)
    await tick(50)
    const result = await pending
    assert.equal(await result.blob.text(), 'final')
    assert.equal(result.text, transcribe ? 'A test' : '')
    assert.equal(track.stopped, true)
  }
})

test('ignored permission prompt unlocks setup and releases a late stream', async (t) => {
  const tick = clock(t)
  const { track } = fakeMic(t)
  let grant
  navigator.mediaDevices.getUserMedia = () =>
    new Promise((resolve) => {
      grant = resolve
    })
  const { exam, saves } = setup(questions, { record: true })
  const rejection = assert.rejects(exam.start(), /마이크 권한 요청 시간/)
  await tick(45000)
  await rejection
  grant({ getTracks: () => [track] })
  await tick(0)
  assert.equal(track.stopped, true)
  assert.equal(saves.length, 0)
})

test('missing recorder stop event falls back to received chunks; save errors do not erase audio', async (t) => {
  const tick = clock(t)
  const { recorders, track } = fakeMic(t)
  const { exam, session, notices, finished } = setup(
    questions,
    { record: true },
    {
      onSave: async () => {
        throw Error('storage full')
      },
    },
  )
  await exam.start()
  await tick(45000)
  recorders[0].chunk('partial audio')
  recorders[0].stop = () => {
    recorders[0].state = 'inactive'
  }
  const closing = exam.stop()
  await tick(5000)
  await closing
  assert.equal(finished.length, 1)
  assert.equal(await session.answers[1].blob.text(), 'partial audio')
  assert.equal(session.answers[1].recordingStatus, 'partial')
  assert.ok(notices.some((message) => message.includes('저장하지 못했습니다')))
  assert.equal(track.stopped, true)
})
