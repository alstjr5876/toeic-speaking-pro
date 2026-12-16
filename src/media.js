// The recorder and the optional browser recognizer have independent lifetimes.
// A recognition error must never discard audio or end a question.
const recognitionAPI = () => globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition
export const speechSupported = () => Boolean(recognitionAPI())

const micErrors = {
  NotAllowedError:
    '마이크 권한이 차단되었습니다. Chrome 사이트 설정과 휴대전화의 앱 권한에서 마이크를 허용해 주세요.',
  SecurityError: '브라우저의 마이크 사용 권한을 확인해 주세요.',
  NotFoundError: '연결된 마이크가 없습니다. 기기의 마이크를 확인해 주세요.',
  NotReadableError: '마이크를 열 수 없습니다. 통화나 녹음 중인 다른 앱을 종료하고 다시 시도하세요.',
  AbortError: '마이크 연결이 중단되었습니다. 다시 시도하세요.',
}

export async function openMicrophone({ record, transcribe }) {
  if (!record && !(transcribe && speechSupported())) return null
  if (globalThis.isSecureContext === false) {
    throw Error('마이크는 보안 연결이 필요합니다. HTTPS 주소에서 열어 주세요.')
  }
  if (!navigator.mediaDevices?.getUserMedia || (record && !globalThis.MediaRecorder)) {
    throw Error('이 브라우저에서는 마이크를 사용할 수 없습니다. 최신 Chrome을 사용해 주세요.')
  }
  // Ignoring a browser permission prompt leaves getUserMedia pending. Give the
  // controls back to the user and release any stream granted after the timeout.
  let expired = false
  let timer
  try {
    const pending = navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
      if (expired) closeMicrophone(stream)
      return stream
    })
    return await Promise.race([
      pending,
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          expired = true
          reject(Error())
        }, 45000)
      }),
    ])
  } catch (error) {
    if (expired) throw Error('마이크 권한 요청 시간이 지났습니다. 사이트 권한을 확인하고 다시 시도하세요.')
    throw Error(micErrors[error.name] || '마이크에 연결할 수 없습니다. 권한과 장치 상태를 확인해 주세요.')
  } finally {
    clearTimeout(timer)
  }
}

export function closeMicrophone(stream) {
  stream?.getTracks().forEach((track) => track.stop())
}

function recordAudio(stream, notify, onChunk) {
  const recorder = new MediaRecorder(stream)
  const chunks = []
  let stopping = false
  let incomplete = false
  let timeout, finish
  const done = new Promise((resolve) => {
    finish = resolve
  })

  function snapshot() {
    const type = recorder.mimeType || chunks[0]?.type || 'audio/webm'
    const blob = chunks.length ? new Blob(chunks, { type }) : null
    return { blob, recordingStatus: !blob ? 'failed' : incomplete || !stopping ? 'partial' : 'ok' }
  }

  function interrupt() {
    if (incomplete) return
    incomplete = true
    notify('녹음이 중단되었습니다. 수신된 녹음은 보존합니다. 마이크 연결을 확인하세요.')
  }

  recorder.ondataavailable = (event) => {
    if (!event.data?.size) return
    chunks.push(event.data)
    if (!stopping) onChunk(Boolean(globalThis.document?.hidden))
  }
  // On error, browsers can still deliver the final dataavailable followed by stop.
  recorder.onerror = interrupt
  recorder.onstop = () => {
    if (!stopping) {
      interrupt()
      onChunk(true)
    }
    clearTimeout(timeout)
    finish()
  }
  recorder.start(1000)
  return {
    get active() {
      return recorder.state === 'recording'
    },
    flush() {
      if (recorder.state === 'recording') {
        try {
          recorder.requestData()
        } catch {
          /* the regular timeslice remains active */
        }
      }
    },
    snapshot,
    async stop() {
      stopping = true
      // Only fall back to previously received chunks on a broken stop event.
      timeout = setTimeout(() => {
        interrupt()
        finish()
      }, 5000)
      if (recorder.state !== 'inactive') {
        try {
          recorder.stop()
        } catch {
          interrupt()
          this.flush()
          if (recorder.state !== 'inactive') closeMicrophone(stream)
        }
      }
      await done
      clearTimeout(timeout)
      const result = snapshot()
      if (!result.blob) notify('녹음 파일이 비어 있습니다. 마이크 상태를 확인하세요.')
      return result
    },
  }
}

