import type { Question } from '../curriculum/schema.ts'

export type Answer = string | string[]
export type Answers = Record<string, Answer>
export const masteryThreshold = 80

function normalize(value: string, ignoreCase = false) {
  const text = value.normalize('NFC').trim()
  return ignoreCase ? text.toLowerCase().replace(/\s+/g, ' ') : text
}

export function grade(questions: readonly Question[], answers: Answers) {
  const mistakes = questions.filter(question => {
    const answer = answers[question.id]
    if (question.kind === 'fill') {
      return typeof answer !== 'string' || !question.accepted.some(value =>
        normalize(value, question.ignoreCase) === normalize(answer, question.ignoreCase))
    }
    const selected = new Set(Array.isArray(answer) ? answer : answer ? [answer] : [])
    return question.correct.length !== selected.size || !question.correct.every(id => selected.has(id))
  })
  const score = questions.length ? 100 * (questions.length - mistakes.length) / questions.length : 0
  return {
    score,
    mistakes: mistakes.map(question => question.id),
    mastered: score >= masteryThreshold && !mistakes.some(question => question.critical),
  }
}
