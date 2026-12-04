import { vi } from './ui/vi.ts'
import { useCallback, useEffect, useState } from 'react'
import { lessons, lessonsById, lessonsByTopic } from './curriculum/catalog.ts'
import { roadmap } from './curriculum/roadmap.ts'
import type { Lesson } from './curriculum/schema.ts'
import { studyGuide } from './curriculum/study-guide.ts'
import { Reader } from './lesson/Reader.tsx'
import { InlineCode } from './lesson/Code.tsx'
import { cardKey, emptyProgress, type ChangeProgress, type Progress } from './progress/model.ts'
import { openProgress, parseBackup, readProgress, replaceProgress, writeProgress } from './progress/storage.ts'
import { localDay, reschedule } from './review/schedule.ts'
import { useOffline } from './offline.ts'
import { AssessmentPage } from './assessment/AssessmentPage.tsx'
import { Handbook } from './handbook/Handbook.tsx'

const nav = [
  ['/', vi.common.overview, '⌂'], ['/roadmap', vi.common.roadmap, '▤'], ['/review', vi.common.review, '↻'],
  ['/assessment', vi.common.assessment, '✓'], ['/interview', vi.common.interview, '◫'], ['/handbook', vi.common.handbook, '▱'],
  ['/settings', vi.common.settings, '⚙'],
] as const
const allCards = lessons.flatMap(lesson => lesson.cards.map(card => ({
  ...card, lessonId: lesson.id, lessonTitle: lesson.title, key: cardKey(lesson.id, card.id),
})))

function route() {
  return location.hash.slice(1) || '/'
}

function searchKey(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd')
}

function currentDue(progress: Progress) {
  const today = localDay(new Date())
  return allCards.flatMap(card => {
    const state = progress.reviews[card.key]
    return state && state.due <= today ? [{ ...card, ...state }] : []
  }).sort((left, right) => left.due.localeCompare(right.due))
}

