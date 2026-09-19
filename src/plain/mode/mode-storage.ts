import type { PortfolioMode } from './choose-mode';

const STORAGE_KEY = 'portfolio.mode';

function isPortfolioMode(value: string | null): value is PortfolioMode {
  return value === 'experience' || value === 'plain';
}

export function readStoredMode(): PortfolioMode | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return isPortfolioMode(value) ? value : null;
  } catch {
    return null;
  }
}

export function writeStoredMode(mode: PortfolioMode): void {
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // localStorage may be unavailable or full
  }
}