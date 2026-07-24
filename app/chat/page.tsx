'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'

export default function ChatPage() {
  const { data: session } = useSession()
  const searchParams = useSearchParams()
  const initialQuery = searchParams.get('query') ?? ''

  const [question, setQuestion] = useState(initialQuery)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any | null>(null)

  useEffect(() => {
    setQuestion(initialQuery)
  }, [initialQuery])

  async function submit(e?: React.FormEvent) {
    if (e) e.preventDefault()
    if (!question) return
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
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const hour = new Date().getHours()
  const timeGreeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const name = (session?.user as any)?.name ?? (session?.user as any)?.email?.split('@')[0] ?? 'there'

  return (
    <div className="chat-page">
      <aside className="sidebar">
        <button className="new-chat">+ New Chat</button>
        <div className="history-placeholder">(Chat history will appear here)</div>
      </aside>

      <main className="chat-main">
        <div className="greeting">
          <div>
            <h2>{`${timeGreeting}, ${name}`}</h2>
            <p className="muted">Ask anything — responses synthesize multiple models into one Best Answer.</p>
          </div>
        </div>

        <form className="composer" onSubmit={submit}>
          <div className="composer-left">
            <button type="button" className="icon-btn" aria-label="upload">
              📎
            </button>
            <button type="button" className="icon-btn" aria-label="voice">
              🎤
            </button>
          </div>

          <input
            className="composer-input"
            placeholder="Ask anything..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />

          <div className="composer-right">
            <button type="submit" className="primary" disabled={loading || !question}>
              {loading ? 'Thinking…' : 'Send'}
            </button>
          </div>
        </form>

        {result && (
          <section className="results">
            <article className="best-answer">
              <div className="best-header">
                <h3>Best Answer</h3>
                <div className="actions">
                  <button className="action-btn">Copy</button>
                  <button className="action-btn">Regenerate</button>
                </div>
              </div>

              <div className="best-body">
                <pre>{result.synthesized.text}</pre>
              </div>
            </article>

            <div className="providers">
              {result.modelResponses.map((m: any) => (
                <details key={m.provider} className="provider-card">
                  <summary>
                    <strong>{m.provider}</strong>
                    <span className="meta">{m.latencyMs}ms • {m.tokens ?? '-'} tokens</span>
                  </summary>
                  <div className="provider-body">
                    <pre>{m.text}</pre>
                    <div className="provider-actions">
                      <button className="action-btn">Copy</button>
                      <button className="action-btn">Regenerate</button>
                    </div>
                  </div>
                </details>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
