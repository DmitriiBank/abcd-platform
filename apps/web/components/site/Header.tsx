'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { BrandMark } from '@/components/site/BrandMark';
import { primaryNav } from '@/lib/nav';
import { business } from '@/lib/business';

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 border-b border-line glass">
      <div className="container-x flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <BrandMark />
          <span className="tracking-tight">{business.brandName}</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {primaryNav.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm transition ${
                isActive(l.href)
                  ? 'text-fg'
                  : 'text-muted hover:text-fg hover:bg-white/5'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:block">
          <Link href="/contact" className="btn btn-primary text-sm">
            Записаться
          </Link>
        </div>

        <button
          aria-label="Меню"
          className="grid h-10 w-10 place-items-center rounded-lg border border-line md:hidden"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="text-lg">{open ? '✕' : '☰'}</span>
        </button>
      </div>

      {open && (
        <div className="border-t border-line md:hidden">
          <nav className="container-x flex flex-col py-3">
            {primaryNav.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={`rounded-lg px-3 py-2.5 text-sm ${
                  isActive(l.href) ? 'text-fg bg-white/5' : 'text-muted'
                }`}
              >
                {l.label}
              </Link>
            ))}
            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className="btn btn-primary mt-2 text-sm"
            >
              Записаться
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
