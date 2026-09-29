export type ProjectMarkdownParagraphsProps = {
  body: string;
};

export function ProjectMarkdownParagraphs({ body }: ProjectMarkdownParagraphsProps) {
  const paragraphs = body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (paragraphs.length === 0) {
    return null;
  }
  return (
    <div className="project-page__prose">
      {paragraphs.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </div>
  );
}