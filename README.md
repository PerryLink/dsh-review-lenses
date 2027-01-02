# dsh-review-lenses

**简体中文** | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**面向 DeepSeek Harness 会话审查视图（Session review view）的 4 个纯内存 Host 端 `ForgeLens` 过滤器：自动高亮高危 SQL 迁移、疑似泄露密钥、基础设施风险与破坏性 API 删除。**

> 兼容性：DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式；需启用 `@deepseek-ai/dsh-experimental-forge-bundle`） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 零运行时依赖 · 详见 [市场详情（中文）](docs/MARKET-zh.md) / [Market Detail (EN)](docs/MARKET-en.md)

## 快速上手

先确保当前 profile 已启用 `@deepseek-ai/dsh-experimental-forge-bundle`（以提供 `ctx.forgePanel` 服务），再安装本插件：

```bash
dsh plugin --profile web add dsh-review-lenses
```

在 DeepSeek Harness 中打开会话绑定审查视图（Session review view），选择 `sql-migration`、`secret-leak`、`iac-risk` 或 `api-breaking` 任一透镜即可聚焦高危改动并自动折叠无关代码块。

## 核心能力

- **`sql-migration` 透镜**：高亮新侧变更中的破坏性 DDL、`TRUNCATE`、无 `WHERE` 条件的 `DELETE` 及非并发索引构建。
- **`secret-leak` 透镜**：标记新增行中疑似 AWS、GitHub、OpenAI、Slack 令牌特征及 `api_key = "..."` 字面量。
- **`iac-risk` 透镜**：定位容器与基础设施配置中的 `privileged`、`hostNetwork`、`hostPath`、`:latest`、`0.0.0.0/0`、公开存储桶 ACL 与 `force_destroy`。
- **`api-breaking` 透镜**：对比变更前后的导出符号名，高亮公开 API 被移除的文件与位置。
- **零开销纯内存筛选**：返回合并后的 1-based 闭区间 `ForgeLineRange`（`{ start, end }`），零磁盘 I/O、零网络请求、零 Token 消耗。

## 命令与工具

本插件不注册 Agent 工具、斜杠命令或独立 Web UI，所有 4 个透镜均直接出现在 DSH 原生会话审查视图中：

| 透镜 ID | 扫描范围 | 关注风险 |
| --- | --- | --- |
| `sql-migration` | 变更后新侧 | 破坏性 DDL、`TRUNCATE`、无过滤 `DELETE`、非并发索引 |
| `secret-leak` | 新增行 | AWS / GitHub / OpenAI / Slack 令牌与 `api_key` 字面量 |
| `iac-risk` | 变更后新侧 | 特权容器、`hostNetwork`/`hostPath`、`:latest`、`0.0.0.0/0`、公开 ACL、`force_destroy` |
| `api-breaking` | 新旧两侧对比 | 新侧中被移除的导出符号名称 |

完整契约与前提说明见 [docs/configuration.md](docs/configuration.md) 与 [docs/compatibility.md](docs/compatibility.md)。

## 配置

零额外配置键；安装后通过 `cordis.patch.yml`（Cordis ID：`perrylink-review-lenses`）自动等待 `ctx.forgePanel` 就绪并注册全部 4 个透镜。详见 [docs/configuration.md](docs/configuration.md)。

## 安全边界与已知限制

- **建议性过滤器而非阻断门禁**：保守正则与符号启发式仅用于提示“重点查看此行”，不会拦截提交、修改文件，也不能替代专业安全扫描器或类型检查器。
- **仅限会话审查视图**：独立 Code Review 页面不渲染第三方 `ForgeLens`，需在 Session 绑定审查视图中使用。
- **启发式边界**：`api-breaking` 按导出符号名比对（重命名会表现为删除 + 新增，不检测仅签名变更）；SQL 与密钥检查基于内置轻量规则集，非全量方言解析器或熵扫描器。
- **零副作用**：不读写磁盘、不监听会话事件、不写审计日志、不发起网络或模型调用。生态目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm run check
```

基于 [Apache-2.0](LICENSE) 许可证发布。
