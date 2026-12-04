import assert from 'node:assert/strict'
import { lessons, lessonsById } from '../src/curriculum/catalog.ts'
import { roadmap, trackId } from '../src/curriculum/roadmap.ts'
import { lessonSchema } from '../src/curriculum/schema.ts'
import { studyGuide } from '../src/curriculum/study-guide.ts'

function unique(items: string[], label: string) {
  assert.equal(new Set(items).size, items.length, `ID trùng: ${label}`)
}

unique(roadmap.flatMap(level => level.topics.map(([id]) => id)), 'chủ đề')
unique(lessons.map(lesson => lesson.id), 'bài học')
for (const stage of studyGuide) {
  unique([...stage.lessons], stage.title)
  for (const id of stage.lessons) assert(lessonsById.has(id), `Bài học ${id} trong chặng ${stage.title} không tồn tại`)
}

for (const data of lessons) {
  const lesson = lessonSchema.parse(data)
  assert.equal(lesson.track, trackId)
  assert(roadmap[lesson.level]?.topics.some(([topic]) => topic === lesson.topic), `Sai cấp hoặc chủ đề ở ${lesson.id}`)
  unique(lesson.prerequisites, `${lesson.id} prerequisites`)
  unique(lesson.cards.map(card => card.id), `${lesson.id} thẻ`)
  const questions = [...lesson.quiz, ...lesson.retry]
  unique(questions.map(question => question.id), `${lesson.id} câu hỏi`)
  unique(questions.map(question => question.prompt), `${lesson.id} nội dung câu hỏi`)

  for (const question of questions) {
    if (question.kind === 'fill') continue
    const ids = question.options.map(option => option.id)
    unique(ids, question.id)
    unique(question.correct, question.id)
    assert(question.correct.every(id => ids.includes(id)), `Đáp án không tồn tại ở ${question.id}`)
    if (question.kind !== 'multiple') assert.equal(question.correct.length, 1, question.id)
    if (question.kind === 'boolean') assert.deepEqual([...ids].sort(), ['false', 'true'], question.id)
    if (question.kind === 'output') assert(question.code, `Thiếu code ở ${question.id}`)
  }
}

const reviewed = new Set<string>()
function visit(id: string, path: string[]) {
  assert(!path.includes(id), `Chu trình prerequisite: ${[...path, id].join(' -> ')}`)
  if (reviewed.has(id)) return
  const lesson = lessonsById.get(id)
  assert(lesson, `Thiếu prerequisite ${id}`)
  for (const dependency of lesson.prerequisites) visit(dependency, [...path, id])
  reviewed.add(id)
}
for (const lesson of lessons) visit(lesson.id, [])

const topics = roadmap.flatMap(level => level.topics.map(([id]) => id))
const published = new Set(lessons.map(lesson => lesson.topic))
const missing = topics.filter(id => !published.has(id))
if (process.argv.includes('--complete')) {
  assert.deepEqual(missing, [], 'Các nhóm chủ đề chưa có bài xuất bản')
}
console.log(`Đã kiểm tra hợp đồng của ${lessons.length} bài học. Giáo trình có bài cho ${topics.length - missing.length}/${topics.length} nhóm chủ đề.`)
