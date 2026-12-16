import 'fake-indexeddb/auto'
import assert from 'node:assert/strict'
import test from 'node:test'
import { buildSet } from '../src/bank.js'
import {
  deleteSession,
  initDB,
  loadAll,
  loadLibrary,
  makeBackup,
  restoreBackup,
  saveLibrary,
  saveSession,
} from '../src/storage.js'
import { crc32, extension, reviewText, reviewZip } from '../src/export.js'

const date = '2025-11-14'
const updated = Date.parse(date)
const questions = buildSet(date)
const legacy = {
  id: date + '_' + updated,
  date,
  updated,
  complete: false,
  questions: questions.map((q) => {
    if (q.photo)
      return {
        ...q,
        photo: {
          url: 'https://example.org/' + q.num + '.jpg',
          credit: 'Photo',
          source: 'https://example.org/',
        },
      }
    if (q.schedule)
      return {
        ...q,
        schedule: {
          title: 'Workshop',
          date,
          place: 'City Hall',
          fee: 70,
          rows: [['9 AM', 'Registration', '—']],
        },
      }
    return q
  }),
  answers: {
    1: {
      num: 1,
      status: 'recorded',
      blob: new Blob(['recording'], { type: 'audio/webm;codecs=opus' }),
      notes: '학습 메모',
      transcript: 'Spoken answer.',
      transcriptStatus: 'ok',
    },
    2: { num: 2, status: 'skipped', blob: null, notes: '' },
  },
}
const focus = {
  id: 'focus-1',
  date,
  updated,
  complete: true,
  startedAt: updated,
  mode: 'focus',
  title: '의견 제시하기',
  questions: [{ ...questions.at(-1), modelAnswer: 'An example retained in a focused retry.' }],
  answers: {
    11: {
      num: 11,
      status: 'recorded',
      seconds: 10.5,
      flagged: true,
      notes: '복습',
      recordingStatus: 'partial',
      transcriptStatus: 'network',
      transcript: '',
      blob: new Blob(['last answer'], { type: 'audio/mp4; codecs="mp4a.40.2"' }),
    },
  },
}
const library = {
  phrases: [{ id: 'phrase-1', text: 'I think so.', meaning: '그렇다고 생각해요.', part: 5, updated }],
  sets: [
    {
      id: 'set-1',
      title: '외부 세트',
      questions: questions.map((q) => (q.num === 11 ? focus.questions[0] : q)),
      updated,
    },
  ],
}

function seedV4() {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('toeic-pro-v2', 1)
    open.onupgradeneeded = () => open.result.createObjectStore('sessions', { keyPath: 'id' })
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const tx = open.result.transaction('sessions', 'readwrite')
      tx.objectStore('sessions').put(legacy)
      tx.oncomplete = () => resolve(open.result)
      tx.onabort = () => reject(tx.error)
    }
  })
}

