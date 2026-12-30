# dsh-review-lenses

[简体中文](README.md) · [English](README-en.md)

[![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

**Four host-side `ForgeLens` code-review filters for DeepSeek Harness — highlights SQL migration hazards, leaked secrets, IaC risks, and removed exported APIs in the Session review view.**

![dsh-review-lenses registered in the DeepSeek Harness Web UI](docs/assets/dsh-review-lenses-plugins-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero runtime dependencies · Host-only
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**538**（2026-12-19 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-12-19:2026-12-21/dsh-review-lenses)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### Try This First

> Open the Session review view in DeepSeek Harness and select any of the four lenses (`sql-migration`, `secret-leak`, `iac-risk`, `api-breaking`) to filter changed files and line ranges.

## Overview

`dsh-review-lenses` registers four pure in-memory `ForgeLens` filters into DeepSeek Harness's `ctx.forgePanel` service (`sql-migration`, `secret-leak`, `iac-risk`, and `api-breaking`) for the Session-bound review view. Each lens inspects host-supplied changed files and returns merged 1-based line ranges so reviewers can focus immediately on high-risk hunks while folding unrelated code.

The plugin is strictly host-only with zero runtime dependencies, zero agent tools, zero client UI code, zero network access, and zero model calls.

## Quick Start

Ensure `@deepseek-ai/dsh-experimental-forge-bundle` is enabled in your profile (so `ctx.forgePanel` is available), then install `dsh-review-lenses`:

```bash
dsh plugin --profile web add dsh-review-lenses
```

Open the Session review view in DeepSeek Harness and select any of the four lenses (`sql-migration`, `secret-leak`, `iac-risk`, `api-breaking`) to filter changed files and line ranges.

## Core Capabilities

- **`sql-migration` lens**: Highlights destructive DDL, `TRUNCATE`, `DELETE` without `WHERE`, and non-concurrent index builds on the new side of changed files.
- **`secret-leak` lens**: Flags added lines matching AWS, GitHub, OpenAI, or Slack token patterns as well as `api_key = "..."` literals.
- **`iac-risk` lens**: Surfaces `privileged`, `hostNetwork`, `hostPath`, `:latest`, `0.0.0.0/0`, public bucket ACLs, and `force_destroy` in infrastructure changes.
- **`api-breaking` lens**: Compares old and new sides of changed files to highlight files where previously exported symbol names were removed.
- **Zero-cost in-memory filtering**: Returns merged 1-based inclusive `ForgeLineRange` ranges (`{ start, end }`) with zero disk I/O, zero network calls, and zero LLM tokens.

## How It Works

1. **Service Injection**: On startup, the Cordis plugin waits for `ctx.forgePanel` (provided by `@deepseek-ai/dsh-experimental-forge-bundle`) and calls `ctx.forgePanel.registerLens()` for all four lenses.
2. **In-Memory Diff Inspection**: When activated in the Session review view, line-pattern lenses scan the new side of changed files while `api-breaking` compares exported names across both sides.
3. **Range Merging**: Matched lines are returned as merged 1-based inclusive `ForgeLineRange` objects so DSH folds unrelated hunks automatically.

## Commands, Tools & UI

`dsh-review-lenses` registers zero agent tools, zero slash commands, and zero custom UI panels; all four lenses appear inside DSH's native Session review view:

| Lens ID | Scope | Target Risk |
| --- | --- | --- |
| `sql-migration` | New side | Destructive DDL, `TRUNCATE`, unfiltered `DELETE`, non-concurrent indexes |
| `secret-leak` | Added lines | AWS/GitHub/OpenAI/Slack tokens and `api_key` literals |
| `iac-risk` | New side | Privileged containers, `hostNetwork`/`hostPath`, `:latest`, `0.0.0.0/0`, public ACLs, `force_destroy` |
| `api-breaking` | Old vs. new | Exported symbol names removed from the new side |

See [docs/configuration.md](docs/configuration.md) for prerequisite and contract details.

## Configuration

No configuration keys are required; `cordis.patch.yml` activates the plugin automatically once `ctx.forgePanel` is present. See [docs/configuration.md](docs/configuration.md).

## Security Boundaries, Permissions & Known Limitations

- **Advisory filter, not a policy gate**: Conservative regex and symbol heuristics mean "look at this line" — they do not block commits, edit files, or replace certified scanners or type checkers.
- **Session review view only**: DSH 0.3.0's standalone Code Review page does not render third-party lenses; lenses operate only in the Session-bound review view.
- **Heuristic limits**: `api-breaking` is symbol-level (renames look like removal + addition; signature-only changes are not detected), SQL checks are not a full dialect parser, and secret checks are a small built-in pattern set rather than an entropy scanner.
- **Zero side effects**: Does not read disk, modify files, listen to session events, write audit logs, or make network/model calls.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode; requires `@deepseek-ai/dsh-experimental-forge-bundle` for `ctx.forgePanel`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Runtime dependencies**: Zero

## Extensions & Advanced Usage

- **Trust Suite pairing**: Part of the PerryLink Trust Suite alongside `dsh-permission-rules`, `dsh-auto-review`, `dsh-review-inbox`, and `dsh-audit-log`, while remaining completely outside the runtime event/audit loop.

## FAQ

**Why don't the lenses appear on the standalone Code Review page?**
DSH 0.3.0's standalone Code Review page does not render third-party `ForgeLens` plugins. Open the Session-bound review view instead.

**Why is the plugin inactive after installation?**
Confirm `@deepseek-ai/dsh-experimental-forge-bundle` is enabled in your profile; `dsh-review-lenses` waits until `ctx.forgePanel` is available.

**Does `dsh-review-lenses` send my diffs to a model or external server?**
No. All four lenses run locally in memory with zero network and zero model calls.

## Ecosystem & Interoperability

`dsh-review-lenses` is part of the PerryLink Trust Suite and the PerryLink DeepSeek Harness plugin family. See [docs/family.md](docs/family.md) for the complete PerryLink plugin catalog.

## Development & License

```bash
pnpm test
```

Licensed under the [Apache-2.0](LICENSE) License.

<!-- automd:footer -->
<!-- /automd:footer -->

### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。
