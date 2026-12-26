import { notFound } from 'next/navigation';
import DeleteTask from '@/components/delete-task';
import TaskForm from '@/components/task-form';
import { api } from '@/lib/api';
import { requireToken } from '@/lib/session';
import { Task } from '@/lib/tasks';

export default async function TaskPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();

  const result = await api<Task>(`tasks/${id}/`, { token: await requireToken() });
  if (!result.ok) notFound();

  return (
    <>
      <TaskForm task={result.data} />
      <DeleteTask id={result.data.id} title={result.data.titulo} />
    </>
  );
}
