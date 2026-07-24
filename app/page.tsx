import Link from 'next/link'

export default function Home() {
  return (
    <main style={{ padding: 24, fontFamily: 'Inter, system-ui, sans-serif' }}>
      <h1>Startuplabs — Scaffold</h1>
      <p>Minimal Next.js + Prisma scaffold with NextAuth and a chat stub.</p>
      <p>
        <Link href="/chat">Open Chat (demo)</Link>
      </p>
    </main>
  )
}
