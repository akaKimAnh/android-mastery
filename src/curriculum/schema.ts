import { z } from 'zod'

const text = z.string().trim().min(1)
const id = z.string().regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/)
const option = z.object({ id, label: text, feedback: text })
const questionBase = z.object({ id, prompt: text, explanation: text, critical: z.boolean().optional() })

export const questionSchema = z.discriminatedUnion('kind', [
  questionBase.extend({
    kind: z.enum(['single', 'multiple', 'boolean', 'output']),
    options: z.array(option).min(2),
    correct: z.array(id).min(1),
    code: text.optional(),
  }),
  questionBase.extend({ kind: z.literal('fill'), accepted: z.array(text).min(1), ignoreCase: z.boolean().optional() }),
])

export const lessonSchema = z.object({
  id,
  track: id,
  topic: id,
  title: text,
  level: z.number().int().min(0),
  module: text,
  prerequisites: z.array(id),
  minutes: z.number().int().positive(),
  overview: text,
  assumptions: text,
  objectives: z.array(text).min(1),
  definitions: z.array(z.object({ term: text, meaning: text })).min(1),
  mechanism: z.array(text).min(1),
  diagram: z.object({
    caption: text,
    headers: z.tuple([text, text, text]),
    rows: z.array(z.object({ state: text, first: text, second: text })).min(2),
  }).optional(),
  examples: z.array(z.object({
    title: text, context: text, code: text, output: text, explanation: text,
    mode: z.enum(['kotlin-jvm', 'android', 'illustrative']),
  })).min(2),
  applications: z.array(z.object({ case: text, choice: text, tradeoff: text })).min(1),
  mistakes: z.array(z.object({ symptom: text, cause: text, fix: text })).min(1),
  practices: z.array(text).min(1),
  summary: z.array(text).min(1),
  glossary: z.array(z.object({ term: text, meaning: text })).min(1),
  references: z.array(z.object({ title: text, url: z.url() })).min(1),
  exercises: z.array(z.object({
    title: text, task: text, starter: text, expected: text, solution: text,
    explanation: text, rubric: z.array(text).min(1),
    mode: z.enum(['kotlin-jvm', 'android', 'illustrative']).optional(),
  })).min(2),
  interviews: z.array(z.object({ question: text, answer: text })).min(3),
  quiz: z.array(questionSchema).min(5),
  retry: z.array(questionSchema).min(5),
  cards: z.array(z.object({ id, prompt: text, answer: text })).min(1),
})

export type Lesson = z.infer<typeof lessonSchema>
export type Question = z.infer<typeof questionSchema>