function recognize(track, notify) {
  const Speech = recognitionAPI()
  let engine, restart, timeout, settle
  let stopping = false
  let finished = false
  let retries = 0
  let error = ''
  let truncated = false
  const segments = []
  let current = []
  const done = new Promise((resolve) => {
    settle = resolve
  })

  function snapshot() {
    const text = [...segments, ...current.map((part) => part.text)].join(' ').trim().replace(/\s+/g, ' ')
    const partial = !finished || truncated || error || current.some((part) => !part.final)
    return { text, status: text ? (partial ? 'partial' : 'ok') : error || 'empty' }
  }

  function finish() {
    if (finished) return
    finished = true
    clearTimeout(restart)
    clearTimeout(timeout)
    settle(snapshot())
  }

  function listen() {
    if (stopping || finished) return
    if (!Speech) {
      error = 'unsupported'
      notify('영어 음성 인식을 지원하지 않는 브라우저입니다. 종료 후 답변을 직접 입력할 수 있습니다.')
      return finish()
    }
    try {
      const recognition = (engine = new Speech())
      recognition.lang = 'en-US'
      recognition.continuous = true
      recognition.interimResults = true
      recognition.onresult = (event) => {
        if (finished || engine !== recognition) return
        // Each results list covers this recognizer's entire run. A final result
        // replaces its interim version instead of being appended a second time.
        current = Array.from(event.results, (item) => ({
          text: item[0]?.transcript || '',
          final: item.isFinal,
        }))
      }
      recognition.onerror = (event) => {
        if (finished || engine !== recognition) return
        error = event.error || 'recognition-error'
        if (error !== 'no-speech') notify('영어 인식 오류 (' + error + '). 녹음은 별도로 처리됩니다.')
      }
      recognition.onend = () => {
        if (finished || engine !== recognition) return
        engine = null
        if (stopping || (error && error !== 'no-speech')) return finish()
        if (retries >= 6) {
          truncated = true
          notify('영어 인식이 반복해서 중단되었습니다. 종료 후 변환된 내용을 확인해 주세요.')
          return finish()
        }
        // Mobile Chrome can end continuous recognition at pauses in speech.
        segments.push(...current.map((part) => part.text))
        if (current.some((part) => !part.final)) truncated = true
        error = ''
        current = []
        retries++
        restart = setTimeout(listen, 200)
      }
      // Recent Chrome can share the same live track. Older implementations
      // either ignore the argument or only accept start() with no arguments.
      try {
        recognition.start(track)
      } catch (cause) {
        if (!['TypeError', 'NotSupportedError'].includes(cause.name)) throw cause
        recognition.start()
      }
    } catch (cause) {
      error = cause.name || 'start-failed'
      notify('영어 인식을 시작할 수 없습니다. 종료 후 답변을 직접 입력할 수 있습니다.')
      finish()
    }
  }

  listen()
  return {
    snapshot,
    stop() {
      stopping = true
      if (!engine || finished) finish()
      else {
        // Accept results delivered between stop() and end, but never let a
        // stalled recognition service hold up the next question indefinitely.
        timeout = setTimeout(() => {
          error ||= 'timeout'
          finish()
          try {
            engine?.abort()
          } catch {
            /* already stopped */
          }
        }, 2000)
        try {
          engine.stop()
        } catch {
          error ||= 'stop-failed'
          finish()
          try {
            engine?.abort()
          } catch {
            /* already stopped */
          }
        }
      }
      return done
    },
  }
}

export function startCapture(stream, options, notify, onChunk = () => {}) {
  let audio
  if (options.record) {
    try {
      audio = recordAudio(stream, notify, onChunk)
    } catch {
      notify('녹음을 시작할 수 없습니다. 마이크 연결과 권한을 확인하세요.')
    }
  }
  const track = stream?.getAudioTracks?.()[0]
  const speech = options.transcribe ? recognize(track, notify) : null
  const noAudio = { blob: null, recordingStatus: options.record ? 'failed' : 'disabled' }
  const noText = { text: '', status: 'disabled' }
  return {
    get recording() {
      return Boolean(audio?.active)
    },
    flush() {
      audio?.flush()
    },
    snapshot() {
      return { ...(audio?.snapshot() ?? noAudio), ...(speech?.snapshot() ?? noText) }
    },
    async stop() {
      const [sound, words] = await Promise.all([audio?.stop() ?? noAudio, speech?.stop() ?? noText])
      return { ...sound, ...words }
    },
  }
}

export async function testMicrophone({ transcribe = false, onNotice = () => {} } = {}) {
  const options = { record: true, transcribe }
  const seconds = transcribe ? 8 : 5
  const stream = await openMicrophone(options)
  try {
    onNotice(seconds + '초 동안 영어로 말해 보세요. “I usually exercise after work.”')
    const capture = startCapture(stream, options, onNotice)
    if (capture.recording) await new Promise((resolve) => setTimeout(resolve, seconds * 1000))
    const result = await capture.stop()
    if (!result.blob) throw Error('녹음 파일이 생성되지 않았습니다. 마이크 상태를 확인해 주세요.')
    return result
  } finally {
    closeMicrophone(stream)
  }
}
