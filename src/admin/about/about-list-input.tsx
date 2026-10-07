import type { ReactNode } from 'react';
import { GripVertical, Plus, X } from 'runeicons-react';

import { adminText } from '../admin-text';

type AboutListInputProps<T> = {
  values: T[];
  onChange: (values: T[]) => void;
  empty: T;
  addLabel: string;
  renderItem: (value: T, set: (next: T) => void) => ReactNode;
};

/** Port `.items`: grip, row inputs, remove, and Add. */
export function AboutListInput<T>({ values, onChange, empty, addLabel, renderItem }: AboutListInputProps<T>) {
  return (
    <div>
      <div className="items">
        {values.map((value, index) => (
          <div key={index} className="item">
            <span className="grip" aria-hidden>
              <GripVertical />
            </span>
            <div className="row">
              {renderItem(value, (next) => onChange(values.map((v, i) => (i === index ? next : v))))}
            </div>
            <button
              className="icon-btn"
              type="button"
              aria-label={adminText.kit.removeRow}
              onClick={() => onChange(values.filter((_, i) => i !== index))}
            >
              <X />
            </button>
          </div>
        ))}
      </div>
      <button className="btn btn--sm" type="button" onClick={() => onChange([...values, empty])}>
        <Plus aria-hidden />
        {addLabel}
      </button>
    </div>
  );
}