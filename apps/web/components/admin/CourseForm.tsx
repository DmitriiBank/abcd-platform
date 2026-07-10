'use client';

import { useState } from 'react';
import { Field, TextInput, TextArea, Select, AdminButton } from './fields';
import { toMinor, type AdminCourse } from '@/lib/admin-api';

const FORMATS = ['ONLINE', 'LIVE', 'RECORDED', 'INDIVIDUAL', 'GROUP'];
const LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'ALL_LEVELS'];

export type CoursePayload = Record<string, unknown>;

export function CourseForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial?: Partial<AdminCourse>;
  submitLabel: string;
  onSubmit: (payload: CoursePayload) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handle(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const f = new FormData(e.currentTarget);
    const str = (k: string) => (f.get(k) ? String(f.get(k)).trim() : '');
    const num = (k: string) => {
      const v = str(k);
      return v === '' ? undefined : Number(v);
    };

    const rub = num('price');
    const oldRub = num('oldPrice');
    const payload: CoursePayload = {
      title: str('title'),
      slug: str('slug'),
      description: str('description'),
      price: rub === undefined ? 0 : toMinor(rub),
      isPublished: f.get('isPublished') === 'on',
      isFree: f.get('isFree') === 'on',
      format: str('format'),
      level: str('level'),
    };
    // optional strings
    for (const k of ['subtitle', 'shortDescription', 'category']) {
      const v = str(k);
      if (v) payload[k] = v;
    }
    if (oldRub !== undefined) payload.oldPrice = toMinor(oldRub);

    try {
      await onSubmit(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка сохранения');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handle} className="card p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Название*">
          <TextInput name="title" required defaultValue={initial?.title ?? ''} />
        </Field>
        <Field label="Slug*" hint="латиница, без пробелов">
          <TextInput name="slug" required defaultValue={initial?.slug ?? ''} />
        </Field>
        <Field label="Подзаголовок">
          <TextInput name="subtitle" defaultValue={initial?.subtitle ?? ''} />
        </Field>
        <Field label="Категория">
          <TextInput name="category" defaultValue={initial?.category ?? ''} />
        </Field>
        <Field label="Формат">
          <Select name="format" defaultValue={initial?.format ?? 'ONLINE'}>
            {FORMATS.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Уровень">
          <Select name="level" defaultValue={initial?.level ?? 'ALL_LEVELS'}>
            {LEVELS.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Цена, ₽*">
          <TextInput
            name="price"
            type="number"
            min={0}
            required
            defaultValue={initial ? Math.round((initial.price ?? 0) / 100) : ''}
          />
        </Field>
        <Field label="Старая цена, ₽">
          <TextInput
            name="oldPrice"
            type="number"
            min={0}
            defaultValue={
              initial?.oldPrice != null
                ? Math.round(initial.oldPrice / 100)
                : ''
            }
          />
        </Field>
      </div>

      <div className="mt-4">
        <Field label="Краткое описание">
          <TextArea
            name="shortDescription"
            rows={2}
            defaultValue={initial?.shortDescription ?? ''}
          />
        </Field>
      </div>
      <div className="mt-4">
        <Field label="Описание*">
          <TextArea
            name="description"
            rows={4}
            required
            defaultValue={initial?.description ?? ''}
          />
        </Field>
      </div>

      <div className="mt-4 flex gap-6 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            name="isPublished"
            defaultChecked={initial?.isPublished ?? false}
          />
          Опубликован
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            name="isFree"
            defaultChecked={initial?.isFree ?? false}
          />
          Бесплатный
        </label>
      </div>

      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      <div className="mt-6">
        <AdminButton type="submit" disabled={busy}>
          {busy ? 'Сохраняем…' : submitLabel}
        </AdminButton>
      </div>
    </form>
  );
}
