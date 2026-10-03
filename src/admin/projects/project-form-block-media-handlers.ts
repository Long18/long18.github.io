import { useCallback, useRef } from 'react';

import type { SlotMediaState } from './project-form-media-slot';

export function useProjectFormBlockMediaHandlers() {
  const blockMediaRef = useRef<Record<string, SlotMediaState[]>>({});

  const onBlockMediaState = useCallback((blockId: string, states: SlotMediaState[]) => {
    blockMediaRef.current[blockId] = states;
  }, []);

  const onBlockMediaClear = useCallback((blockId: string) => {
    delete blockMediaRef.current[blockId];
  }, []);

  return { blockMediaRef, onBlockMediaState, onBlockMediaClear };
}