# dsh-review-lenses

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | **Русский**

**Четыре хостовых in-memory фильтра `ForgeLens` для режима просмотра изменений сессии DeepSeek Harness: подсвечивает опасные SQL-миграции, утечки секретов, риски IaC и удалённые экспортируемые API.**

> Совместимость: DSH `>=0.4.0-rc.1 <0.5.0-0` (требуется `@deepseek-ai/dsh-experimental-forge-bundle`) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Без зависимостей времени выполнения

## Быстрый старт

Убедитесь, что в профиле включён `@deepseek-ai/dsh-experimental-forge-bundle`, затем установите плагин:

```bash
dsh plugin --profile web add dsh-review-lenses
```

Откройте окно просмотра изменений сессии в DeepSeek Harness и выберите фильтр `sql-migration`, `secret-leak`, `iac-risk` или `api-breaking`.

## Основные возможности

- **`sql-migration`**: Подсвечивает разрушительные DDL, `TRUNCATE`, `DELETE` без `WHERE` и неконкурентные индексы.
- **`secret-leak`**: Отмечает добавленные строки с токенами AWS, GitHub, OpenAI, Slack и литералами `api_key`.
- **`iac-risk`**: Выявляет `privileged`, `hostNetwork`, `hostPath`, `:latest`, `0.0.0.0/0`, публичные ACL и `force_destroy`.
- **`api-breaking`**: Сравнивает старую и новую версии, выделяя удалённые экспортируемые символы.
- **Фильтрация в памяти без накладных расходов**: Ноль дискового I/O, ноль сетевых и модельных вызовов.

## Команды и инструменты

Не регистрирует Agent-инструменты или отдельные UI-панели; все четыре фильтра доступны во встроенном просмотре изменений сессии:

| ID фильтра | Область | Целевой риск |
| --- | --- | --- |
| `sql-migration` | Новая версия | Разрушительные DDL, `TRUNCATE`, `DELETE` без фильтра, неконкурентные индексы |
| `secret-leak` | Добавленные строки | Токены AWS/GitHub/OpenAI/Slack и литералы `api_key` |
| `iac-risk` | Новая версия | Привилегированные контейнеры, `hostNetwork`/`hostPath`, `:latest`, `0.0.0.0/0`, публичные ACL |
| `api-breaking` | Было vs стало | Удалённые экспортируемые символы |

## Конфигурация

Дополнительные ключи конфигурации не требуются; `cordis.patch.yml` (Cordis ID: `perrylink-review-lenses`) автоматически регистрирует все четыре фильтра при готовности `ctx.forgePanel`. Подробнее см. [docs/configuration.md](docs/configuration.md).

## Границы безопасности и ограничения

- Консультативный фильтр: не блокирует коммиты и не изменяет файлы.
- Работает только в привязанном к сессии окне просмотра изменений (не на отдельной странице Code Review).
- Основан на лёгких регулярных выражениях и эвристике имён символов; не заменяет профильные сканеры.

## Разработка и лицензия

```bash
pnpm run check
```

Лицензия [Apache-2.0](LICENSE).
