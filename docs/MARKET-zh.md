# 代码审查透镜（dsh-review-lenses）

面向 DeepSeek Harness 会话审查视图（Session review view）的 4 个纯内存 Host 端 `ForgeLens` 过滤器，帮助审查者在代码差异中快速聚焦高风险改动并折叠无关上下文。

## 四大内置透镜

- **`sql-migration`**：高亮新侧变更中的破坏性 DDL、`TRUNCATE`、无 `WHERE` 条件的 `DELETE` 及非并发建索引。
- **`secret-leak`**：标记新增行中疑似 AWS、GitHub、OpenAI、Slack 令牌及 `api_key = "..."` 字面量。
- **`iac-risk`**：定位容器与基础设施变更中的 `privileged`、`hostNetwork`、`hostPath`、`:latest`、`0.0.0.0/0`、公开存储桶 ACL 与 `force_destroy`。
- **`api-breaking`**：对比变更前后的导出符号名，高亮公开 API 被移除的文件与位置。

## 运行前提与安全边界

- 需在 profile 中启用 `@deepseek-ai/dsh-experimental-forge-bundle` 以提供 `ctx.forgePanel` 服务。
- 纯内存执行，零运行时依赖、零磁盘 I/O、零网络请求、零模型调用、零 Agent 工具。
- 属于建议性筛选视图而非阻断门禁，仅在会话绑定审查视图中生效。
