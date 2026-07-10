/**
 * Single source of truth for business / legal / contact details.
 * TODO(owner): replace placeholder values with real ИП data before launch.
 */
export const business = {
  brandName: 'ABCD Academy',
  productName: 'Цифровое моделирование в Exocad',
  author: 'Анастасия Банк',
  authorRole: 'Автор курса, зубной техник · CAD/CAM-специалист',

  // --- Реквизиты ИП (заполнить) ---
  legal: {
    entityType: 'Индивидуальный предприниматель',
    legalName: 'ИП Банк Анастасия Андреевна', // TODO
    inn: '000000000000', // TODO
    ogrnip: '000000000000000', // TODO
    registrationDate: '—', // TODO
    address: 'Российская Федерация', // TODO (адрес регистрации)
    bank: {
      account: '—', // TODO расчётный счёт
      bankName: '—', // TODO банк
      bik: '—', // TODO БИК
      corrAccount: '—', // TODO корр. счёт
    },
  },

  // --- Контакты ---
  contacts: {
    email: 'hello@exocad-academy.ru', // TODO
    phone: '+7 (000) 000-00-00', // TODO
    telegram: 'https://t.me/exocad_academy', // TODO
    telegramHandle: '@exocad_academy',
    whatsapp: 'https://wa.me/70000000000', // TODO
    instagram: '', // optional
  },

  // Юридическая дата вступления политик в силу
  policyUpdatedAt: '2026-07-10',
} as const;

export type Business = typeof business;
