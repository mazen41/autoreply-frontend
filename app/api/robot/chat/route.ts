import { NextResponse } from 'next/server'
import { buildSystemPrompt } from '../../../../lib/robot/prompt'
import { POLICIES, checkRateLimit } from '../../../../lib/robot/rateLimit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MAX_TURNS = 12
const MAX_CHARS = 600
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'

type Turn = { role: 'user' | 'assistant'; content: string }

function parseMessages(body: unknown): Turn[] | null {
  if (!body || typeof body !== 'object') return null
  const raw = (body as { messages?: unknown }).messages
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > MAX_TURNS) return null

  const turns: Turn[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') return null
    const { role, content } = item as { role?: unknown; content?: unknown }
    if (role !== 'user' && role !== 'assistant') return null
    if (typeof content !== 'string') return null
    const clean = content.replace(/\u0000/g, '').trim()
    if (!clean || clean.length > MAX_CHARS) return null
    turns.push({ role, content: clean })
  }
  // The conversation must end with a visitor message.
  if (turns[turns.length - 1].role !== 'user') return null
  return turns
}

export async function POST(req: Request) {
  const limit = checkRateLimit(POLICIES.chat, req)
  if (!limit.ok) {
    const message =
      limit.reason === 'global'
        ? 'The assistant is busy right now. Please try again later or email support@nazbiz.io.'
        : 'You are sending messages too fast. Please wait a moment and try again.'
    return NextResponse.json(
      { error: 'rate_limited', message },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } }
    )
  }

  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'not_configured' }, { status: 503 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 })
  }
  const turns = parseMessages(body)
  if (!turns) {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 })
  }

  const lastQuestion = turns[turns.length - 1].content
  const system = await buildSystemPrompt(lastQuestion)

  const model = process.env.GROQ_MODEL || 'openai/gpt-oss-120b'
  // gpt-oss models reason before answering. Keep reasoning short and leave room for the reply.
  const reasoning = model.startsWith('openai/gpt-oss') ? { reasoning_effort: 'low' } : {}

  let upstream: Response
  try {
    upstream = await fetch(GROQ_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        max_tokens: 700,
        ...reasoning,
        messages: [{ role: 'system', content: system }, ...turns],
      }),
      signal: AbortSignal.timeout(20_000),
      cache: 'no-store',
    })
  } catch (err) {
    // Log the error type only, never the key or request body.
    console.error('[robot/chat] upstream fetch failed:', err instanceof Error ? err.name : 'unknown')
    return NextResponse.json({ error: 'upstream_unavailable' }, { status: 502 })
  }

  if (upstream.status === 429) {
    // Provider quota reached (tokens per minute). Ask the visitor to retry shortly.
    const retry = Number(upstream.headers.get('retry-after')) || 15
    return NextResponse.json(
      { error: 'busy', message: 'The assistant is very busy right now. Please try again in a minute.' },
      { status: 503, headers: { 'Retry-After': String(Math.ceil(retry)) } }
    )
  }

  if (!upstream.ok) {
    // Log the status only. Never log the key or the response body.
    console.error('[robot/chat] Groq responded', upstream.status)
    return NextResponse.json({ error: 'upstream_error' }, { status: 502 })
  }

  const data = (await upstream.json().catch(() => null)) as
    | { choices?: { message?: { content?: string }; finish_reason?: string }[] }
    | null
  const reply = data?.choices?.[0]?.message?.content?.trim()
  if (!reply) {
    console.error('[robot/chat] empty reply, finish_reason:', data?.choices?.[0]?.finish_reason)
    return NextResponse.json({ error: 'upstream_error' }, { status: 502 })
  }

  return NextResponse.json({ reply: reply.slice(0, 2000) })
}
