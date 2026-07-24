export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', width: '100%' }}>
      <aside style={{ width: 280, borderRight: '1px solid #222', padding: 12 }}>
        <h3>Chats</h3>
        <p>(Sidebar placeholder)</p>
      </aside>
      <main style={{ flex: 1, padding: 12 }}>{children}</main>
    </div>
  )
}
