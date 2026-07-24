import { PrismaClient } from '@prisma/client'
import argon2 from 'argon2'

const prisma = new PrismaClient()

async function main() {
  const passwordHash = await argon2.hash('password123')

  const org = await prisma.org.create({
    data: {
      name: 'Acme Corp'
    }
  })

  const user = await prisma.user.create({
    data: {
      email: 'alice@example.com',
      name: 'Alice',
      password: passwordHash,
      orgUsers: { create: { orgId: org.id } }
    }
  })

  const chat = await prisma.chat.create({
    data: {
      title: 'Welcome chat',
      authorId: user.id,
      orgId: org.id,
      messages: {
        create: [
          { sender: 'assistant', content: 'Welcome to Startuplabs scaffold! Ask a question.' }
        ]
      }
    }
  })

  console.log('Seeded:', { orgId: org.id, userId: user.id, chatId: chat.id })
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
