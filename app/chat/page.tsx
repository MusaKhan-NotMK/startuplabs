'use client'
import { useState } from 'react'

export default function ChatPage() {
  const [question, setQuestion] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setResult(null)
    try {
      const res = await fetch('/api/chat/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question })
      })
      const data = await res.json()
      setResult(data)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h2>Chat (demo)</h2>
      <form onSubmit={submit}>
        <textarea value={question} onChange={(e) => setQuestion(e.target.value)} rows={4} style={{ width: '100%' }} />
        <div style={{ marginTop: 8 }}>
          <button type="submit" disabled={loading || !question}>
            {loading ? 'Thinking…' : 'Send'}
          </button>
        </div>
      </form>

      {result && (
        <div style={{ marginTop: 16 }}>
          <h3>Synthesized</h3>
          <pre style={{ background: '#111', color: '#eee', padding: 12 }}>{result.synthesized.text}</pre>

          <h4>Model responses</h4>
          {result.modelResponses.map((m: any) => (
            <details key={m.provider}>
              <summary>
                {m.provider} — {m.latencyMs}ms — ${m.costUsd}
              </summary>
              <pre style={{ background: '#111', color: '#eee', padding: 12 }}>{m.text}</pre>
            </details>
          ))}
        </div>
      )}
    </div>
  )
}
