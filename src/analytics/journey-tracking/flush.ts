import type { TrackEventInput } from './types'

export interface SendResult {
  dropped: TrackEventInput[]
}

/**
 * Sends batches with split retry: on 429/5xx, halves the batch recursively
 * until it fits or drops the remainder.
 */
export async function sendTrackingEventsWithSplitRetry(
  events: TrackEventInput[],
  sendBatch: (batch: TrackEventInput[]) => Promise<SendResult>,
): Promise<SendResult> {
  const dropped: TrackEventInput[] = []
  let currentBatch = events

  while (currentBatch.length > 0) {
    try {
      const result = await sendBatch(currentBatch)
      dropped.push(...result.dropped)
      break
    } catch (error) {
      if (currentBatch.length === 1) {
        dropped.push(currentBatch[0])
        break
      }
      // Halve and retry
      const half = Math.ceil(currentBatch.length / 2)
      const firstHalf = currentBatch.slice(0, half)
      const secondHalf = currentBatch.slice(half)
      // Try first half
      try {
        const result = await sendBatch(firstHalf)
        dropped.push(...result.dropped)
        currentBatch = secondHalf
      } catch {
        // First half failed too; recurse on first half
        currentBatch = firstHalf
      }
    }
  }

  return { dropped }
}