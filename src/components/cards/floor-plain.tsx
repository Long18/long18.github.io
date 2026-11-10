import type { CardItem } from './card-item';

/** The projects as a plain list of links: what the floor is before the page is interactive, and without JavaScript. */
export function FloorPlain({ items, label }: { items: CardItem[]; label: string }) {
  return (
    <section className="floor" aria-label={label}>
      <ul className="floor__plain">
        {items.map((item) => (
          <li key={item.slug}>
            <a href={item.href}>{item.title}</a> <span className="floor__year ink-label">{item.year}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
