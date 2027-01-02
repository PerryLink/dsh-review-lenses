# dsh-review-lenses

[简体中文](README.md) | [English](README-en.md) | **繁體中文** | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**面向 DeepSeek Harness 會話審查檢視（Session review view）的 4 個純記憶體 Host 端 `ForgeLens` 過濾器：高亮高危 SQL 遷移、疑似洩露金鑰、基礎設施風險與破壞性 API 移除。**

> 相容性：DSH `>=0.4.0-rc.1 <0.5.0-0`（需啟用 `@deepseek-ai/dsh-experimental-forge-bundle`） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 零執行期相依

## 快速上手

先確認目前 profile 已啟用 `@deepseek-ai/dsh-experimental-forge-bundle`，再安裝本外掛：

```bash
dsh plugin --profile web add dsh-review-lenses
```

在 DeepSeek Harness 會話審查檢視中切換 `sql-migration`、`secret-leak`、`iac-risk` 或 `api-breaking` 透鏡即可聚焦高危變更。

## 核心能力

- **`sql-migration`**：高亮破壞性 DDL、`TRUNCATE`、無 `WHERE` 的 `DELETE` 與非並發索引建立。
- **`secret-leak`**：標記新增行中疑似 AWS、GitHub、OpenAI、Slack 權杖與 `api_key` 字面量。
- **`iac-risk`**：定位 `privileged`、`hostNetwork`、`hostPath`、`:latest`、`0.0.0.0/0`、公開 ACL 與 `force_destroy`。
- **`api-breaking`**：比對新舊匯出符號名稱，高亮被移除的公開 API。
- **純記憶體零外聯**：回傳合併後的 1-based 行區間，零磁碟 I/O、零網路、零模型呼叫。

## 指令與工具

不註冊 Agent 工具或獨立 UI，4 個透鏡直接整合於原生會話審查檢視：

| 透鏡 ID | 範圍 | 關注風險 |
| --- | --- | --- |
| `sql-migration` | 變更後新側 | 破壞性 DDL、`TRUNCATE`、無條件 `DELETE`、非並發索引 |
| `secret-leak` | 新增行 | AWS / GitHub / OpenAI / Slack 權杖與 `api_key` |
| `iac-risk` | 變更後新側 | 特權容器、`hostNetwork`/`hostPath`、`:latest`、`0.0.0.0/0`、公開 ACL |
| `api-breaking` | 新舊比對 | 新側移除之匯出符號 |

## 配置

無需額外設定鍵，透過 `cordis.patch.yml`（Cordis ID：`perrylink-review-lenses`）在 `ctx.forgePanel` 就緒後自動註冊。詳見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界與已知限制

- 屬於建議性過濾視圖，不阻斷提交、不修改檔案。
- 僅於會話綁定審查檢視生效，獨立 Code Review 頁面不載入第三方透鏡。
- 採用輕量規則與符號層級啟發式檢查，不取代正式掃描器或型別檢查器。

## 開發與授權條款

```bash
pnpm run check
```

採用 [Apache-2.0](LICENSE) 授權條款。
