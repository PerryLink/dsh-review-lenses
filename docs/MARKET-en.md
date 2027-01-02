# Review Lenses (dsh-review-lenses)

Four pure in-memory host-side `ForgeLens` filters for the DeepSeek Harness Session review view, highlighting high-risk diff hunks while folding unrelated code.

## Built-In Lenses

- **`sql-migration`**: Flags destructive DDL, `TRUNCATE`, unfiltered `DELETE`, and non-concurrent index builds on the new side.
- **`secret-leak`**: Highlights added lines matching AWS, GitHub, OpenAI, or Slack token patterns and `api_key = "..."` literals.
- **`iac-risk`**: Surfaces `privileged`, `hostNetwork`, `hostPath`, `:latest`, `0.0.0.0/0`, public bucket ACLs, and `force_destroy`.
- **`api-breaking`**: Compares old and new exported symbol names to flag removed public APIs.

## Prerequisites & Security Boundaries

- Requires `@deepseek-ai/dsh-experimental-forge-bundle` in your profile so `ctx.forgePanel` is available.
- Pure in-memory execution with zero runtime dependencies, zero disk I/O, zero network access, zero model calls, and zero agent tools.
- Advisory filter only (does not block commits) and operates in the Session-bound review view.
