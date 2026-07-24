import { PrismaClient } from '@prisma/client'
import argon2 from 'argon2'

const prisma = new PrismaClient()

async function main() {
  const rawPassword = process.env.DEV_SEED_PASSWORD ?? 'please-change-me'
  if (rawPassword === 'please-change-me') {
    console.warn('\n*** WARNING: Using default seed password. Change DEV_SEED_PASSWORD before deploying or sharing this database. ***\n')
  }

  const passwordHash = await argon2.hash(rawPassword)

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
  console.log('\nDev user credentials:')
  console.log('  email: alice@example.com')
  console.log(`  password: ${rawPassword}`)
  console.log('\nIf you used the default password, change it by setting DEV_SEED_PASSWORD in your .env before seeding.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
