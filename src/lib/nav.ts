/** Main navigation, shared by Header and Footer. */
export const mainNav = [
  { href: '/uslugi/', label: 'Usługi' },
  { href: '/realizacje/', label: 'Realizacje' },
  { href: '/cennik/', label: 'Cennik' },
  { href: '/opinie/', label: 'Opinie' },
  { href: '/poradnik/', label: 'Poradnik' },
  { href: '/kontakt/', label: 'Kontakt' },
] as const;

/** Extra links shown only in the footer. */
export const footerNav = [
  { href: '/faq/', label: 'Najczęstsze pytania' },
  { href: '/jak-zbudowana-jest-ta-strona/', label: 'Jak zbudowana jest ta strona' },
] as const;
