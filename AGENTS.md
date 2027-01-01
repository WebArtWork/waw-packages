# waw-packages: agent guide

The generic modules of **waw**, the reference stack of API ITKP, published to npm as `@wawjs/waw-<name>`. The
family rules are `api/AGENTS.md` in the frameworks workspace (the REST contract, security, data); this file adds
what is specific to this repository. The CLI (`@wawjs/cli`) lives in its own repository, `WebArtWork/waw`.

## Packages

| Folder                | npm                     | What it does                                                                                |
| --------------------- | ----------------------- | ------------------------------------------------------------------------------------------- |
| `packages/core`       | `@wawjs/waw-core`       | CLI commands (new, add, sync, start, stop, ai) and runtime helpers (`waw.wait`, `waw.http`) |
| `packages/sem`        | `@wawjs/waw-sem`        | Server engine: Express, Mongoose, sessions, Socket.IO, generated CRUD                       |
| `packages/cloudflare` | `@wawjs/waw-cloudflare` | Cloudflare R2 uploads and signed URLs                                                       |
| `packages/form`       | `@wawjs/waw-form`       | Forms and form components                                                                   |
| `packages/translate`  | `@wawjs/waw-translate`  | Translations, phrases and languages                                                         |
| `packages/telegram`   | `@wawjs/waw-telegram`   | Telegram contact messages and channels (grammY)                                             |

Only modules that every project can use as they are belong here. A module that each project changes, such as
`user`, stays a local module in the project (`server/user`), and the constructor `CrackerakiUA/waw-default`
carries its starting version.

## How a project uses them

`config.json` names each module with an exact version, and the CLI installs `@wawjs/waw-<name>` at that version
in its own folder (`node_modules/.waw/<name>`):

```json
{ "modules": { "core": "27.0.0", "sem": "27.0.0" } }
```

No `^`, `~`, `*` or `latest`: two deploys of the same commit run the same code.

## Package rules

`npm run check` enforces them in CI (`scripts/check-packages.mjs`).

- Every package folder has `package.json`, `module.json`, `README.md` (people), `AI_INSTRUCTIONS.md` (agents;
  `waw ai` prints it), `BREAKING.md`, `LICENSE` and, after its first release, `CHANGELOG.md` (written by
  Changesets).
- `package.json`: name `@wawjs/waw-<folder>`, version `27.x.y`, MIT, `engines.node` `>=24`, `files`,
  `repository.directory`, `publishConfig.access: public`.
- **Exact versions only**, everywhere: `dependencies` of packages and `devDependencies` of the root. `.npmrc`
  has `save-exact=true`. A package's npm dependencies are in its `package.json`, never in `module.json`, so npm
  installs them with the package. No `peerDependencies`: each module is installed in its own folder.
- A dependency that holds back a safe version of its own dependency is fixed with `overrides`: in the
  package's `package.json`, where `@wawjs/cli` 27.1.0 or later applies it in projects, and repeated in the root
  `package.json`, where CI installs and audits it. Remove it once the dependency ships the fix.
- `module.json` holds only waw metadata: `name`, `before`/`after`, `crud`. No `repo`: `waw sync` would replace
  the installed package with a git checkout.
- A package never requires another package by path. It talks to other modules through the shared `waw`
  object (`waw.Company`, `waw.base64ToUrl`) and checks that they exist.
- Code follows `api/AGENTS.md`. Existing modules move to its REST contract one at a time (its section 11);
  until then, keep the current routes working.

## Versions

- The major is the waw major, 27, the same for every package and the CLI. Features are `minor`, fixes and
  dependency updates are `patch`; a change to only `README.md` or `AI_INSTRUCTIONS.md` is a `patch`.
- A breaking change (the move to `/api/v1` resource routes and problem-details errors) waits for 28, released for
  every package together, with a `BREAKING.md` section each.

## Releases from pull requests

- Branch from `master`, commit, open a pull request with a changeset (`npx changeset`) for every package whose
  published files change. CI checks the changeset, the package rules, lint, formatting, tests, the audit and that
  every package packs.
- Codex reviews the pull request; a developer approves and merges. Agents never merge.
- After the merge the Release workflow opens "chore(release): publish". Merging it publishes the changed packages
  with npm trusted publishing (OIDC, provenance, no token), tags `@wawjs/waw-<name>@<version>` and creates a
  GitHub release. Merge it before the next feature pull request.
- Agents never publish or tag by hand. A new package is published once by the owner, who then sets its trusted
  publisher: `npx -y npm@latest trust github @wawjs/waw-<name> --repository WebArtWork/waw-packages --file release.yml --allow-publish`.
- Dependabot opens one grouped pull request a week for npm and one a month for GitHub Actions. The Dependabot changeset
  workflow adds a `patch` changeset to the branch of one that changes a package's `dependencies`; check that a
  major update (pm2 6 to 7) still works before merging it.

## Commands

```powershell
npm ci
npm run verify
```

`verify` runs `check`, `lint`, `format:check` and `test`. `npm run format` fixes formatting.

`npm run test:integration` starts a waw project with the real CLI runtime (`@wawjs/cli`, a dev dependency), a copy of
every package as a local module and a MongoDB database, then calls its routes (`test/integration`). It needs
MongoDB (`WAW_TEST_MONGO`, default `mongodb://127.0.0.1:27017`) and skips without it, except in CI, where a MongoDB
service runs it on every pull request. The test project signs users in with the header `x-test-user` (`admin` or
`user`, `test/integration/fixture/testauth`), a test-only module that is never published. A change to a route or a
role check gets a test there.

## Writing and commits

- Plain, short sentences; no em dash anywhere. Conventional commits (`feat:`, `fix:`, `docs:`, `chore:`), scoped
  by package (`fix(sem): ...`).
- Never commit secrets (`server.json`, `.env`, keys). Module docs name config keys, never their values.
