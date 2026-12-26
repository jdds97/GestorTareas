import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="hero">
      <h1>Aquí no hay nada</h1>
      <p>La página no existe, o la tarea no es tuya.</p>
      <Link className="button" href="/tasks">Ir a mis tareas</Link>
    </section>
  );
}
