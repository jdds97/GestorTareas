export const STATUS = {
  pending: 'Pendiente',
  in_progress: 'En progreso',
  completed: 'Completada',
} as const;

export type Status = keyof typeof STATUS;

export interface Task {
  id: number;
  titulo: string;
  descripcion: string;
  estado: Status;
  fecha_vencimiento: string | null;
}

const day = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const formatDay = (date: string): string => day.format(new Date(date));

/** Today in Madrid, as the API sees it, like 2027-01-31. */
export const today = (): string => new Intl.DateTimeFormat('sv', { timeZone: 'Europe/Madrid' }).format();

export const isOverdue = ({ estado, fecha_vencimiento }: Task): boolean =>
  estado !== 'completed' && fecha_vencimiento !== null && fecha_vencimiento < today();
