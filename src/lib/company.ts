import { getEntry } from 'astro:content';
import type { Firma } from '../content/schemas';

/** Company singleton from src/content/ustawienia/firma.yml (edited in the CMS). */
export async function getCompany(): Promise<Firma> {
  const entry = await getEntry('ustawienia', 'firma');
  if (!entry) throw new Error('Missing src/content/ustawienia/firma.yml');
  return entry.data;
}
