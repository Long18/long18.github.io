import { create } from 'zustand';

import { Experience } from '../engine/core/experience';
import type { ExperienceSnapshot, Intent } from '../engine/core/snapshot';

export type Locale = 'en' | 'vi';

type ExperienceState = {
  snapshot: ExperienceSnapshot;
  locale: Locale;
  menuOpen: boolean;
  send: (intent: Intent) => void;
  setLocale: (locale: Locale) => void;
  toggleMenu: () => void;
  closeMenu: () => void;
  step: (dtMs: number) => void;
};

const engine = new Experience();

export const useExperienceStore = create<ExperienceState>((set) => ({
  snapshot: engine.snapshot(),
  locale: 'en',
  menuOpen: false,
  send: (intent) => {
    engine.apply(intent);
    set({ snapshot: engine.snapshot() });
  },
  setLocale: (locale) => set({ locale }),
  toggleMenu: () => set((state) => ({ menuOpen: !state.menuOpen })),
  closeMenu: () => set({ menuOpen: false }),
  step: (dtMs) => {
    if (engine.step(dtMs)) set({ snapshot: engine.snapshot() });
  },
}));
