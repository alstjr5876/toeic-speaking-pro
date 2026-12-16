import { $, $$, icon, modal, esc, material, fmt, dayKey, uid } from './ui.js'
import { createExam, speak } from './exam.js'
import { speechSupported, testMicrophone } from './media.js'

const directions = [
  '',
  'Read a text aloud',
  'Describe a picture',
  'Respond to questions',
  'Respond using information provided',
  'Express an opinion',
]
const phases = {
  loading: 'Loading',
  'photo-error': 'Photo unavailable',
  prompt: 'Question',
  study: 'Review time',
  prep: 'Preparation time',
  answer: 'Response time',
  saving: 'Saving',
}
const privacy = '영어 인식을 켜면 브라우저 제공자의 음성 인식 서비스에 음성이 전송될 수 있어요.'
const recognitionHint = speechSupported()
  ? privacy
  : '이 브라우저는 영어 인식을 지원하지 않아요. 녹음과 수동 입력은 가능합니다.'
function lockDialog(locked) {
  const box = $('#modal')
  box.oncancel = locked ? (event) => event.preventDefault() : null
  for (const button of $$('#modal button, #modal input')) {
    if (locked) {
      button.dataset.wasDisabled = String(button.disabled)
      button.disabled = true
    } else button.disabled = button.dataset.wasDisabled === 'true'
  }
}

export function microphoneDialog(back) {
  const box = modal(
    '마이크 테스트',
    `
    <p>녹음한 소리를 직접 들어 보고 마이크 상태를 확인하세요. 테스트 녹음은 저장되지 않습니다.</p>
    <div class="stack">
      <button class="secondary" id="speakerTest">${icon('volume-2')}영어 음성 안내 듣기</button>
      <button class="primary" id="micTest">${icon('mic')}녹음 테스트 · 5초</button>
      <button class="secondary" id="speechTest" ${!speechSupported() ? 'disabled' : ''}>${icon('audio-lines')}녹음 + 영어 인식 테스트 · 8초</button>
    </div>
    <p class="muted">${recognitionHint}</p>
    <p id="mic-message" role="status"></p>
    <audio controls hidden></audio>
    ${back ? '<button class="secondary full" id="return">시험 설정으로 돌아가기</button>' : ''}`,
  )
  let url
  const audio = $('#modal audio')
  box.onclose = () => {
    audio.pause()
    if (url) URL.revokeObjectURL(url)
    box.onclose = null
  }
  if (back)
    $('#return').onclick = () => {
      box.onclose()
      box.onclose = null
      back()
    }
  const run = async (transcribe) => {
    const onNotice = (message) => {
      $('#mic-message').textContent = message
    }
    lockDialog(true)
    audio.hidden = true
    audio.pause()
    if (url) URL.revokeObjectURL(url)
    try {
      onNotice('마이크 권한을 허용해 주세요.')
      const result = await testMicrophone({ transcribe, onNotice })
      url = URL.createObjectURL(result.blob)
      audio.src = url
      audio.hidden = false
      const transcript = transcribe ? result.text || '인식된 영어가 없어요. 녹음은 재생할 수 있어요.' : ''
      onNotice(
        (result.recordingStatus === 'partial' ? '부분 녹음입니다. ' : '녹음이 끝났어요. ') + transcript,
      )
    } catch (error) {
      onNotice(error.message)
    } finally {
      lockDialog(false)
    }
  }
  $('#speakerTest').onclick = async () => {
    audio.pause()
    lockDialog(true)
    const message = $('#mic-message')
    message.textContent = '영어 안내 음성을 재생합니다.'
    const signal = new AbortController().signal
    try {
      const played = await speak('You will have forty-five seconds to prepare your response.', signal)
      message.textContent = played
        ? '재생이 끝났어요. 소리가 들리지 않으면 기기 볼륨을 확인하세요.'
        : '영어 음성을 재생할 수 없어요. 기기의 영어 음성 데이터와 연결 상태를 확인하세요.'
    } finally {
      lockDialog(false)
    }
  }
  $('#micTest').onclick = () => run(false)
  $('#speechTest').onclick = () => run(true)
}

