'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { CourseForm } from '@/components/admin/CourseForm';
import { createCourse } from '@/lib/admin-api';

function NewCourse() {
  const router = useRouter();
  return (
    <div className="max-w-3xl">
      <Link href="/admin" className="text-sm text-muted hover:text-fg">
        ← К списку курсов
      </Link>
      <h1 className="mt-3 text-2xl font-bold">Новый курс</h1>
      <p className="mt-1 text-sm text-muted">
        После создания вы сможете добавить модули, пакеты и услуги.
      </p>
      <div className="mt-6">
        <CourseForm
          submitLabel="Создать курс"
          onSubmit={async (payload) => {
            const created = await createCourse(payload);
            router.push(`/admin/courses/${created.id}`);
          }}
        />
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <AdminGuard>
      <NewCourse />
    </AdminGuard>
  );
}
