import { mountArrival } from './arrival';
import { mountCarousels } from './carousel';
import { mountDrift } from './drift';
import { mountEmbedButtons } from './embed';
import { mountMovers } from './movers';
import { mountSectionRail } from './rail';
import { mountViewer } from './viewer';

type Cleanup = { teardown: () => void } | null;

export function enhanceProjectPage(root: ParentNode): () => void {
  const parts: Cleanup[] = [
    mountDrift(root),
    mountArrival(root),
    mountSectionRail(root),
    mountMovers(root),
    mountEmbedButtons(root),
    mountCarousels(root),
    mountViewer(root),
  ];

  return () => parts.forEach((part) => part?.teardown());
}