function Dashboard({ progress }: { progress: Progress }) {
  const mastered = new Set(progress.attempts.filter(item => item.mastered).map(item => item.lessonId))
  const next = lessons.find(lesson => !mastered.has(lesson.id))
  const due = currentDue(progress).length
  const weak = progress.attempts.filter((attempt, index) =>
    !attempt.mastered && !progress.attempts.slice(index + 1).some(later => later.lessonId === attempt.lessonId))
  return <>
    <header className="hero">
      <div className="hero-copy">
        <h1>{vi.dashboard.title}<span>{vi.dashboard.subtitle}</span></h1>
        <p>{vi.dashboard.intro}</p>
        <div className="hero-actions">
          <a className="button" href={next ? `#/lesson/${next.id}` : '#/review'}>{next ? vi.dashboard.openLesson : vi.dashboard.openReview} <span aria-hidden="true">→</span></a>
          <a className="button hero-secondary" href="#/roadmap">{vi.dashboard.openRoadmap}</a>
        </div>
      </div>
      <div className="hero-preview">
        <div className="next-card">
          <p className="eyebrow">{next ? vi.dashboard.nextLesson : vi.dashboard.progress}</p>
          <h2>{next?.title ?? vi.dashboard.allPassed}</h2>
          {next && <p>{roadmap[next.level].title} · {vi.common.duration(next.minutes)}</p>}
          <progress className="progress-meter" aria-label={vi.dashboard.progressLabel} value={mastered.size} max={lessons.length} />
          <p className="next-caption">{vi.dashboard.passedPrefix + ' '}{mastered.size}/{lessons.length}{' ' + vi.common.lesson}</p>
        </div>
      </div>
    </header>
    <div className="stats" role="group" aria-label={vi.dashboard.stats}>
      <a className="panel stat" href="#/roadmap"><span className="stat-icon" aria-hidden="true">▤</span><span>{vi.dashboard.passedCount + ' '}<strong>{mastered.size}<small>/{lessons.length}</small></strong></span></a>
      <div className="panel stat"><span className="stat-icon" aria-hidden="true">✓</span><span>{vi.dashboard.attemptCount + ' '}<strong>{progress.attempts.length}</strong></span></div>
      <a className="panel stat" href="#/review"><span className="stat-icon" aria-hidden="true">↻</span><span>{vi.dashboard.dueCount + ' '}<strong>{due}</strong></span></a>
    </div>
    <div className="dashboard-grid">
      <section className="panel dashboard-section">
        <div className="section-heading"><h2>{vi.dashboard.levels}</h2><a href="#/roadmap">{vi.common.roadmap + ' '}<span aria-hidden="true">→</span></a></div>
        <ol className="level-progress">{roadmap.map((level, index) => {
          const available = lessons.filter(lesson => lesson.level === index)
          const done = available.filter(lesson => mastered.has(lesson.id)).length
          const modules = new Set(available.map(lesson => lesson.module))
          return <li key={level.title}>
            <span className="level-index" aria-hidden="true">L{index}</span>
            <div className="level-progress-content">
              <div className="level-progress-title"><a href={`#/roadmap/${index}`}>{level.title}</a><span>{done}/{available.length}{' ' + vi.common.lesson}</span></div>
              <progress className="progress-meter" aria-label={vi.dashboard.levelProgressLabel(level.title)} value={done} max={available.length || 1} />
              <details>
                <summary>{vi.dashboard.modules}</summary>
                <ul>{[...modules].map(name => {
                  const items = available.filter(lesson => lesson.module === name)
                  return <li key={name}>{name} · {items.filter(lesson => mastered.has(lesson.id)).length}/{items.length}</li>
                })}</ul>
              </details>
            </div>
          </li>
        })}</ol>
      </section>
      <div className="dashboard-stack">
        <section className="panel dashboard-section">
          <h2>{vi.dashboard.recent}</h2>
          {progress.attempts.length ? <ul className="plain-list">{progress.attempts.slice(-5).reverse().map(item =>
            <li key={item.id}><a href={`#/lesson/${item.lessonId}`}>{lessonsById.get(item.lessonId)?.title ?? item.lessonId}</a><strong>{Math.round(item.score)}%</strong></li>,
          )}</ul> : <p className="empty-state">{vi.dashboard.noResults}</p>}
        </section>
        <section className="panel dashboard-section">
          <h2>{vi.dashboard.weak}</h2>
          {weak.length ? <ul className="plain-list">{weak.map(item => <li key={item.id}>
            <a href={`#/lesson/${item.lessonId}`}>{lessonsById.get(item.lessonId)?.title ?? item.lessonId}</a>
            <span>{item.mistakes.length}{' ' + vi.dashboard.mistakes}</span>
          </li>)}</ul> : <p className="empty-state">{vi.dashboard.nothingWeak}</p>}
        </section>
      </div>
    </div>
  </>
}

