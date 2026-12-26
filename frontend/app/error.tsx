'use client';

export default function ErrorPage() {
  return (
    <section className="hero">
      <h1>El servidor no responde</h1>
      <p>Tus tareas siguen guardadas. Prueba otra vez en un momento.</p>
      <button className="button" type="button" onClick={() => location.reload()}>Probar otra vez</button>
    </section>
  );
}
