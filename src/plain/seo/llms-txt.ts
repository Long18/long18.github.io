import type { ContentSnapshot } from '../../content/snapshot/snapshot-types';

export function llmsTxt(snapshot: ContentSnapshot): string {
  const projects = snapshot.projects
    .filter((project) => project.published)
    .map((project) => `- ${project.title}: ${project.summary}`)
    .join('\n');
  return `# ${snapshot.profile.full_name}\n\n${snapshot.profile.role}. ${snapshot.profile.statement}\n\n## Projects\n${projects}\n`;
}
