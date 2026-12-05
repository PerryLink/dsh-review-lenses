# dsh-review-lenses

Last verified on DeepSeek Harness `dsh-v0.2.3-alpha.4` (2026-12-05).

[![DSH compatibility](https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/PerryLink/dsh-plugin-ci/main/compatibility/badge.json)](https://github.com/PerryLink/dsh-plugin-ci/blob/main/compatibility/README.md)

> **Status:** npm publication is pending. Install from GitHub:
> `dsh plugin add github:PerryLink/dsh-review-lenses`.

![dsh-review-lenses SQL migration lens preview](docs/preview.svg)

Two review lenses for the DeepSeek Harness **Session review view**:

| Lens | Keeps | Why |
|---|---|---|
| `sql-migration` | files and lines with destructive DDL, `TRUNCATE`, `DELETE` without `WHERE`, non-concurrent index builds | the diff that can lose data or lock a table |
| `secret-leak` | added lines that look like AWS/GitHub/OpenAI/Slack tokens or `api_key = "..."` | catch a credential before it lands |
| `iac-risk` | `privileged`, `hostNetwork`, `hostPath`, `:latest`, `0.0.0.0/0`, public bucket ACLs, `force_destroy` | catch an infrastructure change that opens the door |
| `api-breaking` | a file whose exported name existed on the old side and disappeared on the new side | catch a public API removal before release |

A lens **filters files and points at lines**. It does not edit, comment, call a
model, or replace a review page. That is the contract of
`ctx.forgePanel.registerLens()`.

## Why not the Code Review page?

DSH 0.2.3's standalone Code Review page does **not** render third-party lenses,
annotations, toolbar entries or comment actions. The supported surface is the
Session-bound review view. If you need the standalone page, that is a DSH
change, not a plugin.

## Install

```sh
dsh plugin --profile web add dsh-review-lenses
```

The forge bundle must be enabled (`@deepseek-ai/dsh-experimental-forge-bundle`);
otherwise the plugin logs that `ctx.forgePanel` is absent and stays inactive.

## Design

- Host-only, no client code, no network.
- `classify` reads only the new side of each changed file.
- Ranges are 1-based and merged, so the view folds unrelated hunks.
- Regexes are deliberately conservative; a hit means "look at this line".

## Limits

- `api-breaking` is symbol-level, not a type checker: a rename is reported as a
  removal plus an addition, and it does not detect signature-only changes.
- SQL parsing is heuristic, not a dialect parser.
- Secret patterns are a small built-in set, not a full entropy scanner.

## License

MIT
