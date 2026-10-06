/** Stored cover is the Google Play key art. iOS visitors get the App Store badge variant. */
const IOS_COVER_BY_PATH: Readonly<Record<string, string>> = {
  '/assets/images/game/melody-connect.jpg': '/assets/images/game/melody-connect-ios.jpg',
};

export function isIosClient(ua: string, platform = '', maxTouchPoints = 0): boolean {
  if (/iPad|iPhone|iPod/.test(ua)) return true;
  return platform === 'MacIntel' && maxTouchPoints > 1;
}

export function coverAssetPath(path: string | null, ios: boolean): string | null {
  if (!path || !ios) return path;
  return IOS_COVER_BY_PATH[path] ?? path;
}

export function coverAssetPathForDevice(path: string | null): string | null {
  if (typeof navigator === 'undefined') return path;
  const ios = isIosClient(
    navigator.userAgent,
    navigator.platform,
    navigator.maxTouchPoints,
  );
  return coverAssetPath(path, ios);
}
