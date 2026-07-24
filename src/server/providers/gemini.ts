export type ProviderResult = {
  provider: string
  text: string
  latencyMs: number
  tokens?: number
  costUsd?: number
}

/**
 * Gemini (Google Generative Language API) adapter
 *
 * This adapter uses the Google Generative Language API endpoint at generativelanguage.googleapis.com.
 * The adapter supports two auth patterns:
 *  - API key (simple): pass an API key as GEMINI_API_KEY (the adapter appends ?key=API_KEY to the URL)
 *  - OAuth Bearer token: set GEMINI_API_KEY to an OAuth access token and the adapter will use Authorization: Bearer <token>
 *
 * This adapter will attempt multiple endpoint verbs to support both older and newer model integrations
 * (e.g., :generateContent and :generateText). The default model is set to a current Gemini flash model.
 */
export async function callGemini(question: string, opts?: { model?: string; timeoutMs?: number }): Promise<ProviderResult> {
  const apiKey = process.env.GEMINI_API_KEY
  const baseUrl = 'https://generativelanguage.googleapis.com/v1'
  // Default to a current Gemini model (flash series). Update as Google publishes newer models.
  const model = opts?.model ?? process.env.GEMINI_MODEL ?? 'gemini-1.5-flash'
  const timeoutMs = opts?.timeoutMs ?? 30000

  if (!apiKey) throw new Error('GEMINI_API_KEY not configured')

  // Try known endpoint verbs in order. Prefer generateContent for modern Gemini models.
  const endpointVerbs = ['generateContent', 'generateText']

  const controller = new AbortController()
  const id = setTimeout(() => controller.abort(), timeoutMs)
  const start = Date.now()

  let lastErrorText = ''

  try {
    for (const verb of endpointVerbs) {
      const url = `${baseUrl}/models/${encodeURIComponent(model)}:${verb}`
      const isApiKey = apiKey.startsWith('AIza') || apiKey.length < 80
      const finalUrl = isApiKey ? `${url}?key=${encodeURIComponent(apiKey)}` : url

      const headers: Record<string, string> = { 'Content-Type': 'application/json' }
      if (!isApiKey) headers['Authorization'] = `Bearer ${apiKey}`

      // Request bodies differ between verbs; ensure generateContent uses the correct shape per the API.
      const body: any = verb === 'generateText'
        ? { prompt: { text: question }, temperature: 0.2 }
        : { contents: [{ parts: [{ text: question }] }], temperature: 0.2 }

      try {
        const res = await fetch(finalUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify(body),
          signal: controller.signal
        })

        const latencyMs = Date.now() - start

        if (!res.ok) {
          const text = await res.text()
          lastErrorText = `Gemini (${verb}) error (${res.status}): ${text}`
          // Try next verb if available
          continue
        }

        const data = await res.json()

        // Attempt to extract the generated text from multiple possible shapes.
        let text = ''
        // Newer generateContent style: candidates -> content -> parts -> text
        if (data?.candidates && Array.isArray(data.candidates) && data.candidates[0]?.content && Array.isArray(data.candidates[0].content) && data.candidates[0].content[0]?.text) {
          text = data.candidates[0].content[0].text
        }
        // Older generateText / text-bison style
        else if (data?.candidates && Array.isArray(data.candidates) && data.candidates[0]?.output) {
          text = data.candidates[0].output
        }
        // Some responses use `output` or `response` fields
        else if (typeof data.output === 'string') {
          text = data.output
        } else if (typeof data.response === 'string') {
          text = data.response
        } else if (data?.result && Array.isArray(data.result) && data.result[0]?.content && data.result[0].content[0]?.text) {
          text = data.result[0].content[0].text
        } else {
          // Fallback: stringify the response so the caller sees something
          text = JSON.stringify(data)
        }

        const tokens = Math.max(1, Math.round(text.length / 4))

        return { provider: 'gemini', text, latencyMs, tokens }
      } catch (err: any) {
        if (err.name === 'AbortError') throw new Error('Gemini request timed out')
        lastErrorText = `Gemini (${verb}) fetch error: ${err.message}`
        continue
      }
    }

    throw new Error(lastErrorText || 'Gemini: all endpoint verbs failed')
  } finally {
    clearTimeout(id)
  }
}
