import { formatBytes } from '../explorer/media-format';
import type { MediaIndex } from '../explorer/media-index';
import { healthText } from './health-text';
import { STORAGE_QUOTA_BYTES, storageSplit, type StorageSlice } from './media-health';

const t = healthText.storage;

function Slices({ title, rows, total }: { title: string; rows: StorageSlice[]; total: number }) {
  return (
    <div className="mlib-health__slices">
      <h4>{title}</h4>
      <ul>
        {rows.map((row) => (
          <li key={row.key}>
            <span className="mlib-health__slice-name">{row.label}</span>
            <span className="mlib-health__slice-bar" aria-hidden>
              <span style={{ width: `${total ? (row.bytes / total) * 100 : 0}%` }} />
            </span>
            <span className="num">{formatBytes(row.bytes)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The bucket against the Free plan's 1 GB, and where the bytes go. */
export function HealthStorage({ index, bucket }: { index: MediaIndex; bucket: { objects: number; bytes: number } }) {
  const split = storageSplit(index, bucket.bytes, t.root, t.types);
  const percent = Math.min(100, Math.round((bucket.bytes / STORAGE_QUOTA_BYTES) * 100));
  const folders = split.outside ? [...split.byFolder, { key: 'outside', label: t.outside, bytes: split.outside }] : split.byFolder;
  return (
    <section className="card mlib-health__card" aria-labelledby="mlib-health-storage">
      <div className="card__head">
        <h3 id="mlib-health-storage">{t.title}</h3>
        <span className="muted">{t.objects(bucket.objects)}</span>
      </div>
      <div className="card__body mlib-health__storage">
        <p className="mlib-health__used">{t.used(formatBytes(bucket.bytes), formatBytes(STORAGE_QUOTA_BYTES), percent)}</p>
        <div
          className="mlib-quota"
          role="meter"
          aria-label={t.meter}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          data-level={percent >= 90 ? 'bad' : percent >= 80 ? 'warn' : undefined}
        >
          <span style={{ width: `${percent}%` }} />
        </div>
        <div className="mlib-health__split">
          <Slices title={t.byFolder} rows={folders} total={Math.max(bucket.bytes, split.library)} />
          <Slices title={t.byType} rows={split.byType} total={split.library} />
        </div>
      </div>
    </section>
  );
}
