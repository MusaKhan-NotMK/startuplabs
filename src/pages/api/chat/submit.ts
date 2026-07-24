import { getServerSession } from 'next-auth/next'
import { authOptions } from '../auth/[...nextauth]'
import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/server/db'
import { callOpenRouter } from '@/server/providers/openrouter'
import { callGemini } from '@/server/providers/gemini'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions)
  if (!session || !session.user) return res.status(401).json({ error: 'Unauthorized' })

  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { chatId, question } = req.body as { chatId?: string; question?: string }
  if (!question) return res.status(400).json({ error: 'Missing question' })

  if (chatId) {
    const chat = await prisma.chat.findUnique({ where: { id: chatId } })
    if (!chat) return res.status(404).json({ error: 'Chat not found' })
  }

  // Build provider promises based on configured keys
  const providerPromises: Promise<any>[] = []

  if (process.env.OPENROUTER_API_KEY) {
    providerPromises.push(callOpenRouter(question).catch((err) => ({ error: err.message, provider: 'openrouter' })))
  }
  if (process.env.GEMINI_API_KEY) {
    providerPromises.push(callGemini(question).catch((err) => ({ error: err.message, provider: 'gemini' })))
  }

  // If no real providers are configured, fallback to mocks
  if (providerPromises.length === 0) {
    providerPromises.push(
      Promise.resolve({ provider: 'mock:openrouter', text: `Mocked OpenRouter response for: ${question}`, latencyMs: 420 }),
      Promise.resolve({ provider: 'mock:mistral', text: `Mocked Mistral response for: ${question}`, latencyMs: 300 })
    )
  }

  // Run all providers in parallel with allSettled
  const settled = await Promise.all(providerPromises.map((p) => p))

  const modelResponses = settled.map((r: any) => {
    if (r && r.provider && r.text) return r
    if (r && r.error) return { provider: r.provider ?? 'unknown', text: `Error: ${r.error}`, latencyMs: 0 }
    return { provider: 'unknown', text: JSON.stringify(r), latencyMs: 0 }
  })

  // Simple judge synthesis: combine top lines from each provider into a single answer.
  // Replace with a proper judge model later.
  const synthesizedText = modelResponses.map((m: any, i: number) => `From ${m.provider}: ${m.text.split('\n').slice(0,2).join(' ')} `).join('\n')

  const synthesized = { text: synthesizedText, usedProviders: modelResponses.map((m: any) => m.provider) }

  // Persist user message + synthesized message
  const createdMessages = await prisma.$transaction([
    prisma.message.create({ data: { chatId: chatId || undefined, sender: 'user', content: question } }),
    prisma.message.create({ data: { chatId: chatId || undefined, sender: 'synthesizer', content: synthesized.text } })
  ])

  return res.status(200).json({ synthesized, modelResponses, createdMessages })
}
