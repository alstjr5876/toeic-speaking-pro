// Exercise the same project subdirectory that GitHub Pages serves. All test
// data lives in disposable browser contexts. No real mic or speech API is used.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname } from 'node:path'
import { chromium } from 'playwright'

const prefix = '/toeic-speaking-pro/'
const mime = {
  '.html': 'text/html;charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.webmanifest': 'application/manifest+json',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
}
const server = createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname
  if (path === '/seed') return res.writeHead(200, { 'Content-Type': 'text/html' }).end('<!doctype html>')
  if (path === '/favicon.ico') return res.writeHead(204).end()
  if (!path.startsWith(prefix)) return res.writeHead(404).end()
  const file = path.slice(prefix.length) || 'index.html'
  try {
    const bytes = await readFile(new URL('../' + file, import.meta.url))
    res.writeHead(200, { 'Content-Type': mime[extname(file)] || 'application/octet-stream' }).end(bytes)
  } catch {
    res.writeHead(404).end()
  }
})
const errors = []
function observe(page) {
  page.setDefaultTimeout(8000)
  page.on('pageerror', (error) => errors.push(error.stack))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.location().url + ' ' + m.text())
  })
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.status() + ' ' + response.url())
  })
}

async function checkWidth(page, label) {
  const { viewport, width } = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    width: document.documentElement.scrollWidth,
  }))
  assert.ok(width <= viewport + 1, label + ' overflows ' + viewport + 'px by ' + (width - viewport) + 'px')
}

// Seed V4's actual schema, including a real, playable recording from Chromium's fake input.
async function seedV4(page, url) {
  await page.goto(new URL('/seed', url).href)
  return page.evaluate(async (url) => {
    const { buildSet } = await import(url + 'src/bank.js')
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const recorder = new MediaRecorder(stream)
    const chunks = []
    await new Promise((resolve, reject) => {
      recorder.onerror = reject
      recorder.onstop = resolve
      recorder.ondataavailable = ({ data }) => {
        chunks.push(data)
        if (recorder.state === 'recording') recorder.stop()
      }
      recorder.start(150)
    })
    stream.getTracks().forEach((track) => track.stop())
    const blob = new Blob(chunks, { type: recorder.mimeType })
    const date = '2024-09-28'
    const session = {
      id: date + '_1727481600000',
      date,
      updated: 1727481600000,
      complete: false,
      questions: buildSet(date),
      answers: {
        1: {
          num: 1,
          status: 'recorded',
          blob,
          transcript: 'Legacy text',
          notes: 'V4 학습 메모',
          transcriptStatus: 'ok',
        },
      },
    }
    await new Promise((resolve, reject) => {
      const request = indexedDB.open('toeic-pro-v2', 1)
      request.onupgradeneeded = () => request.result.createObjectStore('sessions', { keyPath: 'id' })
      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        const db = request.result
        const tx = db.transaction('sessions', 'readwrite')
        tx.objectStore('sessions').put(session)
        tx.onabort = () => reject(tx.error)
        tx.oncomplete = () => {
          db.close()
          resolve()
        }
      }
    })
    return blob.size
  }, url)
}

// Read the persisted values directly. Don't infer successful writes from the UI.
async function sessions(page) {
  return page.evaluate(async () => {
    const { loadAll } = await import('./src/storage.js')
    const { crc32 } = await import('./src/export.js')
    const values = []
    for (const s of await loadAll()) {
      const answers = []
      for (const a of Object.values(s.answers)) {
        answers.push({
          num: a.num,
          status: a.status,
          bytes: a.blob?.size || 0,
          text: a.transcript,
          notes: a.notes,
          recognition: a.transcriptStatus,
          crc: a.blob && (await crc32(a.blob)),
        })
      }
      values.push({
        date: s.date,
        mode: s.mode,
        complete: s.complete,
        length: s.questions.length,
        first: s.questions[0].text,
        answers,
      })
    }
    return values
  })
}

async function configure(page, capture) {
  for (const [id, value] of Object.entries({ voice: false, record: capture, transcribe: capture })) {
    const input = page.locator('#' + id)
    await input.setChecked(value)
    assert.equal(await input.isChecked(), value, id)
  }
}

async function downloadFile(page, selector) {
  const [file] = await Promise.all([page.waitForEvent('download'), page.locator(selector).click()])
  return file
}

async function download(page, selector) {
  const file = await downloadFile(page, selector)
  return readFile(await file.path())
}

async function upload(page, selector, file) {
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.locator(selector).click()])
  await chooser.setFiles(file)
}