function Roadmap({ level, progress }: { level: string; progress: Progress }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState(level)
  const [published, setPublished] = useState(false)
  const terms = searchKey(query.trim()).split(/\s+/).filter(Boolean)
  const matches = (text: string) => {
    const key = searchKey(text)
    return terms.every(term => key.includes(term))
  }
  const matched = roadmap.flatMap((item, index) => {
    if (filter && Number(filter) !== index) return []
    const rows = item.topics.flatMap<{ id: string; name: string; lesson?: Lesson }>(([id, name]) => {
      const topicLessons = lessonsByTopic.get(id)
      if (!topicLessons) return !published && matches(name) ? [{ id, name, lesson: undefined }] : []
      return topicLessons.filter(lesson => matches([
        name, lesson.title, lesson.module, ...lesson.glossary.map(term => term.term),
      ].join(' '))).map(lesson => ({ id: lesson.id, name, lesson }))
    })
    return rows.length ? [{ ...item, index, rows }] : []
  })
  return <>
    <header className="page-intro">
      <h1>{vi.roadmap.title}</h1>
      <p className="lead">{vi.roadmap.intro}</p>
    </header>
    {!level && <section className="panel level-list study-guide">
      <h2>{vi.roadmap.stages}</h2>
      <p>{vi.roadmap.stageIntro}</p>
      {studyGuide.map((stage, index) => <details key={stage.title}>
        <summary>{index + 1}. {stage.title}</summary>
        <h3>{stage.project}</h3>
        <p>{stage.goal}</p>
        <ul>{stage.lessons.map(id => <li key={id}>
          <a href={`#/lesson/${id}`}>{lessonsById.get(id)?.title}</a>
        </li>)}</ul>
      </details>)}
      <details>
        <summary>{vi.roadmap.extraTopics}</summary>
        <p>{vi.roadmap.extraDetails}</p>
      </details>
      <p className="muted">{vi.roadmap.sourcePrefix + ' '}<a href="https://dantech.academy/kotlin-android-roadmap">{vi.roadmap.sourceLabel}</a>{vi.roadmap.sourceVersion}</p>
    </section>}
    <div className="filters panel">
      <label>{vi.roadmap.search}<input type="search" placeholder={vi.roadmap.searchExample} value={query} onChange={event => setQuery(event.target.value)} /></label>
      <label>{vi.common.level}<select value={filter} onChange={event => setFilter(event.target.value)}>
        <option value="">{vi.common.allLevels}</option>{roadmap.map((item, index) => <option key={item.title} value={index}>{item.title}</option>)}
      </select></label>
      <label className="option"><input type="checkbox" checked={published} onChange={event => setPublished(event.target.checked)} />{' ' + vi.roadmap.onlyPublished}</label>
    </div>
    {matched.length ? matched.map(item => <section className="panel level-list" key={item.title}>
      <header className="level-header"><span className="level-index" aria-hidden="true">L{item.index}</span><div><h2>{item.title}</h2><p>{item.outcome}</p></div></header>
      <ul className="lesson-list">
        {item.rows.map(({ id, name, lesson }) => {
          if (!lesson) return <li className="topic" key={id}><span>{name}</span><span className="lesson-status">{vi.roadmap.unavailable}</span></li>
          const mastered = progress.attempts.some(attempt => attempt.lessonId === lesson.id && attempt.mastered)
          const visited = !!progress.lessons[lesson.id]
          return <li className="topic" key={lesson.id}>
            <div><a href={`#/lesson/${lesson.id}`}>{lesson.title}</a>
              {lesson.prerequisites.length > 0 && <small>{vi.common.prerequisites + ' '}{lesson.prerequisites.map(key => lessonsById.get(key)?.title).join(' · ')}</small>}
            </div>
            <span className={mastered ? 'lesson-status achieved' : 'lesson-status'}>{mastered ? vi.common.passed : visited ? vi.roadmap.inProgress : vi.common.duration(lesson.minutes)}</span>
          </li>
        })}
      </ul>
    </section>) : <p>{vi.roadmap.noResults}</p>}
  </>
}

function Review({ progress, mutate }: { progress: Progress; mutate: (change: ChangeProgress) => Promise<void> }) {
  const [revealed, setRevealed] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const due = currentDue(progress)
  const nearest = Object.values(progress.reviews).map(item => item.due).sort()[0]
  const next = due[0]
  const wrongQuestions = new Map(lessons.flatMap(lesson => {
    const mistakes = new Set(progress.attempts.filter(attempt => attempt.lessonId === lesson.id).flatMap(attempt => attempt.mistakes))
    return [...lesson.quiz, ...lesson.retry].filter(question => mistakes.has(question.id))
      .map(question => [`${lesson.id}/${question.id}`, { lesson, question }] as const)
  }))
  async function answer(remembered: boolean) {
    setBusy(true)
    try {
      await mutate(state => {
        const current = state.reviews[next.key]
        if (!current || current.due !== next.due || current.stage !== next.stage) return state
        return { ...state, reviews: { ...state.reviews, [next.key]: reschedule(new Date(), current.stage, remembered) } }
      })
      setRevealed('')
      setMessage(vi.review.saved)
    } catch {
      setMessage(vi.review.saveFailure)
    } finally {
      setBusy(false)
    }
  }
  return <>
    <h1>{vi.review.title}</h1>
    <p className="lead">{due.length}{' ' + vi.review.dueSuffix + ' '}{due.filter(item => item.due < localDay(new Date())).length}{' ' + vi.review.overdueSuffix}</p>
    {next ? <section className="panel dashboard-section">
      <a href={`#/lesson/${next.lessonId}`}>{next.lessonTitle}</a>
      <h2>{next.prompt}</h2>
      {revealed === next.key ? <><p>{next.answer}</p>
        <div className="flex flex-wrap gap-3">
          <button disabled={busy} onClick={() => void answer(true)}>{vi.review.remembered}</button>
          <button disabled={busy} className="secondary" onClick={() => void answer(false)}>{vi.review.forgotten}</button>
        </div></> : <button onClick={() => setRevealed(next.key)}>{vi.review.reveal}</button>}
    </section> : <div className="panel dashboard-section">{nearest ?
      <p>{vi.review.nextDate + ' '}<strong>{nearest}</strong>.</p> :
      <p>{vi.review.noCards}</p>}</div>}
    <p role="status">{message}</p>
    {wrongQuestions.size > 0 && <section className="panel dashboard-section">
      <h2>{vi.review.mistakes}</h2>
      {[...wrongQuestions].map(([key, { lesson, question }]) => <details key={key}>
        <summary><InlineCode text={question.prompt} /></summary>
        <p><InlineCode text={question.explanation} /></p>
        <a href={`#/lesson/${lesson.id}`}>{lesson.title}</a>
      </details>)}
    </section>}
  </>
}

