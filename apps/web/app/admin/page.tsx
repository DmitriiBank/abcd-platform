'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { AdminButton } from '@/components/admin/fields';
import {
  listCourses,
  deleteCourse,
  updateCourse,
  toMajor,
  AdminApiError,
  type AdminCourseRow,
} from '@/lib/admin-api';

function Dashboard() {
  const [courses, setCourses] = useState<AdminCourseRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setCourses(await listCourses());
    } catch (e) {
      setError(
        e instanceof AdminApiError && e.status === 403
          ? 'Недостаточно прав: нужен аккаунт администратора.'
          : 'Не удалось загрузить курсы.',
      );
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function onDelete(id: string, title: string) {
    if (!confirm(`Удалить курс «${title}»? Действие необратимо.`)) return;
    await deleteCourse(id);
    void load();
  }

  async function togglePublish(c: AdminCourseRow) {
    await updateCourse(c.id, { isPublished: !c.isPublished });
    void load();
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Курсы</h1>
        <Link href="/admin/courses/new" className="btn btn-primary text-sm">
          + Новый курс
        </Link>
      </div>

      {error && (
        <p className="mt-6 rounded-lg border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </p>
      )}

      {courses && courses.length === 0 && (
        <p className="mt-6 text-muted">Курсов пока нет.</p>
      )}

      {courses && courses.length > 0 && (
        <div className="mt-6 overflow-hidden rounded-xl border border-line">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/5 text-xs uppercase text-faint">
              <tr>
                <th className="px-4 py-3">Название</th>
                <th className="px-4 py-3">Цена</th>
                <th className="px-4 py-3">Состав</th>
                <th className="px-4 py-3">Статус</th>
                <th className="px-4 py-3 text-right">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {courses.map((c) => (
                <tr key={c.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <div className="font-medium">{c.title}</div>
                    <div className="text-xs text-faint">/{c.slug}</div>
                  </td>
                  <td className="px-4 py-3">
                    {toMajor(c.price).toLocaleString('ru-RU')} ₽
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {c._count.modules} мод · {c._count.packages} пак ·{' '}
                    {c._count.addOns} усл
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => togglePublish(c)}
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        c.isPublished
                          ? 'bg-green-500/15 text-green-300'
                          : 'bg-white/10 text-muted'
                      }`}
                    >
                      {c.isPublished ? 'Опубликован' : 'Черновик'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/admin/courses/${c.id}`}
                        className="rounded-lg border border-line px-3 py-1.5 text-xs text-muted hover:text-fg"
                      >
                        Редактировать
                      </Link>
                      <AdminButton
                        variant="danger"
                        onClick={() => onDelete(c.id, c.title)}
                      >
                        Удалить
                      </AdminButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function AdminHome() {
  return (
    <AdminGuard>
      <Dashboard />
    </AdminGuard>
  );
}