async function checkBackup(browser, page, url) {
  const original = await sessions(page)
  await page.locator('#settings').click()
  const sample = await download(page, '#sample')
  await upload(page, '#choose-import', {
    name: 'custom.json',
    mimeType: 'application/json',
    buffer: sample,
  })
  await page.locator('#sets [data-set]').waitFor()
  const backup = await downloadFile(page, '#backup')
  await page.locator('#modal [data-close]').click()
  const fresh = await browser.newPage()
  observe(fresh)
  await fresh.goto(url)
  await fresh.locator('#settings').click()
  fresh.once('dialog', (dialog) => dialog.accept())
  await upload(fresh, '#choose-restore', await backup.path())
  await fresh.locator('#backup-msg').filter({ hasText: '복원 완료' }).waitFor()
  await fresh.locator('#sets [data-set]').waitFor()
  // A restored recording must survive removal of the original backup from disk.
  await backup.delete()
  await fresh.reload()
  await fresh.locator('#daily').waitFor()
  assert.deepEqual(await sessions(fresh), original)
  await fresh.locator('nav [data-page="phrases"]').click()
  assert.equal(await fresh.locator('#items .question').innerText(), 'Edited text')
  await fresh.locator('nav [data-page="notes"]').click()
  assert.equal(await fresh.locator('#items .memo').innerText(), '수정된 메모')
  await fresh.locator('#items [data-drill]').click()
  assert.match(await fresh.locator('#modal-title').innerText(), /Q1 /)
  await fresh.locator('#modal [data-close]').click()
  await fresh.locator('nav [data-page="stats"]').click()
  assert.equal(await fresh.locator('.chart b').count(), 7)
  assert.equal(await fresh.locator('.bar[data-part]').count(), 5)
  await fresh.close()
  console.log(
    '✓ Imported JSON, recording checksums, phrases, notes and graphs after restoring in a fresh profile',
  )
}

async function phase(page, num, name, seconds) {
  const selector = '#exam[data-num="' + num + '"][data-phase="' + name + '"]'
  await page.locator(selector).waitFor()
  await checkWidth(page, 'Q' + num + ' ' + name)
  const clock = new Date(seconds * 1000).toISOString().slice(14, 19)
  assert.equal(await page.locator('#clock').innerText(), clock)
  assert.equal(await page.locator('#question').isVisible(), name !== 'study')
  if (num >= 8 && num <= 10) assert.ok(await page.locator('#material table').isVisible())
  if (name === 'study' || (num === 3 && name === 'prep')) {
    await page.setViewportSize({ width: 800, height: 360 })
    await checkWidth(page, 'landscape Q' + num)
    await page.setViewportSize({ width: 360, height: 800 })
  }
  await page.clock.fastForward(seconds * 1000 - 100)
  assert.ok(await page.locator(selector).isVisible(), 'Q' + num + ' ' + name + ' ended early')
  await page.clock.fastForward(100)
}

async function daily(page) {
  await page.locator('#daily').click()
  await checkWidth(page, 'setup')
  await configure(page, false)
  await page.clock.pauseAt(new Date(Date.now() + 60000))
  await page.locator('#start').click()
  const times = [
    [45, 45],
    [45, 45],
    [45, 30],
    [45, 30],
    [3, 15],
    [3, 15],
    [3, 30],
    [3, 15],
    [3, 15],
    [3, 30],
    [45, 60],
  ]
  for (const [i, [prep, answer]] of times.entries()) {
    if (i === 7) await phase(page, 8, 'study', 45)
    await phase(page, i + 1, 'prep', prep)
    if (i === 2 || i === 3) {
      assert.ok(await page.locator('#exam img').evaluate((img) => img.naturalWidth > 0))
    }
    await phase(page, i + 1, 'answer', answer)
  }
  await page.clock.resume()
  await page.locator('#results').waitFor()
  const completed = (await sessions(page)).find((s) => s.mode === 'daily')
  assert.equal(completed.complete, true)
  assert.equal(completed.length, 11)
  assert.deepEqual(
    completed.answers.map((a) => a.num),
    times.map((_, i) => i + 1),
  )
  assert.ok(completed.answers.every((a) => a.status !== 'skipped' && !a.bytes))
  console.log('✓ 11 questions, 23 timed phases, photos, automatic completion')
}

