export function shouldCloseCustomizeOnEscape(key: string, open: boolean): boolean {
  return open && key === 'Escape';
}