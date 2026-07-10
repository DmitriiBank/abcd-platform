import type { Metadata } from 'next';
import { getCourseContent } from '@/lib/api';
import { business } from '@/lib/business';
import { Container, Button, SectionHeading } from '@/components/ui';
import { PageHero } from '@/components/site/PageHero';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Об авторе',
  description:
    'Анастасия Банк — автор курса по цифровому моделированию в Exocad. Практический опыт, лабораторная логика и реальные клинические кейсы.',
};

export default async function About() {
  const { content: c } = await getCourseContent();
  return (
    <main>
      <PageHero
        eyebrow="Автор курса"
        title={business.author}
        subtitle={business.authorRole}
      />

      <section className="py-16">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
            <div className="prose-legal max-w-none">
              <p>
                Программа основана на практическом опыте, лабораторной логике и
                реальных ошибках новичков. Каждое занятие построено на настоящих
                клинических случаях — от первого заказа до full-arch, HIP-плоскости
                и функциональных протоколов.
              </p>
              <p>
                Обучение проходит в малых группах до 3 человек: каждый ученик
                получает внимание, проверку работ и персональную обратную связь. К
                финалу остаётся портфолио собственных работ и именной сертификат.
              </p>
            </div>
            <div className="card p-7">
              <h3 className="text-lg font-semibold">Курс подойдёт</h3>
              <ul className="mt-4 space-y-3">
                {c.audience.items.map((a) => (
                  <li key={a.who} className="text-sm">
                    <span className="font-medium text-brand">{a.who}</span>
                    <span className="text-muted"> — {a.what}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-12">
            <SectionHeading eyebrow="Принципы" title="Как устроено обучение" />
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {c.whyUs.items.map((w) => (
                <div key={w.title} className="card p-6">
                  <div className="font-semibold text-brand">{w.title}</div>
                  <p className="mt-2 text-sm text-muted">{w.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12">
            <Button href="/contact">Записаться на консультацию</Button>
          </div>
        </Container>
      </section>
    </main>
  );
}
