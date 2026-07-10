'use client';

import { useState } from 'react';

type Status = 'idle' | 'submitting' | 'success' | 'error';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

// Analytics stub — replace with a real provider (GA4 / Yandex.Metrica / PostHog).
function track(event: string, payload?: Record<string, unknown>) {
  if (typeof window !== 'undefined') {
    console.info('[analytics]', event, payload ?? {});
  }
}

export function LeadForm({ source = 'site' }: { source?: string }) {
  const [status, setStatus] = useState<Status>('idle');
  const [consent, setConsent] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!consent) return;
    setStatus('submitting');
    const form = new FormData(e.currentTarget);
    const payload = {
      name: String(form.get('name') ?? ''),
      contact: String(form.get('contact') ?? ''),
      message: String(form.get('message') ?? ''),
      company: String(form.get('company') ?? ''), // honeypot
      source,
    };
    track('submit_lead', { source });

    try {
      const res = await fetch(`${API_URL}/api/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`status ${res.status}`);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <div className="rounded-2xl border border-line bg-surface p-8 text-center">
        <div className="mb-2 text-2xl font-bold">Заявка отправлена ✓</div>
        <p className="text-muted">
          Спасибо! Мы свяжемся с вами по указанному контакту, чтобы подобрать
          модуль и рассказать про ближайший поток.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card p-6 sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Имя</span>
          <input
            name="name"
            required
            className="w-full rounded-lg border border-line bg-bg-2 px-3 py-2.5 text-fg placeholder:text-faint outline-none transition focus:border-brand"
            placeholder="Ваше имя"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">
            Телефон, e-mail или Telegram
          </span>
          <input
            name="contact"
            required
            className="w-full rounded-lg border border-line bg-bg-2 px-3 py-2.5 text-fg placeholder:text-faint outline-none transition focus:border-brand"
            placeholder="Как с вами связаться"
          />
        </label>
      </div>
      <label className="mt-4 block">
        <span className="mb-1 block text-sm font-medium">
          Комментарий (необязательно)
        </span>
        <textarea
          name="message"
          rows={3}
          className="w-full rounded-lg border border-line px-3 py-2 outline-none focus:border-brand"
          placeholder="Ваш уровень, интересующий модуль, вопросы"
        />
      </label>

      {/* Honeypot: hidden from users, catches bots. */}
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute left-[-9999px] h-0 w-0 opacity-0"
      />

      <label className="mt-4 flex items-start gap-2 text-sm text-muted">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-1"
        />
        <span>
          Я согласен(а) на обработку персональных данных и ознакомлен(а) с{' '}
          <a href="/privacy" className="text-brand underline">
            политикой конфиденциальности
          </a>
          .
        </span>
      </label>

      {status === 'error' && (
        <p className="mt-3 text-sm text-red-600">
          Не удалось отправить заявку. Попробуйте ещё раз.
        </p>
      )}

      <button
        type="submit"
        disabled={!consent || status === 'submitting'}
        className="btn btn-primary mt-5 w-full disabled:cursor-not-allowed disabled:opacity-50"
      >
        {status === 'submitting'
          ? 'Отправляем…'
          : 'Записаться на консультацию'}
      </button>
    </form>
  );
}
