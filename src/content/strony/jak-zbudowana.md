---
title: Jak zbudowana jest ta strona
lead: Ta strona nie stoi na WordPressie. To gotowe pliki HTML, zbudowane z treści trzymanej w repozytorium na GitHubie i edytowanej w prostym panelu. Opisujemy, jak to działa, co zyskujesz i czego ten model nie daje.
seo:
  title: Jak zbudowana jest ta strona — Astro zamiast WordPressa
  description: Strona statyczna w Astro z panelem Sveltia CMS, GitHubem i Cloudflare Workers. Jak przebiega edycja i uczciwe porównanie z WordPressem, łącznie z wadami.
---

Klucz i Kielnia to firma fikcyjna. Strona pokazuje, jak może działać witryna lokalnej firmy bez WordPressa: z panelem do edycji treści, ale bez serwera z bazą danych, wtyczek i aktualizacji co tydzień.

## Z czego się składa

- **Astro.** Narzędzie, które z plików z treścią i szablonów buduje gotowe strony HTML. Odwiedzający dostaje gotowy plik, nikt go nie składa na serwerze w chwili wejścia.
- **Sveltia CMS.** Panel pod adresem `/admin`, w którym edytuje się usługi, realizacje, opinie, FAQ, cennik i dane firmy. Wygląda jak formularz: pola, listy, przycisk „Zapisz”. Pod spodem zapisuje zwykłe pliki tekstowe.
- **GitHub.** Repozytorium, w którym leżą wszystkie treści, zdjęcia i kod strony. Każda zmiana jest zapisana z datą i autorem, więc da się wrócić do dowolnej wcześniejszej wersji.
- **GitHub Actions.** Automat, który po każdej zmianie buduje stronę od nowa i sprawdza, czy wszystko się zgadza (na przykład czy opinia nie przekracza 800 znaków, a każde zdjęcie istnieje).
- **Cloudflare Workers.** Serwuje gotowe pliki z serwerów Cloudflare blisko odwiedzającego. Obsługuje też formularz kontaktowy i logowanie do panelu.

## Jak przebiega zmiana treści

1. Właściciel loguje się do panelu `/admin` kontem GitHub.
2. Zmienia na przykład cenę w cenniku albo dodaje nową realizację ze zdjęciami i klika „Zapisz”.
3. Panel zapisuje zmianę w repozytorium jako commit, czyli wpis w historii zmian.
4. GitHub Actions buduje stronę i wysyła ją do Cloudflare.
5. Po **około minucie** nowa wersja jest widoczna dla wszystkich.

Jeśli zmiana psuje stronę, na przykład brakuje wymaganego zdjęcia, budowanie się zatrzymuje, a w internecie zostaje poprzednia, działająca wersja.

## Porównanie z WordPressem

| | Ta strona | Typowy WordPress |
| --- | --- | --- |
| **Aktualizacje** | Brak rdzenia i wtyczek do aktualizowania. Zależności aktualizuje się raz na kilka miesięcy, w repozytorium, z testami. | Rdzeń, motyw i wtyczki wymagają aktualizacji co kilka tygodni. Aktualizacja wtyczki potrafi zepsuć stronę. |
| **Wtyczki** | Nie ma. Formularz, SEO i mapa witryny są częścią kodu strony. | Zwykle 10–30 wtyczek, każda od innego autora, część płatna w abonamencie. |
| **Hosting** | Darmowy plan Cloudflare wystarcza dla strony lokalnej firmy. Nie ma serwera, bazy danych ani PHP. | Hosting z PHP i MySQL, zwykle 150–600 zł rocznie, plus kopie zapasowe. |
| **Bezpieczeństwo** | Publiczna strona to statyczne pliki, bez bazy danych i bez PHP. Panel `/admin` loguje przez GitHub, z weryfikacją dwuetapową. Powierzchnia ataku jest dużo mniejsza niż w WordPressie, ale nie zerowa. | WordPress jest najczęściej atakowanym systemem stron. Wymaga aktualizacji, silnych haseł i często wtyczki zabezpieczającej. |
| **Szybkość** | Gotowe pliki HTML, zdjęcia skompresowane przy budowaniu. Strona ładuje się zwykle w ułamku sekundy na dobrym łączu. | Zależy od hostingu, motywu i wtyczek. Często wymaga wtyczki do cache. |
| **Koszt utrzymania** | Domena (ok. 50–100 zł rocznie). Hosting i panel za 0 zł na darmowych planach, w ich limitach, które dostawcy mogą zmienić. Ktoś nadal musi dbać o repozytorium i aktualizacje zależności, czyli czas albo opłata dla programisty. | Domena, hosting, płatne wtyczki i motyw, czas lub abonament na aktualizacje. |
| **Historia zmian** | Każda zmiana zapisana z datą i autorem. Można przywrócić dowolną wcześniejszą wersję. | Rewizje wpisów są, ale zmiany ustawień i wtyczek nie mają historii. |

## Czego ten model nie daje

Mówimy to wprost, bo dla części firm te wady przesądzają sprawę:

- **Nie ma edycji kliknięciem na stronie.** Tekstu nie poprawia się, klikając w niego na stronie. Edycja odbywa się w panelu z polami formularza, a podgląd widać obok.
- **Osoba edytująca potrzebuje konta GitHub.** Zakłada się je raz, za darmo, w 5 minut, ale bez niego nie da się zalogować do panelu.
- **Zmiany pojawiają się po około minucie, a nie od razu.** Strona musi się zbudować od nowa. Przy poprawianiu literówki to nie przeszkadza, przy relacji na żywo już tak.
- **Nie ma sklepu ani rezerwacji z półki.** WordPress ma gotowe wtyczki do sklepu czy kalendarza wizyt. Tutaj każdą taką funkcję trzeba dopisać albo podpiąć zewnętrzną usługę.
- **Zmiana wyglądu wymaga programisty.** Treści edytuje się w panelu, ale nowy układ sekcji czy nowy typ strony to praca w kodzie. W WordPressie część takich zmian zrobisz sam w edytorze bloków.

## Dla kogo to ma sens

Dla firmy, która ma kilka–kilkanaście podstron, zmienia treści raz w tygodniu lub rzadziej i nie chce płacić za utrzymanie i aktualizacje. Jeśli codziennie publikujesz kilka wpisów albo potrzebujesz sklepu, WordPress lub gotowa platforma sklepowa będzie prostsza.
