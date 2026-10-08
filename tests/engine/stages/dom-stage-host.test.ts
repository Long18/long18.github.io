import { describe, expect, it } from 'vitest';

import { loadSnapshot } from '../../../src/content/snapshot/load-snapshot';
import { applyVars, createDomStageHost } from '../../../src/engine/stages/dom-stage-host';
import { placeholderStage } from '../../../src/engine/stages/placeholder-stage';
import type { StageView } from '../../../src/engine/stages/stage-view';

type FakeSection = {
  className: string;
  hidden: boolean;
  dataset: Record<string, string>;
  vars: Record<string, string>;
  style: { setProperty: (name: string, value: string) => void };
  remove: () => void;
};

function fakeSection(remove: (s: FakeSection) => void = () => undefined): FakeSection {
  const vars: Record<string, string> = {};
  const section: FakeSection = {
    className: '',
    hidden: false,
    dataset: {},
    vars,
    style: { setProperty: (name, value) => (vars[name] = value) },
    remove: () => remove(section),
  };
  return section;
}

const held: StageView = {
  ...placeholderStage('shipped'),
  hold: (p) => ({ '--hold': p }),
};

function fakeHost(reducedMotion = false) {
  const sections: FakeSection[] = [];
  const children = new Set<FakeSection>();
  const roots: { renders: number }[] = [];
  let live = 0;
  const parent = {
    appendChild: (child: FakeSection) => {
      sections.push(child);
      children.add(child);
    },
  } as unknown as HTMLElement;
  const mount = () => {
    const root = { renders: 0 };
    roots.push(root);
    live += 1;
    return {
      render: () => (root.renders += 1),
      unmount: () => (live -= 1),
    };
  };
  const host = createDomStageHost(
    parent,
    [placeholderStage('player'), held],
    {
      snapshot: loadSnapshot('en'),
      locale: 'en',
      tier: 'high',
      reducedMotion,
      narrow: false,
      send: () => undefined,
    },
    mount,
    () => fakeSection((section) => children.delete(section)) as unknown as HTMLElement,
  );
  return { host, sections, roots, live: () => live, children };
}

describe('dom stage host', () => {
  it('writes each variable as a string number', () => {
    const style = fakeSection();
    applyVars(style.style, { '--t': 0.25 });
    expect(style.vars['--t']).toBe('0.25');
  });

  it('keeps placeholder vars pure', () => {
    const view = placeholderStage('player');
    expect(view.vars(0)).not.toEqual(view.vars(1));
    const end = view.vars(1);
    view.vars(0.3);
    expect(view.vars(1)).toEqual(end);
    const direct = view.vars(0.6);
    view.vars(0.2);
    expect(view.vars(0.6)).toEqual(direct);
  });

  it('shows one stage and writes vars on frame', () => {
    const { host, sections } = fakeHost();
    expect(sections.map((s) => s.dataset.stage)).toEqual(['player', 'shipped']);
    host.show('shipped');
    expect(sections.map((s) => s.hidden)).toEqual([true, false]);
    host.frame(0.5, null, 0.016);
    expect(sections[1].vars['--t']).toBe('0.5');
  });

  it('re-renders each root once on a locale change; stop unmounts and removes every section', async () => {
    const { host, roots, live, children } = fakeHost();
    const before = roots.map((r) => r.renders);
    host.setLocale('vi');
    expect(roots.map((r, i) => r.renders - before[i])).toEqual([1, 1]);
    host.stop();
    expect(children.size).toBe(0);
    await Promise.resolve();
    expect(live()).toBe(0);
  });

  it('writes the end state at once under reduced motion', () => {
    const { host, sections } = fakeHost(true);
    host.show('player');
    host.frame(0.2, null, 0.016);
    expect(sections[0].vars['--t']).toBe('1');
  });

  it('resets hold vars once the hold is released', () => {
    const { host, sections } = fakeHost();
    host.show('shipped');
    host.frame(0.5, 0.8, 0.016);
    expect(sections[1].vars['--hold']).toBe('0.8');
    host.frame(0.5, null, 0.016);
    expect(sections[1].vars['--hold']).toBe('0');
  });
});
