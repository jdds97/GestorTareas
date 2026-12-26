import Link from 'next/link';

export default function Home() {
  return (
    <section className="hero">
      <h1>Todas tus tareas, cada una en su sitio</h1>
      <p>Apunta lo que tienes que hacer, ponle fecha y muévelo de pendiente a completada. Solo tú ves tu lista.</p>
      <Link className="button" href="/register">Crear cuenta</Link>
    </section>
  );
}
