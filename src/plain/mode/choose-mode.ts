export type PortfolioMode = 'experience' | 'plain';

export type ChooseModeInput = {
  webgl: boolean;
  reducedMotion: boolean;
  stored: PortfolioMode | null;
  query: URLSearchParams;
};

export function chooseMode(input: ChooseModeInput): PortfolioMode {
  const { webgl, reducedMotion, stored, query } = input;
  if (query.has('plain')) {
    return 'plain';
  }
  if (query.has('experience')) {
    return 'experience';
  }
  if (!webgl) {
    return 'plain';
  }
  if (reducedMotion) {
    return 'plain';
  }
  if (stored !== null) {
    return stored;
  }
  return 'experience';
}

export function nextStoredChoice(
  query: URLSearchParams,
  stored: PortfolioMode | null,
): PortfolioMode | null {
  if (query.has('plain')) {
    return 'plain';
  }
  if (query.has('experience')) {
    return 'experience';
  }
  return stored;
}