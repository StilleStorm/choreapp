---
paths:
  - "apps/mobile/**"
---
# Aplikacja mobilna (SvelteKit, Svelte 5, Capacitor 8)

- Docelowy WebView to Chrome 88. Vite przepisze składnię, ale nie API ani CSS, więc nowsze rzeczy (`color-mix`, `structuredClone`, `Array.at`, `findLast`, `:has`, `dvh` bez zapasu w `vh`) psują ekran na starszych telefonach. Sprawdza to `scripts/sprawdz.sh`.
- Każdy tekst widoczny dla użytkownika idzie przez klucz i18n i `/teksty`, bo aplikacja ma 18 języków. Teksty dla dziecka po japońsku mają bliźniaka `kana`.
- Daty formatuj przez `src/lib/format.ts` (Intl, strefa rodziny), nie ręcznie, bo kolejność i odmiana zależą od języka.
- Słabe telefony to realni użytkownicy. Rysowanie i notesik mierz z dławieniem CPU ×4. Pierwsza klatka gestu ma mieścić się w ~50 ms.
