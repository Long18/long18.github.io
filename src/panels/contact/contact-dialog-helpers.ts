import type { ContentSnapshot } from '../../content/snapshot/build-snapshot';

export const CONTACT_MUFFLE_EVENT = 'portfolio:muffle';

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

export function dispatchContactMuffle(target: EventTarget, open: boolean): void {
  target.dispatchEvent(new CustomEvent(CONTACT_MUFFLE_EVENT, { detail: open }));
}

export function contactDialogTitleId(baseId: string): string {
  return `${baseId}-title`;
}

export function profileLinkRows(
  snapshot: ContentSnapshot,
): { label: string; url: string }[] {
  return snapshot.profile.links.filter(
    (link): link is { label: string; url: string } => Boolean(link.url),
  );
}

export function focusableIn(container: ParentNode): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => !el.hasAttribute('disabled') && el.tabIndex !== -1,
  );
}

export function trapTabKey(event: KeyboardEvent, container: HTMLElement): void {
  if (event.key !== 'Tab') {
    return;
  }
  const items = focusableIn(container);
  if (items.length === 0) {
    return;
  }
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;
  if (event.shiftKey && active === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
}