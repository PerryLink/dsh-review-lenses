# dsh-review-lenses

[![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[English](README-en.md) | 简体中文

**面向 DeepSeek Harness 会话评审视图的四个宿主侧 `ForgeLens` 过滤器——高亮 SQL 迁移风险、密钥泄露、IaC 危险配置与公共导出 API 移除。**

![dsh-review-lenses 在 DeepSeek Harness 插件界面中的注册卡片](docs/assets/dsh-review-lenses-plugins-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Apache-2.0 · 零运行时依赖 · 纯宿主侧
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**538**（2026-12-19 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-12-19:2026-12-21/dsh-review-lenses)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-review-lenses` 向 DeepSeek Harness（DSH）的 `ctx.forgePanel` 服务注册四个纯内存 `ForgeLens` 过滤器（`sql-migration`、`secret-leak`、`iac-risk`、`api-breaking`），用于在会话评审视图（Session review view）中快速筛出高风险变更文件与行区间，自动折叠无关代码块。

插件完全在宿主侧纯内存运行，零运行时依赖、零代理工具、零前端代码、零网络请求、零模型调用。

## 快速上手

确保 Profile 已启用 `@deepseek-ai/dsh-experimental-forge-bundle`（提供 `ctx.forgePanel` 服务），然后安装插件：

```bash
dsh plugin --profile web add dsh-review-lenses
```

在 DeepSeek Harness 会话评审视图中即可切换使用 `sql-migration`、`secret-leak`、`iac-risk` 与 `api-breaking` 四个审查透镜。

## 核心能力

- **`sql-migration` 透镜**：在变更文件新侧高亮破坏性 DDL、`TRUNCATE`、无 `WHERE` 条件的 `DELETE` 及非并发索引构建。
- **`secret-leak` 透镜**：在新增行中识别 AWS / GitHub / OpenAI / Slack 令牌模式与 `api_key = "..."` 字面量。
- **`iac-risk` 透镜**：标出基础设施配置中的 `privileged`、`hostNetwork`、`hostPath`、`:latest`、`0.0.0.0/0`、公开存储桶 ACL 与 `force_destroy`。
- **`api-breaking` 透镜**：对比变更前后两侧，标出旧侧存在但新侧被移除的导出符号所在文件。
- **零开销内存过滤**：仅返回合并后的 1-based 闭区间 `ForgeLineRange`（`{ start, end }`），不读盘、不联网、不消耗模型 token。

## 工作原理

1. **服务注入**：插件启动时注入或等待 `ctx.forgePanel` 服务就绪，并调用 `ctx.forgePanel.registerLens()` 注册四个透镜。
2. **内存 Diff 检查**：在会话评审视图激活透镜时，行模式透镜扫描变更文件新侧，`api-breaking` 对比新旧两侧导出符号名。
3. **区间合并展示**：命中行以合并后的 `ForgeLineRange` 返回宿主，由视图自动折叠无关 hunk。

## 命令、工具与界面

插件不注册代理工具、斜杠命令或自定义面板，全部通过 DSH 原生会话评审视图调用：

| 透镜 ID | 检查范围 | 关注风险 |
| --- | --- | --- |
| `sql-migration` | 变更文件新侧 | 破坏性 DDL、`TRUNCATE`、无条件 `DELETE`、非并发建索引 |
| `secret-leak` | 新增行 | AWS / GitHub / OpenAI / Slack 令牌与 `api_key` 字面量 |
| `iac-risk` | 变更文件新侧 | `privileged`、`hostNetwork`/`hostPath`、`:latest`、`0.0.0.0/0`、公开 ACL、`force_destroy` |
| `api-breaking` | 新旧两侧对比 | 旧侧导出符号在新侧消失 |

前置依赖与契约细节见 [docs/configuration.md](docs/configuration.md)。

## 配置

无需额外配置键，`cordis.patch.yml` 在 `ctx.forgePanel` 就绪后自动生效。详见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **人工复核提示而非拦截门禁**：保守正则与符号启发式仅表示“请查看此行”，不会阻断提交、修改文件，也不能替代专业安全扫描器或类型检查器。
- **仅支持会话评审视图**：DSH 0.3.0 独立 Code Review 页面暂不渲染第三方透镜，请在会话绑定的评审视图中使用。
- **启发式边界**：`api-breaking` 仅按导出符号名比对（重命名会视为删除+新增，不检查函数签名变化）；SQL 检查并非完整方言解析器；密钥匹配为轻量内置规则集而非全量熵扫描。
- **零副作用**：不读盘、不改文件、不监听会话事件、不写审计日志、不联网、不调用模型。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（需启用 `@deepseek-ai/dsh-experimental-forge-bundle`）
- **Node.js**：`>=24.9.0 <25 || >=26.13.1`
- **运行时依赖**：零依赖

## 扩展与进阶

- **Trust Suite 协同**：与 `dsh-permission-rules`、`dsh-auto-review`、`dsh-review-inbox`、`dsh-audit-log` 同属 PerryLink Trust Suite，但独立于运行时事件/审计循环之外，仅作用于评审视图。

## FAQ

**为什么在独立的 Code Review 页面里看不到这四个透镜？**
DSH 0.3.0 的独立 Code Review 页面不支持渲染第三方 `ForgeLens`，请在会话评审视图（Session review view）中使用。

**安装后插件处于未激活状态怎么办？**
请确认当前 Profile 已启用 `@deepseek-ai/dsh-experimental-forge-bundle`，否则缺少 `ctx.forgePanel` 服务，插件会等待该服务出现。

**代码 diff 会被发送到外部模型或服务器吗？**
不会。四个透镜全部在本地内存执行，零网络、零模型调用。

## 生态与互操作

`dsh-review-lenses` 属于 PerryLink Trust Suite 与 PerryLink DeepSeek Harness 插件家族。完整的 PerryLink 插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm test
```

本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
