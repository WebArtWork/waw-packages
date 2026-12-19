# waw-translate: AI agent guide

**Purpose:** translations for App ITKP front ends: `Translate` (a translated text), `Translatephrase` (a source phrase) and `Translatelanguage` (a language), stored in MongoDB.

- CRUD from `module.json` through waw-sem: `/api/translate/*`, `/api/translatephrase/*`, `/api/translatelanguage/*`. Create refuses an empty or duplicate `text`.
- Known issue, fix first: update and delete use `waw.next`, so anyone can change or delete translations. They must require the `admin` role (API ITKP rule 5, deny by default).