async function mobile(browser, url) {
  const context = await browser.newContext({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 360, height: 800 },
    deviceScaleFactor: 3,
    locale: 'ko-KR',
    timezoneId: 'Asia/Seoul',
    reducedMotion: 'reduce',
    permissions: ['microphone', 'clipboard-read', 'clipboard-write'],
  })
  // Only fake the external recognizer. Audio still uses the browser's native MediaRecorder.
  await context.addInitScript(() => {
    window.SpeechRecognition = class {
      start() {
        queueMicrotask(() => {
          this.onerror({ error: 'network' })
          this.onend()
        })
      }
    }
  })
  const page = await context.newPage()
  observe(page)
  await page.clock.install()
  const bytes = await seedV4(page, url)
  assert.ok(bytes > 0)
  await page.goto(url)
  await page.locator('#daily').waitFor()
  const theme = () => page.evaluate(() => document.documentElement.dataset.theme)
  const original = await theme()
  await page.locator('#theme').click()
  const changed = await theme()
  assert.notEqual(changed, original)
  await page.reload()
  await page.locator('#daily').waitFor()
  assert.equal(await theme(), changed)
  await checkWidth(page, 'mobile home')
  await page.locator('nav [data-page="history"]:visible').first().click()
  await checkWidth(page, 'history')
  await page.locator('#history [data-review]').first().click()
  await page.locator('#results').waitFor()
  await checkWidth(page, 'review')
  const transcript = page.locator('#results [data-transcript="1"]')
  const notes = page.locator('#results [data-notes="1"]')
  assert.equal(await transcript.inputValue(), 'Legacy text')
  assert.equal(await notes.inputValue(), 'V4 학습 메모')
  await transcript.fill('Edited text')
  await notes.fill('수정된 메모')
  await notes.blur()
  await page.locator('#results [data-flag="1"]').check()
  await page.locator('#results [data-phrase="1"]').click()
  assert.equal(await page.locator('#modal [name="text"]').inputValue(), 'Edited text')
  await page.locator('#modal form button').click()
  await page.locator('#modal').waitFor({ state: 'hidden' })
  await page.locator('#copy-answers').click()
  const plain = await page.evaluate(() => navigator.clipboard.readText())
  assert.match(plain, /Edited text/)
  assert.match(plain, /Q11 \/ Part 5/)
  await page.locator('#copy-prompt').click()
  const prompt = await page.evaluate(() => navigator.clipboard.readText())
  assert.ok(prompt.length > plain.length && prompt.includes('수정된 메모'))
  assert.equal((await download(page, '#text-file')).toString('utf8'), prompt)
  await page.locator('#retry-exam').click()
  await configure(page, true)
  await page.evaluate(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      throw new DOMException('Permission denied', 'NotAllowedError')
    }
  })
  await page.locator('#start').click()
  await page.locator('#start-message').filter({ hasText: '마이크 권한이 차단' }).waitFor()
  assert.equal((await sessions(page)).length, 1)
  await page.evaluate(() => {
    delete navigator.mediaDevices.getUserMedia
  })
  await page.locator('#start').click()
  await page.locator('#exam[data-phase="prep"]').waitFor()
  await page.clock.fastForward(45000)
  await page.locator('#exam[data-phase="answer"]').waitFor()
  // Wait for native audio frames, which are independent of the simulated JS clock.
  await page.waitForTimeout(750)
  page.once('dialog', (dialog) => dialog.accept())
  await page.locator('#stop').click()
  await page.locator('#results audio').first().waitFor()
  await page
    .locator('#results audio')
    .first()
    .evaluate(async (audio) => {
      await audio.play()
      audio.pause()
    })
  const stored = await sessions(page)
  const old = stored.find((s) => s.date === '2024-09-28')
  const retry = stored.find((s) => s.mode === 'retry')
  assert.equal(stored.length, 2)
  assert.equal(old.answers[0].bytes, bytes)
  assert.equal(old.answers[0].text, 'Edited text')
  assert.equal(old.answers[0].notes, '수정된 메모')
  assert.equal(retry.first, old.first)
  assert.equal(retry.complete, false)
  assert.ok(retry.answers[0].bytes > 0)
  assert.equal(retry.answers[0].recognition, 'network')
  const zip = await download(page, '#export')
  assert.equal(zip.readUInt32LE(0), 0x04034b50)
  for (const name of ['questions_and_notes.txt', 'Q1.webm', 'Q3.webp', 'Q4.webp']) {
    assert.ok(zip.includes(name), 'Missing ZIP entry ' + name)
  }
  console.log(
    '✓ V4 migration, edits and theme, mic denial, retake, interrupted recording, recognition failure, ZIP',
  )
  await page.locator('#results [data-page="home"]').click()
  await daily(page)
  await page.locator('#results [data-page="home"]').click()
  await checkBackup(browser, page, url)

  await page.waitForFunction(() => navigator.serviceWorker.controller?.state === 'activated')
  await context.setOffline(true)
  await page.reload()
  await page.locator('#daily').waitFor()
  assert.ok(await page.evaluate(() => navigator.serviceWorker.controller !== null))
  await page.evaluate(async () => {
    const { photos } = await import('./src/photos.js')
    const image = new Image()
    image.src = photos[0].url
    await image.decode()
  })
  await page.locator('nav [data-page="history"]:visible').first().click()
  await page.locator('#history [data-review]').first().waitFor()
  assert.equal((await sessions(page)).length, 3)
  console.log('✓ Service worker and history after offline reload under project subpath')
  await context.close()
}

