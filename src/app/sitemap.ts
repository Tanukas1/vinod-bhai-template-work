import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const routes = [
    '',
    '/graphics',
    '/videos',
    '/wedding-invitations',
    '/gallery',
    '/categories',
    '/templates',
    '/templates/graphic',
    '/templates/video',
    '/editor',
    '/video-editor',
    '/my-designs',
    '/account',
    '/login',
    '/register',
    '/about',
    '/services',
    '/packages',
    '/reels',
    '/faq',
    '/help',
    '/contact',
    '/privacy-policy',
    '/terms',
    '/refund-policy',
    '/copyright-policy',
    '/download-policy',
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: route === '' ? 1 : route.startsWith('/templates') ? 0.9 : 0.8,
  }));
}
