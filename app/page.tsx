/* eslint-disable @next/next/no-img-element */
'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function HomePage() {
  const router = useRouter()
  const [q, setQ] = useState('')
  const suggestions = [
    'Summarize a PDF about quarterly results',
    'Compare LLMs for customer support',
    'Extract action items from meeting notes'
  ]

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!q) return
    router.push(`/chat?query=${encodeURIComponent(q)}`)
  }

  return (
    <main className="landing">
      <header className="landing-header">
        <img src="/logo.png" alt="Startuplabs" className="logo" />
        <h1 className="title">Startuplabs AI Response Hub</h1>
        <p className="tagline">Compare multiple AI models and synthesize the best answer — built for teams.</p>
      </header>

      <form className="hero-form" onSubmit={submit}>
        <input
          aria-label="Ask anything"
          placeholder="Ask anything..."
          className="hero-input"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className="hero-actions">
          <button type="submit" className="primary">Ask</button>
        </div>
      </form>

      <div className="suggestions">
        {suggestions.map((s) => (
          <button key={s} className="chip" onClick={() => router.push(`/chat?query=${encodeURIComponent(s)}`)}>
            {s}
          </button>
        ))}
      </div>
    </main>
  )
}
