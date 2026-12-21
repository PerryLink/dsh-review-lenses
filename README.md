# dsh-review-lenses

**Not affiliated with DeepSeek.** DeepSeek Harness, DeepSeek, and their marks
belong to their respective owners; this is an independent community plugin.

Last verified on DeepSeek Harness `dsh-v0.3.0-rc.3` (local source checkout) and
`dsh-v0.3.0-rc.4` (published package) on 2026-12-18: ForgeLens contract review
plus the unit tests, not an end-to-end run inside an installed DSH host.
Re-checked on 2026-12-19 (unit tests, npm pack, temporary-profile install
smoke; see [Compatibility](#compatibility)).

[![DSH compatibility](https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/PerryLink/dsh-plugin-ci/main/compatibility/badge.json)](https://github.com/PerryLink/dsh-plugin-ci/blob/main/compatibility/README.md)

> **Status:** published on npm as `dsh-review-lenses@0.2.1` on 2026-12-19
> (first release, manual maintainer npm token, no npm provenance). Install:
> `dsh plugin --profile web add dsh-review-lenses`.

![dsh-review-lenses SQL migration lens preview](https://raw.githubusercontent.com/PerryLink/dsh-review-lenses/main/docs/preview.svg)

*Generated preview (a schematic render of the lens output), kept for external deep links — not a screenshot.*

**Real DSH Web UI screenshot** (captured on 2026-12-13 with `dsh web` after installing this package into an isolated `DSH_HOME` via `dsh plugin --profile web add`: the Plugins → Installed plugin detail page, showing the name, version and component status `1 total · 1 running`):

![dsh-review-lenses real DSH Web UI screenshot: the Plugins → Installed plugin detail page showing the name dsh-review-lenses, version v0.1.6 and component status 1 total · 1 running](https://raw.githubusercontent.com/PerryLink/dsh-review-lenses/main/docs/assets/dsh-review-lenses-plugins-card-2026-12-13.png)

*This image is a real DSH Web UI screenshot, not a render; the generated `docs/preview.svg` above is a schematic preview.*

Four review lenses for the DeepSeek Harness **Session review view**:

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

The standalone Code Review page in DSH 0.3.0 does **not** render third-party lenses,
annotations, toolbar entries or comment actions. The supported surface is the
Session-bound review view. If you need the standalone page, that is a DSH
change, not a plugin.

## Install

The package is published on npm (`dsh-review-lenses@0.2.1`, first published
2026-12-19). You can install it from npm, GitHub, or a local checkout:

```sh
# npm channel
dsh plugin --profile web add dsh-review-lenses

# GitHub channel
dsh plugin --profile web add github:PerryLink/dsh-review-lenses

# or from a local checkout / packed tarball
dsh plugin --profile web add /path/to/dsh-review-lenses
```

`web` is only an example profile name; pass the profile you actually use.

The forge bundle must be enabled (`@deepseek-ai/dsh-experimental-forge-bundle`);
without it the `forgePanel` service is absent and the plugin stays inactive
until that service appears.

### Runtime Cost & Permissions at a Glance

| Dimension | Declaration & Boundary |
|---|---|
| **Mounted Surface** | 4 Host-side `ForgeLens` filters (`sql-migration`, `secret-leak`, `iac-risk`, `api-breaking`) via `ctx.forgePanel.registerLens()`; registers 0 tools and 0 client/UI code |
| **Permissions & Isolation** | Pure in-memory diff inspection of host-supplied changed files; does not read disk, modify files, or execute code |
| **Network & Egress** | Zero network calls, zero outbound telemetry, zero remote dependencies |
| **Model & Context Cost** | 0 model calls and 0 prompt-context overhead; conservative regex/symbol heuristics returning line ranges only |

## Trust Suite

`dsh-review-lenses` is part of the PerryLink **Trust Suite**, a set of
independent, non-official plugins:

- [dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules) —
  rule-based allow / deny / ask decisions and network policy.
- [dsh-auto-review](https://github.com/PerryLink/dsh-auto-review) — second-model
  review before risky tool calls.
- [dsh-review-inbox](https://github.com/PerryLink/dsh-review-inbox) — the local
  human-exception queue.
- [dsh-audit-log](https://github.com/PerryLink/dsh-audit-log) — the hash-chained
  audit authority, retention and SIEM export.
- **dsh-review-lenses** (this package) — review lenses for the Session review
  view.

Unlike the other members, review-lenses is **not part of the event/audit
loop**: it does not listen to session events, does not write an audit trail, and
does not share storage with them. It consumes the diff that the host passes to
its ForgeLens filters and only returns file/line ranges. The shared event
contract and Trust Suite boundaries are documented in the audit-log repository:
[docs/TRUST-SUITE.md](https://github.com/PerryLink/dsh-audit-log/blob/main/docs/TRUST-SUITE.md).

## Design

- Host-only, no client code, no network.
- The line-pattern lenses read only the new side of each changed file;
  `api-breaking` reads both sides to compare exported names.
- Ranges use the host `ForgeLineRange` shape (`{ start, end }`, 1-based,
  inclusive) and are merged, so the view folds unrelated hunks.
- Regexes are deliberately conservative; a hit means "look at this line".

## Limits

- `api-breaking` is symbol-level, not a type checker: a rename is reported as a
  removal plus an addition, and it does not detect signature-only changes.
- SQL parsing is heuristic, not a dialect parser.
- Secret patterns are a small built-in set, not a full entropy scanner.

## Security, permissions and telemetry

- **Permissions:** host-only Cordis plugin. It injects the `forgePanel` service
  (or waits for it to appear) and registers four lenses. It does not register
  tools, client/UI code, or network handlers.
- **Data access:** lenses receive the changed-file content supplied by the
  host's review surface and inspect it in memory. The plugin does not read
  files from disk or execute code; it returns ranges only.
- **Network and telemetry:** no network access, no outbound telemetry, no
  analytics, no remote calls, and no model calls.
- **Security boundary:** a lens hit means "look at this line"; it is not a
  policy gate, does not block a commit or tool call, and can miss unsafe changes
  (including secrets in unknown formats). Do not treat it as a certified
  scanner.
- **Non-official:** an independent community plugin, not affiliated with,
  audited by, or endorsed by DeepSeek. It is not a certified security product.

## License

MIT

## Compatibility

- DeepSeek Harness: `dsh-v0.3.0-rc.3` (source checkout) and `dsh-v0.3.0-rc.4`
  (published package), contract-verified 2026-12-18; unit tests pass, no
  end-to-end run inside an installed DSH host
- 2026-12-19: unit tests 13/13 pass on Node `v24.22.3`; `npm pack` checked;
  temporary-profile install smoke performed with the packed tarball; first npm
  publication (`0.2.1`) used a maintainer token and has no npm provenance.
- Node and runtime requirements: see `package.json#engines`; host contract in `docs/compatibility.md`


## Family & thanks

<details>
<summary>Expand all plugins</summary>

| Plugin | Status |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 FROZEN — see the repo README |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRED — see the repo README |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 FROZEN — see the repo README |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 FROZEN — see the repo README |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 FROZEN — see the repo README |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 FROZEN — see the repo README |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** |  |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 FROZEN — see the repo README |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 FROZEN — see the repo README |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** |  |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 FROZEN — see the repo README |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** |  |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRED — see the repo README |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRED — see the repo README |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
