import { vi } from '../ui/vi.ts'
import { useState } from 'react'
import { entries } from './entries.ts'

const categories = [...new Set(entries.map(entry => entry.category))]

function normalize(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd')
}

export function Handbook() {
  const [category, setCategory] = useState('')
  const [query, setQuery] = useState('')
  const visible = entries.filter(entry =>
    (!category || category === entry.category) &&
    normalize([entry.title, entry.category, entry.situation, entry.decision, entry.tradeoff, entry.antiPattern, ...entry.checks].join(' '))
      .includes(normalize(query.trim())),
  )
  return <>
    <h1>{vi.common.handbook}</h1>
    <div className="filters panel">
      <label>{vi.handbook.search}<input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <label>{vi.common.topic}<select value={category} onChange={event => setCategory(event.target.value)}>
        <option value="">{vi.handbook.all}</option>{categories.map(name => <option key={name}>{name}</option>)}
      </select></label>
    </div>
    {visible.length ? visible.map(entry => <article key={entry.id} className="panel dashboard-section handbook-entry">
      <p className="eyebrow">{entry.category}</p>
      <h2>{entry.title}</h2>
      <p>{entry.situation}</p>
      <h3>{vi.handbook.decision}</h3><p>{entry.decision}</p>
      <h3>{vi.handbook.tradeoff}</h3><p>{entry.tradeoff}</p>
      <h3>{vi.handbook.antiPattern}</h3><p>{entry.antiPattern}</p>
      <h3>{vi.handbook.checklist}</h3><ul>{entry.checks.map(item => <li key={item}>{item}</li>)}</ul>
      <p><a href={entry.source[1]}>{entry.source[0]}</a></p>
    </article>) : <p>{vi.handbook.noResults}</p>}
  </>
}
