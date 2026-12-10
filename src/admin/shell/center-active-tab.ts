/** Scroll offset that places the tab's centre on the nav's centre. */
export function centeredScrollLeft(
  navScrollLeft: number,
  navLeft: number,
  navWidth: number,
  tabLeft: number,
  tabWidth: number,
): number {
  const navCenter = navLeft + navWidth / 2;
  const tabCenter = tabLeft + tabWidth / 2;
  return navScrollLeft + (tabCenter - navCenter);
}

export function scrollActiveTabToCenter(nav: HTMLElement, behavior: ScrollBehavior = 'smooth') {
  const tab = nav.querySelector<HTMLElement>('[aria-current="page"]');
  if (!tab) return;
  const navRect = nav.getBoundingClientRect();
  const tabRect = tab.getBoundingClientRect();
  if (navRect.width <= 0 || tabRect.width <= 0) return;
  const left = centeredScrollLeft(
    nav.scrollLeft,
    navRect.left,
    navRect.width,
    tabRect.left,
    tabRect.width,
  );
  nav.scrollTo({ left, behavior });
}
