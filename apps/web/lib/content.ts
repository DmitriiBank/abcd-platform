import course from '@/content/course.ru.json';

export type MetaItem = { label: string; value: string };
export type Module = {
  id: string;
  name: string;
  meta: string;
  price: number;
  tagline: string;
  topics: string[];
  result: string;
};
export type Bundle = {
  id: string;
  name: string;
  meta: string;
  description: string;
  oldPrice: number;
  price: number;
  savings: number;
};
export type AddOn = { service: string; price: number };
export type WhyItem = { title: string; text: string };

export type CourseContent = typeof course;

export const content: CourseContent = course;

const priceFormatter = new Intl.NumberFormat(course.locale, {
  style: 'currency',
  currency: course.currency,
  maximumFractionDigits: 0,
});

/** Format a whole-ruble amount as e.g. "55 000 ₽". */
export function formatPrice(amount: number): string {
  // Intl renders "RUB" as "₽" for ru-RU and drops the fraction.
  return priceFormatter.format(amount);
}
