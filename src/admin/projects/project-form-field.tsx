import type { ReactNode } from 'react';

type FieldProps = {
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
  htmlFor?: string;
};

/** Port `field`: label, control, error. Drop-in for the kit Field in the project editor. */
export function Field({ label, required, error, children, htmlFor }: FieldProps) {
  const text = (
    <>
      {label}
      {required ? ' *' : null}
    </>
  );
  return (
    <div className="field">
      {htmlFor ? <label htmlFor={htmlFor}>{text}</label> : <span className="field__label">{text}</span>}
      {children}
      {error ? <p className="field__error">{error}</p> : null}
    </div>
  );
}
