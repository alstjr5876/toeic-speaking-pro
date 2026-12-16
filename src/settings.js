import { $, $$, modal, esc, icon, iconButton, dayKey, uid } from './ui.js'
import { makeBackup, restoreBackup } from './storage.js'
import { download } from './export.js'
import { buildSet, validateSet } from './bank.js'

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
    <hr><h3>내 문제 세트</h3>
    <p class="muted">실시간 AI 문제 생성은 외부 유료 AI API 없이 제공하지 않아요. 창작 문제와 출제 기록을 조합합니다. 직접 만든 11문항도 추가할 수 있어요.</p>
    <div class="actions">
      <button class="secondary" id="choose-import">${icon('upload', 18)}JSON 가져오기</button>
      <button class="bare more" id="sample">예시 파일 ${icon('download', 16)}</button>
      <input type="file" accept=".json,application/json" id="import" hidden>
    </div>
    <p id="set-msg" role="status"></p>
    <div id="sets"></div>
    <hr><h3>개인정보 및 이용 안내</h3>
    <p class="muted">선택한 영어 인식은 브라우저의 외부 음성 서비스에 연결될 수 있어요. 이전 기록이나 가져온 세트에 외부 사진이 있으면 해당 사이트에 이미지를 요청합니다. 앱이 첨삭 자료를 자동 전송하지 않아요.</p>
    <p class="muted">TOEIC SPEAKING PRO V5는 독립적인 개인 학습 도구입니다. ETS 또는 YBM의 공식 시험이나 점수를 제공하지 않습니다.</p>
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
    const sample = { title: '예시 모의고사', questions: buildSet('2026-02-04') }
    download(new Blob([JSON.stringify(sample, null, 2)], { type: 'application/json' }), 'sample.json')
  }
  $('#choose-import').onclick = () => $('#import').click()
  $('#import').onchange = (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    busy('#set-msg', async () => {
      if (file.size > 2_000_000) throw Error('2MB 이하의 JSON을 선택해 주세요.')
      let data
      try {
        data = JSON.parse(await file.text())
      } catch {
        throw Error('올바른 JSON 파일을 선택하세요.')
      }
      const questions = validateSet(data)
      const title =
        String(data.title || '')
          .trim()
          .slice(0, 80) || file.name
      const entry = { title, questions, id: uid(), updated: Date.now() }
      await update({ sets: [entry, ...library.sets] })
      renderSets()
      return '추가한 세트를 눌러 시험을 시작할 수 있어요.'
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
