export function secretIsSet(value) {
  return typeof value === 'string' && /^[0-9a-f]{48,}$/i.test(value);
}
export function siteOrigins(env = process.env) {
  const values = [env.SITE_URL, env.VERCEL_URL && 'https://' + env.VERCEL_URL, env.VERCEL_PROJECT_PRODUCTION_URL && 'https://' + env.VERCEL_PROJECT_PRODUCTION_URL];
  return values.filter(Boolean).map(value => new URL(value).origin);
}
