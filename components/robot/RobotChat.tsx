'use client'

import React, { useEffect, useId, useRef, useState } from 'react'
import { Send, Volume2, VolumeX, X } from 'lucide-react'

type Msg = { role: 'user' | 'assistant'; content: string }

const COPY = {
  en: {
    title: 'Naz · NazBiz assistant',
    subtitle: 'AI robot. Answers come from NazBiz information.',
    hello: "Hi, I'm Naz. Ask me about NazBiz: channels, the Salla app, plans, setup or support.",
    placeholder: 'Type your question…',
    send: 'Send',
    close: 'Close chat',
    voiceOn: 'Read replies aloud',
    voiceOff: 'Stop reading replies aloud',
    busy: 'Naz is typing',
    error: 'Sorry, I could not answer right now. Please try again or email support@nazbiz.io.',
    slowDown: 'You are sending messages too fast. Please wait a moment and try again.',
    tooBusy: 'The assistant is very busy right now. Please try again in a minute.',
    quick: ['What is NazBiz?', 'Which channels are supported?', 'How much do plans cost?', 'What is the Salla app?'],
    note: 'Need a person? Email support@nazbiz.io',
  },
  ar: {
    title: 'نذير · مساعد نذير بيزنس',
    subtitle: 'روبوت ذكاء اصطناعي. الإجابات من معلومات نذير بيزنس.',
    hello: 'أهلاً، أنا نذير. اسألني عن نذير بيزنس: القنوات، تطبيق سلة، الباقات، الإعداد أو الدعم.',
    placeholder: 'اكتب سؤالك…',
    send: 'إرسال',
    close: 'إغلاق المحادثة',
    voiceOn: 'قراءة الردود بصوت',
    voiceOff: 'إيقاف قراءة الردود',
    busy: 'نذير يكتب',
    error: 'عذراً، لم أتمكن من الرد الآن. حاول مرة أخرى أو راسل support@nazbiz.io.',
    slowDown: 'ترسل رسائل بسرعة كبيرة. انتظر لحظة ثم حاول مرة أخرى.',
    tooBusy: 'المساعد مشغول جداً الآن. حاول مرة أخرى بعد دقيقة.',
    quick: ['ما هي نذير بيزنس؟', 'ما القنوات المدعومة؟', 'كم سعر الباقات؟', 'ما هو تطبيق سلة؟'],
    note: 'تحتاج شخصاً؟ راسل support@nazbiz.io',
  },
} as const

interface RobotChatProps {
  open: boolean
  onClose: () => void
  isRTL: boolean
  voiceOn: boolean
  onToggleVoice: () => void
  speak: (text: string) => Promise<boolean>
}

export default function RobotChat({ open, onClose, isRTL, voiceOn, onToggleVoice, speak }: RobotChatProps) {
  const copy = COPY[isRTL ? 'ar' : 'en']
  const [messages, setMessages] = useState<Msg[]>([{ role: 'assistant', content: COPY.en.hello }])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const titleId = useId()

  // Show the greeting in the visitor's language the first time the panel opens.
  useEffect(() => {
    setMessages((prev) => (prev.length === 1 && prev[0].role === 'assistant' ? [{ role: 'assistant', content: copy.hello }] : prev))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRTL])

  useEffect(() => {
    if (!open) return
    const t = window.setTimeout(() => inputRef.current?.focus(), 60)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [messages, busy])

  async function send(raw: string) {
    const text = raw.trim().slice(0, 600)
    if (!text || busy) return
    const next: Msg[] = [...messages, { role: 'user', content: text }]
    setMessages(next)
    setInput('')
    setBusy(true)
    try {
      const res = await fetch('/api/robot/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next.slice(-12) }),
      })
      const data = (await res.json().catch(() => ({}))) as { reply?: unknown; message?: unknown }
      if (res.ok && typeof data.reply === 'string') {
        setMessages((m) => [...m, { role: 'assistant', content: data.reply as string }])
        if (voiceOn) void speak(data.reply)
      } else {
        const message = res.status === 429 ? copy.slowDown : res.status === 503 ? copy.tooBusy : copy.error
        setMessages((m) => [...m, { role: 'assistant', content: message }])
      }
    } catch {
      setMessages((m) => [...m, { role: 'assistant', content: copy.error }])
    } finally {
      setBusy(false)
    }
  }

  if (!open) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-[70] flex items-end justify-center sm:items-end sm:justify-end sm:p-6">
      <section
        role="dialog"
        aria-modal="false"
        aria-labelledby={titleId}
        dir={isRTL ? 'rtl' : 'ltr'}
        className="naz-chat-in pointer-events-auto flex h-[88dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-border bg-surface-elevated text-text-primary shadow-2xl sm:h-[600px] sm:w-[390px] sm:rounded-3xl"
      >
        {/* Header */}
        <header className="flex items-center gap-3 border-b border-border px-4 py-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/robot/robot-04-480.webp" alt="" width={40} height={55} className="h-10 w-auto shrink-0 object-contain" />
          <div className="min-w-0 flex-1 text-start">
            <h2 id={titleId} className="truncate text-sm font-black">
              {copy.title}
            </h2>
            <p className="truncate text-xs text-text-tertiary">{copy.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onToggleVoice}
            aria-pressed={voiceOn}
            aria-label={voiceOn ? copy.voiceOff : copy.voiceOn}
            title={voiceOn ? copy.voiceOff : copy.voiceOn}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border text-text-secondary transition-colors hover:border-brand/40 hover:text-brand focus-visible:outline-2 focus-visible:outline-brand"
          >
            {voiceOn ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border text-text-secondary transition-colors hover:border-brand/40 hover:text-brand focus-visible:outline-2 focus-visible:outline-brand"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </header>

        {/* Messages */}
        <div ref={listRef} role="log" aria-live="polite" className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <p
                dir="auto"
                className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-start text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'rounded-br-md bg-brand text-white'
                    : 'rounded-bl-md border border-border bg-surface text-text-primary'
                }`}
              >
                {m.content}
              </p>
            </div>
          ))}

          {busy && (
            <div className="flex justify-start" aria-label={copy.busy}>
              <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-border bg-surface px-4 py-3">
                {[0, 1, 2].map((j) => (
                  <span key={j} className="naz-typing-dot h-1.5 w-1.5 rounded-full bg-brand" style={{ animationDelay: `${j * 0.15}s` }} />
                ))}
              </div>
            </div>
          )}

          {messages.length === 1 && !busy && (
            <div className="flex flex-wrap gap-2 pt-2">
              {copy.quick.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void send(q)}
                  className="rounded-full border border-brand/25 bg-brand/5 px-3 py-1.5 text-xs font-semibold text-brand transition-colors hover:bg-brand/10"
                >
                  {q}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Input */}
        <form
          className="border-t border-border p-3"
          onSubmit={(e) => {
            e.preventDefault()
            void send(input)
          }}
        >
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={600}
              dir="auto"
              autoComplete="off"
              placeholder={copy.placeholder}
              aria-label={copy.placeholder}
              className="min-w-0 flex-1 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-text-primary placeholder:text-text-tertiary focus:border-brand focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label={copy.send}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand text-white transition-opacity disabled:opacity-40"
            >
              <Send size={16} aria-hidden="true" className={isRTL ? 'rotate-180' : ''} />
            </button>
          </div>
          <p className="mt-2 text-center text-[11px] text-text-tertiary">{copy.note}</p>
        </form>
      </section>
    </div>
  )
}
