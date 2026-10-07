/** Shows a line with its *starred* word as the accent, as the experience will. */
export function AccentPreview({ text }: { text: string }) {
  const parts = text.split(/\*([^*]+)\*/);
  return (
    <div className="accent-preview">
      {parts.map((part, i) => (i % 2 === 1 ? <mark key={i}>{part}</mark> : part))}
    </div>
  );
}
