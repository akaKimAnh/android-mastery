import { z } from 'zod'
import { grade, type Answers } from '../assessment/grading.ts'
import type { Lesson, Question } from '../curriculum/schema.ts'
import { schedule } from '../review/schedule.ts'

const answer = z.union([z.string(), z.array(z.string())])
const timestamp = z.iso.datetime()
const resultFields = {
  id: z.uuid(),
  quiz: z.enum(['quiz', 'retry']),
  at: timestamp,
  score: z.number().min(0).max(100),
  mastered: z.boolean(),
  mistakes: z.array(z.string()),
  answers: z.record(z.string(), answer),
}
const attempt = z.object({
  ...resultFields,
  lessonId: z.string(),
}).strict()

const examAttempt = z.object({
  ...resultFields,
  assessmentId: z.string().min(1),
  scopeSize: z.number().int().positive(),
}).strict()

const v1Schema = z.object({
  version: z.literal(1),
  theme: z.enum(['system', 'light', 'dark']),
  reading: z.enum(['standard', 'large']),
  lessons: z.record(z.string(), z.object({
    visitedAt: timestamp,
    bookmark: z.boolean(),
    notes: z.string(),
  }).strict()),
  attempts: z.array(attempt),
  reviews: z.record(z.string(), z.object({
    stage: z.number().int().min(0).max(4),
    due: z.iso.date(),
  }).strict()),
}).strict()

const uniqueAttempts = (attempts: { id: string }[]) => new Set(attempts.map(attempt => attempt.id)).size === attempts.length

export const progressSchema = v1Schema.extend({ version: z.literal(2), examAttempts: z.array(examAttempt) }).strict().refine(
  progress => uniqueAttempts([...progress.attempts, ...progress.examAttempts]),
  { message: 'Lần làm bài trùng ID', path: ['attempts'] },
)

export type Progress = z.infer<typeof progressSchema>
export type Attempt = z.infer<typeof attempt>
export type ExamAttempt = z.infer<typeof examAttempt>
export type ChangeProgress = (state: Progress) => Progress

export function emptyProgress(): Progress {
  return { version: 2, theme: 'system', reading: 'standard', lessons: {}, attempts: [], reviews: {}, examAttempts: [] }
}

export function migrateProgress(input: unknown): Progress {
  const legacy = v1Schema.safeParse(input)
  return progressSchema.parse(legacy.success ? { ...legacy.data, version: 2, examAttempts: [] } : input)
}

export function cardKey(lessonId: string, cardId: string) {
  return `${lessonId}/${cardId}`
}

export function visitLesson(state: Progress, id: string, patch: Partial<Progress['lessons'][string]> = {}) {
  const entry = state.lessons[id] ?? { visitedAt: new Date().toISOString(), bookmark: false, notes: '' }
  return { ...state, lessons: { ...state.lessons, [id]: { ...entry, ...patch } } }
}

export function recordAttempt(
  state: Progress, lesson: Lesson, quiz: Attempt['quiz'], questions: Question[], answers: Answers, id: string, now: Date,
): Progress {
  const result = grade(questions, answers)
  const reviews = { ...state.reviews }
  if (result.mastered) {
    for (const card of lesson.cards) reviews[cardKey(lesson.id, card.id)] ??= schedule(now, 0)
  }
  return {
    ...state, reviews,
    attempts: [...state.attempts, { id, lessonId: lesson.id, quiz, answers, at: now.toISOString(), ...result }],
  }
}

export function recordExamAttempt(
  state: Progress, assessmentId: string, quiz: ExamAttempt['quiz'], questions: Question[],
  answers: Answers, id: string, now: Date,
): Progress {
  const result = grade(questions, answers)
  return {
    ...state,
    examAttempts: [...state.examAttempts, {
      id, assessmentId, quiz, scopeSize: questions.length, answers, at: now.toISOString(), ...result,
    }],
  }
}