function Interview() {
  const [query, setQuery] = useState('')
  const [level, setLevel] = useState('')
  const matches = lessons.filter(lesson => !level || Number(level) === lesson.level).flatMap(lesson =>
    lesson.interviews.filter(item => searchKey(`${lesson.title} ${item.question}`).includes(searchKey(query))).map(item => ({ ...item, lesson })),
  )
  return <>
    <h1>{vi.interview.title}</h1>
    <div className="filters panel">
      <label>{vi.interview.search}<input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <label>{vi.common.level}<select value={level} onChange={event => setLevel(event.target.value)}>
        <option value="">{vi.common.allLevels}</option>{roadmap.map((item, index) => <option key={item.title} value={index}>{item.title}</option>)}
      </select></label>
    </div>
    {matches.length ? matches.map(item => <details className="panel dashboard-section" key={item.question}>
      <summary>{item.question}</summary><p>{item.answer}</p><a href={`#/lesson/${item.lesson.id}`}>{item.lesson.title}</a>
    </details>) : <p>{vi.interview.noResults}</p>}
  </>
}

function Settings({ progress, mutate, replace }: {
  progress: Progress
  mutate: (change: ChangeProgress) => Promise<void>
  replace: (value: Progress) => Promise<void>
}) {
  const [message, setMessage] = useState('')
  const [backup, setBackup] = useState<Progress>()
  const [reset, setReset] = useState(false)
  async function save(commit: () => Promise<void>, success: string) {
    try {
      await commit()
      setMessage(success)
      setBackup(undefined)
      setReset(false)
    } catch {
      setMessage(vi.common.saveFailure)
    }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `android-mastery-${localDay(new Date())}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return <>
    <h1>{vi.common.settings}</h1>
    <section className="panel dashboard-section">
      <h2>{vi.settings.appearance}</h2>
      <label>{vi.settings.theme}<select value={progress.theme} onChange={event => {
        const theme = event.target.value as Progress['theme']
        void save(() => mutate(state => ({ ...state, theme })), vi.settings.themeSaved)
      }}><option value="system">{vi.settings.system}</option><option value="light">{vi.settings.light}</option><option value="dark">{vi.settings.dark}</option></select></label>
      <label>{vi.settings.fontSize}<select value={progress.reading} onChange={event => {
        const reading = event.target.value as Progress['reading']
        void save(() => mutate(state => ({ ...state, reading })), vi.settings.fontSizeSaved)
      }}><option value="standard">{vi.settings.standard}</option><option value="large">{vi.settings.large}</option></select></label>
    </section>
    <section className="panel dashboard-section">
      <h2>{vi.settings.data}</h2>
      <p>{vi.settings.backupIntro}</p>
      <button onClick={download}>{vi.settings.download}</button>
      <label className="mt-4">{vi.settings.selectFile}<input type="file" accept=".json,application/json" onChange={async event => {
        const file = event.target.files?.[0]
        event.target.value = ''
        setBackup(undefined)
        if (!file) return
        try {
          setBackup(parseBackup(await file.text()))
          setMessage(vi.settings.validBackup)
        } catch {
          setMessage(vi.settings.invalidBackup)
        }
      }} /></label>
      {backup && <button onClick={() => void save(() => replace(backup), vi.settings.restored)}>{vi.settings.restore}</button>}
      <div className="mt-4">
        {reset ? <div className="notice"><p>{vi.settings.resetWarning}</p>
          <div className="flex gap-3"><button onClick={() => void save(() => replace(emptyProgress()), vi.settings.resetDone)}>{vi.settings.confirmReset}</button>
            <button className="secondary" onClick={() => setReset(false)}>{vi.common.cancel}</button></div></div> :
          <button className="secondary" onClick={() => { setReset(true); setBackup(undefined) }}>{vi.settings.reset}</button>}
      </div>
    </section>
    <p role="status">{message}</p>
  </>
}

export function App() {
  const [page, setPage] = useState(route)
  const [db, setDb] = useState<IDBDatabase>()
  const [progress, setProgress] = useState(emptyProgress)
  const [storage, setStorage] = useState('')
  const { offline, update } = useOffline()

  useEffect(() => {
    const onHash = () => { setPage(route()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    let cancelled = false
    let connection: IDBDatabase | undefined
    openProgress().then(async opened => {
      connection = opened
      if (cancelled) { opened.close(); return }
      try {
        const loaded = await readProgress(opened)
        if (!cancelled) setProgress(loaded)
      } catch {
        if (!cancelled) setStorage(vi.app.readFailure)
      } finally {
        if (!cancelled) setDb(opened)
      }
    }).catch(() => {
      if (!cancelled) setStorage(vi.app.storageUnavailable)
    })
    return () => { cancelled = true; connection?.close() }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = progress.theme
    document.documentElement.dataset.reading = progress.reading
  }, [progress.theme, progress.reading])

  const mutate = useCallback(async (change: ChangeProgress) => {
    if (!db) throw new Error(vi.app.storageNotReady)
    const next = await writeProgress(db, change)
    setProgress(next)
  }, [db])

  async function replace(value: Progress) {
    if (!db) throw new Error(vi.app.storageNotReady)
    setProgress(await replaceProgress(db, value))
    setStorage('')
  }

  const [, view, slug] = page.split('/')
  const lesson = view === 'lesson' && slug ? lessonsById.get(slug) : undefined
  const title = lesson?.title ?? nav.find(([path]) => path === `/${view}`)?.[1]
  useEffect(() => {
    document.title = title ? `${title} | ${vi.common.brand}` : vi.common.brand
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [page, title])

  return <>
    <a className="skip" href="#main" onClick={event => { event.preventDefault(); document.getElementById('main')?.focus() }}>{vi.app.skipLink}</a>
    <aside className="sidebar">
      <a className="brand" href="#/"><span className="brand-mark" aria-hidden="true">A</span>{' ' + vi.common.brand}</a>
      <nav aria-label={vi.app.mainNavigation}>{nav.map(([path, label, icon]) => <a key={path} href={`#${path}`}
        aria-current={page === path || (path === '/roadmap' && ['roadmap', 'lesson'].includes(view)) ? 'page' : undefined}><span aria-hidden="true">{icon}</span>{label}</a>)}</nav>
      <div className="offline" role="status">{offline}{update && <button onClick={update}>{vi.app.update}</button>}</div>
    </aside>
    <main id="main" tabIndex={-1}>
      {storage && <p role="alert" className="notice">{storage}</p>}
      {!view ? <Dashboard progress={progress} /> : view === 'roadmap' ?
        <Roadmap key={page} level={slug ?? ''} progress={progress} /> : lesson ?
          <Reader key={lesson.id} lesson={lesson} progress={progress} mutate={mutate} /> :
          view === 'review' ? <Review progress={progress} mutate={mutate} /> :
            view === 'interview' ? <Interview /> : view === 'assessment' ? <AssessmentPage progress={progress} mutate={mutate} /> :
              view === 'handbook' ? <Handbook /> :
              view === 'settings' ? <Settings progress={progress} mutate={mutate} replace={replace} /> :
              <><h1>{vi.app.missingPage}</h1><a href="#/roadmap">{vi.app.backToRoadmap}</a></>}
    </main>
  </>
}
