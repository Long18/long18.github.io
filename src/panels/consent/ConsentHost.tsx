import { createRoot } from 'react-dom/client'
import { ConsentBanner } from './ConsentBanner'

let consentRoot: ReturnType<typeof createRoot> | null = null

export function mountConsentClient(): () => void {
  if (typeof document === 'undefined') return () => {}

  const container = document.createElement('div')
  container.id = 'consent-root'
  container.setAttribute('data-consent-root', '')
  container.style.position = 'fixed'
  container.style.inset = '0'
  container.style.zIndex = '1000'
  container.style.pointerEvents = 'none'
  document.body.appendChild(container)

  consentRoot = createRoot(container)
  consentRoot.render(<ConsentBanner />)

  return () => {
    consentRoot?.unmount()
    consentRoot = null
    container.remove()
  }
}

export function unmountConsentClient(): void {
  consentRoot?.unmount()
  consentRoot = null
  const container = document.getElementById('consent-root')
  container?.remove()
}