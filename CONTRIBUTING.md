# Contributing

1. Branch from `master`: `feat/<topic>`, `fix/<topic>`, `docs/<topic>` or `chore/<topic>`.
2. `npm ci`, make the change, then `npm run verify` (package rules, lint, formatting, tests).
3. Add a changeset for every package whose published files change:

    ```powershell
    npx changeset
    ```

    Choose `patch` for a fix or a dependency update and `minor` for a feature. Write one or two sentences for the
    developers of API projects: what they get and what they need to do. `npx changeset --empty` when nothing is
    released.

4. Push and open a pull request. CI must pass; Codex reviews it and a developer merges.

Dependabot pull requests get their changeset from the Dependabot changeset workflow, which commits a `patch`
changeset to the branch when a package's `dependencies` change. Edit its text if the update needs a note.

Rules for the packages and releases are in [AGENTS.md](AGENTS.md).