function view(session, engine, allowSkip) {
  document.body.classList.add('testing')
  $('#main').innerHTML = `<div id="exam">
    <div class="split"><strong id="exam-part"></strong>
      <button class="secondary" id="stop">${icon('square', 15)}중단 및 저장</button>
    </div>
    <div class="timer card">
      <div><small id="phase"></small><strong id="clock"></strong></div>
      <div class="time-info"><b id="position"></b><small id="limits"></small><b id="rec"></b></div>
      <div id="progress"></div>
    </div>
    <section lang="en" class="card pad">
      <h2 id="directions"></h2><div id="material"></div>
      <div id="question" class="question"></div>
      <div id="photo-error" hidden>
        <p lang="ko">사진을 열지 못했어요. 연결을 확인하고 다시 시도하세요.</p>
        <div class="actions"><button class="primary" id="retry-photo">다시 불러오기</button>
        <button class="secondary" id="skip-photo">이 문항 건너뛰기</button></div>
      </div>
    </section>
    <p id="warning" role="status"></p>
    ${allowSkip ? '<button class="secondary" id="next">현재 문항 종료 ' + icon('skip-forward', 16) + '</button>' : ''}
  </div>`
  $('#stop').onclick = () => {
    if (confirm('시험을 중단하고 지금까지의 답변과 녹음을 저장할까요?')) engine.stop()
  }
  if (allowSkip) $('#next').onclick = () => engine.next()
  $('#retry-photo').onclick = () => engine.retryPhoto()
  $('#skip-photo').onclick = () => engine.next()
  window.scrollTo(0, 0)
  let previous
  return ({ index, question: q, phase, remaining, total, recording }) => {
    if (previous === index && phase === 'loading' && q.photo) $('#material').innerHTML = material(q)
    if (previous !== index) {
      previous = index
      $('#warning').textContent = ''
      $('#exam-part').textContent = 'PART ' + q.part + '   /   Q' + q.num
      $('#directions').textContent = directions[q.part]
      $('#position').textContent = 'Question ' + (index + 1) + ' of ' + session.questions.length
      $('#limits').textContent = '준비 ' + q.prep + '초 · 답변 ' + q.resp + '초'
      $('#material').innerHTML = material(q)
      // In a short viewport a long table must not push a three-second prompt off screen.
      if (q.schedule) $('#material').before($('#question'))
      else $('#material').after($('#question'))
      $('#question').textContent = q.text
      $('#exam').dataset.num = q.num
      window.scrollTo(0, 0)
    }
    $('#exam').dataset.phase = phase
    $('#phase').textContent = phases[phase]
    $('#clock').textContent = total ? fmt(remaining) : '–:––'
    $('#progress').style.width = (total ? (remaining / total) * 100 : 0) + '%'
    $('#rec').textContent = recording ? '● REC' : ''
    $('#photo-error').hidden = phase !== 'photo-error'
    $('#material').hidden = phase === 'photo-error'
    $('#question').hidden = ['loading', 'photo-error', 'study'].includes(phase)
    if (allowSkip) $('#next').disabled = phase === 'saving'
  }
}

function switchRow(id, label, checked, disabled = false) {
  return `<label class="switch-row"><span>${label}</span><input role="switch" type="checkbox" id="${id}" ${checked && !disabled ? 'checked' : ''} ${disabled ? 'disabled' : ''}></label>`
}
const settings = { voice: true, record: true, transcribe: false, allowSkip: false }
try {
  Object.assign(settings, JSON.parse(localStorage.getItem('tsp-options')))
} catch {
  /* use defaults */
}

export function setup({ mode, title, questions }, { onSave, onEnter, onFinish, storageError }) {
  const full = questions.length === 11
  const day = dayKey()
  const box = modal(
    title,
    `
    <p class="muted">${full ? '5개 파트 · 11문항 · 약 20분' : questions.length + '문항 · 실제 시험과 동일한 준비 및 답변 시간'}</p>
    ${storageError ? `<p class="warning">${esc(storageError)}</p>` : ''}
    <div class="switches">
      ${switchRow('record', '문항별 자동 녹음', settings.record)}
      ${switchRow('voice', '영어 음성 안내 및 신호음', settings.voice)}
      ${switchRow('transcribe', '영어 답변 자동 인식', settings.transcribe, !speechSupported())}
      ${switchRow('allowSkip', '문항 건너뛰기 허용', settings.allowSkip)}
    </div>
    <p class="muted">${recognitionHint} ${!window.speechSynthesis ? '영어 음성 안내를 지원하지 않아 화면에 문제가 표시됩니다.' : ''}
    ${!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder ? '녹음을 지원하지 않는 환경이에요. HTTPS 주소에서 Chrome을 사용하거나 녹음을 꺼 주세요.' : ''}</p>
    <p>시작하면 마지막 문항까지 자동으로 진행돼요. 녹음이 끊기지 않도록 화면을 켜 두세요.</p>
    <div class="stack">
      <button class="secondary" id="test">${icon('mic')}마이크 테스트</button>
      <button class="primary large" id="start">${icon('play', 18)}${full ? '시험 시작' : '훈련 시작'}</button>
    </div>
    <p id="start-message" role="status" class="warning"></p>`,
  )
  for (const key of Object.keys(settings)) {
    const input = document.getElementById(key)
    if (!input) continue
    input.onchange = () => {
      settings[key] = input.checked
    }
  }
  $('#test').onclick = () =>
    microphoneDialog(() => setup({ mode, title, questions }, { onSave, onEnter, onFinish, storageError }))
  $('#start').onclick = async () => {
    const msg = $('#start-message')
    if (mode === 'daily' && day !== dayKey()) {
      msg.textContent = '날짜가 바뀌었어요. 설정을 닫고 오늘의 모의고사를 다시 선택하세요.'
      return
    }
    const options = Object.fromEntries($$('#modal input').map((el) => [el.id, el.checked]))
    try {
      localStorage.setItem('tsp-options', JSON.stringify(options))
    } catch {
      /* private mode */
    }
    msg.textContent = options.record || options.transcribe ? '마이크 권한을 확인하고 있어요.' : ''
    lockDialog(true)
    const now = Date.now()
    const session = {
      id: uid(),
      date: dayKey(),
      title,
      mode,
      questions,
      answers: {},
      complete: false,
      updated: now,
      startedAt: now,
    }
    let render,
      notice = ''
    const engine = createExam({
      options,
      session,
      onSave,
      onFinish,
      onNotice(message) {
        if ($('#warning')) $('#warning').textContent = message
        else notice = message
      },
      onState(state) {
        if (!render) {
          box.oncancel = null
          box.close()
          onEnter(engine)
          render = view(session, engine, options.allowSkip)
        }
        render(state)
        if (notice) {
          $('#warning').textContent = notice
          notice = ''
        }
      },
    })
    try {
      await engine.start()
    } catch (error) {
      msg.textContent = error.message
      lockDialog(false)
    }
  }
}
