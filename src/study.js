import {
  dayKey,
  dateLabel,
  shiftDay,
  responded,
  partBadge,
  sessionTitle,
  ranges,
  icon,
  iconButton,
  esc,
  empty,
} from './ui.js'
import { parts } from './bank.js'

function metrics(sessions) {
  const days = new Map()
  const counts = parts.map(() => ({ done: 0, flagged: 0 }))
  let total = 0
  for (const session of sessions) {
    const answers = responded(session)
    if (answers.length) days.set(session.date, (days.get(session.date) || 0) + answers.length)
    total += answers.length
    for (const q of session.questions) {
      const answer = session.answers[q.num]
      if (answer?.flagged) counts[q.part].flagged++
      if (answer && answers.includes(answer)) counts[q.part].done++
    }
  }
  let streak = 0
  const today = dayKey()
  let day = days.has(today) ? today : shiftDay(today, -1)
  while (days.has(day)) {
    streak++
    day = shiftDay(day, -1)
  }
  return { days, counts, streak, total }
}

function week(sessions) {
  const { days, streak, total } = metrics(sessions)
  const today = dayKey()
  const monday = shiftDay(today, -((new Date(today).getUTCDay() + 6) % 7))
  const dates = Array.from({ length: 7 }, (_, i) => shiftDay(monday, i))
  const count = dates.filter((date) => days.has(date)).length
  return `<section class="card week">
    <div class="split"><h2>이번 주 학습</h2>
      <button class="bare more" data-page="stats">통계 보기 ${icon('chevron-right', 16)}</button>
    </div>
    <div class="week-days" aria-label="이번 주 ${count}일 학습">
      ${dates
        .map(
          (
            date,
            i,
          ) => `<div class="weekday ${date === today ? 'today' : ''} ${days.has(date) ? 'done' : ''}" aria-label="${date} 응답 ${days.get(date) || 0}문항">
        <span>${'월화수목금토일'[i]}</span><b>${days.has(date) ? icon('check', 18) : Number(date.slice(-2))}</b>
      </div>`,
        )
        .join('')}
    </div>
    <div class="weekly-counts">
      <div><span>${icon('flame', 17)}연속 학습</span><strong>${streak}</strong>일</div>
      <div><span>${icon('audio-lines', 17)}누적 답변</span><strong>${total}</strong>문항</div>
    </div>
  </section>`
}

function waveform() {
  return Array.from({ length: 85 }, (_, i) => {
    const amp = 0.4 + 0.6 * Math.abs(Math.sin(i * 0.37))
    const height = Math.round(
      (16 + 105 * Math.pow(Math.sin(i / 6), 4)) * amp * (0.62 + 0.34 * Math.sin(i * 2)),
    )
    return `<i style="height:${height}px"></i>`
  }).join('')
}

export function dashboard(sessions) {
  return `<div class="intro">
    <section class="card hero">
      <div class="art" aria-hidden="true"><div class="waves">${waveform()}</div><img src="./assets/headphones.svg" alt=""></div>
      <div class="hero-text">
        <div class="date">${icon('calendar-days', 17)}${dateLabel(dayKey())}</div>
        <h1>오늘의 실전 모의고사</h1>
        <div class="specs"><span>${icon('layers', 17)}5개 파트</span><span>${icon('file-text', 17)}11문항</span><span>${icon('clock-3', 17)}약 20분</span></div>
        <div class="actions"><button id="daily" class="primary large">${icon('play', 18)}모의고사 시작</button>
        <button id="extra" class="secondary large">${icon('shuffle', 18)}새 세트</button></div>
      </div>
    </section>
    ${week(sessions)}
  </div>
  <section class="block">
    <div class="section-title split"><h2>파트별 집중 훈련</h2>
      <button class="bare more" id="bank">문제은행 ${icon('chevron-right', 16)}</button></div>
    <div class="part-grid">${parts
      .slice(1)
      .map((title, i) => {
        const p = i + 1
        return `<button class="part card p${p}" data-part="${p}">
        <div class="split">${partBadge(p)}${icon('arrow-up-right', 19)}</div>
        <div class="part-title"><small>PART ${p}</small><strong>${title}</strong></div>
        <span class="part-meta">${ranges[p]} <span>·</span> ${[0, 2, 2, 3, 3, 1][p]}문항</span>
      </button>`
      })
      .join('')}</div>
  </section>
  <section class="block"><div class="section-title split"><h2>최근 학습 기록</h2>
    <button class="bare more" data-page="history">전체 보기 ${icon('chevron-right', 16)}</button></div>
    <div class="card records">${records(sessions.slice(0, 3))}</div>
  </section>`
}

export function records(sessions, canDelete = false) {
  if (!sessions.length)
    return empty(
      'rotate-ccw-clock',
      '아직 학습 기록이 없어요',
      '모의고사나 파트 훈련을 시작하면 이곳에 기록이 쌓여요.',
    )
  return sessions
    .map((s) => {
      const part = s.questions.length < 11 ? s.questions[0].part : 0
      const time = s.startedAt || Number(s.id.split('_')[1])
      const label =
        time && Number.isFinite(time) && time < 8.64e15
          ? new Intl.DateTimeFormat('ko-KR', {
              timeZone: 'Asia/Seoul',
              hour: '2-digit',
              minute: '2-digit',
              hourCycle: 'h23',
            }).format(time)
          : ''
      return `<div class="record"><button class="bare" data-review="${esc(s.id)}">${partBadge(part)}
      <div class="record-desc"><strong>${esc(sessionTitle(s))}</strong>
      <small>${esc(s.date)} ${label} · 답변 ${responded(s).length}/${s.questions.length} · 녹음 ${responded(s).filter((a) => a.blob).length}개</small></div>
      <span class="pill ${s.complete ? 'success' : ''}">${s.complete ? '완료' : '중단'}</span>${icon('chevron-right', 18)}
    </button>${canDelete ? iconButton('trash', '기록 삭제', `data-delete="${esc(s.id)}"`) : ''}</div>`
    })
    .join('')
}

