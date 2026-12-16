import { validateQuestions, validateSet } from './bank.js'
import { crc32 } from './export.js'

// Keep the V3/V4 database name and session keys. Upgrade in place without
// rewriting the existing recordings, even for people with years of history.
const DB_NAME = 'toeic-pro-v2'
const LIBRARY_KEY = 'library'
const emptyLibrary = () => ({ phrases: [], sets: [] })
let opening

export function initDB() {
  if (opening) return opening
  let blocked = false
  const pending = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 2)
    request.onblocked = () => {
      blocked = true
      reject(Error('다른 탭에서 열린 이전 버전의 앱을 닫고 새로고침해 주세요.'))
    }
    request.onerror = () => {
      if (opening === pending) opening = null
      reject(request.error)
    }
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains('sessions')) db.createObjectStore('sessions', { keyPath: 'id' })
      if (!db.objectStoreNames.contains('library')) db.createObjectStore('library')
    }
    request.onsuccess = () => {
      const db = request.result
      if (blocked) {
        if (opening === pending) opening = null
        return db.close()
      }
      db.onversionchange = db.onclose = () => {
        db.close()
        if (opening === pending) opening = null
      }
      resolve(db)
    }
  })
  opening = pending
  // Until the blocking tab closes, reject subsequent writes promptly. A new
  // open() would queue behind the first upgrade and stall the exam indefinitely.
  pending.catch(() => {
    if (!blocked && opening === pending) opening = null
  })
  return pending
}

// A successful request alone does not guarantee that IndexedDB committed
// the recording. Always wait for the enclosing transaction.
async function transact(stores, mode, work) {
  const db = await initDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(stores, mode)
    let result
    tx.oncomplete = () => resolve(result)
    tx.onabort = () => reject(tx.error || Error('학습 기록을 저장하지 못했습니다.'))
    try {
      result = work(tx)
    } catch (error) {
      tx.abort()
      reject(error)
    }
  })
}

export async function saveSession(session) {
  await transact('sessions', 'readwrite', (tx) => tx.objectStore('sessions').put(session))
}

export async function deleteSession(id) {
  await transact('sessions', 'readwrite', (tx) => tx.objectStore('sessions').delete(id))
}

export async function loadAll() {
  const request = await transact('sessions', 'readonly', (tx) => tx.objectStore('sessions').getAll())
  return request.result
}

export async function saveLibrary(library) {
  await transact('library', 'readwrite', (tx) => tx.objectStore('library').put(library, LIBRARY_KEY))
}

export async function loadLibrary() {
  const request = await transact('library', 'readonly', (tx) => tx.objectStore('library').get(LIBRARY_KEY))
  return request.result ?? emptyLibrary()
}

// .tsp v1 = magic (8 bytes) + uint32 LE manifest size + uint32 LE manifest
// CRC-32 + UTF-8 JSON + raw audio in session and numeric question order.
// Store only metadata in JSON; never base64-encode an entire recording library.
const MAGIC = 'TSPACK01'
const HEADER_SIZE = 16
const MAX_MANIFEST = 64 * 1024 * 1024

export async function makeBackup() {
  const snapshot = await transact(['sessions', 'library'], 'readonly', (tx) => ({
    sessions: tx.objectStore('sessions').getAll(),
    library: tx.objectStore('library').get(LIBRARY_KEY),
  }))
  const sessions = snapshot.sessions.result
  const library = snapshot.library.result ?? emptyLibrary()
  const audio = []
  for (const session of sessions) {
    for (const answer of Object.values(session.answers)) {
      const { blob } = answer
      if (!blob) continue
      answer.blob = { size: blob.size, type: blob.type, crc: await crc32(blob) }
      audio.push(blob)
    }
  }
  const manifest = new Blob([JSON.stringify({ sessions, ...library })])
  if (manifest.size > MAX_MANIFEST) throw Error('백업의 텍스트 데이터가 64MB를 초과했습니다.')
  const header = new DataView(new ArrayBuffer(HEADER_SIZE))
  new Uint8Array(header.buffer).set(new TextEncoder().encode(MAGIC))
  header.setUint32(8, manifest.size, true)
  header.setUint32(12, await crc32(manifest), true)
  return new Blob([header, manifest, ...audio], { type: 'application/octet-stream' })
}

