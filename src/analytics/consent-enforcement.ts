import {
  registerConsentChangeHandler,
  type ConsentChoices,
  type ConsentState,
} from './consent-gate'
import { clearRejectedTrackerCookies } from './consent-bypass-probe'
import { anonymousTelemetry } from './anonymous-telemetry'
import { journeyTracking } from './journey-tracking/manager'

/** Decline / reject tracking: app preference cookies may stay on. */
export const REJECT_TRACKING_CHOICES: ConsentChoices = {
  preferences: true,
  experience: false,
  marketing: false,
}

export function consentStateToChoices(state: ConsentState): ConsentChoices {
  return {
    preferences: state.preferences === 'accepted',
    experience: state.experience === 'accepted',
    marketing: state.marketing === 'accepted',
  }
}

export function toEffectiveConsentChoices(choices: ConsentChoices): ConsentChoices {
  if (typeof navigator === 'undefined') return choices
  const gpc = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true
  if (!gpc) return choices
  return { ...choices, experience: false, marketing: false }
}

/** Apply cookies, journey, and analytics whenever consent changes (including Decline). */
export function applyConsentEnforcement(choices: ConsentChoices): void {
  const effective = toEffectiveConsentChoices(choices)

  clearRejectedTrackerCookies(effective)

  if (effective.experience) {
    anonymousTelemetry.stop()
    journeyTracking.init()
    return
  }

  journeyTracking.stop()
  anonymousTelemetry.init()

  if (typeof window === 'undefined') return
  // Clear journey storage on consent withdrawal
  try {
    window.localStorage.removeItem('portfolio.journey.anonymous-id')
    window.sessionStorage.removeItem('portfolio.journey.session-id')
  } catch {
    // ignore
  }
}

export function applyConsentEnforcementFromState(state: ConsentState | null): void {
  if (!state) {
    applyConsentEnforcement(REJECT_TRACKING_CHOICES)
    return
  }
  applyConsentEnforcement(consentStateToChoices(state))
}

registerConsentChangeHandler(applyConsentEnforcementFromState)