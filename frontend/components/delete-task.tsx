'use client';

import { useActionState, useRef } from 'react';
import { deleteTask } from '@/lib/actions';
import { FormErrors, Submit } from './form';

export default function DeleteTask({ id, title }: { id: number; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, action] = useActionState(deleteTask.bind(null, id), null);

  return (
    <>
      <button className="button danger" type="button" onClick={() => dialog.current?.showModal()}>
        Eliminar tarea
      </button>
      <dialog ref={dialog} aria-labelledby="delete-title">
        <form action={action}>
          <h2 id="delete-title">¿Eliminar «{title}»?</h2>
          <p>No se puede deshacer.</p>
          <FormErrors state={state} />
          <div className="actions">
            <Submit className="button danger">Eliminar</Submit>
            <button className="button quiet" type="button" autoFocus onClick={() => dialog.current?.close()}>
              Cancelar
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
