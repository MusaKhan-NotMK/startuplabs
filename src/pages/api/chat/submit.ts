import { getServerSession } from 'next-auth/next'
import { authOptions } from '../auth/[...nextauth]'
import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/server/db'
import { callOpenRouter } from '@/server/providers/openrouter'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions)
  if (!session || !session.user) return res.status(401).json({ error: 'Unauthorized' })

  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { chatId, question } = req.body as { chatId?: string; question?: string }
  if (!question) return res.status(400).json({ error: 'Missing question' })

  // Basic ownership check (chat may be optional)
  if (chatId) {
    const chat = await prisma.chat.findUnique({ where: { id: chatId } })
    if (!chat) return res.status(404).json({ error: 'Chat not found' })
    // TODO: enforce org/user scoping
  }

  const modelResponses: any[] = []

  // If OpenRouter key configured, call it. Otherwise fall back to mocks.
  if (process.env.OPENROUTER_API_KEY) {
    try {
      const or = await callOpenRouter(question)
      modelResponses.push(or)
    } catch (err: any) {
      console.error('OpenRouter error:', err.message)
      // continue to allow other providers or fallback
    }
  }

  // You can add more provider calls here (parallelize if needed).

  // Fallback mocked provider if none succeeded
  if (modelResponses.length === 0) {
    modelResponses.push(
      {
        provider: 'mock:openrouter',
        text: `Mocked OpenRouter response for: ${question}`,
        latencyMs: 420,
        tokens: 120,
        costUsd: 0.0
      },
      {
        provider: 'mock:mistral',
        text: `Mocked Mistral response for: ${question}`,
        latencyMs: 300,
        tokens: 110,
        costUsd: 0.0
      }
    )
  }

  const synthesized = {
    text: `SYNTHESIZED ANSWER (mock/OR-integrated) — combining best points:\n- From ${modelResponses.map((m) => m.provider).join(', ')}\n\nOriginal question: ${question}`,
    usedProviders: modelResponses.map((m) => m.provider)
  }

  // Persist as messages (simple)
  const createdMessages = await prisma.$transaction([
    prisma.message.create({
      data: {
        chatId: chatId || undefined,
        sender: 'user',
        content: question
      }
    }),
    prisma.message.create({
      data: {
        chatId: chatId || undefined,
        sender: 'synthesizer',
        content: synthesized.text
      }
    })
  ])

  return res.status(200).json({ synthesized, modelResponses, createdMessages })
}
