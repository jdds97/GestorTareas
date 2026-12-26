'use client';

import { ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import type { FormState } from '@/lib/actions';

interface FieldProps {
  name: string;
  label: string;
  state: FormState | null;
  hint?: string;
  /** Gets what the control needs to be tied to its label and its errors. */
  children: (control: ControlProps) => ReactNode;
}

interface ControlProps {
  id: string;
  name: string;
  'aria-invalid': boolean;
  'aria-describedby': string | undefined;
}

export function Field({ name, label, state, hint, children }: FieldProps) {
  const errors = state?.errors[name];
  const describedBy = [hint && `${name}-hint`, errors && `${name}-error`].filter(Boolean).join(' ');
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {children({ id: name, name, 'aria-invalid': Boolean(errors), 'aria-describedby': describedBy || undefined })}
      {hint && <p id={`${name}-hint`} className="hint">{hint}</p>}
      {errors && <p id={`${name}-error`} className="error">{errors.join(' ')}</p>}
    </div>
  );
}

export function FormErrors({ state }: { state: FormState | null }) {
  const errors = state?.errors.non_field_errors;
  return <p className="error" role="alert">{errors?.join(' ')}</p>;
}

export function Submit({ children, className = 'button' }: { children: ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button className={className} type="submit" disabled={pending} aria-busy={pending}>
      {children}
    </button>
  );
}
