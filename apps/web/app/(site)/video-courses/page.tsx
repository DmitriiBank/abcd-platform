import type { Metadata } from 'next';
import { getCourseContent } from '@/lib/api';
import { Container, Button, Badge, SectionHeading } from '@/components/ui';
import { PageHero } from '@/components/site/PageHero';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Видео-курсы',
  description:
    'Видео-курсы по цифровому моделированию в Exocad для самостоятельного прохождения в удобном темпе. Записи модулей START, PRO и MASTER — готовятся к запуску.',
};

export default async function VideoCourses() {
  const { content: c } = await getCourseContent();

  return (
    <main>
      <PageHero
        eyebrow="Самостоятельный формат"
        title="Видео-курсы"
        subtitle="Записи авторских модулей для прохождения в удобном темпе — с чек-листами, тренировочными кейсами и доступом к обновлениям."
      >
        <div className="flex flex-wrap items-center gap-3">
          <Badge tone="gold">Готовится к запуску</Badge>
          <Button href="/contact" variant="ghost">
            Сообщить о старте
          </Button>
        </div>
      </PageHero>

      {/* Planned catalog */}
      <section className="py-16">
        <Container>
          <SectionHeading
            eyebrow="Что войдёт"
            title="Записи модулей программы"
            subtitle="Те же темы, что и в живых группах — но в записи, чтобы возвращаться к материалу в любой момент."
          />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {c.modules.items.map((m) => (
              <div key={m.id} className="card p-6">
                <div className="flex items-center justify-between">
                  <Badge>{m.name}</Badge>
                  <span className="text-xs text-faint">скоро</span>
                </div>
                <h3 className="mt-4 text-lg font-semibold">{m.tagline}</h3>
                <ul className="mt-4 space-y-2">
                  {m.topics.slice(0, 4).map((t) => (
                    <li key={t} className="flex gap-2 text-sm text-muted">
                      <span className="text-brand">▸</span>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Why video */}
      <section className="py-8">
        <Container>
          <div className="grid gap-5 sm:grid-cols-3">
            {[
              ['Свой темп', 'Проходите уроки когда удобно, ставьте на паузу и пересматривайте.'],
              ['Материалы', 'Чек-листы, глоссарий, карта материалов и каталог типовых ошибок.'],
              ['Обновления', 'Доступ к новым версиям записей по мере развития курса.'],
            ].map(([t, d]) => (
              <div key={t} className="rounded-xl border border-line bg-surface/40 p-6">
                <div className="font-semibold">{t}</div>
                <p className="mt-2 text-sm text-muted">{d}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Notify CTA */}
      <section className="py-12">
        <Container>
          <div className="card flex flex-col items-start justify-between gap-6 p-8 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-bold">Хотите первыми получить доступ?</h2>
              <p className="mt-2 text-muted">
                Оставьте заявку — напишем, как только видео-курсы станут доступны,
                и предложим цену раннего доступа.
              </p>
            </div>
            <Button href="/contact">Сообщить о старте</Button>
          </div>
        </Container>
      </section>
    </main>
  );
}
