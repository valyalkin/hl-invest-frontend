import type { MetadataRoute } from 'next';
import { connection } from 'next/server';

/**
 * Only the landing page is public (FR-008). Rendered per request so the sitemap URL uses the runtime
 * APP_BASE_URL, not whatever was set when the image was built.
 */
export default async function robots(): Promise<MetadataRoute.Robots> {
  await connection();
  const baseUrl = process.env.APP_BASE_URL ?? 'http://localhost:3000';
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/home',
          '/companies',
          '/data-status',
          '/metrics',
          '/settings',
          '/auth/',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
