import type { Lesson, Question } from './schema.ts'

type Option = readonly [label: string, feedback: string]
type ChoiceKind = 'single' | 'multiple' | 'boolean' | 'output'

export function choice(id: string, prompt: string, explanation: string, options: readonly Option[],
  keys: readonly number[], kind: ChoiceKind = 'single', code?: string, critical = false): Question {
  const answers = options.map(([label, feedback], index) => ({
    id: kind === 'boolean' ? ['true', 'false'][index] : `option-${'abcde'[index]}`, label, feedback,
  }))
  return { id, prompt, explanation, kind, options: answers, correct: keys.map(index => answers[index].id), code, critical }
}

export function truth(id: string, prompt: string, value: boolean, explanation: string, misconception: string): Question {
  return choice(id, prompt, explanation, [
    ['Đúng', value ? explanation : misconception],
    ['Sai', value ? misconception : explanation],
  ], [value ? 0 : 1], 'boolean')
}

export function fill(id: string, prompt: string, accepted: string | string[], explanation: string, ignoreCase = false): Question {
  return { id, kind: 'fill', prompt, accepted: typeof accepted === 'string' ? [accepted] : accepted, explanation, ignoreCase }
}

type Input = Omit<Lesson, 'track' | 'assumptions' | 'examples' | 'exercises' | 'definitions' | 'glossary'
  | 'applications' | 'mistakes' | 'references' | 'interviews' | 'cards'> & {
  assumptions?: string
  definitions: [string, string][]
  glossary: [string, string][]
  examples: [title: string, context: string, code: string, output: string, explanation: string, mode?: Lesson['examples'][number]['mode']][]
  exercises: [title: string, task: string, starter: string, expected: string, solution: string, explanation: string, rubric: string[],
    mode?: Lesson['exercises'][number]['mode']][]
  applications: [string, string, string][]
  mistakes: [string, string, string][]
  references: [string, string][]
  interviews: [string, string][]
  cards: [string, string, string][]
}

export function kotlinLesson(input: Input): Lesson {
  return {
    ...input, track: 'android',
    assumptions: input.assumptions ?? 'Các ví dụ dùng Kotlin/JVM và thư viện chuẩn. Chạy mỗi đoạn Kotlin trong một tệp riêng.',
    definitions: input.definitions.map(([term, meaning]) => ({ term, meaning })),
    glossary: input.glossary.map(([term, meaning]) => ({ term, meaning })),
    examples: input.examples.map(([title, context, code, output, explanation, mode = 'kotlin-jvm']) => ({ title, context, code, output, explanation, mode })),
    exercises: input.exercises.map(([title, task, starter, expected, solution, explanation, rubric, mode = 'kotlin-jvm']) => ({
      title, task, starter, expected, solution, explanation, rubric, mode,
    })),
    applications: input.applications.map(([usage, selection, tradeoff]) => ({ case: usage, choice: selection, tradeoff })),
    mistakes: input.mistakes.map(([symptom, cause, fix]) => ({ symptom, cause, fix })),
    references: input.references.map(([title, url]) => ({ title, url })),
    interviews: input.interviews.map(([question, answer]) => ({ question, answer })),
    cards: input.cards.map(([id, prompt, answer]) => ({ id, prompt, answer })),
  }
}
