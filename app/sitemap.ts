import type { MetadataRoute } from 'next';
import { publicListingIds } from '@/lib/data';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL; const b = host ? `https://${host}` : 'http://localhost:3000';
  return [...['', '/register', '/wanted', '/notices'].map((p) => ({ url: b + p })), ...(await publicListingIds()).map((l) => ({ url: `${b}/listing/${l.id}`, lastModified: l.updated_at }))];
}
