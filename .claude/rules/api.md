---
paths:
  - "apps/api/**"
  - "packages/shared/**"
---
# API (Cloudflare Worker, Hono, D1)

- Stare wersje aplikacji zostają na telefonach tygodniami. Nowe pola w odpowiedziach są opcjonalne, a stare zachowanie zostaje, bo serwer wdraża się przed aplikacją.
- Migracje w `apps/api/migrations/` tylko dodają (tabele, kolumny z wartością domyślną). Dane rodzin nie mogą zginąć. Na produkcji przed migracją zawsze bookmark D1 (`/wydanie`).
- Miarą jest darmowy plan Workers: 10 ms CPU na żądanie, jeden cron. Ciężkie rzeczy rozkładaj albo przenoś na telefon.
- Zmiany sprawdzaj najpierw na stagingu (`pnpm run deploy:staging`, `db:migrate:staging`), z aplikacją testową na Złomku.
