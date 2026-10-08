import { createElement, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';

import { loadSnapshot } from '../../content/snapshot/load-snapshot';
import type { SnapshotLocale } from '../../content/snapshot/resolve-i18n';
import { createDisposalTracker } from './disposal-tracker';
import type { StageContext, StageVars, StageView } from './stage-view';

type StageMount = (el: HTMLElement, node: ReactNode) => { render(node: ReactNode): void; unmount(): void };

const reactMount: StageMount = (el, node) => {
  const root = createRoot(el);
  root.render(node);
  return root;
};

export function applyVars(style: Pick<CSSStyleDeclaration, 'setProperty'>, vars: StageVars): void {
  for (const name in vars) style.setProperty(name, String(vars[name as keyof StageVars]));
}

/**
 * Mounts one root per stage once and only toggles `hidden` and writes CSS variables per frame.
 * `mount` and `makeSection` are injectable so tests run without a DOM.
 */
export function createDomStageHost(
  el: HTMLElement,
  views: readonly StageView[],
  ctx: Omit<StageContext, 'tracker'>,
  mount: StageMount = reactMount,
  makeSection: () => HTMLElement = () => document.createElement('section'),
): {
  show(stageId: string): void;
  frame(t: number, hold: number | null, dt: number): void;
  setLocale(l: SnapshotLocale): void;
  stop(): void;
} {
  const tracker = createDisposalTracker();
  let current: StageContext = { ...ctx, tracker };
  let shownId: string | null = null;
  let shown = -1;
  let held = false;
  const node = (view: StageView) => createElement(view.Component, { ctx: current });
  const stages = views.map((view) => {
    const section = makeSection();
    section.className = 'stage';
    section.dataset.stage = view.id;
    section.hidden = true;
    el.appendChild(section);
    return { view, section, root: mount(section, node(view)) };
  });

  return {
    show(stageId) {
      if (stageId === shownId) return;
      shownId = stageId;
      shown = stages.findIndex((stage) => stage.view.id === stageId);
      for (let i = 0; i < stages.length; i += 1) stages[i].section.hidden = i !== shown;
      held = false;
    },
    frame(t, hold, dt) {
      const stage = stages[shown];
      if (!stage) return;
      const { view, section } = stage;
      // Later writes win: vars, then hold, then counters.
      applyVars(section.style, view.vars(current.reducedMotion ? 1 : t));
      if (view.hold && (hold !== null || held)) applyVars(section.style, view.hold(hold ?? 0));
      held = hold !== null;
      const counters = view.update?.(dt);
      if (counters) applyVars(section.style, counters);
    },
    setLocale(locale) {
      if (locale === current.locale) return;
      current = { ...current, locale, snapshot: loadSnapshot(locale) };
      for (const stage of stages) stage.root.render(node(stage.view));
    },
    stop() {
      for (const stage of stages) stage.section.remove();
      // React warns when a root unmounts synchronously inside a render or effect cleanup.
      queueMicrotask(() => {
        for (const stage of stages) stage.root.unmount();
      });
      tracker.release();
    },
  };
}
