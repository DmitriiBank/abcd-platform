import Link from 'next/link';
import { getCourseContent, formatPrice } from '@/lib/api';
import { business } from '@/lib/business';
import { LoaderPreviewGate } from '@/components/site/LoaderPreviewGate';
import { Container, Button, Badge, SectionHeading } from '@/components/ui';

export const revalidate = 60;
const LOADER_PREVIEW_DELAY_MS = 5000;

const formats = [
  {
    href: '/online-courses',
    title: 'Онлайн-курсы',
    text: 'Живые занятия в малых группах до 3 человек: теория + практика на реальных кейсах.',
    tag: 'START · PRO · MASTER',
  },
  {
    href: '/video-courses',
    title: 'Видео-курсы',
    text: 'Записи модулей для самостоятельного прохождения в удобном темпе. Скоро.',
    tag: 'Самостоятельно',
  },
  {
    href: '/services',
    title: 'Индивидуально',
    text: 'Пробное занятие, разбор своего кейса и персональные часы практики.',
    tag: 'Личный формат',
  },
];

export default async function Home() {
  const { content: c } = await getCourseContent();
  const startFrom = Math.min(...c.modules.items.map((m) => m.price));

  return (
    <LoaderPreviewGate delayMs={LOADER_PREVIEW_DELAY_MS}>
      <main>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <Container className="relative py-20 sm:py-28">
          <div className="flex items-center gap-3">
            <Badge tone="gold">Первый поток · спец-цена</Badge>
            <span className="text-sm text-muted">{business.authorRole}</span>
          </div>
          <h1 className="mt-6 max-w-4xl text-5xl font-bold leading-[1.05] tracking-tight sm:text-7xl">
            <span className="gradient-text">Цифровое моделирование</span>
            <br />в Exocad — от первого заказа до full-arch
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted">{c.hero.description}</p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Button href="/online-courses">Смотреть программы и цены</Button>
            <Button href="/contact" variant="ghost">
              Бесплатная консультация
            </Button>
          </div>

          <div className="mt-6 text-sm text-faint">
            Полная программа от{' '}
            <span className="font-semibold text-fg">
              {formatPrice(c.featured.price)}
            </span>{' '}
            · модули от {formatPrice(startFrom)}
          </div>

          <dl className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
            {[
              ['3 модуля', 'START · PRO · MASTER'],
              ['24 занятия', '72 часа практики'],
              ['до 3 человек', 'малые группы'],
              ['Портфолио', '+ именной сертификат'],
            ].map(([k, v]) => (
              <div key={k} className="bg-bg-2 p-5">
                <dt className="text-2xl font-bold">{k}</dt>
                <dd className="mt-1 text-sm text-muted">{v}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* Formats */}
      <section className="py-16">
        <Container>
          <SectionHeading
            eyebrow="Форматы обучения"
            title="Выберите, как удобно учиться"
            subtitle="Три формата одной авторской программы — от живых групп до индивидуальной работы."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {formats.map((f) => (
              <Link
                key={f.href}
                href={f.href}
                className="card group p-7 transition hover:border-line-strong"
              >
                <Badge tone="muted">{f.tag}</Badge>
                <h3 className="mt-4 text-xl font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-muted">{f.text}</p>
                <span className="mt-5 inline-block text-sm font-medium text-brand transition group-hover:translate-x-1">
                  Подробнее →
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* Outcomes */}
      <section className="py-16">
        <Container>
          <SectionHeading
            eyebrow="Результат"
            title="Чему вы научитесь"
            subtitle="От одиночных реставраций до full-arch, HIP-плоскости и функциональных протоколов."
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {c.outcomes.items.slice(0, 6).map((o) => (
              <div key={o} className="flex gap-3 rounded-xl border border-line bg-surface/40 p-4">
                <span className="mt-0.5 text-brand">✦</span>
                <span className="text-sm">{o}</span>
              </div>
            ))}
          </div>
          <div className="mt-8">
            <Button href="/online-courses" variant="ghost">
              Вся программа модулей
            </Button>
          </div>
        </Container>
      </section>

      {/* Why us */}
      <section className="py-16">
        <Container>
          <SectionHeading eyebrow="Почему мы" title="Авторский подход, а не запись вебинара" />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {c.whyUs.items.map((w) => (
              <div key={w.title} className="card p-6">
                <div className="text-base font-semibold text-brand">{w.title}</div>
                <p className="mt-2 text-sm text-muted">{w.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* CTA band */}
      <section className="py-8">
        <Container>
          <div className="card relative overflow-hidden p-10 text-center sm:p-14">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(600px_260px_at_50%_-20%,rgba(124,58,237,0.35),transparent_65%)]" />
            <div className="relative">
              <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
                Запишитесь в первый поток по специальной цене
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-muted">
                Оставьте заявку — подберём модуль под ваш уровень и расскажем про
                ближайший старт. Место в группе бронируется предоплатой 50%.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Button href="/contact">Оставить заявку</Button>
                <Button href="/online-courses" variant="ghost">
                  Программы и цены
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>
      </main>
    </LoaderPreviewGate>
  );
}
