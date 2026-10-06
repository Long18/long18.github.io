export function redirectToPlainMode(): void {
  const prefix = document.documentElement.lang === 'vi' ? '/vi' : '';
  window.location.assign(`${prefix}/about/`);
}
