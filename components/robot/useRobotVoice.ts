'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

const STORAGE_KEY = 'naz-robot-voice'
const MAX_SPOKEN_CHARS = 400

function readStoredOn(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== 'off'
  } catch {
    return true
  }
}

/** A 0.1 s silent WAV, used only to unlock the audio element on the first gesture. */
function silentWavUrl(): string {
  const sampleRate = 8000
  const dataSize = 800 * 2
  const buf = new ArrayBuffer(44 + dataSize)
  const v = new DataView(buf)
  const ascii = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(offset + i, s.charCodeAt(i))
  }
  ascii(0, 'RIFF')
  v.setUint32(4, 36 + dataSize, true)
  ascii(8, 'WAVE')
  ascii(12, 'fmt ')
  v.setUint32(16, 16, true)
  v.setUint16(20, 1, true)
  v.setUint16(22, 1, true)
  v.setUint32(24, sampleRate, true)
  v.setUint32(28, sampleRate * 2, true)
  v.setUint16(32, 2, true)
  v.setUint16(34, 16, true)
  ascii(36, 'data')
  v.setUint32(40, dataSize, true)
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }))
}

function storeOn(on: boolean) {
  try {
    window.localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off')
  } catch {
    // Storage can be blocked (private mode). The toggle still works for this page view.
  }
}

/**
 * Robot voice (ElevenLabs via /api/robot/voice).
 *
 * Browsers block audio that starts without a user gesture, so nothing plays until
 * the first pointer press or key press on the page. That first gesture also
 * "unlocks" a single <audio> element so later programmatic playback is allowed
 * (needed on iOS Safari, which drops play() calls that come after an async fetch).
 * The greeting is spoken once, after that first gesture.
 */
export function useRobotVoice(greeting: string) {
  const [voiceOn, setVoiceOn] = useState(true)
  const voiceOnRef = useRef(true)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const urlRef = useRef<string | null>(null)
  const unlockUrlRef = useRef<string | null>(null)
  const greetedRef = useRef(false)
  const greetingRef = useRef(greeting)

  useEffect(() => {
    greetingRef.current = greeting
  }, [greeting])

  useEffect(() => {
    const on = readStoredOn()
    voiceOnRef.current = on
    setVoiceOn(on)
  }, [])

  const stop = useCallback(() => {
    try {
      audioRef.current?.pause()
    } catch {
      // ignore
    }
  }, [])

  const speak = useCallback(async (text: string): Promise<boolean> => {
    if (!voiceOnRef.current) return false
    const clean = text.trim()
    if (!clean || clean.length > MAX_SPOKEN_CHARS) return false
    try {
      const res = await fetch('/api/robot/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: clean, lang: /[؀-ۿ]/.test(clean) ? 'ar' : 'en' }),
      })
      if (!res.ok) return false
      const blob = await res.blob()
      if (!audioRef.current) audioRef.current = new Audio()
      const audio = audioRef.current
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
      const url = URL.createObjectURL(blob)
      urlRef.current = url
      audio.src = url
      await audio.play()
      return true
    } catch {
      // Autoplay blocked or network error: stay silent, the text is still shown.
      return false
    }
  }, [])

  useEffect(() => {
    const onFirstGesture = () => {
      if (!audioRef.current) audioRef.current = new Audio()
      const audio = audioRef.current
      // Unlock playback for this element while we are still inside the user gesture.
      if (!unlockUrlRef.current) unlockUrlRef.current = silentWavUrl()
      audio.src = unlockUrlRef.current
      audio.muted = true
      audio.play().then(() => audio.pause()).catch(() => undefined).finally(() => {
        audio.muted = false
      })
      if (!greetedRef.current) {
        greetedRef.current = true
        void speak(greetingRef.current)
      }
    }
    window.addEventListener('pointerdown', onFirstGesture, { once: true, passive: true })
    window.addEventListener('keydown', onFirstGesture, { once: true })
    return () => {
      window.removeEventListener('pointerdown', onFirstGesture)
      window.removeEventListener('keydown', onFirstGesture)
    }
  }, [speak])

  useEffect(() => {
    return () => {
      stop()
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
      if (unlockUrlRef.current) URL.revokeObjectURL(unlockUrlRef.current)
    }
  }, [stop])

  const toggleVoice = useCallback(() => {
    const next = !voiceOnRef.current
    voiceOnRef.current = next
    storeOn(next)
    setVoiceOn(next)
    if (!next) stop()
  }, [stop])

  return { voiceOn, toggleVoice, speak, stop }
}
