export type LoadingGroup =
  | 'critical'
  | `stage:${string}`
  | `late:${string}`;

export type RegisterOptions = {
  group?: LoadingGroup;
  weight?: number;
};

export const DEFAULT_LOADING_GROUP: LoadingGroup = 'critical';
export const DEFAULT_ENTRY_WEIGHT = 1;

export function stageGroupId(stageId: string): LoadingGroup {
  return `stage:${stageId}`;
}

export function lateGroupId(stageId: string): LoadingGroup {
  return `late:${stageId}`;
}