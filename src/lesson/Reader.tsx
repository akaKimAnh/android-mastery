import { useEffect, useState } from 'react'
import type { Lesson } from '../curriculum/schema.ts'
import { Quiz } from '../assessment/Quiz.tsx'
import { masteryThreshold } from '../assessment/grading.ts'
import { recordAttempt, visitLesson, type ChangeProgress, type Progress } from '../progress/model.ts'
import { Code } from './Code.tsx'
import { lessonsById } from '../curriculum/catalog.ts'

const sections = [
  ['concept', 'Cơ chế'], ['examples', 'Ví dụ'], ['tradeoffs', 'Khi nào nên dùng'],
  ['mistakes', 'Lỗi và cách sửa'], ['practice', 'Bài tập'], ['interview', 'Phỏng vấn'],
  ['summary', 'Tổng kết'], ['quiz', 'Kiểm tra cuối bài'],
] as const

export function Reader({ lesson, progress, mutate }: {
  lesson: Lesson
  progress: Progress
  mutate: (change: ChangeProgress) => Promise<void>
}) {
  const entry = progress.lessons[lesson.id]
  const [note, setNote] = useState(entry?.notes ?? '')
  const [dirty, setDirty] = useState(false)
  const [message, setMessage] = useState('')
  const attempts = progress.attempts.filter(attempt => attempt.lessonId === lesson.id)
  const setVisited = !!entry

  useEffect(() => {
    if (!setVisited) void mutate(state => visitLesson(state, lesson.id)).catch(() => {})
  }, [lesson.id, mutate, setVisited])

  async function update(patch: { bookmark?: boolean; notes?: string }, ok: string) {
    try {
      await mutate(state => visitLesson(state, lesson.id, patch))
      setMessage(ok)
      if (patch.notes !== undefined) setDirty(false)
    } catch {
      setMessage('Trình duyệt chưa lưu được thay đổi.')
    }
  }

  return <>
    <a className="breadcrumb" href="#/roadmap">Lộ trình</a>
    <div className="lesson-header">
      <div><p className="eyebrow">{lesson.module} <span>·</span> {lesson.minutes} phút</p>
        <h1>{lesson.title}</h1><p className="lead">{lesson.overview}</p></div>
      <button type="button" className="secondary" aria-pressed={!!entry?.bookmark}
        onClick={() => void update({ bookmark: !entry?.bookmark }, entry?.bookmark ? 'Đã bỏ đánh dấu.' : 'Đã đánh dấu bài học.')}>
        {entry?.bookmark ? 'Bỏ đánh dấu' : 'Đánh dấu'}
      </button>
    </div>
    <div className="reader-grid">
      <nav className="toc panel" aria-label="Mục lục bài học">
        <strong>Mục lục</strong>
        {sections.map(([id, label]) => <button key={id} type="button" className="quiet" onClick={() => {
          const section = document.getElementById(id)
          section?.focus({ preventScroll: true })
          section?.scrollIntoView()
        }}>{label}</button>)}
      </nav>
      <article className="reader panel">
        <h2>Mục tiêu học tập</h2>
        <ul>{lesson.objectives.map(objective => <li key={objective}>{objective}</li>)}</ul>
        {lesson.prerequisites.length > 0 && <>
          <h3>Nên học trước</h3>
          <ul>{lesson.prerequisites.map(id => <li key={id}><a href={`#/lesson/${id}`}>{lessonsById.get(id)?.title ?? id}</a></li>)}</ul>
        </>}
        <p className="notice">{lesson.assumptions}</p>
        <section id="concept" tabIndex={-1}>
          <h2>Cơ chế</h2>
          <dl>{lesson.definitions.map(item => <div key={item.term}><dt>{item.term}</dt><dd>{item.meaning}</dd></div>)}</dl>
          {lesson.mechanism.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          {lesson.diagram && <table className="diagram">
            <caption>{lesson.diagram.caption}</caption>
            <thead><tr>{lesson.diagram.headers.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead>
            <tbody>{lesson.diagram.rows.map(row => <tr key={row.state}><th scope="row">{row.state}</th><td>{row.first}</td><td>{row.second}</td></tr>)}</tbody>
          </table>}
        </section>
        <section id="examples" tabIndex={-1}>
          <h2>Ví dụ</h2>
          {lesson.examples.map(example => <div key={example.title}>
            <h3>{example.title}</h3><p>{example.context}</p>
            <p className="muted">{example.mode === 'kotlin-jvm' ? 'Chạy bằng Kotlin/JVM' : example.mode === 'android' ? 'Chạy trong dự án Android' : 'Mã minh họa'}</p>
            <Code code={example.code} /><h4>Kết quả</h4><Code code={example.output} plain /><p>{example.explanation}</p>
          </div>)}
        </section>
        <section id="tradeoffs" tabIndex={-1}>
          <h2>Khi nào nên dùng và cần cân nhắc gì?</h2>
          {lesson.applications.map(item => <div key={item.case}><h3>{item.case}</h3><p>{item.choice}</p><p>{item.tradeoff}</p></div>)}
        </section>
        <section id="mistakes" tabIndex={-1}>
          <h2>Lỗi và cách sửa</h2>
          {lesson.mistakes.map(item => <div key={item.symptom}><h3>{item.symptom}</h3><p>{item.cause}</p><p>{item.fix}</p></div>)}
          <h3>Cách làm nên áp dụng</h3><ul>{lesson.practices.map(item => <li key={item}>{item}</li>)}</ul>
        </section>
        <section id="practice" tabIndex={-1}>
          <h2>Bài tập thực hành</h2>
          <p>Hãy làm bài trước rồi đối chiếu với lời giải và các tiêu chí tự kiểm tra bên dưới.</p>
          {lesson.exercises.map(exercise => <div key={exercise.title}>
            <h3>{exercise.title}</h3><p>{exercise.task}</p>
            {exercise.mode && <p className="muted">{exercise.mode === 'android' ? 'Chạy trong dự án Android' :
              exercise.mode === 'illustrative' ? 'Mã minh họa' : 'Chạy bằng Kotlin/JVM'}</p>}
            <Code code={exercise.starter} />
            <h4>Kết quả mong đợi</h4><Code code={exercise.expected} plain />
            <details><summary>Xem lời giải và tiêu chí tự chấm</summary><Code code={exercise.solution} /><p>{exercise.explanation}</p>
              <ul>{exercise.rubric.map(item => <li key={item}>{item}</li>)}</ul>
            </details>
          </div>)}
        </section>
        <section id="interview" tabIndex={-1}>
          <h2>Phỏng vấn</h2>
          {lesson.interviews.map(item => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}
        </section>
        <section id="summary" tabIndex={-1}>
          <h2>Tổng kết</h2><ul>{lesson.summary.map(item => <li key={item}>{item}</li>)}</ul>
          <h3>Thuật ngữ</h3><dl>{lesson.glossary.map(item => <div key={item.term}><dt>{item.term}</dt><dd>{item.meaning}</dd></div>)}</dl>
          <h3>Tài liệu chính thức</h3><ul>{lesson.references.map(item => <li key={item.url}><a href={item.url}>{item.title}</a></li>)}</ul>
        </section>
        <section id="quiz" tabIndex={-1}>
          <h2>Kiểm tra cuối bài</h2>
          <p>Để qua bài và mở thẻ ôn, bạn cần trả lời đúng ít nhất {masteryThreshold}% số câu và không được sai câu bắt buộc. Các câu bắt buộc có ghi chú ngay dưới đề.</p>
          <Quiz quiz={lesson.quiz} retryQuestions={lesson.retry} attempts={attempts} save={(kind, answers) => {
            const id = crypto.randomUUID()
            const now = new Date()
            return mutate(state => recordAttempt(state, lesson, kind, lesson[kind], answers, id, now))
          }} />
        </section>
        <section>
          <h2>Ghi chú cá nhân</h2>
          <label htmlFor="notes">Những điều muốn nhớ sau bài học</label>
          <textarea id="notes" value={dirty ? note : entry?.notes ?? ''} onChange={event => { setNote(event.target.value); setDirty(true) }} rows={4} />
          <button type="button" disabled={!dirty} onClick={() => void update({ notes: note }, 'Đã lưu ghi chú.')}>Lưu ghi chú</button>
        </section>
        <p role="status">{message}</p>
      </article>
    </div>
  </>
}