test('IndexedDB upgrade preserves V4 audio and .tsp restores full and focused attempts atomically', async (t) => {
  const v4 = await seedV4()
  await t.test('a V4 tab blocking the upgrade does not stall exam saves', { timeout: 1500 }, async () => {
    try {
      await assert.rejects(initDB(), /다른 탭/)
      await assert.rejects(saveSession(focus), /다른 탭/)
    } finally {
      v4.close()
    }
  })
  // Queue a read-only connection after the in-flight upgrade has settled.
  await new Promise((resolve, reject) => {
    const open = indexedDB.open('toeic-pro-v2')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      open.result.close()
      resolve()
    }
  })
  await initDB()
  const [old] = await loadAll()
  assert.equal(old.answers[1].notes, '학습 메모')
  assert.equal(await old.answers[1].blob.text(), 'recording')
  assert.deepEqual(await loadLibrary(), { phrases: [], sets: [] })
  await saveSession(focus)
  await saveLibrary(library)
  const backup = await makeBackup()
  await deleteSession(focus.id)
  await deleteSession(legacy.id)
  await saveLibrary({ phrases: [], sets: [] })

  await t.test('truncated or corrupted audio and metadata leave both stores untouched', async () => {
    const bytes = new Uint8Array(await backup.arrayBuffer())
    bytes[bytes.length - 1] ^= 1
    await assert.rejects(restoreBackup(new Blob([bytes])), /손상/)
    await assert.rejects(restoreBackup(backup.slice(0, -1)), /손상/)
    await assert.rejects(restoreBackup(new Blob(['{}'])), /손상/)
    bytes[16] ^= 1
    await assert.rejects(restoreBackup(new Blob([bytes])), /손상/)
    assert.deepEqual(await loadAll(), [])
    assert.deepEqual(await loadLibrary(), { phrases: [], sets: [] })
  })

  await t.test('a valid checksum cannot smuggle executable URLs into history', async () => {
    const invalid = structuredClone(legacy)
    invalid.questions[2].photo.source = 'javascript:alert(1)'
    await saveSession(invalid)
    const unsafe = await makeBackup()
    await deleteSession(invalid.id)
    await assert.rejects(restoreBackup(unsafe), /사진/)
    assert.deepEqual(await loadAll(), [])
  })

  await t.test('a library write failure also rolls back session writes', async (t) => {
    t.mock.method(IDBObjectStore.prototype, 'put', function () {
      this.transaction.abort()
    })
    await assert.rejects(restoreBackup(backup))
    assert.deepEqual(await loadAll(), [])
    assert.deepEqual(await loadLibrary(), { phrases: [], sets: [] })
  })

  await t.test(
    'recovery includes binary audio, edited answers, flags, phrases and imported sets',
    async () => {
      assert.deepEqual(await restoreBackup(backup), { sessions: 2, phrases: 1, sets: 1 })
      const [v4, v5] = await loadAll()
      assert.equal(await v4.answers[1].blob.text(), 'recording')
      assert.equal(v4.answers[1].blob.type, 'audio/webm;codecs=opus')
      assert.equal(v4.answers[1].transcript, 'Spoken answer.')
      assert.equal(v4.questions[7].schedule.fee, 70)
      assert.equal(v5.questions[0].num, 11)
      assert.equal(await v5.answers[11].blob.text(), 'last answer')
      assert.equal(v5.answers[11].flagged, true)
      assert.equal(v5.answers[11].transcriptStatus, 'network')
      assert.equal(v5.answers[11].seconds, 10.5)
      assert.deepEqual(await loadLibrary(), library)
    },
  )

  await t.test('repeat restore cannot overwrite later edits or duplicate records', async () => {
    const [v4] = await loadAll()
    v4.answers[1].notes = '새 메모'
    await saveSession(v4)
    const updatedLibrary = await loadLibrary()
    updatedLibrary.phrases[0].text = 'Updated!'
    await saveLibrary(updatedLibrary)
    assert.deepEqual(await restoreBackup(backup), { sessions: 0, phrases: 0, sets: 0 })
    assert.equal((await loadAll())[0].answers[1].notes, '새 메모')
    assert.deepEqual(await loadLibrary(), updatedLibrary)
  })
})

test('plain copy and coaching prompt preserve survey, schedule, answers and empty questions', () => {
  const plain = reviewText(legacy, false)
  assert.doesNotMatch(plain, /첨삭해 주세요/)
  assert.ok(plain.includes(legacy.questions[4].intro))
  assert.ok(plain.includes('Registration fee $70 (lunch included)'))
  assert.ok(plain.includes('Spoken answer.'))
  assert.ok(plain.includes('학습 메모'))
  assert.ok(plain.includes('Q11 / Part 5'))
  assert.match(reviewText(legacy), /첨삭해 주세요/)
  assert.match(reviewText(focus), /부분 녹음/)
  assert.equal(extension(focus.answers[11].blob), 'm4a')
})

test('ZIP has valid checksums, includes local images and credits, never requests external URLs', async (t) => {
  assert.equal(await crc32(new Blob(['123456789'])), 0xcbf43926)
  const calls = t.mock.method(
    globalThis,
    'fetch',
    async () => new Response('image bytes', { headers: { 'content-type': 'image/webp' } }),
  )
  await reviewZip(legacy)
  assert.equal(calls.mock.callCount(), 0)
  const archive = await reviewZip({ ...legacy, questions })
  assert.equal(calls.mock.callCount(), 2)
  assert.equal(archive.type, 'application/zip')
  const bytes = Buffer.from(await archive.arrayBuffer())
  const end = bytes.length - 22
  assert.equal(bytes.readUInt32LE(end), 0x06054b50)
  let cursor = bytes.readUInt32LE(end + 16)
  const files = {}
  while (cursor < end) {
    assert.equal(bytes.readUInt32LE(cursor), 0x02014b50)
    const nameLen = bytes.readUInt16LE(cursor + 28)
    const name = bytes.toString('utf8', cursor + 46, cursor + 46 + nameLen)
    const header = bytes.readUInt32LE(cursor + 42)
    assert.equal(bytes.readUInt32LE(header), 0x04034b50)
    const start = header + 30 + nameLen
    const file = archive.slice(start, start + bytes.readUInt32LE(cursor + 24))
    assert.equal(await crc32(file), bytes.readUInt32LE(cursor + 16))
    files[name] = await file.text()
    cursor += 46 + nameLen
  }
  assert.equal(files['Q1.webm'], 'recording')
  assert.equal(files['Q3.webp'], 'image bytes')
  assert.equal(files['Q4.webp'], 'image bytes')
  assert.ok(files['photo_credits.txt'].includes(questions[2].photo.source))
  assert.ok(files['questions_and_notes.txt'].includes('학습 메모'))
})
