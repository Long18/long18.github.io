export function plainOfferKeyDismiss(
  event: KeyboardEvent,
  dismiss: () => void,
): void {
  if (event.key === 'Escape') {
    event.preventDefault();
    dismiss();
  }
}