import { useState, useEffect } from 'react'

import { readConsentState, writeConsentState, hasConsentChoice } from '../../analytics/consent-gate'
import { CONSENT_CATEGORIES } from '../../analytics/consent-gate'
import { translate } from '../../i18n/messages'

export function ConsentBanner() {
  const [visible, setVisible] = useState(false)
  const [customizeOpen, setCustomizeOpen] = useState(false)
  const [choices, setChoices] = useState<{ preferences: boolean; experience: boolean; marketing: boolean }>({
    preferences: true,
    experience: false,
    marketing: false,
  })

  useEffect(() => {
    if (!hasConsentChoice()) {
      setVisible(true)
    } else {
      const state = readConsentState()
      if (state) {
        setChoices({
          preferences: state.preferences === 'accepted',
          experience: state.experience === 'accepted',
          marketing: state.marketing === 'accepted',
        })
      }
    }
  }, [])

  const handleAcceptAll = () => {
    const nextChoices = { preferences: true, experience: true, marketing: true }
    setChoices(nextChoices)
    writeConsentState(nextChoices)
    setVisible(false)
  }

  const handleRejectAll = () => {
    const nextChoices = { preferences: true, experience: false, marketing: false }
    setChoices(nextChoices)
    writeConsentState(nextChoices)
    setVisible(false)
  }

  const handleCustomizeSave = () => {
    writeConsentState(choices)
    setCustomizeOpen(false)
    setVisible(false)
  }

  const handleCustomizeCancel = () => {
    const state = readConsentState()
    if (state) {
      setChoices({
        preferences: state.preferences === 'accepted',
        experience: state.experience === 'accepted',
        marketing: state.marketing === 'accepted',
      })
    }
    setCustomizeOpen(false)
  }

  if (!visible) return null

  const categoryLabels: Record<string, string> = {
    preferences: translate('en', 'consent.category.preferences'),
    experience: translate('en', 'consent.category.experience'),
    marketing: translate('en', 'consent.category.marketing'),
  }

  const categoryDescriptions: Record<string, string> = {
    preferences: translate('en', 'consent.category.preferencesDesc'),
    experience: translate('en', 'consent.category.experienceDesc'),
    marketing: translate('en', 'consent.category.marketingDesc'),
  }

  if (customizeOpen) {
    return (
      <div className="consent-banner consent-customize" role="dialog" aria-labelledby="consent-customize-title" aria-modal="true">
        <div className="consent-customize__panel">
          <h2 id="consent-customize-title" className="consent-customize__title">
            {translate('en', 'consent.customize.title')}
          </h2>
          <p className="consent-customize__description">{translate('en', 'consent.customize.description')}</p>

          <div className="consent-customize__categories">
            {CONSENT_CATEGORIES.map((category) => (
              <label key={category} className="consent-customize__category">
                <div className="consent-customize__category-info">
                  <span className="consent-customize__category-name">{categoryLabels[category]}</span>
                  <span className="consent-customize__category-desc">{categoryDescriptions[category]}</span>
                </div>
                <input
                  type="checkbox"
                  checked={choices[category]}
                  onChange={(e) => setChoices({ ...choices, [category]: e.target.checked })}
                  disabled={category === 'preferences'}
                  className="consent-customize__checkbox"
                />
                {category === 'preferences' && (
                  <span className="consent-customize__required">{translate('en', 'consent.category.required')}</span>
                )}
              </label>
            ))}
          </div>

          <div className="consent-customize__actions">
            <button type="button" className="btn btn--ghost" onClick={handleCustomizeCancel}>
              {translate('en', 'consent.customize.cancel')}
            </button>
            <button type="button" className="btn btn--primary" onClick={handleCustomizeSave}>
              {translate('en', 'consent.customize.save')}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="consent-banner" role="dialog" aria-labelledby="consent-banner-title" aria-describedby="consent-banner-desc" aria-modal="true">
      <div className="consent-banner__content">
        <h2 id="consent-banner-title" className="consent-banner__title">
          {translate('en', 'consent.banner.title')}
        </h2>
        <p id="consent-banner-desc" className="consent-banner__description">
          {translate('en', 'consent.banner.description')}
        </p>

        <div className="consent-banner__actions">
          <button type="button" className="btn btn--primary" onClick={handleAcceptAll}>
            {translate('en', 'consent.banner.acceptAll')}
          </button>
          <button type="button" className="btn btn--ghost" onClick={handleRejectAll}>
            {translate('en', 'consent.banner.rejectAll')}
          </button>
          <button type="button" className="btn btn--link" onClick={() => setCustomizeOpen(true)}>
            {translate('en', 'consent.banner.customize')}
          </button>
        </div>

        <p className="consent-banner__privacy-link">
          <a href="/privacy" target="_blank" rel="noopener noreferrer">
            {translate('en', 'consent.banner.privacyPolicy')}
          </a>
        </p>
      </div>
    </div>
  )
}