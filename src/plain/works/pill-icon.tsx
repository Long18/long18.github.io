import type { IconComponent } from 'runeicons-react';

/** Decorative control icon (D26: runeicons-react, never a text glyph). */
export function PillIcon({ icon: Icon }: { icon: IconComponent }) {
  return (
    <span className="icon" aria-hidden="true">
      <Icon size={16} />
    </span>
  );
}
