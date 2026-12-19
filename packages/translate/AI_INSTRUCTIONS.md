# waw-translate: AI agent guide

**Purpose:** translations for App ITKP front ends: `Translate` (a translated text of a phrase in a language), `Translatephrase` (a source phrase) and `Translatelanguage` (a language), stored in MongoDB.

- CRUD from `module.json` through waw-sem: `/api/translate/*`, `/api/translatephrase/*`, `/api/translatelanguage/*`.
- Reads (`get`, `fetch`) are public. Create, update and delete need the `admin` role.
- Create refuses an empty `text`, a phrase whose text exists, and a second translation for the same phrase and language. The same text may exist in several languages.
- The routes of the old `WebArtWork/waw-translate` repository (`/api/translate/set`, `/api/translate/get/:appId`, `/api/word/*`) are not part of this package; no App ITKP package calls them.
