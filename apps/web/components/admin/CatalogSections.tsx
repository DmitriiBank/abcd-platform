'use client';

import { useState } from 'react';
import { Field, TextInput, TextArea, AdminButton } from './fields';
import {
  toMajor,
  toMinor,
  createModule,
  updateModule,
  deleteModule,
  createPackage,
  updatePackage,
  deletePackage,
  createAddOn,
  updateAddOn,
  deleteAddOn,
  type AdminModule,
  type AdminPackage,
  type AdminAddOn,
} from '@/lib/admin-api';

function useEditor() {
  const [editing, setEditing] = useState<string | 'new' | null>(null);
  return { editing, setEditing };
}

function SectionShell({
  title,
  count,
  onAdd,
  children,
}: {
  title: string;
  count: number;
  onAdd: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="card p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          {title} <span className="text-sm text-faint">({count})</span>
        </h2>
        <AdminButton variant="ghost" onClick={onAdd}>
          + Добавить
        </AdminButton>
      </div>
      <div className="mt-4 space-y-3">{children}</div>
    </section>
  );
}

const rows = (s: string) =>
  s
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean);
const csv = (s: string) =>
  s
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);

// --- Modules ---
export function ModulesSection({
  courseId,
  items,
  onChanged,
}: {
  courseId: string;
  items: AdminModule[];
  onChanged: () => void;
}) {
  const { editing, setEditing } = useEditor();

  async function save(e: React.FormEvent<HTMLFormElement>, id: string | 'new') {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const s = (k: string) => (f.get(k) ? String(f.get(k)).trim() : '');
    const body = {
      name: s('name'),
      slug: s('slug'),
      order: Number(s('order') || 0),
      price: toMinor(Number(s('price') || 0)),
      oldPrice: s('oldPrice') ? toMinor(Number(s('oldPrice'))) : undefined,
      meta: s('meta') || undefined,
      tagline: s('tagline') || undefined,
      topics: rows(s('topics')),
      result: s('result') || undefined,
    };
    if (id === 'new') await createModule(courseId, body);
    else await updateModule(id, body);
    setEditing(null);
    onChanged();
  }

  const form = (m: AdminModule | null, id: string | 'new') => (
    <form onSubmit={(e) => save(e, id)} className="rounded-lg border border-line bg-bg-2 p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Название*"><TextInput name="name" required defaultValue={m?.name ?? ''} /></Field>
        <Field label="Slug*"><TextInput name="slug" required defaultValue={m?.slug ?? ''} /></Field>
        <Field label="Порядок*"><TextInput name="order" type="number" required defaultValue={m?.order ?? 0} /></Field>
        <Field label="Мета"><TextInput name="meta" defaultValue={m?.meta ?? ''} /></Field>
        <Field label="Цена, ₽*"><TextInput name="price" type="number" required defaultValue={m ? toMajor(m.price) : ''} /></Field>
        <Field label="Старая цена, ₽"><TextInput name="oldPrice" type="number" defaultValue={m?.oldPrice != null ? toMajor(m.oldPrice) : ''} /></Field>
      </div>
      <div className="mt-3"><Field label="Тизер"><TextInput name="tagline" defaultValue={m?.tagline ?? ''} /></Field></div>
      <div className="mt-3"><Field label="Темы (по одной на строку)"><TextArea name="topics" rows={4} defaultValue={(m?.topics ?? []).join('\n')} /></Field></div>
      <div className="mt-3"><Field label="Результат"><TextArea name="result" rows={2} defaultValue={m?.result ?? ''} /></Field></div>
      <div className="mt-3 flex gap-2">
        <AdminButton type="submit">Сохранить</AdminButton>
        <AdminButton type="button" variant="ghost" onClick={() => setEditing(null)}>Отмена</AdminButton>
      </div>
    </form>
  );

  return (
    <SectionShell title="Модули" count={items.length} onAdd={() => setEditing('new')}>
      {editing === 'new' && form(null, 'new')}
      {items.map((m) =>
        editing === m.id ? (
          <div key={m.id}>{form(m, m.id)}</div>
        ) : (
          <div key={m.id} className="flex items-center justify-between rounded-lg border border-line p-3">
            <div>
              <div className="font-medium">{m.name} <span className="text-xs text-faint">/{m.slug} · #{m.order}</span></div>
              <div className="text-xs text-muted">{m.tagline}</div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm">{toMajor(m.price).toLocaleString('ru-RU')} ₽</span>
              <AdminButton variant="ghost" onClick={() => setEditing(m.id)}>Ред.</AdminButton>
              <AdminButton variant="danger" onClick={async () => { if (confirm('Удалить модуль?')) { await deleteModule(m.id); onChanged(); } }}>Удалить</AdminButton>
            </div>
          </div>
        ),
      )}
    </SectionShell>
  );
}

