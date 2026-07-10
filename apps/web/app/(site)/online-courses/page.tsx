import type { Metadata } from 'next';
import Link from 'next/link';
import { getCourseContent, formatPrice } from '@/lib/api';
import { Container, Button, Badge, SectionHeading } from '@/components/ui';
import { PageHero } from '@/components/site/PageHero';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Онлайн-курсы',
  description:
    'Живое онлайн-обучение цифровому моделированию в Exocad: модули START, PRO, MASTER и выгодные пакеты. Малые группы, реальные кейсы, портфолио и сертификат.',
};

export default async function OnlineCourses() {
  const { content: c } = await getCourseContent();

  return (
    <main>
      <PageHero
        eyebrow="Живое обучение · до 3 человек"
        title="Онлайн-курсы по Exocad"
        subtitle="Три модуля авторской программы. Каждое занятие — 1,5 ч теории и 1,5 ч практики на реальных клинических случаях."
      >
        <div className="flex flex-wrap gap-3">
          <Button href="/contact">Записаться</Button>
          <Button href="#packages" variant="ghost">
            Пакеты и выгода
          </Button>
        </div>
      </PageHero>

      {/* Modules */}
      <section className="py-16">
        <Container>
          <SectionHeading eyebrow="Модули" title="Программа и стоимость" />
          <div className="mt-10 space-y-6">
            {c.modules.items.map((m) => (
              <article key={m.id} className="card overflow-hidden">
                <div className="grid gap-6 p-7 sm:p-8 lg:grid-cols-[1fr_auto]">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <Badge>Модуль {m.name}</Badge>
                      <span className="text-sm text-muted">{m.meta}</span>
                    </div>
                    <h3 className="mt-3 text-xl font-semibold">{m.tagline}</h3>
                    <ul className="mt-5 grid gap-x-8 gap-y-2 sm:grid-cols-2">
                      {m.topics.map((t) => (
                        <li key={t} className="flex gap-3 text-sm text-muted">
                          <span className="mt-0.5 text-brand">✦</span>
                          {t}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-5 rounded-xl border border-line bg-surface/40 px-4 py-3 text-sm">
                      <span className="font-semibold text-brand">Результат. </span>
                      {m.result}
                    </p>
                  </div>
                  <div className="flex flex-col justify-between gap-4 border-t border-line pt-5 lg:min-w-52 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                    <div>
                      <div className="text-3xl font-bold">
                        {formatPrice(m.price)}
                      </div>
                      <div className="mt-1 text-sm text-muted">за модуль</div>
                    </div>
                    <Button href="/contact">Записаться на {m.name}</Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* Featured + packages */}
      <section id="packages" className="py-16">
        <Container>
          <SectionHeading
            eyebrow="Пакеты"
            title="Выгоднее проходить связкой"
            subtitle="Полная программа и комбинации модулей со скидкой."
          />

          <div className="relative mt-10 overflow-hidden rounded-2xl border border-brand-strong/40 bg-gradient-to-br from-surface-2 to-bg-2 p-8 sm:p-10">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(600px_260px_at_80%_-30%,rgba(231,200,115,0.18),transparent_60%)]" />
            <div className="relative">
              <Badge tone="gold">{c.featured.badge}</Badge>
              <h3 className="mt-4 text-2xl font-bold sm:text-3xl">
                {c.featured.title}
              </h3>
              <p className="mt-1 text-muted">{c.featured.meta}</p>
              <div className="mt-5 flex flex-wrap items-baseline gap-4">
                <span className="text-4xl font-bold sm:text-5xl">
                  {formatPrice(c.featured.price)}
                </span>
                <span className="text-lg text-faint line-through">
                  {formatPrice(c.featured.oldPrice)}
                </span>
                <Badge tone="gold">Выгода {formatPrice(c.featured.savings)}</Badge>
              </div>
              <p className="mt-4 max-w-2xl text-sm text-muted">{c.featured.note}</p>
              <div className="mt-6">
                <Button href="/contact">Забронировать место</Button>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {c.bundles.items.map((b) => (
              <div key={b.id} className="card flex flex-col p-6">
                <h4 className="text-lg font-semibold">{b.name}</h4>
                <p className="mt-1 text-sm text-muted">{b.meta}</p>
                <p className="mt-3 flex-1 text-sm text-muted">{b.description}</p>
                <div className="mt-5">
                  <div className="text-sm text-faint line-through">
                    {formatPrice(b.oldPrice)}
                  </div>
                  <div className="text-2xl font-bold">{formatPrice(b.price)}</div>
                  <Badge tone="muted">−{formatPrice(b.savings)}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Includes / requirements */}
      <section className="py-16">
        <Container>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="card p-7">
              <h3 className="text-lg font-semibold">{c.includes.title}</h3>
              <ul className="mt-4 space-y-3">
                {c.includes.items.map((i) => (
                  <li key={i} className="flex gap-3 text-sm text-muted">
                    <span className="text-brand">✓</span>
                    {i}
                  </li>
                ))}
              </ul>
            </div>
            <div className="card p-7">
              <h3 className="text-lg font-semibold">{c.requirements.title}</h3>
              <ul className="mt-4 space-y-3">
                {c.requirements.items.map((i) => (
                  <li key={i} className="flex gap-3 text-sm text-muted">
                    <span className="text-brand">✓</span>
                    {i}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="mt-6 text-sm text-muted">
            Порядок оплаты, рассрочка и возврат — на странице{' '}
            <Link href="/terms" className="text-brand hover:underline">
              «Условия оплаты и возврата»
            </Link>
            .
          </p>
        </Container>
      </section>
    </main>
  );
}
