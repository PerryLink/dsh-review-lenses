# dsh-review-lenses

[简体中文](README.md) | **English** | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**Four pure in-memory host-side `ForgeLens` code-review filters for the DeepSeek Harness Session review view — highlighting SQL migration hazards, leaked secrets, IaC risks, and removed exported APIs.**

> Compatibility: DSH `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode; requires `@deepseek-ai/dsh-experimental-forge-bundle`) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero runtime dependencies · See [Market Detail (EN)](docs/MARKET-en.md) / [市场详情（中文）](docs/MARKET-zh.md)

## Quick Start

Ensure `@deepseek-ai/dsh-experimental-forge-bundle` is enabled in your profile (so `ctx.forgePanel` is available), then install `dsh-review-lenses`:

```bash
dsh plugin --profile web add dsh-review-lenses
```

Open the Session review view in DeepSeek Harness and select `sql-migration`, `secret-leak`, `iac-risk`, or `api-breaking` to focus on high-risk hunks while folding unrelated code.

## Core Capabilities

- **`sql-migration` lens**: Highlights destructive DDL, `TRUNCATE`, unfiltered `DELETE`, and non-concurrent index builds on the new side of changed files.
- **`secret-leak` lens**: Flags added lines matching AWS, GitHub, OpenAI, or Slack token patterns as well as `api_key = "..."` literals.
- **`iac-risk` lens**: Surfaces `privileged`, `hostNetwork`, `hostPath`, `:latest`, `0.0.0.0/0`, public bucket ACLs, and `force_destroy`.
- **`api-breaking` lens**: Compares old and new sides of changed files to highlight files where previously exported symbol names were removed.
- **Zero-cost in-memory filtering**: Returns merged 1-based inclusive `ForgeLineRange` ranges (`{ start, end }`) with zero disk I/O, zero network calls, and zero LLM tokens.

## Commands & Tools

Registers zero agent tools, zero slash commands, and zero custom UI panels; all four lenses appear directly inside DSH's native Session review view:

| Lens ID | Scope | Target Risk |
| --- | --- | --- |
| `sql-migration` | New side | Destructive DDL, `TRUNCATE`, unfiltered `DELETE`, non-concurrent indexes |
| `secret-leak` | Added lines | AWS/GitHub/OpenAI/Slack tokens and `api_key` literals |
| `iac-risk` | New side | Privileged containers, `hostNetwork`/`hostPath`, `:latest`, `0.0.0.0/0`, public ACLs, `force_destroy` |
| `api-breaking` | Old vs. new | Exported symbol names removed from the new side |

See [docs/configuration.md](docs/configuration.md) and [docs/compatibility.md](docs/compatibility.md) for prerequisite and contract details.

## Configuration

No configuration keys are required; `cordis.patch.yml` (Cordis ID: `perrylink-review-lenses`) waits for `ctx.forgePanel` and registers all four lenses automatically. See [docs/configuration.md](docs/configuration.md).

## Security Boundaries & Limitations

- **Advisory filter, not a policy gate**: Conservative regex and symbol heuristics highlight lines to inspect without blocking commits, editing files, or replacing dedicated scanners.
- **Session review view only**: The standalone Code Review page does not render third-party lenses; use the Session-bound review view.
- **Heuristic limits**: `api-breaking` tracks exported symbol names (renames look like removal + addition; signature-only changes are not detected); SQL and secret checks use a lightweight built-in pattern set.
- **Zero side effects**: Does not read disk, modify files, listen to session events, write audit logs, or make network/model calls. See [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm run check
```

Licensed under [Apache-2.0](LICENSE).
