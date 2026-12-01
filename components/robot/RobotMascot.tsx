'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useLang } from '../../lib/LangContext'
import { useHydratedReducedMotion } from '../../lib/useHydratedReducedMotion'
import RobotChat from './RobotChat'
import { useRobotVoice } from './useRobotVoice'

const COPY = {
  en: {
    greeting: "Hi! I'm Naz, the NazBiz robot. Tap me and ask anything about Nazeer Business.",
    open: 'Open chat with Naz, the NazBiz assistant',
    alt: 'Naz, the NazBiz robot',
    bubbleLabel: 'Naz says',
  },
  ar: {
    greeting: 'أهلاً! أنا نذير، روبوت نذير بيزنس. اضغط عليّ واسألني أي شيء عن المنصة.',
    open: 'افتح المحادثة مع نذير، مساعد نذير بيزنس',
    alt: 'نذير، روبوت نذير بيزنس',
    bubbleLabel: 'نذير يقول',
  },
} as const

const TYPE_SPEED_MS = 26

/** Types the text one character at a time. Instant when reduced motion is on. */
function useTypewriter(text: string, instant: boolean): string {
  const chars = Array.from(text)
  const [count, setCount] = useState(instant ? chars.length : 0)

  useEffect(() => {
    if (instant) {
      setCount(chars.length)
      return
    }
    setCount(0)
    let i = 0
    const id = window.setInterval(() => {
      i += 1
      setCount(i)
      if (i >= chars.length) window.clearInterval(id)
    }, TYPE_SPEED_MS)
    return () => window.clearInterval(id)
    // chars is derived from text; depend on the string only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, instant])

  return chars.slice(0, instant ? chars.length : count).join('')
}

const clamp = (v: number) => Math.max(-1, Math.min(1, v))

export default function RobotMascot() {
  const { isRTL } = useLang()
  const copy = COPY[isRTL ? 'ar' : 'en']
  const reducedMotion = useHydratedReducedMotion()
  const [chatOpen, setChatOpen] = useState(false)
  const { voiceOn, toggleVoice, speak } = useRobotVoice(copy.greeting)
  const typed = useTypewriter(copy.greeting, reducedMotion)

  // Parallax + tilt. Values are written straight to the DOM in rAF, so React does not re-render per frame.
  const buttonRef = useRef<HTMLButtonElement>(null)
  const tiltRef = useRef<HTMLSpanElement>(null)
  const haloRef = useRef<HTMLSpanElement>(null)
  const orbitRef = useRef<HTMLSpanElement>(null)
  const target = useRef({ x: 0, y: 0 })
  const current = useRef({ x: 0, y: 0 })
  const frame = useRef<number | null>(null)

  const paint = useCallback(() => {
    const { x, y } = current.current
    if (tiltRef.current) {
      tiltRef.current.style.transform = `perspective(1000px) rotateX(${(-y * 9).toFixed(2)}deg) rotateY(${(x * 11).toFixed(2)}deg)`
    }
    if (haloRef.current) {
      haloRef.current.style.transform = `translate3d(${(-x * 18).toFixed(2)}px, ${(-y * 14).toFixed(2)}px, 0)`
    }
    if (orbitRef.current) {
      orbitRef.current.style.transform = `translate3d(${(x * 30).toFixed(2)}px, ${(y * 22).toFixed(2)}px, 0)`
    }
  }, [])

  const loop = useCallback(() => {
    const c = current.current
    const t = target.current
    c.x += (t.x - c.x) * 0.12
    c.y += (t.y - c.y) * 0.12
    paint()
    if (Math.abs(t.x - c.x) > 0.002 || Math.abs(t.y - c.y) > 0.002) {
      frame.current = requestAnimationFrame(loop)
    } else {
      c.x = t.x
      c.y = t.y
      paint()
      frame.current = null
    }
  }, [paint])

  const aim = useCallback(
    (x: number, y: number) => {
      target.current = { x: clamp(x), y: clamp(y) }
      if (frame.current === null) frame.current = requestAnimationFrame(loop)
    },
    [loop]
  )

  useEffect(() => {
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current)
    }
  }, [])

  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    // Mouse only. Touch screens skip tilt to keep scrolling smooth and the GPU free.
    if (reducedMotion || e.pointerType !== 'mouse') return
    const el = buttonRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    aim(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1)
  }

  const onPointerLeave = () => {
    if (!reducedMotion) aim(0, 0)
  }

  return (
    <div className="relative mx-auto w-full max-w-[440px] select-none">
      <style>{`
        @keyframes naz-float { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -14px, 0); } }
        @keyframes naz-shadow { 0%, 100% { transform: translateX(-50%) scale(1); opacity: 0.55; } 50% { transform: translateX(-50%) scale(0.8); opacity: 0.28; } }
        @keyframes naz-halo { 0%, 100% { opacity: 0.6; transform: scale(1); } 50% { opacity: 0.95; transform: scale(1.06); } }
        @keyframes naz-orbit { to { transform: rotate(360deg); } }
        @keyframes naz-orbit-rev { to { transform: rotate(-360deg); } }
        @keyframes naz-typing { 0%, 80%, 100% { transform: scale(0.7); opacity: 0.4; } 40% { transform: scale(1.1); opacity: 1; } }
        @keyframes naz-chat-in { from { opacity: 0; transform: translateY(16px) scale(0.98); } to { opacity: 1; transform: none; } }
        .naz-float { animation: naz-float 5.6s ease-in-out infinite; will-change: transform; }
        .naz-shadow { animation: naz-shadow 5.6s ease-in-out infinite; will-change: transform, opacity; }
        .naz-halo { animation: naz-halo 6s ease-in-out infinite; }
        .naz-orbit { animation: naz-orbit 28s linear infinite; }
        .naz-orbit-rev { animation: naz-orbit-rev 36s linear infinite; }
        .naz-typing-dot { animation: naz-typing 1.1s ease-in-out infinite; }
        .naz-chat-in { animation: naz-chat-in 0.28s cubic-bezier(0.16, 1, 0.3, 1) both; }
        @media (prefers-reduced-motion: reduce) {
          .naz-float, .naz-shadow, .naz-halo, .naz-orbit, .naz-orbit-rev, .naz-typing-dot, .naz-chat-in { animation: none !important; }
        }
      `}</style>

      {/* Speech bubble (typed greeting) */}
      <div
        role="status"
        aria-live="polite"
        aria-label={copy.bubbleLabel}
        dir={isRTL ? 'rtl' : 'ltr'}
        className="absolute start-0 end-0 top-0 z-20 mx-auto max-w-[280px] rounded-2xl rounded-bl-md border border-border bg-surface-elevated/95 px-4 py-3 text-start text-sm font-semibold leading-relaxed text-text-primary shadow-xl backdrop-blur-md sm:start-auto sm:end-0 sm:mx-0"
        style={{ minHeight: '3.5rem' }}
      >
        <span dir="auto">{typed}</span>
        {!reducedMotion && typed.length < copy.greeting.length && (
          <span aria-hidden="true" className="ms-0.5 inline-block h-4 w-[2px] translate-y-0.5 bg-brand align-middle" />
        )}
      </div>

      {/* The robot, as a button that opens the chat */}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setChatOpen(true)}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        aria-label={copy.open}
        aria-haspopup="dialog"
        aria-expanded={chatOpen}
        className="group relative mx-auto mt-28 block w-full cursor-pointer rounded-[36px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand sm:mt-32"
        style={{ touchAction: 'manipulation' }}
      >
        {/* Layer 0: glow halo, moves against the pointer (depth behind) */}
        <span
          ref={haloRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[10%] block"
          style={{ transition: 'none' }}
        >
          <span
            className="naz-halo absolute inset-0 block rounded-full"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(23,105,255,0.42), rgba(0,217,255,0.22) 38%, rgba(113,60,255,0.12) 60%, transparent 72%)',
              filter: 'blur(28px)',
            }}
          />
        </span>

        {/* Layer 1: orbit rings and sparks, move the most (closest to viewer) */}
        <span ref={orbitRef} aria-hidden="true" className="pointer-events-none absolute inset-0 block">
          <span className="naz-orbit absolute left-1/2 top-[14%] block h-[64%] w-[96%] -translate-x-1/2 rounded-[50%] border border-cyan-400/35" />
          <span className="naz-orbit-rev absolute left-1/2 top-[22%] block h-[56%] w-[82%] -translate-x-1/2 rounded-[50%] border border-violet-500/30" />
          <span className="absolute start-[12%] top-[30%] block h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_12px_4px_rgba(0,217,255,0.55)]" />
          <span className="absolute end-[10%] top-[58%] block h-1.5 w-1.5 rounded-full bg-violet-300 shadow-[0_0_10px_3px_rgba(113,60,255,0.55)]" />
        </span>

        {/* Layer 2: the robot. Float (up and down), then tilt toward the pointer */}
        <span className="naz-float relative block">
          <span ref={tiltRef} className="block" style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}>
            <picture>
              <source
                type="image/webp"
                srcSet="/robot/robot-04-480.webp 480w, /robot/robot-04-880.webp 880w"
                sizes="(max-width: 640px) 80vw, 420px"
              />
              <img
                src="/robot/robot-04-880.webp"
                width={800}
                height={1105}
                alt={copy.alt}
                decoding="async"
                fetchPriority="high"
                draggable={false}
                className="relative z-10 block h-auto w-full drop-shadow-[0_28px_38px_rgba(23,105,255,0.38)]"
              />
            </picture>
          </span>
        </span>

        {/* Layer 3: floor shadow, shrinks as the robot rises */}
        <span
          aria-hidden="true"
          className="naz-shadow pointer-events-none absolute bottom-[-3%] start-1/2 block h-6 w-[60%] rounded-[50%] bg-black/45 blur-md"
          style={{ transform: 'translateX(-50%)' }}
        />
      </button>

      <p className="mt-3 text-center text-xs text-text-tertiary">
        {isRTL ? 'اضغط على نذير لبدء المحادثة' : 'Tap Naz to start a chat'}
      </p>

      <RobotChat
        open={chatOpen}
        onClose={() => {
          setChatOpen(false)
          buttonRef.current?.focus()
        }}
        isRTL={isRTL}
        voiceOn={voiceOn}
        onToggleVoice={toggleVoice}
        speak={speak}
      />
    </div>
  )
}
