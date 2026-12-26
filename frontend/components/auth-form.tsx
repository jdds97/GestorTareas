'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { login, register } from '@/lib/actions';
import { Field, FormErrors, Submit } from './form';

export default function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const isNew = mode === 'register';
  const [state, action] = useActionState(isNew ? register : login, null);

  return (
    <form action={action} className="card narrow">
      <h1>{isNew ? 'Crear cuenta' : 'Iniciar sesión'}</h1>
      <Field name="username" label="Usuario" state={state}>
        {control => (
          <input {...control} autoComplete="username" autoCapitalize="none" spellCheck={false} required
            defaultValue={state?.values.username} />
        )}
      </Field>
      {isNew && (
        <Field name="email" label="Correo electrónico" state={state}>
          {control => (
            <input {...control} type="email" autoComplete="email" required defaultValue={state?.values.email} />
          )}
        </Field>
      )}
      <Field name="password" label="Contraseña" state={state}
        hint={isNew ? 'Al menos 8 caracteres, y que no sea de las más usadas.' : undefined}>
        {control => (
          <input {...control} type="password" autoComplete={isNew ? 'new-password' : 'current-password'} required
            minLength={isNew ? 8 : undefined} />
        )}
      </Field>
      <FormErrors state={state} />
      <Submit>{isNew ? 'Crear cuenta' : 'Entrar'}</Submit>
      <p>
        {isNew ? '¿Ya tienes cuenta? ' : '¿Aún no tienes cuenta? '}
        <Link href={isNew ? '/login' : '/register'}>{isNew ? 'Inicia sesión' : 'Créala'}</Link>
      </p>
    </form>
  );
}
