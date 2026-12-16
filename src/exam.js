import { closeMicrophone, openMicrophone, startCapture } from './media.js'

// Compute every tick against the original deadline. Slow renders and throttled
// browser timers must not add a second to the clock each time a tick is late.
function countdown(seconds, signal, render) {
  return new Promise((resolve) => {
    const deadline = performance.now() + seconds * 1000
    let timer
    function finish() {
      clearTimeout(timer)
      signal.removeEventListener('abort', finish)
      resolve()
    }
    function tick() {
      const left = deadline - performance.now()
      if (left <= 0 || signal.aborted) return finish()
      const remaining = Math.ceil(left / 1000)
      timer = setTimeout(tick, Math.ceil(left - (remaining - 1) * 1000))
      render(remaining)
    }
    signal.addEventListener('abort', finish)
    tick()
  })
}

function loadPhoto(url, signal) {
  return new Promise((resolve) => {
    const image = new Image()
    image.referrerPolicy = 'no-referrer'
    const timeout = setTimeout(fail, 15000)
    function fail() {
      finish(false)
    }
    function finish(ok) {
      clearTimeout(timeout)
      image.onload = image.onerror = null
      signal.removeEventListener('abort', fail)
      resolve(ok)
    }
    signal.addEventListener('abort', fail)
    image.onload = () => finish(true)
    image.onerror = fail
    image.src = url
  })
}

export function speak(text, signal) {
  return new Promise((resolve) => {
    let utterance
    const timeout = setTimeout(cancel, Math.max(8000, text.length * 130))
    function cancel() {
      finish(false)
      try {
        globalThis.speechSynthesis?.cancel()
      } catch {
        /* synthesis unavailable */
      }
    }
    function finish(ok) {
      clearTimeout(timeout)
      signal.removeEventListener('abort', cancel)
      if (utterance) utterance.onend = utterance.onerror = null
      resolve(ok)
    }
    signal.addEventListener('abort', cancel)
    try {
      utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'en-US'
      const voices = speechSynthesis.getVoices?.() || []
      const english = voices.filter((v) => /^en([-_]|$)/i.test(v.lang))
      const local =
        english.find((v) => v.localService && /^en[-_]US$/i.test(v.lang)) ||
        english.find((v) => v.localService)
      if (local) {
        utterance.voice = local
        utterance.lang = local.lang
      }
      utterance.rate = 0.95
      utterance.onend = () => finish(true)
      utterance.onerror = () => finish(false)
      speechSynthesis.speak(utterance)
    } catch {
      finish(false)
    }
  })
}

function promptFor(q) {
  const number = 'Question ' + q.num + '. '
  // Read only the directions for Part 1. Reading the passage for the learner
  // would provide a model response during the test.
  if (q.part === 1) return [number + 'Read the text aloud. You have 45 seconds to prepare.']
  const lines = [q.intro, number + q.text].filter(Boolean)
  if (q.num === 10) lines.push(q.text)
  return lines
}

function createChime(notify) {
  try {
    const context = new (globalThis.AudioContext || globalThis.webkitAudioContext)()
    const failed = () => notify('신호음을 재생할 수 없습니다. 화면의 시간을 확인하세요.')
    context.resume().catch(failed)
    return {
      play(hz) {
        try {
          const tone = context.createOscillator()
          const volume = context.createGain()
          const now = context.currentTime
          tone.frequency.value = hz
          volume.gain.value = 0.12
          volume.gain.exponentialRampToValueAtTime(0.001, now + 0.2)
          tone.connect(volume)
          volume.connect(context.destination)
          tone.start()
          tone.stop(now + 0.2)
        } catch {
          failed()
        }
      },
      close() {
        // Let the final end-of-answer tone play before releasing the device.
        setTimeout(() => context.close().catch(() => {}), 220)
      },
    }
  } catch {
    notify('신호음을 재생할 수 없습니다. 화면의 시간을 확인하세요.')
  }
}

