import { Globe, Laptop, Phone } from 'runeicons-react';

import { visitorRowText as t } from './visitor-row-text';
import './visitor-row.css';

type VisitorChipsProps = { country?: string | null; device?: string | null; source?: string | null };

/** Where, on what and from where, as quiet chips under the visitor's name. */
export function VisitorChips({ country, device, source }: VisitorChipsProps) {
  const deviceLabel = device ? (t.device[device] ?? device) : null;
  return (
    <span className="vchips">
      {country !== undefined ? (
        <span className="vchip">
          <Globe aria-hidden />
          {country ?? t.unknownPlace}
        </span>
      ) : null}
      {deviceLabel ? (
        <span className="vchip" title={deviceLabel}>
          {device === 'desktop' ? <Laptop aria-hidden /> : <Phone aria-hidden />}
          {deviceLabel}
        </span>
      ) : null}
      {source ? <span className="vchip">{source}</span> : null}
    </span>
  );
}
