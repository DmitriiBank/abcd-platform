'use client';

import Link from 'next/link';
import { use, useCallback, useEffect, useState } from 'react';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { CourseForm } from '@/components/admin/CourseForm';
import {
  ModulesSection,
  PackagesSection,
  AddOnsSection,
} from '@/components/admin/CatalogSections';
import { getCourse, updateCourse, type AdminCourse } from '@/lib/admin-api';

function Editor({ id }: { id: string }) {
  const [course, setCourse] = useState<AdminCourse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const load = useCallback(async () => {
    try {
      setCourse(await getCourse(id));
    } catch {
      setError('Не удалось загрузить курс.');
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  if (error) return <p className="text-red-400">{error}</p>;
  if (!course) return <p className="text-muted">Загрузка…</p>;

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <Link href="/admin" className="text-sm text-muted hover:text-fg">
          ← К списку курсов
        </Link>
        <h1 className="mt-3 text-2xl font-bold">{course.title}</h1>
        <p className="text-sm text-faint">/{course.slug}</p>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Основное</h2>
        <CourseForm
          initial={course}
          submitLabel="Сохранить курс"
          onSubmit={async (payload) => {
            await updateCourse(course.id, payload);
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
            await load();
          }}
        />
        {saved && <p className="mt-2 text-sm text-green-400">Сохранено ✓</p>}
      </div>

      <ModulesSection courseId={course.id} items={course.modules} onChanged={load} />
      <PackagesSection courseId={course.id} items={course.packages} onChanged={load} />
      <AddOnsSection courseId={course.id} items={course.addOns} onChanged={load} />
    </div>
  );
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <AdminGuard>
      <Editor id={id} />
    </AdminGuard>
  );
}
