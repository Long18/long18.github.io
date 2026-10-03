import { consentAllows } from '../../analytics/consent-store';
import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import type { VisitorClient } from '../../visitor/visitor-client';
import type { VisitorSnapshot } from '../../visitor/visitor-types';

function subjectsByRule(snapshot: VisitorSnapshot, ruleKey: string): string[] {
  return snapshot.awards
    .filter((row) => row.rule_key === ruleKey)
    .map((row) => row.subject_key);
}

function renderMeLists(
  root: ParentNode,
  locale: Locale,
  snapshot: VisitorSnapshot,
): void {
  const readSlugs = subjectsByRule(snapshot, 'project_opened');
  const triedSlugs = subjectsByRule(snapshot, 'project_try');
  const readList = root.querySelector<HTMLUListElement>('[data-visitor-read]');
  const triedList = root.querySelector<HTMLUListElement>('[data-visitor-tried]');
  const emptyRead = t(locale, 'visitor.me.emptyRead');
  const emptyTried = t(locale, 'visitor.me.emptyTried');
  const itemHtml = (slug: string) =>
    `<li><a href="/projects/${slug}/">${slug}</a></li>`;

  if (readList) {
    readList.innerHTML =
      readSlugs.length > 0
        ? readSlugs.map(itemHtml).join('')
        : `<li class="text-[var(--hud-fg-muted)]">${emptyRead}</li>`;
  }
  if (triedList) {
    triedList.innerHTML =
      triedSlugs.length > 0
        ? triedSlugs.map(itemHtml).join('')
        : `<li class="text-[var(--hud-fg-muted)]">${emptyTried}</li>`;
  }
  root.querySelector('[data-visitor-read-count]')?.replaceChildren(
    document.createTextNode(String(readSlugs.length)),
  );
  root.querySelector('[data-visitor-tried-count]')?.replaceChildren(
    document.createTextNode(String(triedSlugs.length)),
  );
  const rulesList = root.querySelector<HTMLUListElement>('[data-visitor-rules]');
  if (rulesList) {
    rulesList.innerHTML = snapshot.rules
      .map(
        (rule) =>
          `<li class="flex justify-between gap-4"><span>${rule.label[locale]}</span><b>+${rule.xp} XP</b></li>`,
      )
      .join('');
  }
}

export function applyMeSnapshot(
  root: ParentNode,
  locale: Locale,
  snapshot: VisitorSnapshot,
  client: VisitorClient,
  sessionUser?: { email?: string; user_metadata?: Record<string, unknown> },
): void {
  const signedOut = root.querySelector<HTMLElement>('[data-visitor-signed-out]');
  const signedIn = root.querySelector<HTMLElement>('[data-visitor-signed-in]');
  if (signedOut) {
    signedOut.hidden = snapshot.signedIn;
  }
  if (signedIn) {
    signedIn.hidden = !snapshot.signedIn;
  }
  if (!snapshot.signedIn) {
    return;
  }

  const xp = snapshot.profile?.xp_total ?? 0;
  const level = snapshot.profile?.level ?? 1;
  const name = client.fallbackDisplayName(
    snapshot.profile,
    sessionUser?.user_metadata,
    sessionUser?.email,
  );
  root.querySelector('[data-visitor-level-label]')!.textContent = `LV ${level}`;
  root.querySelector('[data-visitor-title-xp]')!.textContent =
    `${snapshot.progress.levelTitle} · ${xp} XP`;
  root.querySelector('[data-visitor-name]')!.textContent = name;
  const bar = root.querySelector<HTMLElement>('[data-visitor-progress-bar]');
  if (bar) {
    bar.style.width = `${snapshot.progress.progressPercent}%`;
  }
  const progress = root.querySelector<HTMLElement>('[data-visitor-progress]');
  progress?.setAttribute('aria-valuenow', String(snapshot.progress.progressPercent));
  const next = root.querySelector('[data-visitor-next]');
  if (next) {
    next.textContent =
      snapshot.progress.xpToNext === null
        ? t(locale, 'visitor.me.maxLevel')
        : t(locale, 'visitor.me.nextLevel').replace(
            '{xp}',
            String(snapshot.progress.xpToNext),
          );
  }
  const noConsent = root.querySelector<HTMLElement>('[data-visitor-no-consent]');
  if (noConsent) {
    noConsent.hidden = consentAllows('experience');
  }
  renderMeLists(root, locale, snapshot);
}

export async function wireMe(
  root: ParentNode,
  locale: Locale,
  client: VisitorClient,
): Promise<void> {
  const host = root.querySelector('[data-visitor-me]');
  if (!host) {
    return;
  }

  const refresh = async () => {
    const [{ data: sessionData }, snapshot] = await Promise.all([
      client.getSession(),
      client.loadSnapshot(locale),
    ]);
    applyMeSnapshot(host, locale, snapshot, client, sessionData.session?.user);
  };

  await refresh();

  host.querySelector('[data-visitor-sign-out]')?.addEventListener('click', async () => {
    await client.signOut();
    await refresh();
  });

  host.querySelector('[data-visitor-delete]')?.addEventListener('click', async () => {
    if (!window.confirm(t(locale, 'visitor.me.deleteConfirm'))) {
      return;
    }
    const { error } = await client.deleteMyAccount();
    if (error) {
      window.alert(t(locale, 'visitor.me.deleteFailed'));
      return;
    }
    await client.signOut();
    window.location.href = host.getAttribute('data-sign-in-path') ?? '/sign-in/';
  });
}