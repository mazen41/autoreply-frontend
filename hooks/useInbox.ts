'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { getEcho, disconnectEcho } from '../lib/echo'
import { getBusinessHeaders, getSelectedBusinessId } from '../lib/businessContext'

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000') + '/api'

function getToken(): string {
  if (typeof document === 'undefined') return ''
  const match = document.cookie.match(/(?:^|;\s*)naz_token=([^;]*)/)
  return match ? decodeURIComponent(match[1]) : ''
}

function authHeaders() {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${getToken()}`,
    'Accept': 'application/json',
    ...getBusinessHeaders(),
  }
}

function bearerHeaders() {
  return {
    'Authorization': `Bearer ${getToken()}`,
    'Accept': 'application/json',
    ...getBusinessHeaders(),
  }
}

export interface ApiMessage {
  id: number
  conversation_id: number
  content: string
  content_html?: string | null
  direction: 'inbound' | 'outbound'
  is_ai: boolean
  source?: string | null
  status: string
  send_status?: 'queued' | 'pending' | 'sent' | 'delivered' | 'read' | 'failed' | 'blocked' | string
  delivery_status?: 'pending' | 'queued' | 'sent' | 'delivered' | 'failed' | string
  error_details?: string | null
  created_at: string
  media_url?: string | null
  media_type?: 'image' | 'audio' | 'video' | 'document' | 'sticker' | null
  mime_type?: string | null
  file_name?: string | null
  file_size?: number | null
  duration?: number | null
  whatsapp_message_id?: string | null
  platform_message_id?: string | null
  metadata?: Record<string, unknown> | null
  reactions?: Array<{
    emoji: string
    user_id?: number
    actor?: 'business' | 'contact'
    created_at: string
  }>
  confidence_score?: number
  detected_dialect?: string
}

export interface ApiChannel {
  id?: number
  type: string
  page_name: string | null
  page_id?: string | null
}

export interface ApiBot {
  id: number
  name: string
}

export interface ApiConversation {
  id: number
  sender_id: string
  sender_name: string | null
  sender_email: string | null
  is_group?: boolean
  conversation_type?: string | null
  is_blocked?: boolean
  can_block_contact?: boolean
  can_delete_messages?: boolean
  subject: string | null
  status: string
  ai_enabled: boolean
  requires_human?: boolean
  escalated_at?: string | null
  escalation_reason?: string | null
  human_handling_started_at?: string | null
  human_handled_count?: number
  last_message_at: string | null
  channel: ApiChannel
  bot?: ApiBot | null
  bot_id?: number | null
  latest_message?: ApiMessage | null
  assigned_agent_id?: number | null
  assigned_at?: string | null
  unread_count?: number
  category?: string | null
  intent?: string | null
  priority?: string | null
  confidence?: number | null
  classified_at?: string | null
  created_at?: string | null
  customer_id?: number | null
  checkout_state?: Record<string, any> | null
  messages?: ApiMessage[]
}

function normalizeConversation(raw: ApiConversation & { messages?: ApiMessage[] }): ApiConversation {
  const latest = raw.latest_message
    ?? (raw.messages && raw.messages.length > 0 ? raw.messages[raw.messages.length - 1] : null)
    ?? null
  return {
    id: raw.id,
    sender_id: raw.sender_id,
    sender_name: raw.sender_name,
    sender_email: raw.sender_email ?? null,
    ...(raw.is_group !== undefined ? { is_group: raw.is_group } : {}),
    conversation_type: raw.conversation_type ?? null,
    is_blocked: raw.is_blocked ?? false,
    ...(raw.can_block_contact !== undefined ? { can_block_contact: raw.can_block_contact } : {}),
    ...(raw.can_delete_messages !== undefined ? { can_delete_messages: raw.can_delete_messages } : {}),
    subject: raw.subject ?? null,
    status: raw.status,
    ai_enabled: raw.ai_enabled ?? true,
    requires_human: raw.requires_human ?? false,
    escalated_at: raw.escalated_at ?? null,
    escalation_reason: raw.escalation_reason ?? null,
    human_handling_started_at: raw.human_handling_started_at ?? null,
    human_handled_count: raw.human_handled_count ?? 0,
    last_message_at: raw.last_message_at,
    channel: raw.channel,
    bot: raw.bot ?? null,
    bot_id: raw.bot_id ?? null,
    latest_message: latest,
    assigned_agent_id: raw.assigned_agent_id,
    assigned_at: raw.assigned_at,
    unread_count: raw.unread_count ?? 0,
    category: raw.category ?? null,
    intent: raw.intent ?? null,
    priority: raw.priority ?? null,
    confidence: raw.confidence ?? null,
    classified_at: raw.classified_at ?? null,
    created_at: raw.created_at ?? new Date().toISOString(),
  }
}

export function useInbox() {
  const [conversations, setConversations] = useState<ApiConversation[]>([])
  const [messages, setMessages]           = useState<ApiMessage[]>([])
  const [selectedId, setSelectedId]       = useState<number | null>(null)
  const [loadingConvs, setLoadingConvs]   = useState(true)
  const [loadingMsgs, setLoadingMsgs]     = useState(false)
  const [sending, setSending]             = useState(false)
  const [error, setError]                 = useState<string | null>(null)
  const [msgError, setMsgError]           = useState<string | null>(null)
  const gmailIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const selectedIdRef = useRef<number | null>(null)
  const activeFiltersRef = useRef<Record<string, string | number | boolean | undefined>>({})
  useEffect(() => { selectedIdRef.current = selectedId }, [selectedId])

  const fetchConversations = useCallback(async (silent = false, filters?: {
    search?: string
    channel_type?: string
    channel_id?: number
    bot_id?: number
    status?: string
    ai_enabled?: boolean
    unread?: boolean
    date_from?: string
    date_to?: string
    requires_human?: boolean
    assigned_to_me?: boolean
  }) => {
    if (filters !== undefined) activeFiltersRef.current = filters
    const activeFilters = activeFiltersRef.current
    if (!silent) setLoadingConvs(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      if (activeFilters.search) params.append('search', String(activeFilters.search))
      if (activeFilters.channel_type) params.append('channel_type', String(activeFilters.channel_type))
      if (activeFilters.channel_id) params.append('channel_id', String(activeFilters.channel_id))
      if (activeFilters.bot_id) params.append('bot_id', String(activeFilters.bot_id))
      if (activeFilters.status) params.append('status', String(activeFilters.status))
      if (activeFilters.ai_enabled !== undefined) params.append('ai_enabled', String(activeFilters.ai_enabled))
      if (activeFilters.unread) params.append('unread', 'true')
      if (activeFilters.date_from) params.append('date_from', String(activeFilters.date_from))
      if (activeFilters.date_to) params.append('date_to', String(activeFilters.date_to))
      if (activeFilters.requires_human) params.append('requires_human', 'true')
      if (activeFilters.assigned_to_me) params.append('assigned_to_me', 'true')
      
      const url = params.toString() ? `${API}/inbox?${params.toString()}` : `${API}/inbox`
      const res = await fetch(url, { headers: authHeaders() })
      if (!res.ok) throw new Error(`Error ${res.status}`)
      const data = await res.json()
      const raw: (ApiConversation & { messages?: ApiMessage[] })[] = data.data ?? data
      setConversations(raw.map(normalizeConversation))
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed to load'
      if (!silent) setError(msg)
    } finally {
      if (!silent) setLoadingConvs(false)
    }
  }, [])

  const fetchMessages = useCallback(async (convId: number) => {
    setLoadingMsgs(true)
    setMsgError(null)
    try {
      const res = await fetch(`${API}/inbox/${convId}/messages`, { headers: authHeaders() })
      if (!res.ok) throw new Error(`Error ${res.status}`)
      const data = await res.json()
      setMessages(data.messages ?? data)
    } catch (e: unknown) {
      setMsgError(e instanceof Error ? e.message : 'Failed to load messages')
    } finally {
      setLoadingMsgs(false)
    }
  }, [])

  const selectConversation = useCallback((id: number) => {
    setSelectedId(id)
    setMessages([])
    setMsgError(null)
    fetchMessages(id)
    const businessId = getSelectedBusinessId()
    if (businessId) {
      fetch(`${API}/businesses/${businessId}/conversations/${id}/read`, {
        method: 'POST',
        headers: authHeaders(),
      }).then(res => {
        if (res.ok) fetchConversations(true)
      }).catch(() => {})
    }
  }, [fetchMessages, fetchConversations])

  const sendReply = useCallback(async (convId: number, text: string, replyToMessageId?: number): Promise<boolean> => {
    setSending(true)
    try {
      const res = await fetch(`${API}/inbox/${convId}/reply`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ message: text, reply_to_message_id: replyToMessageId }),
      })
      if (!res.ok) throw new Error(`Error ${res.status}`)
      const data = await res.json()
      if (data.message) setMessages(prev => [...prev, data.message as ApiMessage])
      fetchConversations(true)
      return true
    } catch {
      return false
    } finally {
      setSending(false)
    }
  }, [fetchConversations])

  const sendMediaReply = useCallback(async (convId: number, file: File, caption = '', mediaType?: string, voiceNote = false): Promise<ApiMessage | null> => {
    setSending(true)
    try {
      const form = new FormData()
      form.append('file', file)
      form.append('caption', caption)
      if (mediaType) form.append('media_type', mediaType)
      if (voiceNote) form.append('voice_note', '1')

      const res = await fetch(`${API}/inbox/${convId}/media`, {
        method: 'POST',
        headers: bearerHeaders(),
        body: form,
      })
      if (!res.ok) throw new Error(`Error ${res.status}`)
      const data = await res.json()
      if (data.message) {
        setMessages(prev => [...prev, data.message as ApiMessage])
        fetchConversations(true)
        return data.message as ApiMessage
      }
      return null
    } catch {
      return null
    } finally {
      setSending(false)
    }
  }, [fetchConversations])

  const toggleAi = useCallback(async (convId: number): Promise<boolean> => {
    try {
      const res = await fetch(`${API}/inbox/${convId}/toggle-ai`, {
        method: 'PATCH',
        headers: authHeaders(),
      })
      if (!res.ok) throw new Error(`Error ${res.status}`)
      const data = await res.json()
      setConversations(prev => prev.map(c => c.id === convId ? { ...c, ai_enabled: data.ai_enabled } : c))
      return true
    } catch {
      return false
    }
  }, [])

  const markHandled = useCallback(async (convId: number): Promise<boolean> => {
    try {
      const res = await fetch(`${API}/inbox/${convId}/handled`, {
        method: 'POST',
        headers: authHeaders(),
      })
      if (!res.ok) throw new Error(`Error ${res.status}`)
      const data = await res.json()
      if (data.conversation) {
        const normalized = normalizeConversation(data.conversation)
        setConversations(prev => prev.map(c => c.id === convId ? normalized : c))
      }
      fetchConversations(true)
      return true
    } catch {
      return false
    }
  }, [fetchConversations])

  const updateConversationStatus = useCallback(async (convId: number, status: 'open' | 'closed' | 'pending'): Promise<boolean> => {
    const previous = conversations.find(c => c.id === convId) ?? null
    setConversations(prev => prev.map(c => c.id === convId ? { ...c, status } : c))
    try {
      const res = await fetch(`${API}/inbox/${convId}/status`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ status }),
      })
      if (!res.ok) throw new Error(`Error ${res.status}`)
      const data = await res.json()
      if (data.conversation) {
        const normalized = normalizeConversation(data.conversation)
        setConversations(prev => prev.map(c => c.id === convId ? normalized : c))
      }
      return true
    } catch {
      if (previous) setConversations(prev => prev.map(c => c.id === convId ? previous : c))
      return false
    }
  }, [conversations])

  const updateConversationBot = useCallback(async (conversationId: number, botId: number | null): Promise<boolean> => {
    const previous = conversations.find(c => c.id === conversationId) ?? null
    // Optimistic update
    setConversations(prev => prev.map(c => c.id === conversationId ? { ...c, bot_id: botId } : c))
    try {
      const res = await fetch(`${API}/conversations/${conversationId}/bot`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ bot_id: botId }),
      })
      if (!res.ok) throw new Error(`Error ${res.status}`)
      const data = await res.json()
      if (data.conversation) {
        const normalized = normalizeConversation(data.conversation)
        setConversations(prev => prev.map(c => c.id === conversationId ? normalized : c))
      }
      return true
    } catch {
      // Rollback on failure
      if (previous) setConversations(prev => prev.map(c => c.id === conversationId ? previous : c))
      return false
    }
  }, [conversations])

  const updateConversationBlockStatus = useCallback(async (conversationId: number, blocked: boolean): Promise<boolean> => {
    try {
      const res = await fetch(`${API}/inbox/${conversationId}/block`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ blocked }),
      })
      if (!res.ok) throw new Error(`Error ${res.status}`)
      const data = await res.json()
      setConversations(prev => prev.map(conversation => conversation.id === conversationId
        ? { ...conversation, is_blocked: !!data.is_blocked }
        : conversation))
      return true
    } catch {
      return false
    }
  }, [])

  const deleteConversation = useCallback(async (conversationId: number): Promise<boolean> => {
    try {
      const res = await fetch(`${API}/inbox/${conversationId}`, {
        method: 'DELETE',
        headers: authHeaders(),
      })
      if (!res.ok) throw new Error(`Error ${res.status}`)
      setConversations(prev => prev.filter(conversation => conversation.id !== conversationId))
      setSelectedId(current => current === conversationId ? null : current)
      if (selectedIdRef.current === conversationId) {
        selectedIdRef.current = null
        setMessages([])
      }
      return true
    } catch {
      return false
    }
  }, [])

  const deleteWhatsAppMessage = useCallback(async (messageId: number): Promise<boolean> => {
    try {
      const res = await fetch(`${API}/messages/${messageId}/whatsapp`, {
        method: 'DELETE',
        headers: authHeaders(),
      })
      if (!res.ok) throw new Error(`Error ${res.status}`)
      const data = await res.json()
      if (data.message) {
        setMessages(prev => prev.map(message => message.id === messageId ? data.message as ApiMessage : message))
      }
      return true
    } catch {
      return false
    }
  }, [])

  const reactToMessage = useCallback(async (messageId: number, emoji: string): Promise<boolean> => {
    try {
      const res = await fetch(`${API}/messages/${messageId}/react`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ emoji }),
      })
      if (!res.ok) throw new Error(`Error ${res.status}`)
      const data = await res.json()
      setMessages(prev => prev.map(m => m.id === messageId ? { ...m, reactions: data.reactions } : m))
      return true
    } catch {
      return false
    }
  }, [])

  const getConversationTags = useCallback(async (conversationId: number) => {
    try {
      const res = await fetch(`${API}/inbox/${conversationId}/tags`, { headers: authHeaders() })
      if (!res.ok) throw new Error(`Error ${res.status}`)
      return await res.json()
    } catch {
      return []
    }
  }, [])

  const addTag = useCallback(async (conversationId: number, tag: string) => {
    try {
      const res = await fetch(`${API}/inbox/${conversationId}/tags`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ tag }),
      })
      if (!res.ok) throw new Error(`Error ${res.status}`)
      return await res.json()
    } catch {
      return null
    }
  }, [])

  const removeTag = useCallback(async (conversationId: number, tagId: number) => {
    try {
      const res = await fetch(`${API}/inbox/${conversationId}/tags/${tagId}`, {
        method: 'DELETE',
        headers: authHeaders(),
      })
      if (!res.ok) throw new Error(`Error ${res.status}`)
      return true
    } catch {
      return false
    }
  }, [])

  const getAllTags = useCallback(async () => {
    try {
      const res = await fetch(`${API}/tags/all`, { headers: authHeaders() })
      if (!res.ok) throw new Error(`Error ${res.status}`)
      return await res.json()
    } catch {
      return []
    }
  }, [])

  const submitFeedback = useCallback(async (messageId: number, feedback: 'positive' | 'negative', comment?: string, issueType?: string) => {
    try {
      const body: any = { feedback }
      if (comment) body.comment = comment
      if (issueType) body.issue_type = issueType
      
      const res = await fetch(`${API}/messages/${messageId}/feedback`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(body),
      })
      if (!res.ok) throw new Error(`Error ${res.status}`)
      return await res.json()
    } catch {
      return null
    }
  }, [])

  // Gmail: poll silently every 60s, only refresh UI if new messages arrived
  useEffect(() => {
    const pollGmail = async () => {
      try {
        const r = await fetch(`${API}/channels/gmail/fetch`, { headers: authHeaders() })
        const d = await r.json()
        if (d.fetched > 0) {
          fetchConversations(true)
          setSelectedId(id => { if (id !== null) fetchMessages(id); return id })
        }
      } catch {}
    }
    pollGmail()
    gmailIntervalRef.current = setInterval(pollGmail, 60_000)
    return () => { if (gmailIntervalRef.current) clearInterval(gmailIntervalRef.current) }
  }, [fetchConversations, fetchMessages])

  // Initial load only - no polling loop that causes UI churn
  useEffect(() => { fetchConversations() }, [fetchConversations])

  // Real-time updates via Pusher - replaces polling entirely.
  // We fetch the current user's id once, then subscribe to their private
  // inbox channel and merge incoming events straight into state.
  //
  // Event contract (backend — App\Support\InboxBroadcastPayload):
  //
  //   message.received {
  //     message:      ApiMessage & { content_truncated?: boolean },
  //     conversation: Partial<ApiConversation> & { channel: ApiChannel,
  //                   bot?: { id, name } | null, unread_count?: number },
  //     channel:      { id, type, page_name } | null,
  //     bot:          { id, name } | null,
  //     metadata:     { content_truncated: boolean }
  //   }
  //
  //   conversation.updated {
  //     conversation: Partial<ApiConversation> & { channel: ApiChannel,
  //                   bot?: { id, name } | null, unread_count?: number,
  //                   assigned_agent_id, ai_enabled, status, ... },
  //     tags:         Array<{ id: number, tag: string }>,
  //     metadata:     { event: 'conversation.updated' }
  //   }
  useEffect(() => {
    let channelName: string | null = null
    let unbindResync: (() => void) | null = null

    async function subscribe() {
      try {
        const res = await fetch(`${API}/auth/user`, { headers: authHeaders() })
        if (!res.ok) return
        const user = await res.json()
        if (!user?.id) return

        channelName = `inbox.${user.id}`
        const echo = getEcho()

        echo.private(channelName).listen('.message.received', (payload: {
          message: ApiMessage & { content_truncated?: boolean }
          conversation: Partial<ApiConversation> & { channel: ApiChannel }
        }) => {
          const incomingConv = normalizeConversation({ ...payload.conversation, latest_message: payload.message } as ApiConversation)

          setConversations(prev => {
            const exists = prev.some(c => c.id === incomingConv.id)
            const merged = exists
              // The event carries the conversation fields it knows;
              // keep the locally-known bot identity when the payload
              // has none, so bot identity never regresses to null.
              ? prev.map(c => c.id === incomingConv.id
                  ? { ...c, ...incomingConv, bot: incomingConv.bot ?? c.bot }
                  : c)
              : [incomingConv, ...prev]
            // newest activity first
            return [...merged].sort((a, b) => new Date(b.last_message_at ?? 0).getTime() - new Date(a.last_message_at ?? 0).getTime())
          })

          if (selectedIdRef.current === payload.message.conversation_id) {
            setMessages(prev => prev.some(m => m.id === payload.message.id)
              ? prev.map(m => m.id === payload.message.id ? { ...m, ...payload.message } : m)
              : [...prev, payload.message]
            )
            // Long content is capped server-side to stay under Pusher's event
            // limit; pull the full text so the open timeline isn't truncated.
            if (payload.message.content_truncated) {
              fetchMessages(payload.message.conversation_id)
            }
          }
        })

        // conversation.updated — agent assignment, AI toggle, status,
        // bot switch and tag changes. Merged into the list so every
        // agent viewing the inbox sees changes immediately.
        echo.private(channelName).listen('.conversation.updated', (payload: {
          conversation: Partial<ApiConversation> & { channel: ApiChannel }
          tags?: Array<{ id: number; tag: string }>
        }) => {
          if (!payload.conversation?.id) return

          const updated = normalizeConversation(payload.conversation as ApiConversation)

          setConversations(prev => {
            // Only merge conversations already visible in this list —
            // the event carries no latest_message, so an unknown
            // conversation would render an empty preview row.
            if (!prev.some(c => c.id === updated.id)) return prev
            return prev.map(c => c.id === updated.id
              ? { ...c, ...updated, bot: updated.bot ?? c.bot, latest_message: c.latest_message }
              : c
            )
          })
        })

        // Reconnect re-sync: Pusher replays nothing after a drop, so a
        // reconnect can leave the inbox stale. When the connection
        // recovers, silently re-fetch the list and the open thread.
        const connection = (echo as any).connector?.connection
        if (connection?.bind) {
          const onStateChange = (state: { current: string; previous: string }) => {
            if (state.current === 'connected' && state.previous !== 'connected') {
              fetchConversations(true)
              const openId = selectedIdRef.current
              if (openId !== null) fetchMessages(openId)
            }
          }
          connection.bind('state_change', onStateChange)
          unbindResync = () => connection.unbind('state_change', onStateChange)
        }
      } catch {
        // silent - real-time is a nice-to-have, manual refresh still works
      }
    }

    subscribe()

    return () => {
      if (unbindResync) unbindResync()
      if (channelName) getEcho().leave(channelName)
    }
  }, [fetchConversations, fetchMessages])

  useEffect(() => () => disconnectEcho(), [])

  const selectedConv = conversations.find(c => c.id === selectedId) ?? null

  return {
    conversations, messages, selectedId, selectedConv,
    loadingConvs, loadingMsgs, sending, error, msgError,
    fetchConversations, selectConversation, sendReply, sendMediaReply, toggleAi, markHandled, updateConversationStatus, updateConversationBot, updateConversationBlockStatus, deleteConversation, deleteWhatsAppMessage, reactToMessage,
    getConversationTags, addTag, removeTag, getAllTags, submitFeedback,
  }
}
