'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { api, ApiResult, FieldErrors } from './api';
import { closeSession, openSession, requireToken, Tokens } from './session';
import { Task } from './tasks';

/** What a form gets back when something is wrong: the reasons, and what you had written. */
export interface FormState {
  errors: FieldErrors;
  values: Record<string, string>;
}

const read = (form: FormData, ...names: string[]): Record<string, string> =>
  Object.fromEntries(names.map(name => [name, String(form.get(name) ?? '')]));

export async function login(_: FormState | null, form: FormData): Promise<FormState> {
  const { username, password } = read(form, 'username', 'password');
  const result = await api<Tokens>('auth/login/', { method: 'POST', body: { username, password } });
  if (!result.ok) {
    return { errors: { non_field_errors: ['El usuario o la contraseña no son correctos'] }, values: { username } };
  }
  await openSession(result.data);
  redirect('/tasks');
}

export async function register(_: FormState | null, form: FormData): Promise<FormState> {
  const { username, email, password } = read(form, 'username', 'email', 'password');
  const user = await api('auth/register/', { method: 'POST', body: { username, email, password } });
  if (!user.ok) return { errors: user.errors, values: { username, email } };
  return login(_, form);
}

export async function logout(): Promise<void> {
  await closeSession();
  redirect('/');
}

export async function saveTask(id: number | null, _: FormState | null, form: FormData): Promise<FormState> {
  const values = read(form, 'titulo', 'descripcion', 'estado', 'fecha_vencimiento');
  const result = await api<Task>(id ? `tasks/${id}/` : 'tasks/', {
    method: id ? 'PATCH' : 'POST',
    body: { ...values, fecha_vencimiento: values.fecha_vencimiento || null },
    token: await requireToken(),
  });
  return finish(result, values);
}

export async function deleteTask(id: number): Promise<FormState> {
  const result = await api(`tasks/${id}/`, { method: 'DELETE', token: await requireToken() });
  return finish(result, {});
}

function finish(result: ApiResult<unknown>, values: Record<string, string>): FormState {
  if (!result.ok && result.status === 401) redirect('/login');
  if (!result.ok && result.status === 404) return { errors: { non_field_errors: ['Esta tarea ya no existe'] }, values };
  if (!result.ok) return { errors: result.errors, values };
  revalidatePath('/tasks');
  redirect('/tasks');
}
