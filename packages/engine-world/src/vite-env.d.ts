/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PUBLIC_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
  readonly glob: <T>(pattern: string) => Record<string, () => Promise<T>>;
}
