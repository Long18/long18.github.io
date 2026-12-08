import { create } from 'zustand';

import type { GuestAward } from '../progression/guest-xp';

/** The latest award burst for the toast; `seq` changes on every burst. */
export type XpBurst = { seq: number; xp: number; rule: string };

type XpState = { awards: GuestAward[]; total: number; last: XpBurst | null };

/** Guest XP for the HUD pill; written only by `attachGuestXp`. */
export const useXpStore = create<XpState>(() => ({ awards: [], total: 0, last: null }));
