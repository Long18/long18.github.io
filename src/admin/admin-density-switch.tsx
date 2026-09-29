import { Button } from '../components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';

import { adminText } from './admin-text';
import { type AdminDensity, useAdminDensity } from './hooks/use-admin-density';

export function AdminDensitySwitch() {
  const { density, setDensity } = useAdminDensity();
  const label =
    density === 'compact'
      ? adminText.densityCompact
      : adminText.densityComfortable;

  const pick = (next: AdminDensity) => setDensity(next);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" type="button">
          {adminText.density}: {label}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => pick('comfortable')}>
          {adminText.densityComfortable}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => pick('compact')}>
          {adminText.densityCompact}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}