export const SITE_URL_PLACEHOLDER = '__SITE_URL__';
export const DEFAULT_SITE_URL = 'http://localhost:4321';

/** Site URL for the build. Refuses the localhost default in CI so it never ships as the CMS base_url. */
export function resolveSiteUrl(env: { SITE_URL?: string; CI?: string }): string {
  if (env.SITE_URL) return env.SITE_URL;
  if (env.CI) throw new Error('SITE_URL must be set in CI: the CMS base_url would fall back to localhost.');
  return DEFAULT_SITE_URL;
}

/** Replace every placeholder in admin/config.yml; throws when none is present. */
export function injectSiteUrl(yml: string, siteUrl: string): string {
  if (!yml.includes(SITE_URL_PLACEHOLDER)) {
    throw new Error(`admin/config.yml has no ${SITE_URL_PLACEHOLDER} placeholder to replace.`);
  }
  return yml.replaceAll(SITE_URL_PLACEHOLDER, siteUrl.replace(/\/$/, ''));
}
