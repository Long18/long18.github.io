import { create } from 'zustand';

import type { VisitorProfile, VisitorUser } from '../visitor/visitor-auth-api';

/** Who is signed in on the public site; `ready` is false until the session is known. */
type VisitorState = { ready: boolean; user: VisitorUser | null; profile: VisitorProfile | null };

export const useVisitorStore = create<VisitorState>(() => ({ ready: false, user: null, profile: null }));
