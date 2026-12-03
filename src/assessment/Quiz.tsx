import { useState, type FormEvent } from 'react'
import type { Question } from '../curriculum/schema.ts'
import { grade, type Answers } from './grading.ts'
import { Code } from '../lesson/Code.tsx'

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

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!questions.every(question => answers[question.id]?.length)) {
      setMessage('Hãy trả lời tất cả câu hỏi trước khi chấm.')
      return
    }
    setBusy(true)
    setResult(grade(questions, answers))
    setMessage('')
    try {
      await save(kind, answers)
      setMessage('Đã lưu kết quả.')
    } catch {
      setMessage('Đã chấm bài. Trình duyệt chưa lưu được kết quả.')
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
        <legend>{index + 1}. {question.prompt}</legend>
        {question.kind === 'fill' ?
          <label className="block">Đáp án
            <input value={answers[question.id] ?? ''} onChange={event => setAnswers({ ...answers, [question.id]: event.target.value })} autoComplete="off" />
          </label> :
          <>
            {question.code && <Code code={question.code} />}
            {question.kind === 'multiple' && <p className="muted">Chọn tất cả đáp án đúng.</p>}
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
                <span>{option.label}
                  {result && <small>{question.correct.includes(option.id) ? 'Đáp án đúng. ' : 'Phương án sai. '}{option.feedback}</small>}
                </span>
              </label>
            })}
          </>}
        {result && <p className="feedback">
          <strong>{result.mistakes.includes(question.id) ? 'Cần xem lại. ' : 'Chính xác. '}</strong>{question.explanation}
        </p>}
      </fieldset>)}
      <div aria-live="polite">
        {result && <p><strong>{Math.round(result.score)}%</strong>{showMastery && (result.mastered ? ' · Đạt mastery' : ' · Cần ôn lại')}.</p>}
        {message && <p>{message}</p>}
      </div>
      {result ? <button type="button" onClick={retry} disabled={busy}>Làm bộ câu hỏi khác</button> :
        <button type="submit" disabled={busy}>Chấm bài</button>}
    </form>
    {attempts.length > 0 && <details className="mt-5">
      <summary>Lịch sử làm bài ({attempts.length})</summary>
      <ul>{[...attempts].reverse().map(attempt => <li key={attempt.id}>
        {new Date(attempt.at).toLocaleString('vi-VN')} · {Math.round(attempt.score)}%{showMastery && (attempt.mastered ? ' · Đạt mastery' : ' · Cần ôn lại')}
      </li>)}</ul>
    </details>}
  </>
}
