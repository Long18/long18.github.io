type InsightsPlaceholderTabProps = {
  label: string;
};

export function InsightsPlaceholderTab({ label }: InsightsPlaceholderTabProps) {
  return (
    <section role="tabpanel">
      <p className="muted">{label}</p>
    </section>
  );
}