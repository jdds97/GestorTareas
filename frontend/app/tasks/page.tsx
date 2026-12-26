import Form from 'next/form';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { api } from '@/lib/api';
import { requireToken } from '@/lib/session';
import { formatDay, isOverdue, STATUS, Status, Task } from '@/lib/tasks';

export default async function TasksPage({ searchParams }: { searchParams: Promise<{ query?: string }> }) {
  const query = String((await searchParams).query ?? '').trim();
  const result = await api<Task[]>('tasks/', { token: await requireToken() });
  if (!result.ok) redirect('/login');

  const tasks = result.data.filter(task => task.titulo.toLowerCase().includes(query.toLowerCase()));

  return (
    <>
      <div className="toolbar">
        <h1>Tareas</h1>
        <Form action="/tasks" role="search">
          <input type="search" name="query" aria-label="Buscar por título" placeholder="Buscar por título"
            defaultValue={query} />
          <button className="button quiet" type="submit">Buscar</button>
        </Form>
        <Link className="button" href="/tasks/new">Nueva tarea</Link>
      </div>
      {query && <p>{tasks.length === 1 ? '1 tarea' : `${tasks.length} tareas`} con «{query}». <Link href="/tasks">Ver todas</Link></p>}
      <div className="board">
        {(Object.keys(STATUS) as Status[]).map(status => (
          <Column key={status} status={status} tasks={tasks.filter(task => task.estado === status)} />
        ))}
      </div>
    </>
  );
}

function Column({ status, tasks }: { status: Status; tasks: Task[] }) {
  return (
    <section className={`column ${status}`} aria-labelledby={status}>
      <h2 id={status}>{STATUS[status]} <span>{tasks.length}</span></h2>
      {tasks.length === 0 && <p className="hint">Nada por aquí.</p>}
      <ul>
        {tasks.map(task => (
          <li key={task.id}>
            <Link href={`/tasks/${task.id}`}>{task.titulo}</Link>
            {task.descripcion && <p>{task.descripcion}</p>}
            {task.fecha_vencimiento && (
              <p className={isOverdue(task) ? 'due late' : 'due'}>
                {isOverdue(task) ? 'Venció el ' : 'Hasta el '}
                <time dateTime={task.fecha_vencimiento}>{formatDay(task.fecha_vencimiento)}</time>
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
