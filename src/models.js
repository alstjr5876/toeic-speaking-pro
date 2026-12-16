import { events } from './content.js'
import { photos } from './photos.js'
import { scheduleGroups } from './schedules.js'
import { tableKey } from './rotation.js'
import { photoSamples } from './photo-samples.js'
import { eventSamples } from './event-samples.js'
import { surveySamples, legacyOpinionSamples } from './legacy-samples.js'
import { interviewSamples } from './interview-samples.js'
import { opinionSamples } from './opinion-samples.js'

const photoAnswers = new Map(photos.map(({ url }, i) => [url, photoSamples[i]]))
const originalTables = new Map(
  events.map((event, i) => [tableKey(event), { ...event, samples: eventSamples[i] }]),
)
const byTitle = new Map(scheduleGroups.map((group) => [group.make(0, 0).title, group]))

// Older records have no generation IDs. Match every displayed fact except the
// date, which depends on the exam day and comes from the learner's saved copy.
function matchTable(schedule) {
  const key = tableKey(schedule)
  const original = originalTables.get(key)
  if (original) return original
  const group = byTitle.get(schedule.title)
  if (!group) return
  for (let i = 0; i < group.size; i++) {
    const candidate = group.make(i, 0)
    if (tableKey(candidate) === key) return candidate
  }
}

export function sampleFor(q) {
  if (q.part === 1) return q.text
  if (q.modelAnswer) return q.modelAnswer
  if (q.part === 2) return photoAnswers.get(q.photo?.url)
  if (q.part === 3) return interviewSamples.get(q.text) ?? surveySamples.get(q.text)
  if (q.part === 5) return opinionSamples.get(q.text) ?? legacyOpinionSamples.get(q.text)
  if (q.part === 4 && q.schedule) {
    const table = matchTable(q.schedule)
    const index = q.num - 8
    if (table && table.questions[index] === q.text)
      return table.samples[index].replaceAll('{date}', () => q.schedule.date)
  }
}
