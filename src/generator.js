import { validateSet } from './bank.js'
import { photos } from './photos.js'

// An independent worked example keeps the learner's daily paper, transcripts,
// recordings and notes out of prompts that may be pasted into another service.
export function exampleSet(first = 0, second = 15) {
  return {
    title: '주말 워크숍 연습',
    questions: [
      {
        text: 'Welcome to the hotel. To help us provide a quiet environment for all our guests, please use the lounge on the ground floor for group meetings. The room is open from seven in the morning until ten at night. If you need a larger space, ask the front desk about our conference rooms. We hope you enjoy your stay with us.',
      },
      {
        text: 'Thank you for joining our walking tour. We’ll spend the first hour exploring the streets around the old market and then stop for lunch by the river. Please keep your ticket with you throughout the tour. You’ll need to show it when we enter the art gallery this afternoon. At the end of the tour, a bus will take us back to the station.',
      },
      { photo: { url: photos[first].url } },
      { photo: { url: photos[second].url } },
      {
        intro: 'Imagine that a travel magazine is interviewing you about hotels.',
        text: 'When did you last stay at a hotel, and where was it?',
        modelAnswer: 'I last stayed at a hotel two weeks ago. It was a small hotel near the beach in Busan.',
      },
      {
        text: 'Would you prefer a hotel near a station or one near the beach? Why?',
        modelAnswer:
          'I’d prefer a hotel near a station because I usually travel by train, and I don’t like carrying a heavy suitcase very far.',
      },
      {
        text: 'What services should a hotel offer to people traveling on business? Give reasons.',
        modelAnswer:
          'I think the most useful service would be an early breakfast. When I travel for work, I often have meetings at eight, so I need to eat before I leave. I’d also appreciate a printing service in case I have to make last-minute changes to a presentation.',
      },
      {
        text: 'What time does the workshop start, and where is it being held?',
        schedule: {
          title: 'Travel Writing Workshop',
          date: 'May 16',
          place: 'Bay Hotel, Room 3',
          headers: ['Start', 'Session', 'Instructor'],
          rows: [
            ['9:00 AM', 'Taking Notes', 'May Cho'],
            ['10:15 AM', 'City Guides', 'Sam Green'],
            ['1:00 PM', 'Short Reviews', 'May Cho'],
            ['2:30 PM', 'Finding a Publisher', 'Jack Wood'],
          ],
          note: 'Fee $45. Lunch is available for an additional $12.',
        },
        modelAnswer:
          'The workshop starts at nine in the morning. It will take place in Room 3 at the Bay Hotel.',
      },
      {
        text: 'I heard lunch is included in the registration fee. Is that correct?',
        modelAnswer:
          'Actually, the forty-five-dollar registration fee doesn’t cover lunch. If you’d like to have lunch, it costs twelve dollars extra.',
      },
      {
        text: 'Which sessions does May Cho teach, and when do they begin?',
        modelAnswer:
          'May Cho teaches two sessions. The first one is called Taking Notes, and it starts at nine in the morning. She also teaches Short Reviews, which begins at one in the afternoon.',
      },
      {
        text: 'Do you agree that traveling alone is the best way to discover a new city? Use specific reasons and examples to support your opinion.',
        modelAnswer:
          'I agree that traveling alone is a great way to discover a new city. For one thing, I can change my plans whenever something catches my eye. Last spring, I was walking to a museum in Seoul when I heard music coming from a side street. I followed the sound and found a small outdoor concert. I also had a chance to talk to a local musician, who recommended a wonderful restaurant nearby. If I had been traveling with a group, I probably would have missed both experiences.',
      },
    ],
  }
}

export function generatorPrompt() {
  const first = Math.floor(Math.random() * photos.length)
  const second = (first + 1 + Math.floor(Math.random() * (photos.length - 1))) % photos.length
  return `한국인 학습자를 위해 토익스피킹 형식의 새로운 영어 모의고사 한 세트를 창작해 주세요. 실제 기출문제를 복제하지 마세요. 아래 예시와 다른 상황과 소재를 사용하세요.
설명과 마크다운 없이 유효한 JSON 객체 하나만 출력하세요. title은 짧은 한국어 제목, questions는 순서대로 정확히 11개입니다. 질문, 지문, 자료와 모범답안은 영어로 작성하세요.
1~2번은 서로 다른 유형의 낭독 지문으로 각 60~75단어입니다.
3~4번은 앱 내장 사진입니다. 아래 예시의 photo 객체와 두 경로를 그대로 복사하고 사진 묘사나 답안은 추가하지 마세요.
5~7번은 하나의 설문 주제로 자연스럽게 이어지는 전화 인터뷰입니다. 5번만 상황 설명 intro를 포함하세요.
8~10번은 동일한 행사표를 사용합니다. 8번에만 schedule을 넣고 headers 3개, 문자열 3칸씩 5행, note에 비용 또는 변경 사항을 넣으세요. 8번은 세부 정보 두 가지, 9번은 잘못된 정보 정정, 10번은 조건에 맞는 항목 두 가지를 묻습니다.
11번은 구체적 이유와 예시로 의견을 뒷받침하는 질문입니다.
5~11번의 각 문항에 modelAnswer로 자연스러운 영어 모범답안을 넣어 주세요. 5, 6, 8, 9번은 15초 분량, 7, 10번은 30초 분량, 11번은 60초 분량입니다. 질문과 자료에 답안이나 해설을 넣지 마세요. 일정표의 시간, 비용과 변경 사항이 답안과 일치하는지 확인하세요.

${JSON.stringify(exampleSet(first, second), null, 2)}`
}

export const maxSetBytes = 2_000_000

export function parseSet(text, filename = '가져온 모의고사') {
  if (new Blob([text]).size > maxSetBytes) throw Error('2MB 이하의 JSON을 사용해 주세요.')
  const source = text.trim()
  const fenced = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(source)
  let data
  try {
    data = JSON.parse(fenced ? fenced[1] : source)
  } catch {
    throw Error('JSON을 읽을 수 없어요. 설명을 빼고 한 세트 전체를 넣어 주세요.')
  }
  const questions = validateSet(data)
  const title = (typeof data.title === 'string' && data.title.trim()) || filename
  return { title: title.slice(0, 80), questions }
}
