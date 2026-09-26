export function menuEscapeKey(key: string): boolean {
  return key === 'Escape';
}

export function shouldCloseMenuOnEscape(key: string, menuOpen: boolean): boolean {
  return menuOpen && menuEscapeKey(key);
}