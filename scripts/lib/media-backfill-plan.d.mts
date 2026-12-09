export type BucketObject = { name: string; size?: number | null; mimetype?: string | null; checksum?: string | null };
export type MediaRef = { key: string; prefix: boolean };
export type PlannedAsset = {
  folderPath: string;
  name: string;
  storage_path: string;
  mime_type: string | null;
  size_bytes: number | null;
  checksum_sha256: string | null;
  status: 'ready';
};

export function keyFromRef(ref: unknown): string | null;
export function staticRefsIn(text: string): string[];
export function planAssets(objects: BucketObject[], existingKeys: string[]): { folders: string[][]; assets: PlannedAsset[] };
export function buildReports(
  objects: BucketObject[],
  refs: MediaRef[],
): { unused: BucketObject[]; broken: MediaRef[]; duplicates: string[][] };
