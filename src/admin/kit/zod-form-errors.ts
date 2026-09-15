import type { ZodError } from 'zod';

export function zodErrorsByPath(error: ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const path = issue.path.map(String).join('.') || '_root';
    if (!out[path]) {
      out[path] = issue.message;
    }
  }
  return out;
}

export function setValueAtPath<T extends Record<string, unknown>>(
  values: T,
  path: string,
  value: unknown,
): T {
  if (!path.includes('.')) {
    return { ...values, [path]: value } as T;
  }
  const parts = path.split('.');
  const root = { ...values } as Record<string, unknown>;
  let cursor: Record<string, unknown> = root;
  for (let i = 0; i < parts.length - 1; i++) {
    const key = parts[i]!;
    const next = cursor[key];
    const branch =
      next && typeof next === 'object' && !Array.isArray(next)
        ? { ...(next as Record<string, unknown>) }
        : {};
    cursor[key] = branch;
    cursor = branch;
  }
  cursor[parts[parts.length - 1]!] = value;
  return root as T;
}