const MAX_QUEUE = 50
const FLUSH_BATCH = 20
const FLUSH_DELAY_MS = 1500
const PAGE_DEDUP_MS = 750

const BLOCKED_PROPERTY_KEYS = new Set([
  'access_token',
  'refresh_token',
  'password',
  'email',
  'comment',
  'comment_text',
  'note',
  'message',
  'content',
  'description',
  'token',
])

export {
  MAX_QUEUE,
  FLUSH_BATCH,
  FLUSH_DELAY_MS,
  PAGE_DEDUP_MS,
  BLOCKED_PROPERTY_KEYS,
}