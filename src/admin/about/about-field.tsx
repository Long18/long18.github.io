import type { ReactNode } from 'react';

type AboutFieldProps = {
  label: string;
  /** Id of the single input; leave out for a group of inputs. */
  htmlFor?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
};

/** Port's field: label, control, hint, error. */
export function AboutField({ label, htmlFor, hint, error, children }: AboutFieldProps) {
  return (
    <div className="field">
      {htmlFor ? <label htmlFor={htmlFor}>{label}</label> : <span className="field__label">{label}</span>}
      {children}
      {hint ? <span className="field__hint">{hint}</span> : null}
      {error ? (
        <span className="field__error" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}
