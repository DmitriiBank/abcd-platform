import Link from 'next/link';
import { BrandMark } from '@/components/site/BrandMark';
import { primaryNav, legalNav, companyNav } from '@/lib/nav';
import { business } from '@/lib/business';

function Col({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-fg">{title}</h4>
      <ul className="mt-3 space-y-2">
        {links.map((l) => (
          <li key={l.href + l.label}>
            <Link
              href={l.href}
              className="text-sm text-muted transition hover:text-fg"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-bg-2/60">
      <div className="container-x py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2 font-semibold">
              <BrandMark />
              {business.brandName}
            </div>
            <p className="mt-3 max-w-xs text-sm text-muted">
              Авторское онлайн-обучение цифровому моделированию в Exocad.
              Реальные клинические кейсы, малые группы, портфолио и сертификат.
            </p>
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              <a
                href={business.contacts.telegram}
                target="_blank"
                rel="noreferrer"
                className="text-brand hover:underline"
              >
                Telegram
              </a>
              <a
                href={`mailto:${business.contacts.email}`}
                className="text-brand hover:underline"
              >
                {business.contacts.email}
              </a>
            </div>
          </div>

          <Col title="Обучение" links={primaryNav.slice(1)} />
          <Col title="Компания" links={companyNav} />
          <Col title="Документы" links={legalNav} />
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-line pt-6 text-xs text-faint sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {business.legal.legalName}. ИНН{' '}
            {business.legal.inn}.
          </p>
          <p>
            Не является публичной офертой в части, противоречащей{' '}
            <Link href="/offer" className="text-muted hover:text-fg">
              договору-оферте
            </Link>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
