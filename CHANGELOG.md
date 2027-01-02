# Changelog

## [Unreleased]

## [0.2.4] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.2.3] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.2.2] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.1] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.0] - 2026-12-18

### Fixed

- ForgeLens line ranges: lens results now use the host contract's `{ start, end }`
  `ForgeLineRange` fields (1-based, inclusive). The previous `{ startLine, endLine }`
  fields were ignored by DSH, so every hunk of a kept file was folded instead of
  only the hunks the lens was not about. Lens versions are bumped to `2` so cached
  results with the old shape are dropped.

### Changed

- Release (2026-12-19): first npm publication of `dsh-review-lenses@0.2.0`
  (manual maintainer npm token; no npm provenance). npm is now the primary
  documented install channel.
- Docs (2026-12-19): add security / permissions / telemetry notes, the Trust
  Suite cross-links, and the non-affiliation disclaimer; update the npm status,
  compatibility evidence and supported-version note in `SECURITY.md`. No code/API
  change.
- Compatibility: reviewed the ForgeLens host contract against the local DeepSeek
  Harness `0.3.0-rc.3` source checkout and the published `0.3.0-rc.4` package;
  the declared `engines.dsh` range remains `>=0.2.3-0 <0.4.0-0`. Verification is
  source-level plus unit tests, with no installed-host end-to-end run.
- Release workflow: tag pushes now always run the tests and create a GitHub
  Release. npm publishing stays OIDC-based and runs only when the package already
  exists on npm; otherwise it emits a warning and skips, because the package is
  still unpublished (404) and its first publish must be bootstrapped. The
  `workflow_dispatch` trigger remains available.
- Docs: make the install instructions executable — both the status note and the Install section now pass `--profile` and use the GitHub/local-path channel because the npm package is not published. No code/API change.

## [0.1.6] - 2026-12-13

### Changed

- Images: add a **real DSH Web UI screenshot** of the installed plugin — the Plugins → Installed detail page captured from an isolated `DSH_HOME` (`dsh plugin --profile web add`, then `dsh web`), showing the name, version and the `1 total · 1 running` component status. The README links `docs/assets/dsh-review-lenses-plugins-card-2026-12-13.png`; the generated `docs/preview.svg` stays as a schematic preview. `capture.json` and `screenshots.json` record the real capture (command, selectors, assertions, SHA-256). No code/API change.

## [0.1.5] - 2026-12-13

### Changed

- Docs structure: added the canonical PerryLink family table where missing, made relative image URLs absolute (raw.githubusercontent.com), and added a compatibility section where absent. No code/API change.

## [0.1.4] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.3] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.2] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.1] - 2026-12-04

### Added

- `iac-risk` lens: privileged containers, host network/path, `:latest`, world-open
  CIDRs, public bucket ACLs, `force_destroy`.
- `api-breaking` lens: exported names that disappear between old and new side.

## [0.1.0] - 2026-11-30

### Added

- Initial release: SQL migration and secret-leak review lenses for DSH.
