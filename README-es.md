# dsh-review-lenses

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | **Español** | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**Cuatro filtros `ForgeLens` en memoria del lado del host para la vista de revisión de sesión de DeepSeek Harness: resalta migraciones SQL destructivas, secretos filtrados, riesgos de IaC y APIs exportadas eliminadas.**

> Compatibilidad: DSH `>=0.4.0-rc.1 <0.5.0-0` (requiere `@deepseek-ai/dsh-experimental-forge-bundle`) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Cero dependencias de ejecución

## Inicio rápido

Asegúrate de tener habilitado `@deepseek-ai/dsh-experimental-forge-bundle` en tu perfil e instala el complemento:

```bash
dsh plugin --profile web add dsh-review-lenses
```

Abre la vista de revisión de sesión en DeepSeek Harness y selecciona `sql-migration`, `secret-leak`, `iac-risk` o `api-breaking`.

## Capacidades principales

- **`sql-migration`**: Resalta DDL destructivos, `TRUNCATE`, `DELETE` sin `WHERE` e índices no concurrentes.
- **`secret-leak`**: Señala líneas añadidas con patrones de tokens AWS, GitHub, OpenAI, Slack y literales `api_key`.
- **`iac-risk`**: Detecta `privileged`, `hostNetwork`, `hostPath`, `:latest`, `0.0.0.0/0`, ACLs públicas y `force_destroy`.
- **`api-breaking`**: Compara versiones antigua y nueva para resaltar símbolos exportados eliminados.
- **Filtrado en memoria sin coste**: Sin E/S de disco, sin red y sin llamadas a modelos.

## Comandos y herramientas

No registra herramientas Agent ni paneles propios; los cuatro filtros aparecen en la vista nativa de revisión de sesión:

| ID de lente | Alcance | Riesgo objetivo |
| --- | --- | --- |
| `sql-migration` | Lado nuevo | DDL destructivos, `TRUNCATE`, `DELETE` sin filtro, índices no concurrentes |
| `secret-leak` | Líneas añadidas | Tokens AWS/GitHub/OpenAI/Slack y literales `api_key` |
| `iac-risk` | Lado nuevo | Contenedores privilegiados, `hostNetwork`/`hostPath`, `:latest`, `0.0.0.0/0`, ACL públicas |
| `api-breaking` | Antes vs. después | Símbolos exportados eliminados |

## Configuración

No requiere claves adicionales; `cordis.patch.yml` (Cordis ID: `perrylink-review-lenses`) registra las cuatro lentes automáticamente cuando `ctx.forgePanel` está disponible. Consulta [docs/configuration.md](docs/configuration.md).

## Límites de seguridad y restricciones

- Filtro orientativo: no bloquea commits ni modifica archivos.
- Solo opera en la vista de revisión vinculada a la sesión (no en la página independiente de Code Review).
- Basado en heurísticas ligeras de expresiones regulares y nombres de símbolos; no sustituye escáneres certificados.

## Desarrollo y licencia

```bash
pnpm run check
```

Publicado bajo la licencia [Apache-2.0](LICENSE).
