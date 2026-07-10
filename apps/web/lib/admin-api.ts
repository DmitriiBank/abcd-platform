'use client';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';
const TOKEN_KEY = 'abcd_admin_token';

export class AdminApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export const tokenStore = {
  get: () =>
    typeof window === 'undefined' ? null : localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

async function request<T>(
  path: string,
  opts: { method?: string; body?: unknown; auth?: boolean } = {},
): Promise<T> {
  const { method = 'GET', body, auth = true } = opts;
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth) {
    const t = tokenStore.get();
    if (t) headers['Authorization'] = `Bearer ${t}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401) {
    tokenStore.clear();
  }
  if (res.status === 204) return undefined as T;

  const json = (await res.json().catch(() => null)) as
    | { status: string; data?: T; message?: string }
    | null;

  if (!res.ok) {
    throw new AdminApiError(res.status, json?.message ?? `Ошибка ${res.status}`);
  }
  return (json?.data ?? json) as T;
}

// Money: backend stores minor units (kopecks); the UI edits whole rubles.
export const toMinor = (rub: number) => Math.round(rub * 100);
export const toMajor = (minor: number | null | undefined) =>
  minor == null ? 0 : Math.round(minor / 100);

// --- Auth ---
export async function login(email: string, password: string): Promise<void> {
  const data = await request<{ accessToken: string }>('/api/auth/login', {
    method: 'POST',
    body: { email, password },
    auth: false,
  });
  tokenStore.set(data.accessToken);
}

// --- Types ---
export type AdminCourseRow = {
  id: string;
  title: string;
  slug: string;
  price: number;
  currency: string;
  isPublished: boolean;
  isFree: boolean;
  updatedAt: string;
  _count: { modules: number; packages: number; addOns: number };
};

export type AdminModule = {
  id: string;
  name: string;
  slug: string;
  order: number;
  price: number;
  oldPrice: number | null;
  meta: string | null;
  tagline: string | null;
  topics: string[] | null;
  result: string | null;
};
export type AdminPackage = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  meta: string | null;
  price: number;
  oldPrice: number | null;
  savings: number | null;
  isFeatured: boolean;
  badge: string | null;
  note: string | null;
  moduleSlugs: string[] | null;
  order: number;
};
export type AdminAddOn = { id: string; title: string; price: number; order: number };

export type AdminCourse = AdminCourseRow & {
  subtitle: string | null;
  shortDescription: string | null;
  description: string;
  category: string | null;
  format: string;
  level: string;
  oldPrice: number | null;
  modules: AdminModule[];
  packages: AdminPackage[];
  addOns: AdminAddOn[];
};

export type Lead = {
  id: string;
  name: string;
  contact: string;
  message: string | null;
  source: string;
  status: 'NEW' | 'IN_PROGRESS' | 'WON' | 'LOST';
  createdAt: string;
};

// --- Courses ---
export const listCourses = () => request<AdminCourseRow[]>('/api/admin/courses');
export const getCourse = (id: string) =>
  request<AdminCourse>(`/api/admin/courses/${id}`);
export const createCourse = (body: unknown) =>
  request<{ id: string }>('/api/courses', { method: 'POST', body });
export const updateCourse = (id: string, body: unknown) =>
  request(`/api/courses/${id}`, { method: 'PATCH', body });
export const deleteCourse = (id: string) =>
  request(`/api/courses/${id}`, { method: 'DELETE' });

// --- Modules ---
export const createModule = (courseId: string, body: unknown) =>
  request(`/api/admin/courses/${courseId}/modules`, { method: 'POST', body });
export const updateModule = (id: string, body: unknown) =>
  request(`/api/admin/modules/${id}`, { method: 'PATCH', body });
export const deleteModule = (id: string) =>
  request(`/api/admin/modules/${id}`, { method: 'DELETE' });

// --- Packages ---
export const createPackage = (courseId: string, body: unknown) =>
  request(`/api/admin/courses/${courseId}/packages`, { method: 'POST', body });
export const updatePackage = (id: string, body: unknown) =>
  request(`/api/admin/packages/${id}`, { method: 'PATCH', body });
export const deletePackage = (id: string) =>
  request(`/api/admin/packages/${id}`, { method: 'DELETE' });

// --- Add-ons ---
export const createAddOn = (courseId: string, body: unknown) =>
  request(`/api/admin/courses/${courseId}/addons`, { method: 'POST', body });
export const updateAddOn = (id: string, body: unknown) =>
  request(`/api/admin/addons/${id}`, { method: 'PATCH', body });
export const deleteAddOn = (id: string) =>
  request(`/api/admin/addons/${id}`, { method: 'DELETE' });

// --- Leads ---
export const listLeads = () => request<Lead[]>('/api/leads');
export const updateLeadStatus = (id: string, status: Lead['status']) =>
  request(`/api/leads/${id}/status`, { method: 'PATCH', body: { status } });
