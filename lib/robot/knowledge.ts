import { readFile } from 'node:fs/promises'
import path from 'node:path'

/**
 * Knowledge retrieval for the robot.
 *
 * The full knowledge file is ~6k tokens. Sending all of it on every question would
 * burn the model's token-per-minute quota and API credits. Instead, the file is split
 * into small chunks (sections and Q&A pairs) and only the chunks that match the
 * visitor's question are sent, plus the core company and pricing sections.
 */

const KNOWLEDGE_PATH = path.join(process.cwd(), 'content', 'robot', 'knowledge.md')
const BUDGET_CHARS = 5200

type Chunk = { text: string; tokens: Set<string>; always: boolean }

let parsed: Chunk[] | null = null

const STOP = new Set([
  'the', 'a', 'an', 'is', 'are', 'do', 'does', 'can', 'i', 'my', 'to', 'of', 'in', 'on', 'and', 'or', 'it',
  'you', 'your', 'what', 'how', 'for', 'with', 'me', 'we', 'our', 'be', 'this', 'that', 'which', 'there',
  'at', 'by', 'from', 'if', 'so', 'as', 'an', 'have', 'has', 'any', 'about',
  'في', 'من', 'على', 'او', 'ما', 'هل', 'عن', 'الى', 'هو', 'هي', 'ان', 'كم', 'لي', 'لا', 'نعم', 'مع', 'يا', 'ايش', 'انا', 'عندي', 'عندكم',
])

function normalise(s: string): string {
  return s
    .normalize('NFKD')
    .replace(/[ً-ْـ]/g, '') // harakat and tatweel
    .replace(/[إأآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .toLowerCase()
}

export function tokenise(s: string): string[] {
  return normalise(s)
    .split(/[^\p{L}\p{N}@.]+/u)
    .map((t) => t.replace(/^\.+|\.+$/g, ''))
    .map((t) => (/^و.{3,}$/u.test(t) ? t.slice(1) : t)) // "و" = "and" prefix
    .map((t) => (/^ال.{3,}$/u.test(t) ? t.slice(2) : t)) // "ال" = "the" prefix
    .filter((t) => t.length > 1 && !STOP.has(t))
}

function parse(md: string): Chunk[] {
  const lines = md.split('\n')
  const chunks: Chunk[] = []
  let buf: string[] = []
  let always = false

  const flush = () => {
    const text = buf.join('\n').trim()
    buf = []
    if (!text) return
    chunks.push({ text, tokens: new Set(tokenise(text)), always })
  }

  for (const line of lines) {
    const isSection = /^## /.test(line) || /^# /.test(line)
    const isQa = /^\*\*(Q\d+|س\d+)\./.test(line)
    const isRule = line.trim() === '---'
    if (isSection || isQa || isRule) {
      flush()
      always = false
      if (isSection) {
        // Core company and pricing sections are always included.
        always = /^## (1|5)\. /.test(line)
      }
      if (isRule) continue
    }
    buf.push(line)
  }
  flush()
  return chunks
}

/** Loads and parses the single knowledge file once per server process. */
export async function loadChunks(): Promise<Chunk[]> {
  if (parsed) return parsed
  const md = await readFile(KNOWLEDGE_PATH, 'utf8')
  parsed = parse(md)
  return parsed
}

/** Returns the knowledge text relevant to one visitor question. */
export async function selectKnowledge(question: string): Promise<string> {
  const chunks = await loadChunks()
  const query = new Set(tokenise(question))

  const scored = chunks
    .map((c) => {
      let overlap = 0
      for (const t of query) if (c.tokens.has(t)) overlap += 1
      return { c, score: overlap }
    })
    .filter(({ c, score }) => c.always || score > 0)
    .sort((a, b) => (Number(b.c.always) - Number(a.c.always)) || (b.score - a.score))

  const picked: string[] = []
  let used = 0
  for (const { c } of scored) {
    if (used + c.text.length > BUDGET_CHARS) continue
    picked.push(c.text)
    used += c.text.length
  }
  return picked.join('\n\n')
}
