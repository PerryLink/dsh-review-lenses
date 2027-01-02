# dsh-review-lenses

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | **Português** | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**Quatro filtros `ForgeLens` em memória no lado do host para a visualização de revisão de sessão do DeepSeek Harness: destaca migrações SQL destrutivas, segredos vazados, riscos de IaC e APIs exportadas removidas.**

> Compatibilidade: DSH `>=0.4.0-rc.1 <0.5.0-0` (requer `@deepseek-ai/dsh-experimental-forge-bundle`) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero dependências de execução

## Início rápido

Verifique se `@deepseek-ai/dsh-experimental-forge-bundle` está ativado no seu perfil e instale o plugin:

```bash
dsh plugin --profile web add dsh-review-lenses
```

Abra a visualização de revisão de sessão no DeepSeek Harness e selecione `sql-migration`, `secret-leak`, `iac-risk` ou `api-breaking`.

## Recursos principais

- **`sql-migration`**: Destaca DDL destrutivos, `TRUNCATE`, `DELETE` sem `WHERE` e índices não concorrentes.
- **`secret-leak`**: Sinaliza linhas adicionadas com padrões de tokens AWS, GitHub, OpenAI, Slack e literais `api_key`.
- **`iac-risk`**: Identifica `privileged`, `hostNetwork`, `hostPath`, `:latest`, `0.0.0.0/0`, ACLs públicas e `force_destroy`.
- **`api-breaking`**: Compara o lado antigo e o novo para destacar símbolos exportados removidos.
- **Filtragem em memória sem custo**: Zero E/S em disco, zero rede e zero chamadas de modelo.

## Comandos e ferramentas

Não registra ferramentas Agent nem painéis customizados; todas as quatro lentes aparecem na visualização nativa de revisão de sessão:

| ID da lente | Escopo | Risco-alvo |
| --- | --- | --- |
| `sql-migration` | Lado novo | DDL destrutivos, `TRUNCATE`, `DELETE` sem filtro, índices não concorrentes |
| `secret-leak` | Linhas adicionadas | Tokens AWS/GitHub/OpenAI/Slack e literais `api_key` |
| `iac-risk` | Lado novo | Contêineres privilegiados, `hostNetwork`/`hostPath`, `:latest`, `0.0.0.0/0`, ACLs públicas |
| `api-breaking` | Antes vs. depois | Símbolos exportados removidos |

## Configuração

Nenhuma chave de configuração é necessária; `cordis.patch.yml` (Cordis ID: `perrylink-review-lenses`) registra automaticamente as lentes assim que `ctx.forgePanel` estiver disponível. Veja [docs/configuration.md](docs/configuration.md).

## Limites de segurança e restrições

- Filtro consultivo: não bloqueia commits nem altera arquivos.
- Funciona apenas na visualização de revisão vinculada à sessão (não na página isolada Code Review).
- Baseado em heurísticas leves de regex e símbolos; não substitui scanners dedicados.

## Desenvolvimento e licença

```bash
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE).
