/** Calls `onChange` when anchors inside the watched section change; pass null to stop watching. */
export function createAnchorWatch(onChange: () => void) {
  let watch: MutationObserver | null = null;
  let watched: Element | null = null;
  return (section: Element | null) => {
    if (section === watched) return;
    watch?.disconnect();
    watched = section;
    if (!section || typeof MutationObserver === 'undefined') return;
    watch = new MutationObserver(onChange);
    watch.observe(section, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-actor-anchor'] });
  };
}
