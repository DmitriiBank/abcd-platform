import type { Metadata } from 'next';
import { business } from '@/lib/business';
import { Container } from '@/components/ui';
import { PageHero } from '@/components/site/PageHero';

export const metadata: Metadata = {
  title: 'Реквизиты',
  description: 'Реквизиты индивидуального предпринимателя и контактная информация.',
};

export default function Requisites() {
  const b = business;
  const rows: [string, string][] = [
    ['Наименование', b.legal.legalName],
    ['Статус', b.legal.entityType],
    ['ИНН', b.legal.inn],
    ['ОГРНИП', b.legal.ogrnip],
    ['Адрес', b.legal.address],
    ['E-mail', b.contacts.email],
    ['Телефон', b.contacts.phone],
    ['Расчётный счёт', b.legal.bank.account],
    ['Банк', b.legal.bank.bankName],
    ['БИК', b.legal.bank.bik],
    ['Корр. счёт', b.legal.bank.corrAccount],
  ];

  return (
    <main>
      <PageHero
        eyebrow="Документы"
        title="Реквизиты"
        subtitle="Реквизиты индивидуального предпринимателя для договоров и оплаты."
      />
      <section className="py-14">
        <Container>
          <div className="card max-w-2xl overflow-hidden">
            <dl className="divide-y divide-line">
              {rows.map(([k, v]) => (
                <div
                  key={k}
                  className="grid grid-cols-1 gap-1 p-5 sm:grid-cols-[220px_1fr] sm:gap-6"
                >
                  <dt className="text-sm text-faint">{k}</dt>
                  <dd className="text-sm font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <p className="mt-6 max-w-2xl text-sm text-muted">
            Для получения счёта или закрывающих документов напишите на{' '}
            <a href={`mailto:${b.contacts.email}`} className="text-brand hover:underline">
              {b.contacts.email}
            </a>
            .
          </p>
        </Container>
      </section>
    </main>
  );
}
