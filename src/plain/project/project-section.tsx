import type { ReactNode } from 'react';

export function ProjectSection({
  id,
  title,
  index,
  children,
}: {
  id: string;
  title: string;
  index: number;
  children: ReactNode;
}) {
  return (
    <section className="section" id={id}>
      <h2 data-arrive="">
        <span className="label">{String(index + 1).padStart(2, '0')}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}