function check(condition) {
  if (!condition)
    throw Error('백업 파일이 손상되었거나 지원하지 않는 형식입니다. 원본 .tsp 파일을 선택해 주세요.')
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function timestamp(value) {
  return Number.isSafeInteger(value) && value >= 0 && value <= 8.64e15
}

function validateList(list, parse) {
  check(Array.isArray(list))
  const ids = new Set()
  return list.map((item) => {
    check(isRecord(item) && typeof item.id === 'string' && /^[\w.:-]{1,200}$/.test(item.id))
    check(!ids.has(item.id) && timestamp(item.updated))
    ids.add(item.id)
    return { id: item.id, updated: item.updated, ...parse(item) }
  })
}

function parseAnswer(answer, num) {
  check(isRecord(answer) && answer.num === num)
  const { status, blob, notes, transcript, transcriptStatus, recordingStatus, flagged, seconds } = answer
  check(['skipped', 'practiced', 'recorded'].includes(status))
  check((status === 'recorded') === Boolean(blob))
  check(notes === undefined || typeof notes === 'string')
  check(transcript === undefined || typeof transcript === 'string')
  check(transcriptStatus === undefined || typeof transcriptStatus === 'string')
  check(
    recordingStatus === undefined ||
      ['ok', 'partial', 'failed', 'disabled', 'not-started'].includes(recordingStatus),
  )
  check(flagged === undefined || typeof flagged === 'boolean')
  check(seconds === undefined || (Number.isFinite(seconds) && seconds >= 0))
  return { num, status, blob, notes, transcript, transcriptStatus, recordingStatus, flagged, seconds }
}

function parseSession(s) {
  const { date, complete, mode, title, startedAt } = s
  check(typeof date === 'string' && /^\d{4}-\d\d-\d\d$/.test(date) && Number.isFinite(Date.parse(date)))
  check(new Date(date).toISOString().slice(0, 10) === date)
  check(typeof complete === 'boolean' && isRecord(s.answers))
  check(title === undefined || typeof title === 'string')
  check(startedAt === undefined || timestamp(startedAt))
  check(mode === undefined || ['daily', 'focus', 'retry', 'custom', 'extra'].includes(mode))
  const questions = validateQuestions(s.questions)
  const answers = {}
  for (const [key, answer] of Object.entries(s.answers)) {
    check(questions.some((q) => String(q.num) === key))
    answers[key] = parseAnswer(answer, Number(key))
  }
  return { date, complete, mode, title, startedAt, questions, answers }
}

async function detachedAudio(source) {
  // Chromium can persist a reference to the selected File if we store a slice.
  // Copy the bytes, so moving or deleting the .tsp cannot break playback.
  const parts = []
  const chunkSize = 4 * 1024 * 1024
  for (let pos = 0; pos < source.size; pos += chunkSize) {
    const bytes = await source.slice(pos, pos + chunkSize).arrayBuffer()
    parts.push(new Blob([bytes]))
  }
  return new Blob(parts, { type: source.type })
}

async function readBackup(file) {
  check(file instanceof Blob && file.size >= HEADER_SIZE)
  const header = new DataView(await file.slice(0, HEADER_SIZE).arrayBuffer())
  check(new TextDecoder().decode(new Uint8Array(header.buffer, 0, 8)) === MAGIC)
  const size = header.getUint32(8, true)
  let offset = HEADER_SIZE + size
  check(size <= MAX_MANIFEST && offset <= file.size)
  const manifest = file.slice(HEADER_SIZE, offset)
  check((await crc32(manifest)) === header.getUint32(12, true))
  let data
  try {
    data = JSON.parse(await manifest.text())
  } catch {
    throw Error('백업의 학습 기록을 읽지 못했습니다. 원본 파일을 확인해 주세요.')
  }
  check(isRecord(data))
  const phrases = validateList(data.phrases, ({ text, meaning, part }) => {
    check(typeof text === 'string' && text.trim() && typeof meaning === 'string')
    check(Number.isInteger(part) && part >= 0 && part <= 5)
    return { text, meaning, part }
  })
  const sets = validateList(data.sets, ({ title, questions }) => {
    check(typeof title === 'string' && title.trim())
    return { title, questions: validateSet(questions) }
  })
  const sessions = validateList(data.sessions, parseSession)
  for (const session of sessions) {
    for (const answer of Object.values(session.answers)) {
      if (answer.blob == null) continue
      const { size, type, crc } = answer.blob
      check(
        typeof type === 'string' &&
          (!type || /^(audio\/[\w.+-]+|video\/(mp4|webm))(;[\w., +=";-]+)?$/i.test(type)),
      )
      check(Number.isSafeInteger(size) && size > 0 && size <= file.size - offset)
      const audio = await detachedAudio(file.slice(offset, offset + size, type))
      check((await crc32(audio)) === crc)
      answer.blob = audio
      offset += size
    }
  }
  check(offset === file.size)
  return { sessions, phrases, sets }
}

export async function restoreBackup(file) {
  // Validate all data and checksums before the first write. Read existing IDs
  // in the same transaction as the merge so simultaneous writes cannot be lost.
  const incoming = await readBackup(file)
  return transact(['sessions', 'library'], 'readwrite', (tx) => {
    const sessions = tx.objectStore('sessions')
    const library = tx.objectStore('library')
    const keys = sessions.getAllKeys()
    const current = library.get(LIBRARY_KEY)
    const added = { sessions: 0, phrases: 0, sets: 0 }
    // IDB delivers requests in the order issued, so keys.result is ready here.
    current.onsuccess = () => {
      const sessionIds = new Set(keys.result)
      for (const session of incoming.sessions) {
        if (sessionIds.has(session.id)) continue
        sessions.add(session)
        added.sessions++
      }
      const merged = current.result ?? emptyLibrary()
      for (const name of ['phrases', 'sets']) {
        const ids = new Set(merged[name].map((item) => item.id))
        for (const item of incoming[name]) {
          if (ids.has(item.id)) continue
          merged[name].push(item)
          added[name]++
        }
      }
      if (added.phrases || added.sets) library.put(merged, LIBRARY_KEY)
    }
    return added
  })
}
