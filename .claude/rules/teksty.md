---
paths:
  - "docs/i18n/**"
  - "packages/i18n/**"
  - "docs/play/release-notes/**"
---
# Teksty

Zmiany tekstów idą przez skill `/teksty` (tłumacz, recenzenci na ślepo, recenzent znaczenia, arbiter przy sporach). Ręczna poprawka jednego języka omija recenzję i rozjeżdża terminologię z `glossary.json`. Po scaleniu: `pnpm --filter @choreapp/i18n build`. Wietnamski w NFC. Pliki „na ślepo” bez polskiego.
