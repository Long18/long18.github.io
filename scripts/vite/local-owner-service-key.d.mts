export function isJwtServiceRoleKey(key: string | undefined): boolean;

export function resolveServiceRoleJwt(
  env: NodeJS.ProcessEnv & { LOCAL_OWNER_ROOT?: string },
  options?: {
    statusRunner?: () => Promise<{ SERVICE_ROLE_KEY?: string; SECRET_KEY?: string }>;
  },
): Promise<string>;
