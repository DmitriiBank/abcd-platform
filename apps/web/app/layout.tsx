import type { Metadata, Viewport } from 'next';
import { business } from '@/lib/business';
import './globals.css';

const title = `${business.productName} — ${business.author}`;
const description =
  'Авторское онлайн-обучение цифровому моделированию ортопедических конструкций в Exocad. Малые группы, реальные клинические кейсы, портфолио и именной сертификат.';

export const metadata: Metadata = {
  metadataBase: new URL('https://exocad-academy.ru'),
  title: {
    default: title,
    template: `%s · ${business.brandName}`,
  },
  description,
  keywords: [
    'Exocad',
    'цифровое моделирование',
    'CAD/CAM',
    'обучение зубных техников',
    'Анастасия Банк',
  ],
  authors: [{ name: business.author }],
  openGraph: {
    title,
    description,
    type: 'website',
    locale: 'ru_RU',
    siteName: business.brandName,
  },
  twitter: { card: 'summary_large_image', title, description },
};

export const viewport: Viewport = {
  themeColor: '#0b0714',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
