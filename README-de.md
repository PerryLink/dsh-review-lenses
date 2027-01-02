# dsh-review-lenses

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | **Deutsch** | [Русский](README-ru.md)

**Vier reine In-Memory-Host-`ForgeLens`-Filter für die DeepSeek-Harness-Sitzungsprüfansicht: hebt gefährliche SQL-Migrationen, geleakte Secrets, IaC-Risiken und entfernte exportierte APIs hervor.**

> Kompatibilität: DSH `>=0.4.0-rc.1 <0.5.0-0` (erfordert `@deepseek-ai/dsh-experimental-forge-bundle`) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Keine Laufzeitabhängigkeiten

## Schnellstart

Aktivieren Sie `@deepseek-ai/dsh-experimental-forge-bundle` in Ihrem Profil und installieren Sie das Plugin:

```bash
dsh plugin --profile web add dsh-review-lenses
```

Öffnen Sie die Sitzungsprüfansicht in DeepSeek Harness und wählen Sie `sql-migration`, `secret-leak`, `iac-risk` oder `api-breaking`.

## Kernfunktionen

- **`sql-migration`**: Markiert destruktive DDL, `TRUNCATE`, ungefiltertes `DELETE` und nicht-konkurrente Indizes.
- **`secret-leak`**: Erkennt hinzugefügte Zeilen mit AWS-, GitHub-, OpenAI-, Slack-Tokens sowie `api_key`-Literalen.
- **`iac-risk`**: Zeigt `privileged`, `hostNetwork`, `hostPath`, `:latest`, `0.0.0.0/0`, öffentliche ACLs und `force_destroy`.
- **`api-breaking`**: Vergleicht alte und neue Exporte und markiert entfernte öffentliche Symbole.
- **Kostenlose In-Memory-Filterung**: Kein Festplatten-I/O, kein Netzwerk, keine Modellaufrufe.

## Befehle & Werkzeuge

Registriert keine Agent-Tools oder eigenen UI-Panels; alle vier Filter erscheinen in der nativen Sitzungsprüfansicht:

| Filter-ID | Bereich | Zielrisiko |
| --- | --- | --- |
| `sql-migration` | Neue Seite | Destruktive DDL, `TRUNCATE`, ungefiltertes `DELETE`, nicht-konkurrente Indizes |
| `secret-leak` | Neue Zeilen | AWS/GitHub/OpenAI/Slack-Tokens und `api_key`-Literale |
| `iac-risk` | Neue Seite | Privilegierte Container, `hostNetwork`/`hostPath`, `:latest`, `0.0.0.0/0`, öffentliche ACLs |
| `api-breaking` | Alt vs. neu | Entfernte exportierte Symbole |

## Konfiguration

Keine Konfigurationsschlüssel erforderlich; `cordis.patch.yml` (Cordis-ID: `perrylink-review-lenses`) registriert die Filter automatisch, sobald `ctx.forgePanel` verfügbar ist. Siehe [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen & Einschränkungen

- Nur hinweisender Filter: blockiert keine Commits und ändert keine Dateien.
- Arbeitet ausschließlich in der sitzungsgebundenen Prüfansicht (nicht auf der separaten Code-Review-Seite).
- Basiert auf leichten Regex- und Symbol-Heuristiken und ersetzt keine dedizierten Sicherheitsscanner.

## Entwicklung & Lizenz

```bash
pnpm run check
```

Lizenziert unter [Apache-2.0](LICENSE).
