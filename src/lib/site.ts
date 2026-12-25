/** Public address. Vercel provides its own; set SITE_URL when hosting elsewhere or using another domain. */
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = process.env.SITE_URL ?? (host ? `https://${host}` : "http://localhost:3000");
