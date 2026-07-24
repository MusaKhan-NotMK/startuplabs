import { getServerSession } from 'next-auth/next'
import { authOptions } from '../auth/[...nextauth]'
import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/server/db'

// This is a minimal stub that demonstrates how your frontend can POST a question
// and receive a synthesized answer plus individual model responses.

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

  // Placeholder: Fan-out to multiple model providers in parallel here.
  // Example providers: OpenRouter, Gemini, Groq, Mistral, Hugging Face
  // For each provider call, capture: providerName, text, latencyMs, tokens, costUsd

  // For scaffold we return a mocked response structure so the frontend can render.

  const modelResponses = [
    {
      provider: 'openrouter',
      text: `Mocked OpenRouter response for: ${question}`,
      latencyMs: 420,
      tokens: 120,
      costUsd: 0.003
    },
    {
      provider: 'mistral',
      text: `Mocked Mistral response for: ${question}`,
      latencyMs: 300,
      tokens: 110,
      costUsd: 0.002
    }
  ]

  const synthesized = {
    text: `SYNTHESIZED ANSWER (mock) — combining best points:\n- From openrouter: ...\n- From mistral: ...\n\nOriginal question: ${question}`,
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
