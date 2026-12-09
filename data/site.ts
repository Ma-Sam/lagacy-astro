import type { SiteConfig } from '@/interface';

export const site: SiteConfig = {
  name: 'LEGACY',
  legalName: 'LEGACY',
  url: 'https://kairo-astro.vercel.app',
  title: 'LEGACY — TRACE REMAINS',
  description:
    'LEGACY reads your metrics, tickets and calls, then tells your team what changed, why it matters and who should act.',
  email: 'hello@kairo.app',
  careersEmail: 'careers@kairo.app',
  cta: {
    primary: { label: 'Start free', href: '/pricing#sales' },
    secondary: { label: 'Book a demo', href: '/pricing?intent=demo#sales' },
  },
  socials: [
    { label: 'X', href: 'https://x.com', icon: 'x' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com', icon: 'linkedin' },
    { label: 'GitHub', href: 'https://github.com', icon: 'github' },
  ],
};
