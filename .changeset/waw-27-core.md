---
'@wawjs/waw-core': major
---

waw 27: the CLI and every waw package move to major 27 together. No routes, config or `waw` object members change:
set this module to `27.0.0` in `config.json`.

Overrides the `ws`, `semver` and `js-yaml` versions that pm2 7.1.4 pins and that have known advisories. Projects
get them with `@wawjs/cli` 27.1.0 or later.