export const partOptions = (selected = 0) =>
  parts
    .map(
      (name, i) =>
        `<option value="${i}" ${i === selected ? 'selected' : ''}>${i ? `Part ${i} · ${name}` : '전체 파트'}</option>`,
    )
    .join('')

export function notes(sessions, part) {
  const rows = sessions
    .flatMap((s) => s.questions.map((q) => ({ s, q, a: s.answers[q.num] })))
    .filter(({ q, a }) => (a?.flagged || a?.notes?.trim()) && (!part || q.part === part))
  return (
    rows
      .map(
        ({ s, q, a }) =>
          `<article class="card pad p${q.part}">
      <div class="split"><b class="tint">PART ${q.part} · Q${q.num} ${a.flagged ? ' · 집중 복습' : ''}</b><small>${esc(s.date)}</small></div>
      <p class="question" lang="en">${esc(q.text)}</p>
      ${a.transcript ? `<p lang="en" class="muted">${esc(a.transcript)}</p>` : ''}
      ${a.notes ? `<p class="memo">${esc(a.notes)}</p>` : ''}
      <div class="actions"><button class="secondary" data-review="${esc(s.id)}" data-num="${q.num}">${icon('notebook-pen', 17)}답변 및 메모</button>
      <button class="secondary" data-drill="${esc(s.id)}" data-num="${q.num}">${icon('repeat-2', 17)}다시 풀기</button></div>
    </article>`,
      )
      .join('') ||
    `<div class="card">${empty('book-bookmark', '저장된 오답이 없어요', '시험 결과에서 집중 복습을 선택하거나 학습 메모를 남겨 보세요.')}</div>`
  )
}

export function phrases(items, part) {
  return (
    items
      .filter((p) => !part || part === p.part)
      .map(
        (p) =>
          `<article class="card pad p${p.part}">
      <div class="split"><b class="tint">${p.part ? 'PART ' + p.part : '공통 문장'}</b>
        <div class="actions compact">${iconButton('copy', '문장 복사', `data-copy="${esc(p.id)}"`)}
        ${iconButton('pencil', '문장 수정', `data-edit="${esc(p.id)}"`)}
        ${iconButton('trash', '문장 삭제', `data-remove="${esc(p.id)}"`)}</div>
      </div>
      <div class="question" lang="en">${esc(p.text)}</div>
      ${p.meaning ? `<p class="muted">${esc(p.meaning)}</p>` : ''}
    </article>`,
      )
      .join('') ||
    `<div class="card">${empty('bookmark', '저장한 문장이 없어요', '영어 문장과 뜻을 추가하거나 시험 답변을 문장으로 저장하세요.')}</div>`
  )
}

export function stats(sessions) {
  const { days, streak, counts, total } = metrics(sessions)
  const last = Array.from({ length: 7 }, (_, i) => shiftDay(dayKey(), i - 6))
  const peak = Math.max(1, ...last.map((date) => days.get(date) || 0))
  const most = Math.max(1, ...counts.map((c) => c.done))
  const weak = counts.map((c, i) => ({ ...c, i })).sort((a, b) => b.flagged - a.flagged)[0]
  return `<h1>학습 통계</h1>
    <div class="summary card pad">${[
      ['학습 일수', days.size, '일'],
      ['연속 학습', streak, '일'],
      ['실전 완주', sessions.filter((s) => s.complete && responded(s).length === 11).length, '회'],
      ['누적 답변', total, '문항'],
    ]
      .map(([title, n, unit]) => `<div><small>${title}</small><strong>${n}</strong>${unit}</div>`)
      .join('')}</div>
    <div class="columns">
      <section class="card pad"><h2>최근 7일 답변 수</h2><div class="chart">
        ${last
          .map(
            (
              date,
            ) => `<div><b>${days.get(date) || 0}</b><i style="height:${Math.max(1, ((days.get(date) || 0) / peak) * 78)}%"></i>
          <small>${date.slice(5).replace('-', '/')}</small></div>`,
          )
          .join('')}
      </div></section>
      <section class="card pad"><h2>파트별 답변 수</h2>
        ${parts
          .slice(1)
          .map(
            (title, i) => `<button class="bare bar p${i + 1}" data-part="${i + 1}">
          <span>${title}</span><div><i style="width:${(counts[i + 1].done / most) * 100}%"></i></div>
          <strong>${counts[i + 1].done}</strong>${icon('chevron-right', 16)}</button>`,
          )
          .join('')}
      </section>
    </div>
    ${weak.flagged ? `<div class="card pad split"><span>집중 복습 표시가 가장 많은 <b>${parts[weak.i]}</b> 유형을 연습해 보세요. (${weak.flagged}개)</span><button class="primary" data-part="${weak.i}">훈련 시작</button></div>` : ''}
    <p class="muted">한국 시간 기준으로 답변을 시작한 문항을 집계합니다. 녹음을 끈 연습도 포함되며 점수와는 무관합니다.</p>`
}