async function desktop(browser, url) {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  observe(page)
  await page.goto(url)
  await page.locator('#daily').waitFor()
  await page.evaluate(() => document.fonts.ready)
  const widths = [1440, 1200, 1024, 961, 900, 871, 820, 791, 768, 621, 600, 412, 360, 320]
  for (const width of widths) {
    await page.setViewportSize({ width, height: 850 })
    await checkWidth(page, 'home')
    const covered = await page.evaluate(() =>
      [...document.querySelectorAll('header button, #daily, #extra')]
        .filter((button) => {
          const { x, y, width, height } = button.getBoundingClientRect()
          return !button.contains(document.elementFromPoint(x + width / 2, y + height / 2))
        })
        .map((button) => button.id || button.innerText),
    )
    assert.deepEqual(covered, [], 'Controls obscured at ' + width + 'px: ' + covered)
  }
  console.log('✓ Responsive widths ' + widths.join(', '))
  await page.close()
}

// Use a real MediaRecorder with a virtual microphone. Simulated speech events
// let us assert the late final text, including at the boundary between questions.
async function simultaneous(browser, url) {
  const page = await browser.newPage({ permissions: ['microphone'], viewport: { width: 360, height: 780 } })
  observe(page)
  await page.clock.install()
  await page.addInitScript(() => {
    let count = 0
    window.spoken = []
    window.speechSynthesis.speak = (utterance) => {
      window.spoken.push(utterance.text)
      queueMicrotask(() => utterance.onend?.())
    }
    window.SpeechRecognition = class {
      start(track) {
        if (track?.readyState !== 'live') throw Error('missing track')
        this.num = ++count
        this.onresult({ results: [{ 0: { transcript: 'draft' }, isFinal: false }] })
      }
      stop() {
        queueMicrotask(() => {
          this.onresult({ results: [{ 0: { transcript: 'Answer ' + this.num }, isFinal: true }] })
          this.onend()
        })
      }
    }
  })
  await page.goto(url)
  await page.click('#mic')
  await page.click('#speakerTest')
  await page.locator('#mic-message').filter({ hasText: '재생이 끝났어요' }).waitFor()
  await page.click('[data-close]')
  await page.click('#daily')
  await page.check('#record')
  await page.check('#transcribe')
  await page.check('#voice')
  await page.clock.pauseAt(new Date(Date.now() + 60000))
  await page.click('#start')
  for (let n = 1; n <= 11; n++) {
    if (n === 8) await phase(page, n, 'study', 45)
    const short = n >= 5 && n <= 10
    await phase(page, n, 'prep', short ? 3 : 45)
    await page.locator('#exam[data-phase=answer] #rec').filter({ hasText: 'REC' }).waitFor()
    await page.waitForTimeout(420)
    await phase(page, n, 'answer', [45, 45, 30, 30, 15, 15, 30, 15, 15, 30, 60][n - 1])
  }
  await page.clock.resume()
  await page.locator('#results').waitFor()
  const [finished] = await sessions(page)
  assert.equal(finished.answers.length, 11)
  for (const answer of finished.answers) {
    assert.equal(answer.text, 'Answer ' + answer.num)
    assert.equal(answer.recognition, 'ok')
    assert.ok(answer.bytes > 0)
  }
  const lines = await page.evaluate(() => window.spoken)
  const tenth = lines.findIndex((text) => text.startsWith('Question 10. '))
  assert.ok(tenth > 0)
  assert.equal(lines[tenth].slice('Question 10. '.length), lines[tenth + 1])
  assert.ok(!lines.some((text) => text.includes(finished.first)))
  await page.reload()
  const players = page.locator('#results audio')
  await players.first().waitFor()
  assert.equal(await players.count(), 11)
  for (const player of await players.all()) {
    await player.evaluate(async (el) => {
      await el.play()
      el.pause()
    })
  }
  console.log('✓ Simulated speech and 11 native recordings play after reload, Q10 spoken twice')
  await page.close()
}

let browser
try {
  await new Promise((resolve, reject) => {
    server.on('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  const url = 'http://127.0.0.1:' + server.address().port + prefix
  browser = await chromium.launch({
    executablePath:
      process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
    args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
  })
  await desktop(browser, url)
  await mobile(browser, url)
  await simultaneous(browser, url)
  assert.deepEqual(errors, [])
  console.log('✓ No browser errors or HTTP failures')
} catch (error) {
  for (const context of browser?.contexts() || []) {
    for (const page of context.pages()) {
      console.error(page.url(), (await page.locator('body').innerText()).slice(0, 750))
    }
  }
  if (errors.length) console.error(errors)
  throw error
} finally {
  await browser?.close()
  server.close()
}
