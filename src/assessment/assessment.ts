import type { Lesson, Question } from '../curriculum/schema.ts'

export type AssessmentMode = 'placement' | 'module' | 'level'

export function selectQuestions(lessons: readonly Lesson[], bank: 'quiz' | 'retry', mode: AssessmentMode): Question[] {
  return lessons.flatMap(lesson => {
    const questions = lesson[bank]
    const sampled = mode === 'placement'
      ? questions.filter((question, index) => question.critical || index === 0 || index === questions.length - 1)
      : questions
    return sampled.map(question => ({ ...question, id: `${lesson.id}/${question.id}` }))
  })
}
