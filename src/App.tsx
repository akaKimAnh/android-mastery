import { useCallback, useEffect, useState } from 'react'
import { lessons, lessonsById, lessonsByTopic } from './curriculum/catalog.ts'
import { roadmap } from './curriculum/roadmap.ts'
import { Reader } from './lesson/Reader.tsx'
import { InlineCode } from './lesson/Code.tsx'
import { cardKey, emptyProgress, type ChangeProgress, type Progress } from './progress/model.ts'
import { openProgress, parseBackup, readProgress, replaceProgress, writeProgress } from './progress/storage.ts'
import { localDay, reschedule } from './review/schedule.ts'
import { useOffline } from './offline.ts'
import { AssessmentPage } from './assessment/AssessmentPage.tsx'
import { Handbook } from './handbook/Handbook.tsx'

const nav = [
  ['/', 'Tổng quan', '⌂'], ['/roadmap', 'Lộ trình', '▤'], ['/review', 'Ôn tập', '↻'],
  ['/assessment', 'Kiểm tra', '✓'], ['/interview', 'Phỏng vấn', '◫'], ['/handbook', 'Sổ tay Android', '▱'],
  ['/settings', 'Cài đặt', '⚙'],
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
        <h1>Tự học Android<span>Từ Foundation đến Expert</span></h1>
        <p>Luyện Kotlin, xây dựng ứng dụng và học cách thiết kế hệ thống Android qua ví dụ, bài tập và ôn tập.</p>
        <div className="hero-actions">
          <a className="button" href={next ? `#/lesson/${next.id}` : '#/review'}>{next ? 'Vào bài học' : 'Mở lịch ôn'} <span aria-hidden="true">→</span></a>
          <a className="button hero-secondary" href="#/roadmap">Xem lộ trình</a>
        </div>
      </div>
      <div className="hero-preview">
        <div className="next-card">
          <p className="eyebrow">{next ? 'Bài tiếp theo' : 'Tiến độ học'}</p>
          <h2>{next?.title ?? 'Bạn đã qua tất cả các bài'}</h2>
          {next && <p>{roadmap[next.level].title} · {next.minutes} phút</p>}
          <progress className="progress-meter" aria-label="Tiến độ toàn bộ giáo trình" value={mastered.size} max={lessons.length} />
          <p className="next-caption">Đã qua {mastered.size}/{lessons.length} bài</p>
        </div>
      </div>
    </header>
    <div className="stats" role="group" aria-label="Thống kê học tập">
      <a className="panel stat" href="#/roadmap"><span className="stat-icon" aria-hidden="true">▤</span><span>Số bài đã qua <strong>{mastered.size}<small>/{lessons.length}</small></strong></span></a>
      <div className="panel stat"><span className="stat-icon" aria-hidden="true">✓</span><span>Lần làm bài kiểm tra <strong>{progress.attempts.length}</strong></span></div>
      <a className="panel stat" href="#/review"><span className="stat-icon" aria-hidden="true">↻</span><span>Thẻ ôn đến hạn <strong>{due}</strong></span></a>
    </div>
    <div className="dashboard-grid">
      <section className="panel dashboard-section">
        <div className="section-heading"><h2>Tiến độ theo cấp</h2><a href="#/roadmap">Lộ trình <span aria-hidden="true">→</span></a></div>
        <ol className="level-progress">{roadmap.map((level, index) => {
          const available = lessons.filter(lesson => lesson.level === index)
          const done = available.filter(lesson => mastered.has(lesson.id)).length
          const modules = new Set(available.map(lesson => lesson.module))
          return <li key={level.title}>
            <span className="level-index" aria-hidden="true">L{index}</span>
            <div className="level-progress-content">
              <div className="level-progress-title"><a href={`#/roadmap/${index}`}>{level.title}</a><span>{done}/{available.length} bài</span></div>
              <progress className="progress-meter" aria-label={`Tiến độ ${level.title}`} value={done} max={available.length || 1} />
              <details>
                <summary>Tiến độ theo nhóm bài</summary>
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
          <h2>Kết quả gần đây</h2>
          {progress.attempts.length ? <ul className="plain-list">{progress.attempts.slice(-5).reverse().map(item =>
            <li key={item.id}><a href={`#/lesson/${item.lessonId}`}>{lessonsById.get(item.lessonId)?.title ?? item.lessonId}</a><strong>{Math.round(item.score)}%</strong></li>,
          )}</ul> : <p className="empty-state">Điểm sẽ xuất hiện sau khi bạn làm bài kiểm tra cuối bài.</p>}
        </section>
        <section className="panel dashboard-section">
          <h2>Chủ đề cần xem lại</h2>
          {weak.length ? <ul className="plain-list">{weak.map(item => <li key={item.id}>
            <a href={`#/lesson/${item.lessonId}`}>{lessonsById.get(item.lessonId)?.title ?? item.lessonId}</a>
            <span>{item.mistakes.length} câu sai</span>
          </li>)}</ul> : <p className="empty-state">Chưa có bài nào cần xem lại dựa trên kết quả làm bài.</p>}
        </section>
      </div>
    </div>
  </>
}

function Roadmap({ level, progress }: { level: string; progress: Progress }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState(level)
  const [published, setPublished] = useState(false)
  const matched = roadmap.flatMap((item, index) => {
    if (filter && Number(filter) !== index) return []
    const topics = item.topics.filter(([id, name]) => searchKey(name).includes(searchKey(query)) &&
      (!published || lessonsByTopic.has(id)))
    return topics.length ? [{ ...item, index, topics }] : []
  })
  return <>
    <header className="page-intro">
      <h1>Lộ trình học</h1>
      <p className="lead">Chọn cấp hoặc tìm một chủ đề để học.</p>
    </header>
    <div className="filters panel">
      <label>Tìm chủ đề<input type="search" placeholder="Ví dụ Flow hoặc Compose" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <label>Cấp học<select value={filter} onChange={event => setFilter(event.target.value)}>
        <option value="">Tất cả cấp</option>{roadmap.map((item, index) => <option key={item.title} value={index}>{item.title}</option>)}
      </select></label>
      <label className="option"><input type="checkbox" checked={published} onChange={event => setPublished(event.target.checked)} /> Chỉ bài đã xuất bản</label>
    </div>
    {matched.length ? matched.map(item => <section className="panel level-list" key={item.title}>
      <header className="level-header"><span className="level-index" aria-hidden="true">L{item.index}</span><div><h2>{item.title}</h2><p>{item.outcome}</p></div></header>
      <ul className="lesson-list">
        {item.topics.flatMap(([id, name]) => lessonsByTopic.get(id)?.map(lesson => {
          const mastered = progress.attempts.some(attempt => attempt.lessonId === lesson.id && attempt.mastered)
          const visited = !!progress.lessons[lesson.id]
          return <li className="topic" key={lesson.id}>
            <div><a href={`#/lesson/${lesson.id}`}>{lesson.title}</a>
              {lesson.prerequisites.length > 0 && <small>Nên học trước {lesson.prerequisites.map(key => lessonsById.get(key)?.title).join(' · ')}</small>}
            </div>
            <span className={mastered ? 'lesson-status achieved' : 'lesson-status'}>{mastered ? 'Đã qua bài' : visited ? 'Đang học' : `${lesson.minutes} phút`}</span>
          </li>
        }) ?? [<li className="topic" key={id}><span>{name}</span><span className="lesson-status">Chưa xuất bản</span></li>])}
      </ul>
    </section>) : <p>Không tìm thấy chủ đề phù hợp.</p>}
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
      setMessage('Đã cập nhật lịch ôn.')
    } catch {
      setMessage('Trình duyệt chưa lưu được lịch ôn.')
    } finally {
      setBusy(false)
    }
  }
  return <>
    <h1>Ôn tập ngắt quãng</h1>
    <p className="lead">{due.length} thẻ đến hạn, {due.filter(item => item.due < localDay(new Date())).length} thẻ quá hạn.</p>
    {next ? <section className="panel dashboard-section">
      <a href={`#/lesson/${next.lessonId}`}>{next.lessonTitle}</a>
      <h2>{next.prompt}</h2>
      {revealed === next.key ? <><p>{next.answer}</p>
        <div className="flex flex-wrap gap-3">
          <button disabled={busy} onClick={() => void answer(true)}>Nhớ đúng</button>
          <button disabled={busy} className="secondary" onClick={() => void answer(false)}>Chưa nhớ</button>
        </div></> : <button onClick={() => setRevealed(next.key)}>Hiện đáp án</button>}
    </section> : <div className="panel dashboard-section">{nearest ?
      <p>Ngày ôn tiếp theo <strong>{nearest}</strong>.</p> :
      <p>Sau khi bạn qua một bài kiểm tra cuối bài, thẻ ôn của bài đó sẽ xuất hiện ở đây.</p>}</div>}
    <p role="status">{message}</p>
    {wrongQuestions.size > 0 && <section className="panel dashboard-section">
      <h2>Câu đã trả lời sai</h2>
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
    <h1>Ngân hàng phỏng vấn</h1>
    <div className="filters panel">
      <label>Tìm theo chủ đề<input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <label>Cấp học<select value={level} onChange={event => setLevel(event.target.value)}>
        <option value="">Tất cả cấp</option>{roadmap.map((item, index) => <option key={item.title} value={index}>{item.title}</option>)}
      </select></label>
    </div>
    {matches.length ? matches.map(item => <details className="panel dashboard-section" key={item.question}>
      <summary>{item.question}</summary><p>{item.answer}</p><a href={`#/lesson/${item.lesson.id}`}>{item.lesson.title}</a>
    </details>) : <p>Không tìm thấy câu hỏi phù hợp.</p>}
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
      setMessage('Trình duyệt chưa lưu được thay đổi.')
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
    <h1>Cài đặt</h1>
    <section className="panel dashboard-section">
      <h2>Giao diện</h2>
      <label>Chủ đề<select value={progress.theme} onChange={event => {
        const theme = event.target.value as Progress['theme']
        void save(() => mutate(state => ({ ...state, theme })), 'Đã lưu chủ đề giao diện.')
      }}><option value="system">Theo hệ thống</option><option value="light">Sáng</option><option value="dark">Tối</option></select></label>
      <label>Cỡ chữ bài học<select value={progress.reading} onChange={event => {
        const reading = event.target.value as Progress['reading']
        void save(() => mutate(state => ({ ...state, reading })), 'Đã lưu cỡ chữ.')
      }}><option value="standard">Tiêu chuẩn</option><option value="large">Lớn</option></select></label>
    </section>
    <section className="panel dashboard-section">
      <h2>Dữ liệu học tập</h2>
      <p>Tiến độ lưu trong trình duyệt này. Tải bản sao để chuyển sang thiết bị khác hoặc khôi phục khi cần.</p>
      <button onClick={download}>Tải bản sao JSON</button>
      <label className="mt-4">Chọn bản sao để khôi phục<input type="file" accept=".json,application/json" onChange={async event => {
        const file = event.target.files?.[0]
        event.target.value = ''
        setBackup(undefined)
        if (!file) return
        try {
          setBackup(parseBackup(await file.text()))
          setMessage('Bản sao hợp lệ. Xác nhận để thay dữ liệu hiện tại.')
        } catch {
          setMessage('Tệp sao lưu sai định dạng hoặc phiên bản không được hỗ trợ.')
        }
      }} /></label>
      {backup && <button onClick={() => void save(() => replace(backup), 'Đã khôi phục bản sao.')}>Xác nhận khôi phục</button>}
      <div className="mt-4">
        {reset ? <div className="notice"><p>Xóa toàn bộ tiến độ, điểm, ghi chú và lịch ôn trên trình duyệt này?</p>
          <div className="flex gap-3"><button onClick={() => void save(() => replace(emptyProgress()), 'Đã đặt lại dữ liệu.')}>Xác nhận xóa</button>
            <button className="secondary" onClick={() => setReset(false)}>Hủy</button></div></div> :
          <button className="secondary" onClick={() => { setReset(true); setBackup(undefined) }}>Đặt lại dữ liệu</button>}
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
        if (!cancelled) setStorage('Không đọc được tiến độ đã lưu. Bạn có thể khôi phục bản sao hoặc đặt lại dữ liệu trong Cài đặt.')
      } finally {
        if (!cancelled) setDb(opened)
      }
    }).catch(() => {
      if (!cancelled) setStorage('Không đọc được bộ nhớ trình duyệt. Bạn vẫn có thể đọc bài và làm bài kiểm tra.')
    })
    return () => { cancelled = true; connection?.close() }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = progress.theme
    document.documentElement.dataset.reading = progress.reading
  }, [progress.theme, progress.reading])

  const mutate = useCallback(async (change: ChangeProgress) => {
    if (!db) throw new Error('IndexedDB chưa sẵn sàng.')
    const next = await writeProgress(db, change)
    setProgress(next)
  }, [db])

  async function replace(value: Progress) {
    if (!db) throw new Error('IndexedDB chưa sẵn sàng.')
    setProgress(await replaceProgress(db, value))
    setStorage('')
  }

  const [, view, slug] = page.split('/')
  const lesson = view === 'lesson' && slug ? lessonsById.get(slug) : undefined
  const title = lesson?.title ?? nav.find(([path]) => path === `/${view}`)?.[1]
  useEffect(() => {
    document.title = title ? `${title} | Android Mastery` : 'Android Mastery'
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [page, title])

  return <>
    <a className="skip" href="#main" onClick={event => { event.preventDefault(); document.getElementById('main')?.focus() }}>Bỏ qua điều hướng</a>
    <aside className="sidebar">
      <a className="brand" href="#/"><span className="brand-mark" aria-hidden="true">A</span> Android Mastery</a>
      <nav aria-label="Điều hướng chính">{nav.map(([path, label, icon]) => <a key={path} href={`#${path}`}
        aria-current={page === path || (path === '/roadmap' && ['roadmap', 'lesson'].includes(view)) ? 'page' : undefined}><span aria-hidden="true">{icon}</span>{label}</a>)}</nav>
      <div className="offline" role="status">{offline}{update && <button onClick={update}>Cập nhật</button>}</div>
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
              <><h1>Bài học hoặc trang chưa có</h1><a href="#/roadmap">Về lộ trình</a></>}
    </main>
  </>
}
