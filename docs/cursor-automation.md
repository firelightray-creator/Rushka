# Cursor/Cloud автоматизация

В репозитории уже работают две части автоматизации:

- `.cursor/skills/growth-review/SKILL.md` — ограниченный сценарий еженедельного
  продуктового и revenue-review;
- `.cursor/hooks.json` — Cloud/desktop hook, который при завершении работы
  агента запускает `npm run check` и автоматически возвращает задачу агенту,
  если typecheck или тесты упали.

Hook начнёт применяться к агентам после попадания файлов в рабочую ветку
репозитория. Он не требует токенов.

## Однократное включение расписания

Cursor Automations являются настройкой аккаунта, а не JSON-файлом репозитория,
поэтому расписание нужно один раз активировать в
[Cursor Automations][automations]. Это также можно сделать из Agents Window
командой `/automate`.

Параметры:

| Поле | Значение |
| --- | --- |
| Name | `До списания — weekly growth review` |
| Trigger | cron `0 8 * * 1` (понедельник, 08:00 UTC) |
| Repository | `firelightray-creator/Rushka` |
| Branch | `main` |
| Tools | доступ к репозиторию и создание draft PR |

Prompt:

```text
Запусти repository skill /growth-review.
Следуй его ограничениям: максимум одно обоснованное улучшение, никаких
изменений платёжных или affiliate URL, никаких заявлений о росте без данных.
Если изменение нужно — проверь его и открой draft PR. Если нет — закончи
кратким отчётом без шумового PR.
```

Для cron-триггера Cursor по умолчанию может выбрать режим без репозитория.
Нужно явно указать этот single repository, иначе агент не увидит skill и не
сможет создать PR.

## Почему выбран этот сценарий

Он автоматизирует полезную петлю «обратная связь → одна гипотеза → тесты →
draft PR», но не даёт агенту самостоятельно менять цены, офферы или публиковать
приложение. Это снижает риск спама и ложной оптимизации монетизации.

Официальная документация:

- [Cursor Automations][automations]
- [Cursor Skills][skills]
- [Cursor Hooks][hooks]

[automations]: https://cursor.com/docs/cloud-agent/automations
[skills]: https://cursor.com/docs/skills
[hooks]: https://cursor.com/docs/hooks
