'use client';

import { useCallback, useEffect, useState } from 'react';
import { AdminGuard } from '@/components/admin/AdminGuard';
import { Select } from '@/components/admin/fields';
import {
  listLeads,
  updateLeadStatus,
  AdminApiError,
  type Lead,
} from '@/lib/admin-api';

const STATUSES: Lead['status'][] = ['NEW', 'IN_PROGRESS', 'WON', 'LOST'];
const LABELS: Record<Lead['status'], string> = {
  NEW: 'Новая',
  IN_PROGRESS: 'В работе',
  WON: 'Успех',
  LOST: 'Отказ',
};

function Leads() {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLeads(await listLeads());
    } catch (e) {
      setError(
        e instanceof AdminApiError && e.status === 403
          ? 'Недостаточно прав.'
          : 'Не удалось загрузить заявки.',
      );
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function onStatus(id: string, status: Lead['status']) {
    await updateLeadStatus(id, status);
    void load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Заявки</h1>
      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
      {leads && leads.length === 0 && (
        <p className="mt-6 text-muted">Заявок пока нет.</p>
      )}
      {leads && leads.length > 0 && (
        <div className="mt-6 overflow-hidden rounded-xl border border-line">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/5 text-xs uppercase text-faint">
              <tr>
                <th className="px-4 py-3">Дата</th>
                <th className="px-4 py-3">Имя</th>
                <th className="px-4 py-3">Контакт</th>
                <th className="px-4 py-3">Комментарий</th>
                <th className="px-4 py-3">Источник</th>
                <th className="px-4 py-3">Статус</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {leads.map((l) => (
                <tr key={l.id} className="align-top hover:bg-white/[0.02]">
                  <td className="px-4 py-3 text-faint">
                    {new Date(l.createdAt).toLocaleDateString('ru-RU')}
                  </td>
                  <td className="px-4 py-3 font-medium">{l.name}</td>
                  <td className="px-4 py-3">{l.contact}</td>
                  <td className="px-4 py-3 text-muted">{l.message ?? '—'}</td>
                  <td className="px-4 py-3 text-faint">{l.source}</td>
                  <td className="px-4 py-3">
                    <Select
                      value={l.status}
                      onChange={(e) =>
                        onStatus(l.id, e.target.value as Lead['status'])
                      }
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {LABELS[s]}
                        </option>
                      ))}
                    </Select>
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

export default function Page() {
  return (
    <AdminGuard>
      <Leads />
    </AdminGuard>
  );
}
