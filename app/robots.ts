import type { MetadataRoute } from 'next';
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/dashboard', '/clients', '/requests', '/templates', '/schedules', '/documents', '/reminders', '/communications', '/analytics', '/notifications', '/settings'] }], sitemap: 'https://docflow.example/sitemap.xml' };
}
