# 내 문제 세트 만들기

홈에서 **문제은행 → 내 문제 세트**를 엽니다. 한 번에 11문항 한 세트, 2MB 이하의 JSON을 추가할 수 있습니다.

- 직접 만들려면 **예시 파일**에서 `sample.json`을 받아 제목, 문항과 답안을 수정하세요. UTF-8 JSON으로 저장한 후 **파일 선택**에서 가져옵니다.
- ChatGPT를 이용하려면 **출제 요청문 복사**를 누르고 대화창에 직접 붙여 넣으세요. 요청문에는 별도의 예시와 내장 사진 두 장의 경로가 포함됩니다. 개인 학습 기록은 전달되지 않습니다. 응답을 **JSON 붙여넣기**에 넣고 **내 세트에 추가**를 누르세요. JSON 코드 블록 하나도 지원합니다. 앱은 파일 구조를 검사하며 외부에서 작성한 문제와 모범답안의 정확성은 보장하지 않습니다.
- 목록에서 제목을 눌러 응시합니다. 세트는 이 브라우저에 저장되고 전체 백업에 포함됩니다. 세트를 삭제해도 이미 응시한 기록은 남습니다.

## 파일 형식

최상위 객체에 선택 사항인 `title`과 필수 항목인 `questions` 배열을 넣습니다. 문항 배열만 있는 파일도 사용할 수 있습니다. 세트 제목을 생략하면 파일명이 표시됩니다.

| 문항 | 필요한 내용 | 준비 | 답변 |
|---|---|---:|---:|
| 1, 2 | `text`에 서로 다른 영어 지문 | 45초 | 45초 |
| 3, 4 | `photo.url`에 서로 다른 사진 경로 | 45초 | 30초 |
| 5, 6, 7 | `text`에 같은 주제의 질문, 5번에 선택 사항인 `intro`로 상황 설명 | 3초 | 15초, 15초, 30초 |
| 8, 9, 10 | `text`에 자료를 보고 답할 질문, 8번에 공통 `schedule` | 3초 | 15초, 15초, 30초 |
| 11 | `text`에 의견을 묻는 질문과 지시문 | 45초 | 60초 |

- 순서는 고정입니다. `num`과 `part`를 생략할 수 있으며, 넣을 때는 순서에 맞는 정수여야 합니다. 앱이 시험 시간과 사진 묘사 지시문을 설정합니다. Part 4는 8번 전에 자료 확인 시간 45초가 있고 음성 안내를 켜면 10번을 두 번 읽습니다.
- `text`는 최대 1,500자이고 `intro`는 최대 600자입니다. 시험 중 보일 자료와 질문에 정답이나 모범답안을 넣지 마세요. 지정하지 않은 필드는 가져오지 않습니다.
- 3~11번에 영어 모범답안을 넣으려면 각 문항에 선택 항목 `modelAnswer`를 추가하세요. 빈칸을 제외한 내용이 있는 1,500자 이내의 문자열을 사용합니다. 1~2번은 원문을 읽습니다. 내장 사진은 별도의 답안을 입력하지 않아도 해당 사진에 맞는 예시가 제공됩니다. 문항별 답안은 시험 종료 후 복습할 때만 표시합니다.
- 사진은 예시 파일처럼 앱에 포함된 경로를 쓰거나 HTTPS 이미지 주소를 넣습니다. 내장 사진은 [원본과 라이선스](PHOTO-CREDITS.md) 정보를 자동으로 유지합니다. 외부 사진은 인터넷이 필요하며 해당 서버에 요청이 전달됩니다. 공개 권한과 출처를 확인한 사진을 사용하세요. 외부 사진의 원본 파일은 백업과 첨삭 ZIP에 포함되지 않습니다.
- 일정표의 `title`, `date`, `place`는 필수입니다. `headers`는 열 이름 2~4개로 이루어진 배열입니다. 생략하면 Time, Session, Speaker 세 열을 사용합니다. `rows`는 1~16행이며 각 행의 칸 수와 열 수가 같아야 합니다. 빈 칸은 `"—"`처럼 문자열로 채웁니다. 각 항목은 최대 160자입니다.
- 안내 문구 `note`는 최대 600자입니다. 기존 V4 형식도 지원하며 `note` 대신 숫자 `fee`를 사용하면 점심이 포함된 참가비로 표시됩니다. 9번과 10번은 8번의 자료를 공유합니다. 여러 곳에 `schedule`을 넣는다면 모든 내용이 같아야 합니다.

## 가져올 수 있는 예시

아래 내용을 파일 하나로 저장해도 됩니다.

```json
{
  "title": "주말 워크숍 연습",
  "questions": [
    { "text": "Welcome to the hotel. To help us provide a quiet environment for all our guests, please use the lounge on the ground floor for group meetings. The room is open from seven in the morning until ten at night. If you need a larger space, ask the front desk about our conference rooms." },
    { "text": "Thank you for joining our walking tour. We’ll spend the first hour exploring the streets around the old market and then stop for lunch by the river. Please keep your ticket with you throughout the tour. You’ll need to show it when we enter the art gallery this afternoon." },
    { "photo": { "url": "./assets/photos/01.webp" } },
    { "photo": { "url": "./assets/photos/16.webp" } },
    { "intro": "Imagine that a travel magazine is interviewing you about hotels.", "text": "When did you last stay at a hotel, and where was it?", "modelAnswer": "I last stayed at a hotel two weeks ago. It was a small hotel near the beach in Busan." },
    { "text": "Would you prefer a hotel near a station or one near the beach? Why?" },
    { "text": "What services should a hotel offer to people traveling on business? Give reasons." },
    {
      "text": "What time does the workshop start, and where is it being held?",
      "schedule": {
        "title": "Travel Writing Workshop",
        "date": "May 16",
        "place": "Bay Hotel, Room 3",
        "headers": ["Start", "Session", "Instructor"],
        "rows": [
          ["9:00 AM", "Taking Notes", "May Cho"],
          ["10:15 AM", "City Guides", "Sam Green"],
          ["1:00 PM", "Short Reviews", "May Cho"],
          ["2:30 PM", "Finding a Publisher", "Jack Wood"]
        ],
        "note": "Fee $45. Lunch is available for an additional $12."
      }
    },
    { "text": "I heard lunch is included in the registration fee. Is that correct?", "modelAnswer": "Actually, lunch costs twelve dollars in addition to the forty-five-dollar registration fee." },
    { "text": "Which sessions does May Cho teach, and when do they begin?" },
    { "text": "Do you agree that traveling alone is the best way to discover a new city? Use specific reasons and examples to support your opinion." }
  ]
}
```
