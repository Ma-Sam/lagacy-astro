export const site = {
  name: 'LEGACY',
  signature: 'TRACE REMAINS',
  logo: 'images/brand/legacy-primary.webp',
  lockup: 'images/brand/legacy-trace-remains.webp',
  preview: 'images/brand/social.webp',
  instagram: 'https://instagram.com/legacy.sy',
  whatsapp: 'https://wa.me/963994141235',
  email: 'legacy.sy@gmail.com',
  introDuration: 5,
} as const;

export const languages = ['en', 'ar'] as const;
export type Language = (typeof languages)[number];
export const routes = ['home', 'campaign', 'archive', 'about', 'contact'] as const;
export type Route = (typeof routes)[number];

export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;
export const routePath = (lang: Language, page: Route) =>
  asset((lang === 'ar' ? 'ar/' : '') + (page === 'home' ? '' : page + '/'));
