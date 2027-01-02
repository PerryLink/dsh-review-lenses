# dsh-review-lenses

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | **日本語** | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**DeepSeek Harness のセッションレビュービュー向け、4 種の純粋インメモリ Host 側 `ForgeLens` フィルター。危険な SQL マイグレーション、シークレット漏えい、IaC リスク、破壊的な API 削除を強調表示します。**

> 互換性：DSH `>=0.4.0-rc.1 <0.5.0-0`（`@deepseek-ai/dsh-experimental-forge-bundle` が必要） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · ランタイム依存ゼロ

## クイックスタート

プロファイルで `@deepseek-ai/dsh-experimental-forge-bundle` を有効化した上でインストールします：

```bash
dsh plugin --profile web add dsh-review-lenses
```

DeepSeek Harness のセッションレビュービューを開き、`sql-migration`、`secret-leak`、`iac-risk`、`api-breaking` のいずれかを選択して変更箇所を絞り込みます。

## コア機能

- **`sql-migration`**：破壊的 DDL、`TRUNCATE`、`WHERE` なしの `DELETE`、非同時インデックス作成を検出。
- **`secret-leak`**：AWS / GitHub / OpenAI / Slack トークンや `api_key` リテラルの追加行を検出。
- **`iac-risk`**：`privileged`、`hostNetwork`、`hostPath`、`:latest`、`0.0.0.0/0`、公開 ACL、`force_destroy` を検出。
- **`api-breaking`**：変更前後で削除されたエクスポートシンボル名を検出。
- **ゼロコスト実行**：1-based 行範囲をインメモリで返却し、ディスク I/O・ネットワーク・LLM 呼び出しは一切発生しません。

## コマンドとツール

Agent ツールや独自 UI は登録せず、DSH ネイティブのセッションレビュービューに表示されます：

| レンズ ID | 対象範囲 | 検出リスク |
| --- | --- | --- |
| `sql-migration` | 変更後 | 破壊的 DDL、`TRUNCATE`、無条件 `DELETE`、非同時インデックス |
| `secret-leak` | 追加行 | AWS / GitHub / OpenAI / Slack トークン、`api_key` |
| `iac-risk` | 変更後 | 特権コンテナ、`hostNetwork`/`hostPath`、`:latest`、`0.0.0.0/0`、公開 ACL |
| `api-breaking` | 新旧比較 | 削除されたエクスポートシンボル |

## 設定

追加の設定キーは不要です。`cordis.patch.yml`（Cordis ID: `perrylink-review-lenses`）により `ctx.forgePanel` 利用可能時に自動登録されます。詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界と制限事項

- 確認支援用のフィルターであり、コミットのブロックやファイル変更は行いません。
- セッションに紐づくレビュービュー専用です（独立した Code Review ページでは動作しません）。
- 軽量な正規表現およびシンボル名比較に基づくため、専用スキャナーや型チェッカーの代替にはなりません。

## 開発とライセンス

```bash
pnpm run check
```

[Apache-2.0](LICENSE) ライセンスで公開されています。
