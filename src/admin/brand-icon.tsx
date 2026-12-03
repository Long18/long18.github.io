import type { SimpleIcon } from 'simple-icons';

// Decorative: the button text already names the provider.
export function BrandIcon({ icon }: { icon: SimpleIcon }) {
  return (
    <svg
      className="brand-icon"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      aria-hidden="true"
      focusable="false"
    >
      <path d={icon.path} fill="currentColor" />
    </svg>
  );
}
