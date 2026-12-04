import { useId, useState } from 'react'

type Term = { term: string; meaning: string }

export function termMatcher(terms: readonly Term[]) {
  const entries = new Map(terms.map(({ term, meaning }) => [term.toLowerCase(), meaning]))
  const pattern = [...entries.keys()].sort((a, b) => b.length - a.length)
    .map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')
  const matcher = new RegExp(`(?<![\\p{L}\\p{N}_])(${pattern})(?![\\p{L}\\p{N}_])`, 'giu')
  return (text: string) => {
    const seen = new Set<string>()
    return text.split(matcher).map((part, index) => {
      if (index % 2 === 0) return part
      const key = part.toLowerCase()
      const meaning = entries.get(key)
      if (!meaning || seen.has(key)) return part
      seen.add(key)
      return <TermHint key={index} term={part} meaning={meaning} />
    })
  }
}

function TermHint({ term, meaning }: Term) {
  const id = useId()
  const [open, setOpen] = useState(false)
  return <span className="term-hint" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
    <button type="button" className="quiet term-trigger" aria-describedby={id}
      onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onClick={() => setOpen(true)}
      onKeyDown={event => { if (event.key === 'Escape') setOpen(false) }}>{term}</button>
    <span id={id} className={open ? 'term-tooltip' : 'sr-only'} role="tooltip">{meaning}</span>
  </span>
}
