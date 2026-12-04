import { vi } from '../ui/vi.ts'
import { useEffect, useState } from 'react'
import type { Lesson } from '../curriculum/schema.ts'
import { Quiz } from '../assessment/Quiz.tsx'
import { masteryThreshold } from '../assessment/grading.ts'
import { recordAttempt, visitLesson, type ChangeProgress, type Progress } from '../progress/model.ts'
import { Code } from './Code.tsx'
import { lessonsById } from '../curriculum/catalog.ts'
import { termMatcher } from './Terms.tsx'

const sections = [
  ['concept', vi.reader.concept], ['examples', vi.reader.examples], ['tradeoffs', vi.reader.whenToUse],
  ['mistakes', vi.reader.mistakes], ['practice', vi.reader.practice], ['interview', vi.common.interview],
  ['summary', vi.reader.summary], ['quiz', vi.reader.quiz],
] as const
const sharedTerms = Object.entries(vi.terms).map(([term, meaning]) => ({ term, meaning }))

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
  const withTerms = termMatcher([...sharedTerms, ...lesson.glossary, ...lesson.definitions])

  useEffect(() => {
    if (!setVisited) void mutate(state => visitLesson(state, lesson.id)).catch(() => {})
  }, [lesson.id, mutate, setVisited])

  async function update(patch: { bookmark?: boolean; notes?: string }, ok: string) {
    try {
      await mutate(state => visitLesson(state, lesson.id, patch))
      setMessage(ok)
      if (patch.notes !== undefined) setDirty(false)
    } catch {
      setMessage(vi.common.saveFailure)
    }
  }

  return <>
    <a className="breadcrumb" href="#/roadmap">{vi.common.roadmap}</a>
    <div className="lesson-header">
      <div><p className="eyebrow">{lesson.module} <span>·</span> {vi.common.duration(lesson.minutes)}</p>
        <h1>{lesson.title}</h1><p className="lead term-text">{withTerms(lesson.overview)}</p></div>
      <button type="button" className="secondary" aria-pressed={!!entry?.bookmark}
        onClick={() => void update({ bookmark: !entry?.bookmark }, entry?.bookmark ? vi.reader.unbookmarked : vi.reader.bookmarked)}>
        {entry?.bookmark ? vi.reader.removeBookmark : vi.reader.bookmark}
      </button>
    </div>
    <div className="reader-grid">
      <nav className="toc panel" aria-label={vi.reader.contentsLabel}>
        <strong>{vi.reader.contents}</strong>
        {sections.map(([id, label]) => <button key={id} type="button" className="quiet" onClick={() => {
          const section = document.getElementById(id)
          section?.focus({ preventScroll: true })
          section?.scrollIntoView()
        }}>{label}</button>)}
      </nav>
      <article className="reader panel">
        <h2>{vi.reader.objectives}</h2>
        <ul>{lesson.objectives.map(objective => <li key={objective}>{objective}</li>)}</ul>
        {lesson.prerequisites.length > 0 && <>
          <h3>{vi.common.prerequisites}</h3>
          <ul>{lesson.prerequisites.map(id => <li key={id}><a href={`#/lesson/${id}`}>{lessonsById.get(id)?.title ?? id}</a></li>)}</ul>
        </>}
        <p className="notice">{lesson.assumptions}</p>
        <section id="concept" tabIndex={-1}>
          <h2>{vi.reader.concept}</h2>
          <p className="muted">{vi.reader.termHelp}</p>
          <dl>{lesson.definitions.map(item => <div key={item.term}><dt>{item.term}</dt><dd>{item.meaning}</dd></div>)}</dl>
          {lesson.mechanism.map(paragraph => <p className="term-text" key={paragraph}>{withTerms(paragraph)}</p>)}
          {lesson.diagram && <table className="diagram">
            <caption>{lesson.diagram.caption}</caption>
            <thead><tr>{lesson.diagram.headers.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead>
            <tbody>{lesson.diagram.rows.map(row => <tr key={row.state}><th scope="row">{row.state}</th><td>{row.first}</td><td>{row.second}</td></tr>)}</tbody>
          </table>}
        </section>
        <section id="examples" tabIndex={-1}>
          <h2>{vi.reader.examples}</h2>
          {lesson.examples.map(example => <div key={example.title}>
            <h3>{example.title}</h3><p>{example.context}</p>
            <p className="muted">{example.mode === 'kotlin-jvm' ? vi.reader.jvm : example.mode === 'android' ? vi.reader.android : vi.reader.illustrative}</p>
            <Code code={example.code} /><h4>{vi.reader.output}</h4><Code code={example.output} plain /><p className="term-text">{withTerms(example.explanation)}</p>
          </div>)}
        </section>
        <section id="tradeoffs" tabIndex={-1}>
          <h2>{vi.reader.tradeoffs}</h2>
          {lesson.applications.map(item => <div key={item.case}><h3>{item.case}</h3><p>{item.choice}</p><p>{item.tradeoff}</p></div>)}
        </section>
        <section id="mistakes" tabIndex={-1}>
          <h2>{vi.reader.mistakes}</h2>
          {lesson.mistakes.map(item => <div key={item.symptom}><h3>{item.symptom}</h3><p>{item.cause}</p><p>{item.fix}</p></div>)}
          <h3>{vi.reader.recommended}</h3><ul>{lesson.practices.map(item => <li key={item}>{item}</li>)}</ul>
        </section>
        <section id="practice" tabIndex={-1}>
          <h2>{vi.reader.exercises}</h2>
          <p>{vi.reader.practiceIntro}</p>
          {lesson.exercises.map(exercise => <div key={exercise.title}>
            <h3>{exercise.title}</h3><p>{exercise.task}</p>
            {exercise.mode && <p className="muted">{exercise.mode === 'android' ? vi.reader.android :
              exercise.mode === 'illustrative' ? vi.reader.illustrative : vi.reader.jvm}</p>}
            <Code code={exercise.starter} />
            <h4>{vi.reader.expected}</h4><Code code={exercise.expected} plain />
            <details><summary>{vi.reader.revealSolution}</summary><Code code={exercise.solution} /><p>{exercise.explanation}</p>
              <ul>{exercise.rubric.map(item => <li key={item}>{item}</li>)}</ul>
            </details>
          </div>)}
        </section>
        <section id="interview" tabIndex={-1}>
          <h2>{vi.common.interview}</h2>
          {lesson.interviews.map(item => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}
        </section>
        <section id="summary" tabIndex={-1}>
          <h2>{vi.reader.summary}</h2><ul>{lesson.summary.map(item => <li key={item}>{item}</li>)}</ul>
          <h3>{vi.reader.glossary}</h3><dl>{lesson.glossary.map(item => <div key={item.term}><dt>{item.term}</dt><dd>{item.meaning}</dd></div>)}</dl>
          <h3>{vi.reader.references}</h3><ul>{lesson.references.map(item => <li key={item.url}><a href={item.url}>{item.title}</a></li>)}</ul>
        </section>
        <section id="quiz" tabIndex={-1}>
          <h2>{vi.reader.quiz}</h2>
          <p>{vi.reader.threshold(masteryThreshold)}</p>
          <Quiz quiz={lesson.quiz} retryQuestions={lesson.retry} attempts={attempts} save={(kind, answers) => {
            const id = crypto.randomUUID()
            const now = new Date()
            return mutate(state => recordAttempt(state, lesson, kind, lesson[kind], answers, id, now))
          }} />
        </section>
        <section>
          <h2>{vi.reader.notes}</h2>
          <label htmlFor="notes">{vi.reader.notesLabel}</label>
          <textarea id="notes" value={dirty ? note : entry?.notes ?? ''} onChange={event => { setNote(event.target.value); setDirty(true) }} rows={4} />
          <button type="button" disabled={!dirty} onClick={() => void update({ notes: note }, vi.reader.notesSaved)}>{vi.reader.saveNotes}</button>
        </section>
        <p role="status">{message}</p>
      </article>
    </div>
  </>
}
