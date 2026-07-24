import fetch from 'node-fetch'

export type ProviderResult = {
  provider: string
  text: string
  latencyMs: number
  tokens?: number
  costUsd?: number
}

export async function callOpenRouter(question: string, opts?: { model?: string; timeoutMs?: number }): Promise<ProviderResult> {
  const apiKey = process.env.OPENROUTER_API_KEY
  const url = process.env.OPENROUTER_API_URL ?? 'https://api.openrouter.ai/v1/chat/completions'
  const model = opts?.model ?? process.env.OPENROUTER_MODEL ?? 'gpt-4o-mini'
  const timeoutMs = opts?.timeoutMs ?? 30000

  if (!apiKey) throw new Error('OPENROUTER_API_KEY not configured')

  const body = {
    model,
    messages: [
      { role: 'system', content: 'You are a helpful assistant.' },
      { role: 'user', content: question }
    ]
  }

  const controller = new AbortController()
  const id = setTimeout(() => controller.abort(), timeoutMs)
  const start = Date.now()

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify(body),
      signal: controller.signal
    })

    const latencyMs = Date.now() - start

    if (!res.ok) {
      const text = await res.text()
      throw new Error(`OpenRouter error (${res.status}): ${text}`)
    }

    const data = await res.json()

    // Try common response shapes
    let text = ''
    if (typeof data.output === 'string') text = data.output
    else if (typeof data.output_text === 'string') text = data.output_text
    else if (Array.isArray(data.choices) && data.choices.length > 0) {
      const ch = data.choices[0]
      if (ch.message && ch.message.content) text = ch.message.content
      else if (ch.text) text = ch.text
    }

    if (!text && data) {
      text = JSON.stringify(data)
    }

    // naive token estimate
    const tokens = Math.max(1, Math.round(text.length / 4))

    return {
      provider: 'openrouter',
      text,
      latencyMs,
      tokens,
      costUsd: undefined
    }
  } catch (err: any) {
    if (err.name === 'AbortError') throw new Error('OpenRouter request timed out')
    throw err
  } finally {
    clearTimeout(id)
  }
}
