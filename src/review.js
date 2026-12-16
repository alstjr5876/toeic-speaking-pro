import { $, $$, icon, esc, material, copy, sessionTitle, notify, responded } from './ui.js'
import { download, extension, reviewText, reviewZip, transcriptLabel } from './export.js'
import { parts } from './bank.js'

function answerHTML(q, a, url) {
  const audio = !url
    ? `<p class="muted">${
        a?.recordingStatus === 'failed'
          ? '녹음 실패'
          : !a
            ? '미응시'
            : a.status === 'skipped'
              ? '건너뛴 문항'
              : '녹음 없음'
      }</p>`
    : `
    <div class="split"><b>${a.recordingStatus === 'partial' ? '부분 녹음' : '내 녹음'}</b>
    <button class="bare more" data-audio="${q.num}">${icon('download', 16)}녹음 저장</button></div>
    <audio controls preload="none" src="${url}"></audio>`
  return `<article class="answer card pad p${q.part}" id="q${q.num}">
    <div class="split"><h3><span class="tint">Q${q.num}</span> · ${parts[q.part]}</h3>
      <small>Part ${q.part} · 답변 ${q.resp}초</small></div>
    ${material(q)}<p lang="en" class="question">${esc(q.text)}</p>
    ${audio}
    <div class="split"><label for="text${q.num}">영어 답변</label>
      <small id="status${q.num}">${esc(transcriptLabel(a))}</small></div>
    <textarea data-transcript="${q.num}" id="text${q.num}" lang="en" placeholder="녹음을 듣고 영어 답변을 입력하거나 수정하세요.">${esc(a?.transcript)}</textarea>
    <div class="split"><label for="memo${q.num}">학습 메모</label>
      <label class="flag"><input type="checkbox" data-flag="${q.num}" ${a?.flagged ? 'checked' : ''}> 집중 복습</label></div>
    <textarea data-notes="${q.num}" id="memo${q.num}" placeholder="어려웠던 표현이나 첨삭 내용을 적으면 오답노트에 저장돼요.">${esc(a?.notes)}</textarea>
    <div class="actions"><button class="secondary" data-phrase="${q.num}">${icon('bookmark', 16)}문장 저장</button>
    <button class="secondary" data-drill="${esc(q.sessionId)}" data-num="${q.num}">${icon('repeat-2', 16)}다시 풀기</button></div>
  </article>`
}

export function review(session, { save, retry, addPhrase, num }) {
  const urls = []
  const answers = responded(session)
  const cards = session.questions.map((q) => {
    const a = session.answers[q.num]
    const url = a?.blob && URL.createObjectURL(a.blob)
    if (url) urls.push(url)
    return answerHTML({ ...q, sessionId: session.id }, a, url)
  })
  $('#main').innerHTML = `<section id="results">
    <div class="split section-title"><button class="bare more" data-page="history">${icon('arrow-left', 17)}학습 기록</button>
      <button class="bare more" data-page="home">${icon('house', 17)}홈으로</button></div>
    <div class="card pad">
      <div class="split"><h1>${esc(sessionTitle(session))}</h1><span class="pill ${session.complete ? 'success' : ''}">${session.complete ? '완료' : '중단'}</span></div>
      <p class="muted">${esc(session.date)} · 답변 ${answers.length}/${session.questions.length} · 녹음 ${answers.filter((a) => a.blob).length}개</p>
      <div class="actions"><button class="primary" id="retry-exam">${icon('repeat-2', 18)}다시 풀기</button>
        <button class="secondary" id="copy-answers">${icon('copy', 17)}문제와 답변 복사</button>
        <button class="secondary" id="export">${icon('download', 17)}첨삭 자료 ZIP</button>
      </div>
      <hr>
      <h3>ChatGPT 첨삭 <small class="pill">AI 미연동</small></h3>
      <p class="muted">영어 답변을 확인하고 첨삭 요청문을 복사해 ChatGPT에 붙여 넣으세요. 사진과 녹음은 ZIP에서 꺼내 직접 첨부할 수 있어요. 자동 전송이나 채점은 하지 않습니다.</p>
      <div class="actions"><button class="secondary" id="copy-prompt">${icon('copy', 17)}첨삭 요청문 복사</button>
        <button class="secondary" id="text-file">${icon('file-text', 17)}TXT 저장</button>
        <a class="more" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">ChatGPT 열기 ${icon('external-link', 16)}</a></div>
    </div>
    <div class="question-nav">${session.questions.map((q) => `<button class="secondary" data-jump="${q.num}">Q${q.num}</button>`).join('')}</div>
    <div class="stack">${cards.join('')}</div>
    <button class="secondary full back-top" data-jump="0">맨 위로 ${icon('chevron-up', 17)}</button>
  </section>`
  $('#retry-exam').onclick = retry
  $('#copy-answers').onclick = () => copy(reviewText(session, false))
  $('#copy-prompt').onclick = () => copy(reviewText(session))
  $('#text-file').onclick = () =>
    download(
      new Blob([reviewText(session)], { type: 'text/plain;charset=utf-8' }),
      `TOEIC_${session.date}.txt`,
    )
  $('#export').onclick = async (event) => {
    const button = event.currentTarget
    button.disabled = true
    try {
      download(await reviewZip(session), `TOEIC_${session.date}_review.zip`)
    } catch {
      notify('자료를 묶지 못했어요. TXT와 녹음을 개별 저장해 주세요.')
    } finally {
      button.disabled = false
    }
  }
  const jump = (n) => (n ? $('#q' + n)?.scrollIntoView() : window.scrollTo(0, 0))
  for (const button of $$('[data-jump]')) button.onclick = () => jump(Number(button.dataset.jump))
  for (const button of $$('[data-phrase]'))
    button.onclick = () => {
      const n = Number(button.dataset.phrase)
      addPhrase({
        text: session.answers[n]?.transcript || '',
        part: session.questions.find((q) => q.num === n).part,
      })
    }
  for (const button of $$('[data-audio]'))
    button.onclick = () => {
      const n = button.dataset.audio
      const blob = session.answers[n].blob
      download(blob, `TOEIC_${session.date}_Q${n}.${extension(blob)}`)
    }
  const players = $$('#results audio')
  for (const player of players)
    player.onplay = () =>
      players.forEach((p) => {
        if (p !== player) p.pause()
      })
  let timer
  function flush() {
    if (timer) {
      clearTimeout(timer)
      timer = null
      save(session)
    }
  }
  for (const input of $$('#results textarea, #results input')) {
    const { transcript, notes, flag } = input.dataset
    const n = Number(transcript || notes || flag)
    input.oninput = () => {
      const a = (session.answers[n] ??= { num: n, status: 'skipped', blob: null })
      if (transcript) {
        a.transcript = input.value
        a.transcriptStatus = 'edited'
        $('#status' + n).textContent = transcriptLabel(a)
      } else if (flag) a.flagged = input.checked
      else a.notes = input.value
      clearTimeout(timer)
      timer = setTimeout(flush, 450)
    }
    input.onchange = flush
  }
  if (num) jump(num)
  window.addEventListener('pagehide', flush)
  return () => {
    window.removeEventListener('pagehide', flush)
    flush()
    players.forEach((p) => p.pause())
    urls.forEach((url) => URL.revokeObjectURL(url))
  }
}
