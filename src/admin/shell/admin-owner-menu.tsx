import { useLogout } from '@refinedev/core';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../components/ui/dropdown-menu';

import { PersonAvatar } from '../../panels/visitor/person-avatar';
import { adminText } from '../admin-text';

type AdminOwnerMenuProps = {
  displayName: string;
  avatarUrl: string | null;
};

/** Desktop owner chip with sign-out in a small menu (sheet foot covers narrow screens). */
export function AdminOwnerMenu({ displayName, avatarUrl }: AdminOwnerMenuProps) {
  const { mutate: logout, isPending } = useLogout();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className="adm-bar__who adm-bar__who-trigger">
          <PersonAvatar name={displayName} url={avatarUrl} className="avatar" />
          <span>{displayName}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem disabled={isPending} onSelect={() => logout()}>
          {adminText.signOut}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}