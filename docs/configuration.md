# Configuration & Reference (`dsh-review-lenses`)

`dsh-review-lenses` is a host-only Cordis plugin with zero runtime dependencies and no required configuration keys. It injects `ctx.forgePanel` (provided by `@deepseek-ai/dsh-experimental-forge-bundle`) and registers four `ForgeLens` filters via `ctx.forgePanel.registerLens()`.

## Prerequisite

Ensure `@deepseek-ai/dsh-experimental-forge-bundle` is enabled in your DSH profile; otherwise `ctx.forgePanel` is absent and `dsh-review-lenses` remains inactive until the service appears.

## Registered ForgeLens Filters

| Lens ID | Inspects | Highlighted Patterns |
| --- | --- | --- |
| `sql-migration` | New side of changed files | Destructive DDL, `TRUNCATE`, `DELETE` without `WHERE`, non-concurrent index builds |
| `secret-leak` | Added lines | AWS/GitHub/OpenAI/Slack token patterns and `api_key = "..."` literals |
| `iac-risk` | New side of changed files | `privileged`, `hostNetwork`, `hostPath`, `:latest`, `0.0.0.0/0`, public bucket ACLs, `force_destroy` |
| `api-breaking` | Old and new sides | Exported symbol names present on the old side and removed on the new side |

All lenses return merged 1-based inclusive `ForgeLineRange` objects (`{ start, end }`) purely in memory.
