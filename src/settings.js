import { $, $$, modal, esc, icon, iconButton, dayKey, uid } from './ui.js'
import { makeBackup, restoreBackup } from './storage.js'
import { download } from './export.js'
import { bankCounts } from './rotation.js'
import { exampleSet, generatorPrompt, maxSetBytes, parseSet } from './generator.js'

let installEvent
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  installEvent = event
})
window.addEventListener('appinstalled', () => {
  installEvent = null
  $('#install')?.remove()
})

export function settings({ library, update, reload, launch, unsaved }) {
  const installed = matchMedia('(display-mode: standalone)').matches
  const box = modal(
    '설정 및 데이터',
    `
    <h3>홈 화면에 설치</h3>
    ${
      installed
        ? '<p class="muted">설치된 앱을 사용하고 있어요.</p>'
        : `<p class="muted">갤럭시 Chrome의 ⋮ 메뉴에서 ‘홈 화면에 추가’를 누른 뒤 ‘설치’를 선택하세요.</p>
      ${installEvent ? '<button class="secondary" id="install">' + icon('smartphone') + '앱 설치</button>' : ''}`
    }
    <hr><h3>학습 데이터</h3>
    <p class="muted">기록과 녹음은 이 브라우저에 저장돼요. 기기를 바꾸거나 사이트 데이터를 지우기 전에 백업하세요. 백업 파일에는 음성이 포함되며 암호화되지 않습니다.</p>
    ${unsaved ? '<p class="warning">저장에 실패한 기록은 백업에서 빠질 수 있어요. 결과 화면에서 ZIP을 먼저 저장하세요.</p>' : ''}
    <div class="actions">
      <button class="secondary" id="backup">${icon('download', 18)}전체 백업</button>
      <button class="secondary" id="choose-restore">${icon('upload', 18)}복원</button>
      <input type="file" id="restore" hidden>
    </div>
    <p id="backup-msg" role="status"></p>
    <hr><div class="split" id="question-bank"><h3>문제은행</h3><small class="pill">AI 미연동</small></div>
    <p class="muted">홈에서 ‘새 세트’를 누르면 출제 기록을 바탕으로 아직 풀지 않은 조합을 우선해요. 같은 날 ‘모의고사 시작’을 누르면 오늘의 세트를 다시 풀 수 있어요.</p>
    <dl class="counts">${[
      ['Part 1 · 낭독 지문', bankCounts.passages, '개'],
      ['Part 2 · 실생활 사진', bankCounts.photos, '장'],
      ['Part 3 · 인터뷰 조합', bankCounts.interviews, '세트'],
      ['Part 4 · 일정표와 안내문', bankCounts.schedules, '세트'],
      ['Part 5 · 의견 제시', bankCounts.opinions, '개'],
    ]
      .map(
        ([label, count, unit]) =>
          `<div class="split"><dt>${label}</dt><dd>${count.toLocaleString('ko-KR')}${unit}</dd></div>`,
      )
      .join('')}</dl>
    <p class="muted">문구와 자료를 조합한 수치로, 소재나 일부 질문은 반복될 수 있어요. 외부 유료 AI API와 연결하지 않아 실시간 AI 생성은 지원하지 않아요.</p>
    <hr><h3>내 문제 세트</h3>
    <p class="muted">요청문을 복사해 ChatGPT에 직접 붙여 넣으세요. 받은 JSON을 추가하면 시험 후 모범답안도 확인할 수 있어요. 개인 기록은 요청문에 들어가지 않아요.</p>
    <div class="actions">
      <button class="secondary" id="generator-prompt">${icon('copy', 17)}출제 요청문 복사</button>
      <a class="more" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">ChatGPT 열기 ${icon('external-link', 16)}</a>
    </div>
    <textarea id="prompt-text" aria-label="직접 복사할 출제 요청문" readonly hidden></textarea>
    <div class="actions">
      <button class="primary" id="import-paste" aria-controls="paste-form" aria-expanded="false">${icon('plus', 17)}JSON 붙여넣기</button>
      <button class="secondary" id="choose-import">${icon('upload', 18)}파일 선택</button>
      <button class="bare more" id="sample">예시 파일 ${icon('download', 16)}</button>
      <input type="file" accept=".json,application/json" id="import" hidden>
    </div>
    <div id="paste-form" hidden>
      <label for="set-json">11문항 세트 · 최대 2MB</label>
      <textarea id="set-json" spellcheck="false" autocapitalize="off" placeholder="받은 JSON 전체를 여기에 붙여 넣으세요."></textarea>
      <button class="primary full" id="save-set">내 세트에 추가</button>
    </div>
    <p id="set-msg" role="status"></p>
    <div id="sets"></div>
    <hr><h3>개인정보 및 이용 안내</h3>
    <p class="muted">선택한 영어 인식은 브라우저의 외부 음성 서비스에 연결될 수 있어요. 이전 기록이나 가져온 세트에 외부 사진이 있으면 해당 사이트에 이미지를 요청합니다. 앱이 첨삭 자료를 자동 전송하지 않아요.</p>
    <p class="muted">TOEIC SPEAKING PRO V5.1은 독립적인 개인 학습 도구입니다. ETS 또는 YBM의 공식 시험이나 점수를 제공하지 않습니다.</p>
    <div class="actions"><a class="more" href="./PHOTO-CREDITS.md" target="_blank" rel="noopener">사진 출처</a>
      <a class="more" href="./assets/pretendard-license.txt" target="_blank" rel="noopener">글꼴</a>
      <a class="more" href="./assets/lucide-license.txt" target="_blank" rel="noopener">아이콘</a></div>`,
  )
  if ($('#install'))
    $('#install').onclick = async () => {
      try {
        await installEvent.prompt()
      } catch {
        $('#install').textContent = 'Chrome 메뉴에서 설치해 주세요'
      }
      installEvent = null
      $('#install')?.remove()
    }
  const busy = async (selector, work) => {
    const status = $(selector)
    const controls = $$('#modal button')
    box.oncancel = (e) => e.preventDefault()
    controls.forEach((el) => (el.disabled = true))
    status.textContent = '처리 중이에요. 잠시 기다려 주세요.'
    try {
      status.textContent = await work()
    } catch (error) {
      status.textContent = error.message || '파일을 처리할 수 없어요. 저장 공간과 파일을 확인해 주세요.'
    } finally {
      box.oncancel = null
      controls.forEach((el) => (el.disabled = false))
      if (status.isConnected && !$('#prompt-text')?.matches(':focus'))
        status.scrollIntoView({ block: 'nearest' })
    }
  }
  $('#backup').onclick = () =>
    busy('#backup-msg', async () => {
      download(await makeBackup(), `SpeakingPro_${dayKey()}.tsp`)
      return '백업 파일을 만들었어요. 다운로드 폴더를 확인하세요.'
    })
  $('#choose-restore').onclick = () => $('#restore').click()
  $('#restore').onchange = (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file || !confirm('신뢰할 수 있는 백업에서 기록을 가져올까요? 같은 ID는 기존 기록을 보존합니다.'))
      return
    busy('#backup-msg', async () => {
      const added = await restoreBackup(file)
      await reload()
      renderSets()
      return `복원 완료 · 기록 ${added.sessions}개, 문장 ${added.phrases}개, 세트 ${added.sets}개 추가`
    })
  }
  $('#sample').onclick = () => {
    const sample = exampleSet()
    download(new Blob([JSON.stringify(sample, null, 2)], { type: 'application/json' }), 'sample.json')
  }
  $('#generator-prompt').onclick = () =>
    busy('#set-msg', async () => {
      const prompt = generatorPrompt()
      const field = $('#prompt-text')
      field.hidden = true
      try {
        await navigator.clipboard.writeText(prompt)
        return '출제 요청문을 복사했어요. ChatGPT에 붙여 넣으세요.'
      } catch {
        field.value = prompt
        field.hidden = false
        field.focus()
        field.select()
        return '복사 권한이 없어요. 선택한 요청문을 직접 복사하세요.'
      }
    })
  function showPaste(open) {
    $('#paste-form').hidden = !open
    $('#import-paste').setAttribute('aria-expanded', String(open))
    if (open) $('#set-json').focus()
  }
  $('#import-paste').onclick = () => showPaste($('#paste-form').hidden)
  async function addSet(text, filename) {
    const { title, questions } = parseSet(text, filename)
    const key = JSON.stringify(questions)
    if (library.sets.some((s) => JSON.stringify(s.questions) === key)) return '이미 추가한 문제 세트예요.'
    const entry = { title, questions, id: uid(), updated: Date.now() }
    await update({ sets: [entry, ...library.sets] })
    renderSets()
    if (!filename) {
      $('#set-json').value = ''
      showPaste(false)
    }
    return '추가한 세트를 눌러 시험을 시작할 수 있어요.'
  }
  $('#save-set').onclick = () => busy('#set-msg', () => addSet($('#set-json').value))
  $('#choose-import').onclick = () => $('#import').click()
  $('#import').onchange = (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    busy('#set-msg', async () => {
      if (file.size > maxSetBytes) throw Error('2MB 이하의 JSON을 선택해 주세요.')
      return addSet(await file.text(), file.name)
    })
  }
  function renderSets() {
    $('#sets').innerHTML = library.sets
      .map(
        (s, i) => `<div class="split">
      <button class="bare more" data-set="${i}">${icon('circle-play')}${esc(s.title)}</button>
      ${iconButton('trash', '세트 삭제', `data-delete-set="${i}"`)}</div>`,
      )
      .join('')
    $$('[data-set]').forEach(
      (btn) =>
        (btn.onclick = () => {
          const item = library.sets[btn.dataset.set]
          launch({ mode: 'custom', title: item.title, questions: item.questions })
        }),
    )
    $$('[data-delete-set]').forEach(
      (btn) =>
        (btn.onclick = () => {
          if (confirm('문제 세트를 삭제할까요? 응시 기록은 유지됩니다.'))
            busy('#set-msg', async () => {
              await update({ sets: library.sets.filter((_, i) => i !== Number(btn.dataset.deleteSet)) })
              renderSets()
              return '문제 세트를 삭제했어요.'
            })
        }),
    )
  }
  renderSets()
}
