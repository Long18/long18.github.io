// Report text for scripts/media-backfill.mjs.

/** Markdown for the Unused, Broken and Duplicates reports. */
export function formatReport(objects, reports, withChecksums) {
  const mb = (bytes) => `${(bytes / 1e6).toFixed(1)} MB`;
  const total = objects.reduce((sum, o) => sum + (o.size ?? 0), 0);
  const unusedBytes = reports.unused.reduce((sum, o) => sum + (o.size ?? 0), 0);
  return [
    `# Media backfill report (${new Date().toISOString()})`,
    '',
    `Objects: ${objects.length} (${mb(total)})`,
    '',
    `## Unused: ${reports.unused.length} (${mb(unusedBytes)})`,
    ...reports.unused.map((o) => `- ${o.name} (${mb(o.size ?? 0)})`),
    '',
    `## Broken: ${reports.broken.length}`,
    ...reports.broken.map((r) => `- ${r.key}`),
    '',
    `## Duplicates: ${withChecksums ? reports.duplicates.length : 'not checked (run with --checksums)'}`,
    ...reports.duplicates.map((names) => `- ${names.join(' = ')}`),
    '',
  ].join('\n');
}
