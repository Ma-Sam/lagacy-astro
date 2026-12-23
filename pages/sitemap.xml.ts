import type { APIRoute } from 'astro';
import { hasArchive } from '@/data/legacy';
import { languages, routePath, routes } from '@/data/site';

export const GET: APIRoute = ({ site }) => {
  const links = routes
    .filter((page) => page !== 'archive' || hasArchive)
    .flatMap((page) =>
      languages.map(
        (lang) =>
          '<url><loc>' +
          new URL(routePath(lang, page), site) +
          '</loc>' +
          languages
            .map(
              (alternate) =>
                '<xhtml:link rel="alternate" hreflang="' +
                alternate +
                '" href="' +
                new URL(routePath(alternate, page), site) +
                '"/>',
            )
            .join('') +
          '</url>',
      ),
    );
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' +
      links.join('') +
      '</urlset>',
    {
      headers: { 'Content-Type': 'application/xml; charset=utf-8' },
    },
  );
};
