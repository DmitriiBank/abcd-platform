import type { Metadata } from 'next';
import { getCourseContent, formatPrice } from '@/lib/api';
import { Container, Button, SectionHeading } from '@/components/ui';
import { PageHero } from '@/components/site/PageHero';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Дополнительные услуги',
  description:
    'Пробное занятие, разбор своего кейса, индивидуальные часы практики и персональные занятия по Exocad — доступны отдельно, без прохождения полного курса.',
};

export default async function Services() {
  const { content: c } = await getCourseContent();

  return (
    <main>
      <PageHero
        eyebrow="Личный формат"
        title="Дополнительные услуги"
        subtitle="Доступны отдельно, без прохождения полного курса — чтобы познакомиться с преподавателем, разобрать сложный кейс или добрать часы практики."
      >
        <Button href="/contact">Записаться на услугу</Button>
      </PageHero>

      <section className="py-16">
        <Container>
          <SectionHeading eyebrow="Прайс" title="Услуги и цены" />
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {c.addOns.items.map((s) => (
              <div
                key={s.service}
                className="card flex items-center justify-between gap-6 p-6"
              >
                <div>
                  <h3 className="text-base font-semibold">{s.service}</h3>
                  <p className="mt-1 text-sm text-muted">
                    Индивидуально · онлайн, с демонстрацией экрана
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <div className="text-2xl font-bold">{formatPrice(s.price)}</div>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-8 rounded-xl border border-line bg-surface/40 p-5 text-sm text-muted">
            {c.addOns.note}
          </p>
        </Container>
      </section>

      <section className="py-8">
        <Container>
          <div className="card p-8 text-center">
            <h2 className="text-2xl font-bold">Не уверены, что выбрать?</h2>
            <p className="mx-auto mt-3 max-w-xl text-muted">
              Начните с пробного занятия или консультации — подберём формат под
              ваш уровень и задачи.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Button href="/contact">Оставить заявку</Button>
              <Button href="/online-courses" variant="ghost">
                Смотреть курсы
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
