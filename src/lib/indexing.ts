/** Production builds are noindex unless PUBLIC_ALLOW_INDEXING=true (fictional company must not rank). */
export function isIndexingAllowed(): boolean {
  return import.meta.env.PUBLIC_ALLOW_INDEXING === 'true';
}