export function createExam({ session, options, onState, onSave, onFinish, onNotice = () => {} }) {
  let index = 0
  let lifecycle = 'idle'
  let phase
  let controller, chime, stream, capture, wakeLock
  let answerStarted, lastCheckpoint
  let disposed = false
  let stopRequested = false
  let saves = Promise.resolve()

  function notify(message) {
    if (!disposed && lifecycle !== 'ended') onNotice(message)
  }

  function show(name, remaining = 0, total = 0) {
    phase = name
    if (!disposed)
      onState({
        index,
        question: session.questions[index],
        phase,
        remaining,
        total,
        recording: Boolean(capture?.recording),
      })
  }

  function save() {
    session.updated = Date.now()
    // Serialize partial and complete saves so a late checkpoint cannot replace
    // a finalized answer, even if storage is slow.
    saves = saves
      .then(() => onSave(session))
      .catch(() => {
        notify('기록을 저장하지 못했습니다. 종료 후 첨삭 자료를 내려받아 보관하세요.')
      })
    return saves
  }

  function putAnswer(result, seconds) {
    const { num } = session.questions[index]
    session.answers[num] = {
      num,
      status: result ? (result.blob ? 'recorded' : 'practiced') : 'skipped',
      seconds,
      notes: '',
      blob: result?.blob ?? null,
      recordingStatus: result?.recordingStatus ?? 'not-started',
      transcript: result?.text ?? '',
      transcriptStatus: result?.status ?? (options.transcribe ? 'not-started' : 'disabled'),
    }
  }

  function elapsed() {
    return Math.min(session.questions[index].resp, (performance.now() - answerStarted) / 1000)
  }

  function checkpoint(force = false) {
    if (!capture || lifecycle !== 'active') return
    if (!force && performance.now() - lastCheckpoint < 4900) return
    lastCheckpoint = performance.now()
    putAnswer(capture.snapshot(), elapsed())
    save()
  }

  async function visibilityChanged() {
    if (globalThis.document?.hidden) {
      capture?.flush()
      return checkpoint(true)
    }
    if (wakeLock && !wakeLock.released) return
    try {
      const lock = await globalThis.navigator?.wakeLock?.request('screen')
      if (lifecycle === 'ended') await lock?.release()
      else wakeLock = lock
    } catch {
      /* Wake locks are optional and may be denied by battery saver. */
    }
  }

  function release() {
    lifecycle = 'ended'
    globalThis.document?.removeEventListener('visibilitychange', visibilityChanged)
    wakeLock?.release().catch(() => {})
    closeMicrophone(stream)
    chime?.close()
  }

  async function start() {
    if (lifecycle !== 'idle' || disposed) return
    lifecycle = 'starting'
    if (options.voice) chime = createChime(notify)
    try {
      stream = await openMicrophone(options)
    } catch (cause) {
      release()
      throw cause
    }
    if (disposed || stopRequested) return release()
    for (const track of stream?.getTracks() || []) {
      track.onended = () => notify('마이크 연결이 끊겼습니다. 종료 후 녹음을 확인하세요.')
      track.onmute = () => notify('마이크 입력이 일시 중지되었습니다. 다른 앱과 통화 상태를 확인하세요.')
      track.onunmute = () => notify('마이크 입력이 재개되었습니다.')
    }
    await save()
    if (disposed || stopRequested) return release()
    lifecycle = 'active'
    globalThis.document?.addEventListener('visibilitychange', visibilityChanged)
    visibilityChanged()
    runQuestion()
  }

  async function runQuestion(skipPhoto = false) {
    controller = new AbortController()
    const { signal } = controller
    const q = session.questions[index]
    const time = (name, total) => countdown(total, signal, (left) => show(name, left, total))
    if (q.photo && !skipPhoto) {
      show('loading')
      const loaded = await loadPhoto(q.photo.url, signal)
      if (signal.aborted) return
      if (!loaded) return show('photo-error')
    }
    const study = q.study || (index === 0 && q.part === 4 ? 45 : 0)
    if (study) {
      if (options.voice) {
        show('loading')
        await speak('You have ' + study + ' seconds to review the information.', signal)
        if (signal.aborted) return
      }
      await time('study', study)
      if (signal.aborted) return
    }
    if (options.voice) {
      show('prompt')
      const lines = promptFor(q)
      for (const line of lines) {
        const ok = await speak(line, signal)
        if (signal.aborted) return
        if (!ok) {
          notify('영어 안내를 재생할 수 없습니다. 화면의 문제를 읽어 주세요.')
          if (q.part === 3 || q.part === 4) {
            // Preserve a reading window before the three-second preparation.
            const words = lines.join(' ').split(/\s+/).length
            await time('prompt', Math.ceil(words / 2.5))
          }
          break
        }
      }
      if (signal.aborted) return
    }
    await time('prep', q.prep)
    if (signal.aborted) return
    chime?.play(880)
    answerStarted = lastCheckpoint = performance.now()
    capture = startCapture(stream, options, notify, checkpoint)
    await time('answer', q.resp)
    if (!signal.aborted) await advance()
  }

  async function advance(stop = false) {
    if (stop) stopRequested = true
    if (lifecycle !== 'active') return
    lifecycle = 'saving'
    controller.abort()
    const seconds = capture ? elapsed() : 0
    const result = capture?.stop()
    if (capture) chime?.play(520)
    capture = null
    show('saving')
    putAnswer(await result, seconds)
    const last = index === session.questions.length - 1
    session.complete = last && !stopRequested
    await save()
    if (stopRequested || last) {
      release()
      if (!disposed) onFinish(session)
      return
    }
    index++
    lifecycle = 'active'
    runQuestion()
  }

  function resumePhoto(skipPhoto) {
    if (lifecycle === 'active' && phase === 'photo-error') runQuestion(skipPhoto)
  }

  return {
    start,
    next: () => advance(),
    stop: () => advance(true),
    retryPhoto: () => resumePhoto(false),
    continueWithoutPhoto: () => resumePhoto(true),
    dispose() {
      disposed = true
      checkpoint(true)
      const pending = advance(true)
      closeMicrophone(stream)
      return pending
    },
  }
}
