import type { Metadata } from 'next';
import { business } from '@/lib/business';
import { Container } from '@/components/ui';
import { PageHero } from '@/components/site/PageHero';
import { LeadForm } from '@/components/LeadForm';

export const metadata: Metadata = {
  title: 'Как связаться',
  description:
    'Записаться на курс или консультацию по Exocad: Telegram, e-mail, телефон. Оставьте заявку — подберём модуль под ваш уровень.',
};

const channels = [
  { label: 'Telegram', value: business.contacts.telegramHandle, href: business.contacts.telegram },
  { label: 'E-mail', value: business.contacts.email, href: `mailto:${business.contacts.email}` },
  { label: 'Телефон', value: business.contacts.phone, href: `tel:${business.contacts.phone.replace(/[^+\d]/g, '')}` },
  { label: 'WhatsApp', value: 'Написать', href: business.contacts.whatsapp },
];

export default function Contact() {
  return (
    <main>
      <PageHero
        eyebrow="Как связаться"
        title="Записаться на курс или консультацию"
        subtitle="Ответим в Telegram, по телефону или e-mail. Подберём модуль под ваш уровень и расскажем про ближайший поток."
      />

      <section className="py-16">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
            <div>
              <h2 className="text-lg font-semibold">Прямые контакты</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {channels.map((ch) => (
                  <a
                    key={ch.label}
                    href={ch.href}
                    target={ch.href.startsWith('http') ? '_blank' : undefined}
                    rel="noreferrer"
                    className="card p-5 transition hover:border-line-strong"
                  >
                    <div className="text-xs uppercase tracking-wider text-faint">
                      {ch.label}
                    </div>
                    <div className="mt-1 font-medium text-brand">{ch.value}</div>
                  </a>
                ))}
              </div>

              <div className="mt-8 rounded-xl border border-line bg-surface/40 p-5 text-sm text-muted">
                <p className="font-medium text-fg">Время ответа</p>
                <p className="mt-1">
                  Обычно отвечаем в течение рабочего дня. Занятия проходят онлайн
                  по московскому времени.
                </p>
              </div>
            </div>

            <div>
              <h2 className="mb-5 text-lg font-semibold">Оставить заявку</h2>
              <LeadForm />
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
