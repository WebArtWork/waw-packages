---
'@wawjs/waw-sem': patch
---

Dependencies are declared in `package.json`, so npm installs them with the package instead of waw installing
them at start. `mongoose` 9.13.6 fixes a critical advisory in the MongoDB driver. Published from the new
`waw-packages` repository.
