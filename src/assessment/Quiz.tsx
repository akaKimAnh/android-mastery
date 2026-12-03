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
      setMessage('Bạn còn câu chưa trả lời. Hãy làm hết các câu rồi bấm Chấm bài.')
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
        <legend>{index + 1}. <InlineCode text={question.prompt} /></legend>
        {showMastery && question.critical && <p className="muted">Bạn cần trả lời đúng câu này để qua bài.</p>}
        {question.kind === 'fill' ?
          <><label className="block">Nhập câu trả lời
            <input value={answers[question.id] ?? ''} onChange={event => setAnswers({ ...answers, [question.id]: event.target.value })}
              autoComplete="off" autoCapitalize="none" spellCheck={false} />
          </label>
          {question.ignoreCase && !result && <small className="muted">Chữ hoa và chữ thường đều được chấp nhận.</small>}
          {result && <p>Đáp án mẫu <code className="inline-code">{question.accepted[0]}</code></p>}</> :
          <>
            {question.code && <Code code={question.code} />}
            {question.kind !== 'boolean' && <p className="muted">{question.kind === 'multiple' ? 'Chọn tất cả phương án đúng.' : 'Chọn một phương án.'}</p>}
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
                  {result && <small>{question.correct.includes(option.id) ? 'Đúng. ' : 'Sai. '}<InlineCode text={option.feedback} /></small>}
                </span>
              </label>
            })}
          </>}
        {result && <p className="feedback">
          <strong>{result.mistakes.includes(question.id) ? 'Bạn trả lời chưa đúng. ' : 'Bạn trả lời đúng. '}</strong><InlineCode text={question.explanation} />
        </p>}
      </fieldset>)}
      <div aria-live="polite">
        {result && <p><strong>{questions.length - result.mistakes.length}/{questions.length} câu đúng ({Math.round(result.score)}%)</strong>
          {showMastery && (result.mastered ? ' · Đã qua bài' : ' · Chưa qua bài')}.</p>}
        {showMastery && missedRequired && <p>Bạn còn câu bắt buộc chưa trả lời đúng. Xem lời giải rồi thử bộ câu hỏi khác.</p>}
        {message && <p>{message}</p>}
      </div>
      {result ? <button type="button" onClick={retry} disabled={busy}>Làm bộ câu hỏi khác</button> :
        <button type="submit" disabled={busy}>Chấm bài</button>}
    </form>
    {attempts.length > 0 && <details className="mt-5">
      <summary>Lịch sử làm bài ({attempts.length})</summary>
      <ul>{[...attempts].reverse().map(attempt => <li key={attempt.id}>
        {new Date(attempt.at).toLocaleString('vi-VN')} · {Math.round(attempt.score)}%{showMastery && (attempt.mastered ? ' · Đã qua bài' : ' · Chưa qua bài')}
      </li>)}</ul>
    </details>}
  </>
}
