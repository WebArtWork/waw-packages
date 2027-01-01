# @wawjs/waw-core

## 27.0.0

### Major Changes

- [#16](https://github.com/WebArtWork/waw-packages/pull/16) [`53bad89`](https://github.com/WebArtWork/waw-packages/commit/53bad89ce1ff25ba82cddb23efbd0fdecc480290) Thanks [@CrackerakiUA](https://github.com/CrackerakiUA)! - waw 27: the CLI and every waw package move to major 27 together. No routes, config or `waw` object members change:
  set this module to `27.0.0` in `config.json`.
  
  Overrides the `ws`, `semver` and `js-yaml` versions that pm2 7.1.4 pins and that have known advisories. Projects
  get them with `@wawjs/cli` 27.1.0 or later.

## 26.0.3

### Patch Changes

- [#1](https://github.com/WebArtWork/waw-packages/pull/1) [`420e8ca`](https://github.com/WebArtWork/waw-packages/commit/420e8caad7db8ce2276fb56982ad7546676c0721) Thanks [@CrackerakiUA](https://github.com/CrackerakiUA)! - `pm2` is declared in `package.json`, so npm installs it with the package. `waw add` no longer fails with
  `git is not defined` when core's module template is used. Published from the new `waw-packages` repository.

- [#11](https://github.com/WebArtWork/waw-packages/pull/11) [`f987121`](https://github.com/WebArtWork/waw-packages/commit/f98712156b9dd546445e276ae0c9c438264690fe) Thanks [@CrackerakiUA](https://github.com/CrackerakiUA)! - Dependency updates: `pm2` 7.1.4 (fixes high advisories in pm2 6; `waw start`, `restart` and `stop` checked),
  `express` 5.3.0, `marked` 18.4.2, `grammy` 1.48.0 and `@aws-sdk/client-s3` and
  `@aws-sdk/s3-request-presigner` 3.1191.0.
