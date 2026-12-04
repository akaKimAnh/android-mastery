import { vi } from '../ui/vi.ts'
import { useState } from 'react'

const tokens = /("(?:[^"\\]|\\.)*"|\/\/[^\n]*|\b(?:class|data|fun|val|var|return|if|else|when|true|false|null|in|for)\b|\b\d+\b)/g

export function InlineCode({ text }: { text: string }) {
  return <>{text.split(/(`[^`\n]+`)/g).map((fragment, index) =>
    index % 2 ? <code className="inline-code" key={index}>{fragment.slice(1, -1)}</code> : fragment,
  )}</>
}

export function Code({ code, plain = false }: { code: string; plain?: boolean }) {
  const [status, setStatus] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setStatus(vi.code.copied)
    } catch {
      setStatus(vi.code.copyFallback)
    }
  }
  return <div className="code-block">
    {!plain && <div className="code-bar"><span>{vi.common.kotlin}</span><button type="button" className="quiet" onClick={() => void copy()}>{vi.code.copy}</button></div>}
    <pre tabIndex={0}><code>{plain ? code : code.split(tokens).map((token, index) =>
      index % 2 ? <span key={index} className="code-token">{token}</span> : token,
    )}</code></pre>
    {status && <span role="status" className="code-status">{status}</span>}
  </div>
}
