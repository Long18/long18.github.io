const SESSION_STORAGE_KEY = 'portfolio.anon.telemetry.session'
const MAX_QUEUE = 40
const FLUSH_BATCH = 15
const FLUSH_DELAY_MS = 2000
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
  SESSION_STORAGE_KEY,
  MAX_QUEUE,
  FLUSH_BATCH,
  FLUSH_DELAY_MS,
  PAGE_DEDUP_MS,
  BLOCKED_PROPERTY_KEYS,
}