/** Title and description for <head>: CMS `seo` overrides, otherwise the page title and lead. */
export function pageMeta(page: { title: string; lead: string; seo?: { title?: string; description?: string } }) {
  return { title: page.seo?.title || page.title, description: page.seo?.description || page.lead };
}
