import { create } from 'zustand';

import type { MediaSelection } from '../data/media-types';

export type MediaClip = { mode: 'cut' | 'copy'; selection: MediaSelection; sourceId: string | null };

/** Cut or copied items; kept while the owner moves between folders and sections. */
export const useMediaClipboard = create<{ clip: MediaClip | null }>(() => ({ clip: null }));

export const setMediaClip = (clip: MediaClip | null) => useMediaClipboard.setState({ clip });
