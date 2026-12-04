/**
 * Fictional contact data used by Header and Footer until Task 8 switches them to getCompany()
 * (content-driven). Keep every hardcoded company fact here, nowhere else.
 */
export const companyFallback = {
  name: 'Klucz i Kielnia',
  tagline: 'remonty i instalacje',
  street: 'ul. Przykładowa 12',
  postalCode: '87-100',
  city: 'Toruń',
  phone: '+48 56 000 00 00',
  phoneHref: 'tel:+48560000000',
  email: 'kontakt@klucz-i-kielnia.example',
  nip: '000-000-00-00',
  area: 'Toruń i okolice do 40 km',
  since: 2009,
} as const;
