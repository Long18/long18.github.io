import { vi, beforeEach } from 'vitest'

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = value },
    removeItem: (key: string) => { delete store[key] },
    clear: () => { store = {} },
    get length() { return Object.keys(store).length },
    key: (index: number) => Object.keys(store)[index] ?? null,
  }
})()

// Mock sessionStorage
const sessionStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = value },
    removeItem: (key: string) => { delete store[key] },
    clear: () => { store = {} },
    get length() { return Object.keys(store).length },
    key: (index: number) => Object.keys(store)[index] ?? null,
  }
})()

// Mock document.cookie
let cookieStore = ''
Object.defineProperty(document, 'cookie', {
  get: () => cookieStore,
  set: (value: string) => {
    const [nameValue] = value.split(';')
    const [name, val] = nameValue.split('=')
    if (val === undefined || val === '') {
      // Deletion
      cookieStore = cookieStore
        .split(';')
        .map((c) => c.trim())
        .filter((c) => !c.startsWith(`${name.trim()}=`))
        .join('; ')
    } else {
      cookieStore = cookieStore
        ? cookieStore.split('; ').filter((c) => !c.startsWith(`${name.trim()}=`)).concat(value.trim()).join('; ')
        : value.trim()
    }
  },
  configurable: true,
})

// Mock crypto.randomUUID
if (typeof crypto === 'undefined') {
  // @ts-expect-error - mock crypto
  globalThis.crypto = {}
}
if (!crypto.randomUUID) {
  crypto.randomUUID = (): `${string}-${string}-${string}-${string}-${string}` => {
    // Generate a valid UUID v4 format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0
      const v = c === 'x' ? r : (r & 0x3) | 0x8
      return v.toString(16)
    }) as `${string}-${string}-${string}-${string}-${string}`
  }
}

// Mock crypto.subtle.digest
if (!crypto.subtle) {
  // @ts-expect-error - mock crypto.subtle
  crypto.subtle = {}
}
if (!crypto.subtle.digest) {
  crypto.subtle.digest = async (_algorithm: string, data: ArrayBuffer): Promise<ArrayBuffer> => {
    // Return a valid ArrayBuffer (SHA-256 = 32 bytes)
    const hash = new Uint8Array(32)
    const view = new DataView(data)
    // Simple deterministic hash for testing
    for (let i = 0; i < 32; i++) {
      hash[i] = view.getUint8(i % data.byteLength)
    }
    return hash.buffer
  }
}

// Mock navigator.globalPrivacyControl
Object.defineProperty(navigator, 'globalPrivacyControl', {
  value: false,
  writable: true,
  configurable: true,
})

// Mock navigator.sendBeacon
navigator.sendBeacon = vi.fn(() => true)

// Mock window.matchMedia
window.matchMedia = vi.fn((query) => ({
  matches: false,
  media: query,
  onchange: null,
  addListener: vi.fn(),
  removeListener: vi.fn(),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  dispatchEvent: vi.fn(),
}))

// Mock window.location
Object.defineProperty(window, 'location', {
  value: {
    href: 'http://localhost/',
    origin: 'http://localhost',
    pathname: '/',
    search: '',
    hash: '',
  },
  writable: true,
  configurable: true,
})

// Mock document.referrer
Object.defineProperty(document, 'referrer', {
  value: '',
  writable: true,
  configurable: true,
})

// Mock document.visibilityState
Object.defineProperty(document, 'visibilityState', {
  value: 'visible',
  writable: true,
  configurable: true,
})

// Mock document.hidden
Object.defineProperty(document, 'hidden', {
  value: false,
  writable: true,
  configurable: true,
})

// Install mocks
Object.defineProperty(globalThis, 'localStorage', { value: localStorageMock, writable: true, configurable: true })
Object.defineProperty(globalThis, 'sessionStorage', { value: sessionStorageMock, writable: true, configurable: true })
Object.defineProperty(window, 'localStorage', { value: localStorageMock, writable: true, configurable: true })
Object.defineProperty(window, 'sessionStorage', { value: sessionStorageMock, writable: true, configurable: true })

// Reset mocks before each test
beforeEach(() => {
  localStorageMock.clear()
  sessionStorageMock.clear()
  cookieStore = ''
  vi.clearAllMocks()
})