'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { login, tokenStore } from '@/lib/admin-api';

function LoginForm({ onSuccess }: { onSuccess: () => void }) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    try {
      await login(
        String(form.get('email') ?? ''),
        String(form.get('password') ?? ''),
      );
      onSuccess();
    } catch {
      setError('Неверный e-mail или пароль');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md items-center px-5">
      <form onSubmit={onSubmit} className="card w-full p-8">
        <h1 className="text-2xl font-bold">Вход в админку</h1>
        <p className="mt-1 text-sm text-muted">
          Доступ только для администраторов.
        </p>
        <label className="mt-6 block">
          <span className="mb-1 block text-sm font-medium">E-mail</span>
          <input
            name="email"
            type="email"
            required
            className="w-full rounded-lg border border-line bg-bg-2 px-3 py-2.5 text-fg outline-none focus:border-brand"
          />
        </label>
        <label className="mt-4 block">
          <span className="mb-1 block text-sm font-medium">Пароль</span>
          <input
            name="password"
            type="password"
            required
            className="w-full rounded-lg border border-line bg-bg-2 px-3 py-2.5 text-fg outline-none focus:border-brand"
          />
        </label>
        {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="btn btn-primary mt-6 w-full disabled:opacity-50"
        >
          {busy ? 'Входим…' : 'Войти'}
        </button>
      </form>
    </div>
  );
}

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    setAuthed(Boolean(tokenStore.get()));
    setReady(true);
  }, []);

  if (!ready) return null;
  if (!authed) return <LoginForm onSuccess={() => setAuthed(true)} />;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-line glass">
        <div className="container-x flex h-14 items-center justify-between">
          <div className="flex items-center gap-5">
            <Link href="/admin" className="font-semibold">
              Админ-панель
            </Link>
            <nav className="flex gap-1 text-sm">
              <Link
                href="/admin"
                className="rounded-lg px-3 py-1.5 text-muted hover:bg-white/5 hover:text-fg"
              >
                Курсы
              </Link>
              <Link
                href="/admin/leads"
                className="rounded-lg px-3 py-1.5 text-muted hover:bg-white/5 hover:text-fg"
              >
                Заявки
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Link href="/" className="text-muted hover:text-fg">
              На сайт ↗
            </Link>
            <button
              onClick={() => {
                tokenStore.clear();
                setAuthed(false);
              }}
              className="rounded-lg border border-line px-3 py-1.5 text-muted hover:text-fg"
            >
              Выйти
            </button>
          </div>
        </div>
      </header>
      <main className="container-x py-8">{children}</main>
    </div>
  );
}
