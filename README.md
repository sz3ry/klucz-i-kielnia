# Klucz i Kielnia (demo)

Demonstracyjna strona fikcyjnej firmy remontowej „Klucz i Kielnia” z panelem edycji treści (Sveltia CMS
logujący się przez GitHub). Strona jest publiczna, ale nieindeksowana (`noindex, nofollow`).

## Stack

- Astro 7 (strona statyczna), treści w `src/content` (Markdown/JSON)
- Sveltia CMS pod `/admin/`, logowanie przez GitHub OAuth
- jeden Cloudflare Worker (`worker/`) serwujący zasoby statyczne oraz endpointy OAuth (`/auth`, `/callback`)
- Bun, testy `bun test`, CI w GitHub Actions, Lighthouse CI

## Lokalnie

```sh
bun install
bun run dev        # serwer deweloperski
bun run test       # testy jednostkowe
bun run test:dist  # buduje dist/ i dist-indexed/ i sprawdza wynik
```

W CI build wymaga zmiennej `SITE_URL` (lokalnie: `SITE_URL=https://example.workers.dev CI=true bun run build`).

## Uruchomienie

Kroki jednorazowe, wykonywane ręcznie:

1. Cloudflare: Dashboard → API Tokens → szablon „Edit Cloudflare Workers”. Zapisz sekrety repo:
   `gh secret set CLOUDFLARE_API_TOKEN` i `gh secret set CLOUDFLARE_ACCOUNT_ID`.
2. Odczytaj subdomenę workers.dev konta i ustaw zmienną repo:
   `gh variable set SITE_URL --body https://klucz-i-kielnia.<subdomena>.workers.dev`.
3. GitHub → Settings → Developer settings → OAuth Apps → nowa aplikacja: homepage = `SITE_URL`,
   callback = `<SITE_URL>/callback`.
4. Sekrety Workera: `bunx wrangler secret put GITHUB_CLIENT_ID` oraz `bunx wrangler secret put GITHUB_CLIENT_SECRET`.
   W `wrangler.jsonc` ustaw `ALLOWED_DOMAINS` na host workers.dev (w `vars`).
5. Wdrożenie: `gh workflow run deploy.yml` (potem każdy push na `main` wdraża automatycznie).
6. Znacznik treści demo: `git tag demo-seed && git push origin demo-seed`.

Workflow `deploy.yml`: testy, potem `wrangler deploy`. Równolegle Lighthouse (performance ≥ 0.95,
pozostałe kategorie = 1): spadek wyniku oznacza commit na czerwono, ale nie wstrzymuje wdrożenia.

## Przywróć demo

Workflow „Przywróć demo” (`reset-demo.yml`, ręczne uruchomienie: Actions → Przywróć demo → Run workflow
albo `gh workflow run reset-demo.yml`) przywraca `src/content` i `src/assets` ze znacznika `demo-seed`,
commituje zmiany (`chore: reset demo content`) na `main` i wdraża stronę ponownie.

## Obrazy

Zdjęcia demo generuje `scripts/generate-images.ts` przez OpenRouter:

```sh
export OPENROUTER_API_KEY=...
bun scripts/generate-images.ts            # pomija istniejące pliki
bun scripts/generate-images.ts --force    # nadpisuje
```

## Scenariusz pokazu

Około 10 minut. Adres: https://klucz-i-kielnia.fr-luksus.workers.dev. Przed pokazem zaloguj się
do panelu (`/admin/`) w osobnej karcie i otwórz zakładkę Actions repozytorium.

1. **Szybkość (2 min).** Chrome DevTools → Lighthouse → Mobile → strona główna. Produkcja ma
   `noindex`, więc SEO pokaże uwagę o indeksowaniu. Pełne 100/100/100/100 pokaż na podglądzie
   z włączonym indeksowaniem (`PUBLIC_ALLOW_INDEXING=true bun run build && bun run preview`)
   albo w wyniku joba `lighthouse` w Actions.
2. **Jak to działa (1 min).** Strona `/jak-zbudowana-jest-ta-strona/`: stos, przepływ edycji,
   porównanie z WordPressem.
3. **Edycja w panelu (3 min).** `/admin/` → Realizacje → wybierz wpis → zmień tytuł, dodaj zdjęcie
   do galerii → Opublikuj. Albo dodaj nową realizację z polskimi znakami w tytule: slug zrobi się sam
   (`Łazienka na Bydgoskim Przedmieściu` → `/realizacje/lazienka-na-bydgoskim-przedmiesciu/`).
4. **Commit i build (1–2 min).** GitHub → Commits: commit z panelu. Actions → Deploy: testy,
   wdrożenie. Od „Opublikuj” do zmiany na stronie mija około 70 s (zmierzone: testy 30 s,
   wdrożenie 32 s). Lighthouse biegnie równolegle i nie opóźnia publikacji.
5. **Zmiana na stronie (1 min).** Odśwież wpis: nowy tytuł, zdjęcie zoptymalizowane do AVIF/WebP
   w kilku rozmiarach.
6. **Dane strukturalne (2 min).** Na stronie usługi lub FAQ: Ctrl+U → skopiuj źródło →
   [Rich Results Test](https://search.google.com/test/rich-results) → zakładka „Kod”. Wklejamy kod,
   bo produkcja ma `noindex` i Google nie pobierze adresu. Pokaż `LocalBusiness`, `Service`,
   `FAQPage`, `BreadcrumbList`. Dodatkowo `/llms.txt`, `/sitemap-index.xml` i `/robots.txt`.
7. **Formularz (opcjonalnie).** `/kontakt/`: wysłanie → „Dziękujemy”. Nic nie jest zapisywane
   ani wysyłane, to tylko pokaz obsługi formularza bez wtyczek.

## Po pokazie

1. Actions → „Przywróć demo” → Run workflow (albo `gh workflow run reset-demo.yml`). Treść
   wraca do stanu ze znacznika `demo-seed`, strona wdraża się ponownie.
2. Zmiana treści startowej (nowe zdjęcia, poprawki tekstów): zrób commit na `main`, potem
   `git tag -f demo-seed && git push -f origin demo-seed`.
