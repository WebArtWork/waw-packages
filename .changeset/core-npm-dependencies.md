---
'@wawjs/waw-core': patch
---

`pm2` is declared in `package.json`, so npm installs it with the package. `waw add` no longer fails with
`git is not defined` when core's module template is used. Published from the new `waw-packages` repository.
