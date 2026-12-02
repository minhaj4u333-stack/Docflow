import type { MetadataRoute } from 'next';
export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://docflow.example';
  return ['', '/about', '/contact', '/privacy', '/terms', '/login', '/signup', '/dashboard', '/clients', '/requests', '/templates', '/schedules', '/documents', '/reminders', '/communications', '/analytics', '/notifications', '/settings'].map((path) => ({ url: `${base}${path}`, lastModified: new Date(), changeFrequency: path === '' ? 'weekly' : 'monthly', priority: path === '' ? 1 : 0.6 }));
}
