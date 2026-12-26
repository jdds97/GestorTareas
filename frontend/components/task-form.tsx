'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { saveTask } from '@/lib/actions';
import { STATUS, Task } from '@/lib/tasks';
import { Field, FormErrors, Submit } from './form';

export default function TaskForm({ task }: { task?: Task }) {
  const [state, action] = useActionState(saveTask.bind(null, task?.id ?? null), null);
  const values = state?.values ?? {
    titulo: task?.titulo,
    descripcion: task?.descripcion,
    estado: task?.estado ?? 'pending',
    fecha_vencimiento: task?.fecha_vencimiento ?? '',
  };

  return (
    <form action={action} className="card">
      <h1>{task ? 'Editar tarea' : 'Nueva tarea'}</h1>
      <Field name="titulo" label="Título" state={state}>
        {control => <input {...control} defaultValue={values.titulo} required minLength={3} maxLength={200} />}
      </Field>
      <Field name="descripcion" label="Descripción (opcional)" state={state}>
        {control => <textarea {...control} defaultValue={values.descripcion} rows={4} maxLength={1000} />}
      </Field>
      <div className="two">
        <Field name="estado" label="Estado" state={state}>
          {control => (
            <select {...control} key={values.estado} defaultValue={values.estado}>
              {Object.entries(STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          )}
        </Field>
        <Field name="fecha_vencimiento" label="Fecha límite (opcional)" state={state}>
          {control => <input {...control} type="date" defaultValue={values.fecha_vencimiento} />}
        </Field>
      </div>
      <FormErrors state={state} />
      <div className="actions">
        <Submit>{task ? 'Guardar' : 'Crear tarea'}</Submit>
        <Link className="button quiet" href="/tasks">Cancelar</Link>
      </div>
    </form>
  );
}
