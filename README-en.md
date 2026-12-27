# dsh-review-lenses

[![npm version](https://img.shields.io/npm/v/dsh-review-lenses?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-review-lenses)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![dshfind downloads](https://dshfind.com/api/badge/PerryLink/dsh-review-lenses?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-review-lenses?ref=badge)

[简体中文](README.md) · [English](README-en.md)

**Review lenses for DeepSeek Harness: SQL migration hazards and leaked secrets, as Host-side ForgeLens filters.**

<!-- automd:compat -->
> Compatibility: DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · License `Apache-2.0`
<!-- /automd:compat -->

> Community plugin maintained by PerryLink (not affiliated with DeepSeek).

## Quick Start

1. Install in your DSH profile:

```bash
dsh plugin --profile <name> add dsh-review-lenses
```

2. Verify the plugin is mounted:

```bash
# macOS / Linux
dsh --profile <name> --dump-config | grep -A4 'perrylink-review-lenses'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'perrylink-review-lenses' -Context 0,4
```

3. Uninstall anytime:

```bash
dsh plugin --profile <name> remove dsh-review-lenses
```

### Try this first after install

> Use dsh-review-lenses to run a quick dry-run check on my current workspace and summarize the results.

### Install from DSH Desktop Marketplace

Browse all PerryLink plugins inside DSH Desktop: **Marketplace -> Sources -> Add Source -> paste** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **-> Select**. Installation still goes through npm identity verification and your confirmation.

## Tools & Capabilities

| Tool | Permission / Risk | Purpose |
| --- | --- | --- |
| `sql-migration` | New side | Destructive DDL, `TRUNCATE`, unfiltered `DELETE`, non-concurrent indexes |
| `secret-leak` | Added lines | AWS/GitHub/OpenAI/Slack tokens and `api_key` literals |
| `iac-risk` | New side | Privileged containers, `hostNetwork`/`hostPath`, `:latest`, `0.0.0.0/0`, public ACLs, `force_destroy` |
| `api-breaking` | Old vs. new | Exported symbol names removed from the new side |

## Permissions & Security Boundary

- **Declared Capabilities**: `tools:register`
- **Local-First Execution**: Runs inside your local DeepSeek Harness runtime with zero telemetry sent to PerryLink.
- **Compatibility**: DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`, Node.js `>=24.9.0 <25 || >=26.13.1`.

## Development & License

```bash
pnpm install
pnpm test
```

Released under the Apache-2.0 License.

## DSH Compatibility

- Verified compatible with **DeepSeek Harness `0.4.0-rc.1`** (Cordis 4.x lifecycle & plugin contract, `engines.dsh`: `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`).
