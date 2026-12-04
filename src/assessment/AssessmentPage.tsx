import { vi } from '../ui/vi.ts'
import { useState } from 'react'
import { lessons, lessonsById } from '../curriculum/catalog.ts'
import { roadmap } from '../curriculum/roadmap.ts'
import { recordExamAttempt, type ChangeProgress, type Progress } from '../progress/model.ts'
import { Quiz } from './Quiz.tsx'
import { selectQuestions, type AssessmentMode } from './assessment.ts'

const modes = [
  ['placement', vi.assessment.placement], ['module', vi.assessment.byModule], ['level', vi.assessment.byLevel],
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
    <h1>{vi.assessment.title}</h1>
    <p className="lead">{vi.assessment.intro}</p>
    <div className="panel filters">
      <label>{vi.assessment.kind}<select value={mode} onChange={event => {
        setMode(event.target.value as AssessmentMode)
        setActive('')
      }}>{modes.map(([value, title]) => <option key={value} value={value}>{title}</option>)}</select></label>
      <label>{vi.common.level}<select value={level} onChange={event => {
        setLevel(Number(event.target.value))
        setModule('')
        setActive('')
      }}>{roadmap.map((item, index) => <option key={item.title} value={index}>{item.title}</option>)}</select></label>
      {mode !== 'level' && <label>{vi.assessment.module}<select value={module ?? ''} disabled={!modules.length} onChange={event => {
        setModule(event.target.value)
        setActive('')
      }}>
        {modules.length ? modules.map(name => <option key={name}>{name}</option>) : <option value="">{vi.assessment.noModules}</option>}
      </select></label>}
    </div>
    <section id="quiz" tabIndex={-1} className="panel dashboard-section">
      <h2>{vi.assessment.scope}</h2>
      {selected.length > 0 ? <>
        <p>{selected.length}{' ' + vi.assessment.inScope + ' '}{roadmap[level].title}{' ' + vi.assessment.available + ' '}{publishedTopics}/{totalTopics}{' ' + vi.assessment.publishedTopics}</p>
        <p>{mode === 'placement'
          ? vi.assessment.placementIntro
          : vi.assessment.examIntro}</p>
        {active === assessmentId ? <Quiz key={assessmentId} quiz={quiz} retryQuestions={retry} attempts={history}
          showMastery={false} save={(kind, answers) => {
            const id = crypto.randomUUID()
            const now = new Date()
            return mutate(state => recordExamAttempt(state, assessmentId, kind, kind === 'quiz' ? quiz : retry, answers, id, now))
          }} /> : <button type="button" onClick={() => setActive(assessmentId)}>{vi.assessment.start + ' '}{quiz.length}{' ' + vi.assessment.questions}</button>}
      </> : <p>{vi.assessment.noLessons}</p>}
    </section>
    {last && <section className="panel dashboard-section">
      <h2>{vi.assessment.latest}</h2>
      <p>{Math.round(last.score)}% · {last.scopeSize}{' ' + vi.assessment.questionSeparator + ' '}{new Date(last.at).toLocaleString('vi-VN')}</p>
      {!!issues.size && <><h3>{vi.assessment.review}</h3><ul className="plain-list">{[...issues].map(id => <li key={id}>
        <a href={`#/lesson/${id}`}>{lessonsById.get(id)?.title ?? id}</a>
      </li>)}</ul></>}
    </section>}
  </>
}
