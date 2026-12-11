export interface TrackingSessionPayload {
  id: string
  visitor_id: string
  started_at: string
  landing_path: string
  landing_referrer: string | null
  entry_link: string
  locale: string | null
  device_type: string | null
  viewport: string | null
  timezone: string | null
  device_model?: string | null
  ua_platform?: string | null
  ua_platform_version?: string | null
  ua_brands?: { brand: string; version: string }[] | null
  privacy_tier: 'experience' | 'pseudonymous'
}

export interface TrackEventInput {
  event_name: string
  event_category: string
  page_path: string
  flow_name?: string
  step_name?: string
  properties?: Record<string, unknown>
  occurred_at?: string
}

export interface TrackingEventPayload extends TrackEventInput {
  session_id: string
  anonymous_id: string
}

export interface TrackingRequestPayload {
  session: TrackingSessionPayload
  events: TrackEventInput[]
  access_token?: string | null
  attribution: {
    first_touch: Record<string, unknown> | null
    last_touch: Record<string, unknown> | null
  }
}

export interface TrackingResponse {
  inserted: number
  dropped: TrackEventInput[]
}