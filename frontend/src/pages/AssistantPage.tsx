import { Send } from 'lucide-react'
import { useRef, useState } from 'react'

import { useAuth } from '../app/AuthProvider'
import { apiAssistantChat } from '../lib/api'

type Msg = { role: 'user' | 'assistant'; content: string }

export function AssistantPage() {
  const { token } = useAuth()
  const [sessionId, setSessionId] = useState<number | null>(null)
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: 'assistant',
      content:
        'Hi! I can help with KRA/iTax and tax compliance questions only. What would you like to know?',
    },
  ])
  const [suggestions] = useState(['What is VAT?', 'How does PAYE work?', 'Draft returns', 'KRA PIN'])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const endRef = useRef<HTMLDivElement | null>(null)

  async function send(message?: string) {
    const msg = (message ?? text).trim()
    if (!msg || !token || busy) return

    setMessages((m) => [...m, { role: 'user', content: msg }])
    setText('')
    setBusy(true)

    try {
      const res = await apiAssistantChat(token, { message: msg, session_id: sessionId })
      if (!sessionId) setSessionId(res.session_id)
      setMessages((m) => [...m, { role: 'assistant', content: res.reply }])
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 0)
    } catch (err) {
      console.error('Chat error:', err)
      const errorMsg = err instanceof Error ? err.message : String(err)
      setMessages((m) => [
        ...m,
        {
          role: 'assistant',
          content:
            `Error: ${errorMsg}\n\nMake sure:\n1. Backend is running on http://localhost:5000\n2. You are logged in\n3. Check browser console (F12) for details`,
        },
      ])
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <div className="font-display text-lg font-bold">Tax Assistant</div>
        <div className="mt-1 text-sm text-muted">
          Domain-limited: answers tax/KRA/iTax queries only. Add reference notes to `backend/knowledge/` for more depth.
        </div>
      </div>

      <div className="card flex h-[70vh] flex-col overflow-hidden">
        <div className="flex-1 overflow-auto p-4">
          <div className="space-y-3">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={
                  m.role === 'user'
                    ? 'ml-auto max-w-[80%] rounded-2xl bg-primary/15 px-4 py-3 text-sm'
                    : 'mr-auto max-w-[80%] rounded-2xl bg-surface/70 px-4 py-3 text-sm font-serif'
                }
              >
                <div className="whitespace-pre-wrap leading-relaxed">{m.content}</div>
              </div>
            ))}
            <div ref={endRef} />
          </div>
        </div>

        <div className="border-t border-border/70 p-3">
          <div className="mb-3 flex flex-wrap gap-2">
            {suggestions.map((item) => (
              <button
                key={item}
                type="button"
                className="rounded-full border border-border/70 bg-surface/80 px-3 py-1.5 text-xs font-semibold text-muted transition hover:border-primary/60 hover:text-primary"
                onClick={() => void send(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              className="input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Ask about iTax, PIN, PAYE, VAT, returns, compliance…"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  void send()
                }
              }}
            />
            <button className="btn-primary px-4" onClick={() => void send()} disabled={busy}>
              <Send className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-2 text-xs text-muted">
            Tip: include the tax type (PAYE/VAT/income) and period (month/year) for better answers.
          </div>
        </div>
      </div>
    </div>
  )
}

