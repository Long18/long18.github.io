/** One-way subject key for dashboards (no email/name on the wire). */
const PSEUDONYM_SALT = 'portfolio-pseudonym-v1'

export async function pseudonymousSubjectKey(userId: string): Promise<string> {
  const input = `${PSEUDONYM_SALT}:${userId}`

  if (typeof crypto !== 'undefined' && crypto.subtle?.digest) {
    const data = new TextEncoder().encode(input)
    const hash = await crypto.subtle.digest('SHA-256', data)
    return Array.from(new Uint8Array(hash))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('')
      .slice(0, 32)
  }

  // Fallback for environments without Web Crypto (should not happen in browsers)
  let rolling = 0
  for (let index = 0; index < input.length; index += 1) {
    rolling = (rolling * 31 + input.charCodeAt(index)) >>> 0
  }
  return rolling.toString(16).padStart(8, '0')
}