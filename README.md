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

TODO (zadanie 11).
