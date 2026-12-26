import type { Metadata } from 'next';
import Link from 'next/link';
import { ReactNode } from 'react';
import { logout } from '@/lib/actions';
import { getUsername } from '@/lib/session';
import './globals.css';

export const metadata: Metadata = {
  title: 'Task Master',
  description: 'Tu lista de tareas, con estado y fecha límite.',
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const username = await getUsername();

  return (
    <html lang="es">
      <body>
        <header>
          <Link className="brand" href={username ? '/tasks' : '/'}>Task Master</Link>
          {username ? (
            <form action={logout}>
              <span>{username}</span>
              <button className="link" type="submit">Cerrar sesión</button>
            </form>
          ) : (
            <Link href="/login">Iniciar sesión</Link>
          )}
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