// --- Packages ---
export function PackagesSection({
  courseId,
  items,
  onChanged,
}: {
  courseId: string;
  items: AdminPackage[];
  onChanged: () => void;
}) {
  const { editing, setEditing } = useEditor();

  async function save(e: React.FormEvent<HTMLFormElement>, id: string | 'new') {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const s = (k: string) => (f.get(k) ? String(f.get(k)).trim() : '');
    const body = {
      name: s('name'),
      slug: s('slug'),
      order: Number(s('order') || 0),
      price: toMinor(Number(s('price') || 0)),
      oldPrice: s('oldPrice') ? toMinor(Number(s('oldPrice'))) : undefined,
      savings: s('savings') ? toMinor(Number(s('savings'))) : undefined,
      meta: s('meta') || undefined,
      description: s('description') || undefined,
      badge: s('badge') || undefined,
      note: s('note') || undefined,
      isFeatured: f.get('isFeatured') === 'on',
      moduleSlugs: csv(s('moduleSlugs')),
    };
    if (id === 'new') await createPackage(courseId, body);
    else await updatePackage(id, body);
    setEditing(null);
    onChanged();
  }

  const form = (p: AdminPackage | null, id: string | 'new') => (
    <form onSubmit={(e) => save(e, id)} className="rounded-lg border border-line bg-bg-2 p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Название*"><TextInput name="name" required defaultValue={p?.name ?? ''} /></Field>
        <Field label="Slug*"><TextInput name="slug" required defaultValue={p?.slug ?? ''} /></Field>
        <Field label="Цена, ₽*"><TextInput name="price" type="number" required defaultValue={p ? toMajor(p.price) : ''} /></Field>
        <Field label="Старая цена, ₽"><TextInput name="oldPrice" type="number" defaultValue={p?.oldPrice != null ? toMajor(p.oldPrice) : ''} /></Field>
        <Field label="Выгода, ₽"><TextInput name="savings" type="number" defaultValue={p?.savings != null ? toMajor(p.savings) : ''} /></Field>
        <Field label="Порядок"><TextInput name="order" type="number" defaultValue={p?.order ?? 0} /></Field>
        <Field label="Мета"><TextInput name="meta" defaultValue={p?.meta ?? ''} /></Field>
        <Field label="Бейдж"><TextInput name="badge" defaultValue={p?.badge ?? ''} /></Field>
      </div>
      <div className="mt-3"><Field label="Состав (slug через запятую)"><TextInput name="moduleSlugs" defaultValue={(p?.moduleSlugs ?? []).join(', ')} /></Field></div>
      <div className="mt-3"><Field label="Описание"><TextArea name="description" rows={2} defaultValue={p?.description ?? ''} /></Field></div>
      <div className="mt-3"><Field label="Примечание"><TextArea name="note" rows={2} defaultValue={p?.note ?? ''} /></Field></div>
      <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" name="isFeatured" defaultChecked={p?.isFeatured ?? false} /> Featured (главный оффер)</label>
      <div className="mt-3 flex gap-2">
        <AdminButton type="submit">Сохранить</AdminButton>
        <AdminButton type="button" variant="ghost" onClick={() => setEditing(null)}>Отмена</AdminButton>
      </div>
    </form>
  );

  return (
    <SectionShell title="Пакеты" count={items.length} onAdd={() => setEditing('new')}>
      {editing === 'new' && form(null, 'new')}
      {items.map((p) =>
        editing === p.id ? (
          <div key={p.id}>{form(p, p.id)}</div>
        ) : (
          <div key={p.id} className="flex items-center justify-between rounded-lg border border-line p-3">
            <div>
              <div className="font-medium">{p.name} {p.isFeatured && <span className="text-xs text-gold">★</span>}</div>
              <div className="text-xs text-faint">/{p.slug} · #{p.order}</div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm">{toMajor(p.price).toLocaleString('ru-RU')} ₽</span>
              <AdminButton variant="ghost" onClick={() => setEditing(p.id)}>Ред.</AdminButton>
              <AdminButton variant="danger" onClick={async () => { if (confirm('Удалить пакет?')) { await deletePackage(p.id); onChanged(); } }}>Удалить</AdminButton>
            </div>
          </div>
        ),
      )}
    </SectionShell>
  );
}

// --- Add-ons ---
export function AddOnsSection({
  courseId,
  items,
  onChanged,
}: {
  courseId: string;
  items: AdminAddOn[];
  onChanged: () => void;
}) {
  const { editing, setEditing } = useEditor();

  async function save(e: React.FormEvent<HTMLFormElement>, id: string | 'new') {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const s = (k: string) => (f.get(k) ? String(f.get(k)).trim() : '');
    const body = {
      title: s('title'),
      price: toMinor(Number(s('price') || 0)),
      order: Number(s('order') || 0),
    };
    if (id === 'new') await createAddOn(courseId, body);
    else await updateAddOn(id, body);
    setEditing(null);
    onChanged();
  }

  const form = (a: AdminAddOn | null, id: string | 'new') => (
    <form onSubmit={(e) => save(e, id)} className="rounded-lg border border-line bg-bg-2 p-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <Field label="Услуга*"><TextInput name="title" required defaultValue={a?.title ?? ''} /></Field>
        <Field label="Цена, ₽*"><TextInput name="price" type="number" required defaultValue={a ? toMajor(a.price) : ''} /></Field>
        <Field label="Порядок"><TextInput name="order" type="number" defaultValue={a?.order ?? 0} /></Field>
      </div>
      <div className="mt-3 flex gap-2">
        <AdminButton type="submit">Сохранить</AdminButton>
        <AdminButton type="button" variant="ghost" onClick={() => setEditing(null)}>Отмена</AdminButton>
      </div>
    </form>
  );

  return (
    <SectionShell title="Доп. услуги" count={items.length} onAdd={() => setEditing('new')}>
      {editing === 'new' && form(null, 'new')}
      {items.map((a) =>
        editing === a.id ? (
          <div key={a.id}>{form(a, a.id)}</div>
        ) : (
          <div key={a.id} className="flex items-center justify-between rounded-lg border border-line p-3">
            <div className="font-medium">{a.title} <span className="text-xs text-faint">#{a.order}</span></div>
            <div className="flex items-center gap-3">
              <span className="text-sm">{toMajor(a.price).toLocaleString('ru-RU')} ₽</span>
              <AdminButton variant="ghost" onClick={() => setEditing(a.id)}>Ред.</AdminButton>
              <AdminButton variant="danger" onClick={async () => { if (confirm('Удалить услугу?')) { await deleteAddOn(a.id); onChanged(); } }}>Удалить</AdminButton>
            </div>
          </div>
        ),
      )}
    </SectionShell>
  );
}
