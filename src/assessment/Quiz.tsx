import { vi } from '../ui/vi.ts'
import { useState, type FormEvent } from 'react'
import type { Question } from '../curriculum/schema.ts'
import { grade, type Answers } from './grading.ts'
import { Code, InlineCode } from '../lesson/Code.tsx'

export function Quiz({ quiz, retryQuestions, attempts, save, showMastery = true }: {
  quiz: Question[]
  retryQuestions: Question[]
  attempts: { id: string; at: string; score: number; mastered: boolean }[]
  save: (kind: 'quiz' | 'retry', answers: Answers) => Promise<void>
  showMastery?: boolean
}) {
  const [kind, setKind] = useState<'quiz' | 'retry'>('quiz')
  const [answers, setAnswers] = useState<Answers>({})
  const [result, setResult] = useState<ReturnType<typeof grade>>()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const questions = kind === 'quiz' ? quiz : retryQuestions
  const missedRequired = result && questions.some(question => question.critical && result.mistakes.includes(question.id))

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!questions.every(question => {
      const answer = answers[question.id]
      return typeof answer === 'string' ? answer.trim().length > 0 : !!answer?.length
    })) {
      setMessage(vi.quiz.incomplete)
      return
    }
    setBusy(true)
    setResult(grade(questions, answers))
    setMessage('')
    try {
      await save(kind, answers)
      setMessage(vi.quiz.saved)
    } catch {
      setMessage(vi.quiz.saveFailure)
    } finally {
      setBusy(false)
    }
  }

  function retry() {
    setKind(kind === 'quiz' ? 'retry' : 'quiz')
    setAnswers({})
    setResult(undefined)
    setMessage('')
    document.getElementById('quiz')?.focus()
  }

  return <>
    <form onSubmit={submit}>
      {questions.map((question, index) => <fieldset key={question.id} className="question" disabled={!!result}>
        <legend>{index + 1}. <InlineCode text={question.prompt} /></legend>
        {showMastery && question.critical && <p className="muted">{vi.quiz.required}</p>}
        {question.kind === 'fill' ?
          <><label className="block">{vi.quiz.yourAnswer + ' '}<input value={answers[question.id] ?? ''} onChange={event => setAnswers({ ...answers, [question.id]: event.target.value })}
              autoComplete="off" autoCapitalize="none" spellCheck={false} />
          </label>
          {question.ignoreCase && !result && <small className="muted">{vi.quiz.caseInsensitive}</small>}
          {result && <p>{vi.quiz.sampleAnswer + ' '}<code className="inline-code">{question.accepted[0]}</code></p>}</> :
          <>
            {question.code && <Code code={question.code} />}
            {question.kind !== 'boolean' && <p className="muted">{question.kind === 'multiple' ? vi.quiz.multiple : vi.quiz.single}</p>}
            {question.options.map(option => {
              const answer = answers[question.id]
              const checked = Array.isArray(answer) ? answer.includes(option.id) : answer === option.id
              return <label key={option.id} className="option">
                <input type={question.kind === 'multiple' ? 'checkbox' : 'radio'} name={question.id} checked={checked}
                  onChange={() => {
                    const selected = Array.isArray(answer) ? answer : []
                    setAnswers({ ...answers, [question.id]: question.kind !== 'multiple' ? option.id :
                      checked ? selected.filter(id => id !== option.id) : [...selected, option.id] })
                  }} />
                <span><InlineCode text={option.label} />
                  {result && <small>{question.correct.includes(option.id) ? vi.quiz.correct + ' ' : vi.quiz.incorrect + ' '}<InlineCode text={option.feedback} /></small>}
                </span>
              </label>
            })}
          </>}
        {result && <p className="feedback">
          <strong>{result.mistakes.includes(question.id) ? vi.quiz.yourAnswerIncorrect + ' ' : vi.quiz.yourAnswerCorrect + ' '}</strong><InlineCode text={question.explanation} />
        </p>}
      </fieldset>)}
      <div aria-live="polite">
        {result && <p><strong>{questions.length - result.mistakes.length}/{questions.length}{' ' + vi.quiz.correctCount}{Math.round(result.score)}%)</strong>
          {showMastery && (' · ' + (result.mastered ? vi.common.passed : vi.common.notPassed))}.</p>}
        {showMastery && missedRequired && <p>{vi.quiz.requiredMissed}</p>}
        {message && <p>{message}</p>}
      </div>
      {result ? <button type="button" onClick={retry} disabled={busy}>{vi.quiz.retry}</button> :
        <button type="submit" disabled={busy}>{vi.quiz.submit}</button>}
    </form>
    {attempts.length > 0 && <details className="mt-5">
      <summary>{vi.quiz.history}{attempts.length})</summary>
      <ul>{[...attempts].reverse().map(attempt => <li key={attempt.id}>
        {new Date(attempt.at).toLocaleString('vi-VN')} · {Math.round(attempt.score)}%{showMastery && (' · ' + (attempt.mastered ? vi.common.passed : vi.common.notPassed))}
      </li>)}</ul>
    </details>}
  </>
}
