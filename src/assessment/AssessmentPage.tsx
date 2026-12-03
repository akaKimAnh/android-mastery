import { useState } from 'react'
import { lessons, lessonsById } from '../curriculum/catalog.ts'
import { roadmap } from '../curriculum/roadmap.ts'
import { recordExamAttempt, type ChangeProgress, type Progress } from '../progress/model.ts'
import { Quiz } from './Quiz.tsx'
import { selectQuestions, type AssessmentMode } from './assessment.ts'

const modes = [
  ['placement', 'Kiểm tra đầu vào'], ['module', 'Kiểm tra theo nhóm bài'], ['level', 'Kiểm tra theo cấp'],
] as const

export function AssessmentPage({ progress, mutate }: {
  progress: Progress
  mutate: (change: ChangeProgress) => Promise<void>
}) {
  const [mode, setMode] = useState<AssessmentMode>('placement')
  const [level, setLevel] = useState(0)
  const [moduleSelection, setModule] = useState('')
  const [active, setActive] = useState('')
  const levelLessons = lessons.filter(lesson => lesson.level === level)
  const modules = [...new Set(levelLessons.map(lesson => lesson.module))]
  const module = modules.includes(moduleSelection) ? moduleSelection : modules[0]
  const selected = mode === 'level' ? levelLessons : levelLessons.filter(lesson => lesson.module === module)
  const assessmentId = JSON.stringify([mode, level, mode === 'level' ? null : module])
  const history = progress.examAttempts.filter(attempt => attempt.assessmentId === assessmentId)
  const last = history.at(-1)
  const issues = new Set(last?.mistakes.map(id => id.split('/')[0]) ?? [])
  const publishedTopics = new Set(levelLessons.map(lesson => lesson.topic)).size
  const totalTopics = roadmap[level].topics.length
  const quiz = selectQuestions(selected, 'quiz', mode)
  const retry = selectQuestions(selected, 'retry', mode)

  return <>
    <h1>Kiểm tra kiến thức</h1>
    <p className="lead">Chọn nhóm bài hoặc cấp học bạn muốn kiểm tra. Kết quả sẽ gợi ý những bài nên xem lại.</p>
    <div className="panel filters">
      <label>Loại kiểm tra<select value={mode} onChange={event => {
        setMode(event.target.value as AssessmentMode)
        setActive('')
      }}>{modes.map(([value, title]) => <option key={value} value={value}>{title}</option>)}</select></label>
      <label>Cấp học<select value={level} onChange={event => {
        setLevel(Number(event.target.value))
        setModule('')
        setActive('')
      }}>{roadmap.map((item, index) => <option key={item.title} value={index}>{item.title}</option>)}</select></label>
      {mode !== 'level' && <label>Nhóm bài<select value={module ?? ''} disabled={!modules.length} onChange={event => {
        setModule(event.target.value)
        setActive('')
      }}>
        {modules.length ? modules.map(name => <option key={name}>{name}</option>) : <option value="">Chưa có nhóm bài</option>}
      </select></label>}
    </div>
    <section id="quiz" tabIndex={-1} className="panel dashboard-section">
      <h2>Phạm vi đề</h2>
      {selected.length > 0 ? <>
        <p>{selected.length} bài trong phạm vi này. Cấp {roadmap[level].title} hiện có {publishedTopics}/{totalTopics} nhóm chủ đề đã xuất bản.</p>
        <p>{mode === 'placement'
          ? 'Đề lấy một vài câu từ mỗi bài trong nhóm để bạn xem mình đã biết gì và cần học thêm phần nào.'
          : 'Đề dùng toàn bộ câu hỏi của các bài đã xuất bản trong phạm vi đã chọn.'}</p>
        {active === assessmentId ? <Quiz key={assessmentId} quiz={quiz} retryQuestions={retry} attempts={history}
          showMastery={false} save={(kind, answers) => {
            const id = crypto.randomUUID()
            const now = new Date()
            return mutate(state => recordExamAttempt(state, assessmentId, kind, kind === 'quiz' ? quiz : retry, answers, id, now))
          }} /> : <button type="button" onClick={() => setActive(assessmentId)}>Bắt đầu · {quiz.length} câu</button>}
      </> : <p>Chưa có bài xuất bản để tạo đề ở phạm vi đã chọn.</p>}
    </section>
    {last && <section className="panel dashboard-section">
      <h2>Kết quả gần nhất</h2>
      <p>{Math.round(last.score)}% · {last.scopeSize} câu · {new Date(last.at).toLocaleString('vi-VN')}</p>
      {!!issues.size && <><h3>Bài cần xem lại</h3><ul className="plain-list">{[...issues].map(id => <li key={id}>
        <a href={`#/lesson/${id}`}>{lessonsById.get(id)?.title ?? id}</a>
      </li>)}</ul></>}
    </section>}
  </>
}
