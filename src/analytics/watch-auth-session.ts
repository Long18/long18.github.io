export type AuthSession = { access_token: string | null; user: { id: string } | null } | null

// Dynamic import: a static one pulls @supabase/supabase-js into the public entry (the admin chunk owns it).
export function watchAuthSession(onSession: (session: AuthSession, initial: boolean) => void): void {
  import('../admin/supabase-client')
    .then(({ supabaseClient }) => {
      if (!supabaseClient) return
      supabaseClient.auth.getSession().then(({ data }) => onSession(data.session, true)).catch(() => {})
      supabaseClient.auth.onAuthStateChange((_event, session) => onSession(session, false))
    })
    .catch(() => {})
}
