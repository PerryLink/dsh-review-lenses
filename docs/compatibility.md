# Compatibility

Declared compatibility for this plugin, quoted verbatim from `package.json`.
This file keeps no separate version matrix of its own.

## Host (`@deepseek-ai/dsh`) and Node

- `engines.dsh`: `>=0.2.3-0 <0.4.0-0`
- `engines.node`: `>=22.19.0`
- `peerDependencies`: none declared.

## Client / host shape

- `dsh.client`: absent → host-only plugin; no browser client bundle.

## Upgrade policy

- Minor follows the host: this plugin minor tracks the DSH minor line it targets.
- Patch = fixes: patch releases fix bugs/docs and never change the declared host ranges.
- Widening or narrowing a host range ships as a plugin minor.

## Verification

- 2026-12-18: ForgeLens contract reviewed against the DeepSeek Harness
  `0.3.0-rc.3` source checkout and the published `0.3.0-rc.4` package types;
  unit tests pass. The host lens contract uses `ForgeLineRange` objects with
  `{ start, end }`, which the lens results now emit.
- The declared `engines.dsh` range admits `0.3.0-rc.3` and `0.3.0-rc.4` under
  DSH's prerelease-aware matching (`includePrerelease: true`).
- `pnpm install`
- `pnpm run check` — aggregate gate, declared in `package.json`.
- `pnpm test` — `node --test tests/*.test.mjs`

## Known limitations

- No DSH release was installed, upgraded or downgraded and run end-to-end against
  this plugin in this pass; the host contract check is source-level only.
- No CI matrix tests every release admitted by the declared ranges.
- No `peerDependencies` are declared; host API requirements are not expressed.
