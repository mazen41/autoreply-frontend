import { NextResponse } from 'next/server'
import { POLICIES, checkRateLimit } from '../../../../lib/robot/rateLimit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_CHARS = 400
const ELEVEN_URL = 'https://api.elevenlabs.io/v1/text-to-speech'

export async function POST(req: Request) {
  const limit = checkRateLimit(POLICIES.voice, req)
  if (!limit.ok) {
    return NextResponse.json(
      { error: 'rate_limited' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } }
    )
  }

  const apiKey = process.env.ELEVENLABS_API_KEY

  let text = ''
  let lang: 'ar' | 'en' = 'en'
  try {
    const body = (await req.json()) as { text?: unknown; lang?: unknown }
    text = typeof body.text === 'string' ? body.text.replace(/\u0000/g, '').trim() : ''
    lang = body.lang === 'ar' ? 'ar' : 'en'
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 })
  }
  if (!text || text.length > MAX_CHARS) {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 })
  }

  // One voice per language: Arabic (Jeddawi) and English (Eric).
  const voiceId = lang === 'ar' ? process.env.ELEVENLABS_VOICE_ID_AR : process.env.ELEVENLABS_VOICE_ID_EN
  if (!apiKey || !voiceId) {
    // Voice is optional: the client falls back to text only.
    return NextResponse.json({ error: 'voice_unavailable' }, { status: 503 })
  }

  let upstream: Response
  try {
    upstream = await fetch(`${ELEVEN_URL}/${encodeURIComponent(voiceId)}?output_format=mp3_44100_64`, {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: { stability: 0.5, similarity_boost: 0.75 },
      }),
      signal: AbortSignal.timeout(20_000),
      cache: 'no-store',
    })
  } catch {
    return NextResponse.json({ error: 'upstream_unavailable' }, { status: 502 })
  }

  if (!upstream.ok || !upstream.body) {
    console.error('[robot/voice] ElevenLabs responded', upstream.status)
    return NextResponse.json({ error: 'upstream_error' }, { status: 502 })
  }

  return new Response(upstream.body, {
    status: 200,
    headers: {
      'Content-Type': 'audio/mpeg',
      'Cache-Control': 'no-store',
    },
  })
}
