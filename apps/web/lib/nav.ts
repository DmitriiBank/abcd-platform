export type NavLink = { href: string; label: string };

export const primaryNav: NavLink[] = [
  { href: '/', label: 'Главная' },
  { href: '/online-courses', label: 'Онлайн-курсы' },
  { href: '/video-courses', label: 'Видео-курсы' },
  { href: '/services', label: 'Услуги' },
  { href: '/contact', label: 'Контакты' },
];

export const legalNav: NavLink[] = [
  { href: '/privacy', label: 'Политика конфиденциальности' },
  { href: '/offer', label: 'Публичная оферта' },
  { href: '/terms', label: 'Условия оплаты и возврата' },
  { href: '/requisites', label: 'Реквизиты' },
];

export const companyNav: NavLink[] = [
  { href: '/about', label: 'Об авторе' },
  { href: '/contact', label: 'Как связаться' },
];
