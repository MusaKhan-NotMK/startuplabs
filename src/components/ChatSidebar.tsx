// Simple Chat Sidebar component (client)
'use client'
import Link from 'next/link'

export default function ChatSidebar() {
  return (
    <aside style={{ width: 260, borderRight: '1px solid #222', padding: 12 }}>
      <h4>Chats</h4>
      <ul>
        <li><Link href="/chat">Welcome chat</Link></li>
      </ul>
    </aside>
  )
}
