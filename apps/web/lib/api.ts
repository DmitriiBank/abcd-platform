import { content, type CourseContent } from '@/lib/content';

export { formatPrice } from '@/lib/content';

const API_BASE = process.env.API_URL ?? 'http://localhost:3000';
const COURSE_SLUG = process.env.COURSE_SLUG ?? 'exocad-digital-modeling';

// --- Backend response shapes (GET /api/courses/:slug) ---

type ApiModule = {
  id: string;
  name: string;
  meta: string | null;
  price: number;
  oldPrice: number | null;
  tagline: string | null;
  topics: string[] | null;
  result: string | null;
};
type ApiPackage = {
  id: string;
  name: string;
  meta: string | null;
  description: string | null;
  price: number;
  oldPrice: number | null;
  savings: number | null;
  isFeatured: boolean;
  badge: string | null;
  note: string | null;
};
type ApiAddOn = { id: string; title: string; price: number };
type ApiCourse = {
  title: string;
  description: string;
  audience: { who: string; what: string }[] | null;
  outcomes: string[] | null;
  includes: string[] | null;
  requirements: string[] | null;
  paymentTerms: string[] | null;
  modules: ApiModule[];
  packages: ApiPackage[];
  addOns: ApiAddOn[];
};

type Envelope<T> = { status: string; data: T };

// Prices are stored in minor units (kopecks); the UI works in whole rubles.
const toMajor = (minor: number) => Math.round(minor / 100);

async function fetchCourse(slug: string): Promise<ApiCourse | null> {
  try {
    const res = await fetch(`${API_BASE}/api/courses/${slug}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    const body = (await res.json()) as Envelope<ApiCourse>;
    return body.data ?? null;
  } catch {
    // API unreachable at build/request time — fall back to bundled content.
    return null;
  }
}

/** Merge live catalog data over the static presentation layer. */
function mapToContent(api: ApiCourse): CourseContent {
  const featured = api.packages.find((p) => p.isFeatured);
  const bundles = api.packages.filter((p) => !p.isFeatured);

  return {
    ...content,
    hero: {
      ...content.hero,
      title: api.title,
      description: api.description,
      levels: api.modules.length
        ? api.modules.map((m) => m.name)
        : content.hero.levels,
    },
    audience: {
      ...content.audience,
      items: api.audience?.length ? api.audience : content.audience.items,
    },
    outcomes: {
      ...content.outcomes,
      items: api.outcomes?.length ? api.outcomes : content.outcomes.items,
    },
    modules: {
      ...content.modules,
      items: api.modules.length
        ? api.modules.map((m) => ({
            id: m.id,
            name: m.name,
            meta: m.meta ?? '',
            price: toMajor(m.price),
            tagline: m.tagline ?? '',
            topics: m.topics ?? [],
            result: m.result ?? '',
          }))
        : content.modules.items,
    },
    featured: featured
      ? {
          ...content.featured,
          title: featured.name,
          meta: featured.meta ?? content.featured.meta,
          badge: featured.badge ?? content.featured.badge,
          note: featured.note ?? content.featured.note,
          price: toMajor(featured.price),
          oldPrice: toMajor(featured.oldPrice ?? featured.price),
          savings: toMajor(featured.savings ?? 0),
        }
      : content.featured,
    bundles: {
      ...content.bundles,
      items: bundles.length
        ? bundles.map((b) => ({
            id: b.id,
            name: b.name,
            meta: b.meta ?? '',
            description: b.description ?? '',
            oldPrice: toMajor(b.oldPrice ?? b.price),
            price: toMajor(b.price),
            savings: toMajor(b.savings ?? 0),
          }))
        : content.bundles.items,
    },
    includes: {
      ...content.includes,
      items: api.includes?.length ? api.includes : content.includes.items,
    },
    requirements: {
      ...content.requirements,
      items: api.requirements?.length
        ? api.requirements
        : content.requirements.items,
    },
    addOns: {
      ...content.addOns,
      items: api.addOns.length
        ? api.addOns.map((a) => ({
            service: a.title,
            price: toMajor(a.price),
          }))
        : content.addOns.items,
    },
    paymentTerms: {
      ...content.paymentTerms,
      items: api.paymentTerms?.length
        ? api.paymentTerms
        : content.paymentTerms.items,
    },
  };
}

/**
 * Returns the landing content, sourced from the API when available and
 * gracefully falling back to the bundled static content otherwise.
 */
export async function getCourseContent(): Promise<{
  content: CourseContent;
  source: 'api' | 'static';
}> {
  const api = await fetchCourse(COURSE_SLUG);
  return api
    ? { content: mapToContent(api), source: 'api' }
    : { content, source: 'static' };
}
