import { UnfoldVertical } from 'runeicons-react';

import { adminText } from './admin-text';
import { useAdminDensity } from './hooks/use-admin-density';

export function AdminDensitySwitch() {
  const { density, setDensity } = useAdminDensity();
  const compact = density === 'compact';

  return (
    <button
      type="button"
      className="icon-btn"
      data-density-toggle
      aria-pressed={compact}
      aria-label={adminText.densityAria(density)}
      onClick={() => setDensity(compact ? 'comfortable' : 'compact')}
    >
      <UnfoldVertical size={18} aria-hidden />
    </button>
  );
}