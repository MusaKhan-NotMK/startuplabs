// Simple Chat View (client)
'use client'

export default function ChatView({ messages }: { messages: any[] }) {
  return (
    <div>
      {messages.map((m) => (
        <div key={m.id} style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 12, color: '#9aa6b2' }}>{m.sender}</div>
          <div style={{ background: '#0f1113', padding: 10, borderRadius: 8 }}>{m.content}</div>
        </div>
      ))}
    </div>
  )
}
