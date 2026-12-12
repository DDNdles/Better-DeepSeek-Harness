<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-grill-me" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node >=20" src="https://img.shields.io/badge/node-%E2%89%A520-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../package.json"><img alt="DSH 0.2.x" src="https://img.shields.io/badge/dsh-0.2.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../index.js"><img alt="Command /grill-me" src="https://img.shields.io/badge/command-%2Fgrill--me-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../skills/grill-me/SKILL.md"><img alt="Skill grill-me" src="https://img.shields.io/badge/skill-grill--me-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Zero Dependencies" src="https://img.shields.io/badge/dependencies-0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-grill-me"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-grill-me?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-grill-me/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-grill-me?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
</p>
<p>
  <img alt="DeepSeek Harness" src="../assets/logo-dsh.png" width="22" height="22" align="absmiddle" />
  &nbsp;<strong>DeepSeek Harness</strong>
</p>
<p>
  <a href="../../README.md">简体中文</a> ·
  <a href="README.en.md">English</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.pt.md">Português</a> ·
  <strong>Русский</strong>
</p>
<p>
  <a href="#архитектура">01 Архитектура</a> &nbsp;&nbsp;
  <a href="#установка-и-использование">02 Установка</a> &nbsp;&nbsp;
  <a href="#возможности-и-сценарий">03 Возможности</a> &nbsp;&nbsp;
  <a href="#интеграция-с-экосистемой">04 Интеграция</a> &nbsp;&nbsp;
  <a href="#структура-репозитория">05 Репозиторий</a>
</p>
</div>

**Переносит интерактивное проектное интервью `/grill-me` из Antigravity в DeepSeek Harness (DSH).** Регистрирует ровно один нативный навык (`grill-me`) и одну слэш-команду (`/grill-me`)—и ничего лишнего. Перед написанием кода агент сам проверяет факты в репозитории, последовательно проходит по ветвям дерева решений с рекомендуемыми вариантами и завершает интервью структурированной сводкой решений.

<p align="center">
  <img alt="Предпросмотр dsh-grill-me" src="../../docs/preview.svg" width="100%" />
</p>

> **Границы и благодарности**: Намеренно минималистичный плагин—**ноль внешних зависимостей, ноль постоянного раздувания системного промпта и ровно две регистрации (1 навык + 1 слэш-команда)**. Не добавляет лишних панелей и не вмешивается в обычные сообщения. Вдохновлён `/grill-me` из Google Antigravity и шаблоном `grill-me` Мэтта Покока; лицензия [MIT](../../LICENSE).

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Архитектура

| Слой | Компоненты | Назначение |
| --- | --- | --- |
| **Двойная точка входа** | `index.js` (`inject = ['skills', 'commands']`) | Регистрирует навык `grill-me` и команду `/grill-me` через `ctx.effect(...)` с поддержкой вложений и чистой очисткой при HMR/выгрузке |
| **Спецификация** | `skills/grill-me/SKILL.md` | Задаёт правила `/grill-me`: режим только чтения, самостоятельная проверка фактов в репозитории, обход дерева решений, варианты `(Recommended)` и итоговая сводка |
| **Детерминированная инъекция** | Жест `dsh-tool-skill` + резервный режим | Обработчик отправляет обычное `user`-сообщение с префиксом `/grill-me` через `agent.followup(...)`, и DSH автоматически добавляет `<skill_content>` без дублирования |
| **UI-метаданные** | `icon.svg` + `locale/*.json` + `docs/` | Минималистичная иконка 64×64, 8 официальных языков DSH, страницы описания, векторные превью и просмотр `SKILL.md` в боковой панели |

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Установка и использование

### Требования

| Зависимость | Требование | Примечание |
| --- | --- | --- |
| <img alt="DSH" src="../assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.2.2-rc.1 < 0.3.0` | Поддерживает CLI, Web, Desktop и ACP |
| Node.js | `>= 20.0.0` | Чистый Node ESM-модуль, без этапа сборки |
| DSH `/plan` · [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow) (опционально) | — | Сначала снимите все неясности через `/grill-me`, затем переходите к `/plan` или `/workflow` |

Установите напрямую из npm ([`@ddnoodles/dsh-grill-me`](https://www.npmjs.com/package/@ddnoodles/dsh-grill-me)):

```bash
# Профиль CLI / Web
dsh plugin --profile web add @ddnoodles/dsh-grill-me

# Профиль Desktop (после закрытия Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-grill-me
```

### Установка плагина

Скачайте `ddnoodles-dsh-grill-me-0.1.6.tgz` из [Releases](https://github.com/DDNdles/dsh-grill-me/releases) или соберите архив из исходников:

```bash
git clone https://github.com/DDNdles/dsh-grill-me.git
cd dsh-grill-me
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
```

**Вариант 1: Профиль CLI / Web**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-grill-me-0.1.6.tgz
```

**Вариант 2: Desktop-клиент**

Установите `.tgz` через **Настройки → Плагины → Установить из файла** или через встроенный CLI и перезапустите DeepSeek Harness:

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-grill-me-0.1.6.tgz"
```

После перезапуска:
1. Убедитесь в **Настройки → Плагины**, что **Grill Me** (`dsh-grill-me`) включён.
2. Введите `/grill-me <план или идея>` (можно прикрепить файлы/изображения) или просто `/grill-me`:

```text
/grill-me Рефакторинг middleware аутентификации с поддержкой OIDC
/grill-me
/plan
/grill-me Спроектировать offline-first движок синхронизации локальных заметок
```

<img alt="03" src="../assets/route-03.svg" width="100%" />

## Возможности и сценарий

| Возможность | Запуск | Подробности |
| --- | --- | --- |
| **Команда `/grill-me`** | Меню `/` или прямой ввод | Принимает `[<plan, idea, or topic>]` и вложения (`attachments: true`); без аргументов подхватывает текущую тему чата |
| **Нативный навык `grill-me`** | `<available_skills>` / модель | Модель сама может загрузить `grill-me` через инструмент `skill`, если вы попросите «провести интервью по плану» |
| **Факты vs решения** | Сначала инструменты чтения | Проверяет код, конфиги и историю Git самостоятельно, задавая пользователю только вопросы выбора |
| **Обход дерева решений** | `ask_user_question` или краткий текст | Последовательно проходит Цель → Сценарии → Архитектура → Ограничения → Граничные случаи → Критерии приёмки с вариантом `(Recommended)` |
| **Сводка решений** | После закрытия ветвей или по команде стоп | Не редактирует файлы во время интервью и выводит структурированную сводку до начала реализации |

<img alt="04" src="../assets/route-04.svg" width="100%" />

## Интеграция с экосистемой

- **С `ask_user_question`**: Предпочитает интерактивные карточки выбора с рекомендуемым вариантом на первом месте, иначе переходит на лаконичный текст.
- **С `/plan`**: Снимите все скрытые допущения через `/grill-me`, затем передайте итоговую сводку в `/plan`.
- **С [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow)**: Зафиксируйте требования и границы через `/grill-me`, после чего запускайте мультиагентное выполнение через `/workflow`.

<img alt="05" src="../assets/route-05.svg" width="100%" />

## Структура репозитория

```text
dsh-grill-me/
├── index.js                  # Точка входа Cordis: регистрирует навык grill-me и команду /grill-me
├── client.js                 # Клиентский декор: нативная иконка в /, локализация на 8 языков и поиск
├── skills/grill-me/SKILL.md  # Интерактивная спецификация /grill-me
├── cordis.patch.yml          # Объявление бандла Cordis
├── icon.svg                  # Минималистичная иконка 64×64
├── locale/                   # 8 языков интерфейса DSH (zh / en / ja / de / es / fr / pt / ru)
├── docs/                     # Страницы описания плагина и векторные превью
├── test.mjs                  # Тесты Node без зависимостей
└── package.json              # Метаданные бандла DSH
```

<details>
<summary>Показать контракт регистрации и 6 этапов дерева решений</summary>

| Категория | Идентификатор / Этап | Описание |
| --- | --- | --- |
| **Навык** | `grill-me` | `source: 'bundled'`, `modelInvocable: true`, `userInvocable: true`, просмотр `SKILL.md` |
| **Команда** | `/grill-me` | `definitionId: 'dsh-grill-me'`, `input: { hint: '[<plan, idea, or topic>]', attachments: true }` |
| **Этап 1** | Цели и исключения | Постановка задачи, критерии успеха и границы вне скоупа |
| **Этап 2** | Пользователи и потоки | Роли, точки входа и основные сценарии |
| **Этап 3** | Архитектура и данные | Ответственность модулей, интерфейсы и хранение |
| **Этап 4** | Ограничения и компромиссы | Производительность, совместимость, безопасность и приоритеты |
| **Этап 5** | Крайние случаи и сбои | Обработка ошибок, резервные пути и безопасный откат |
| **Этап 6** | Приёмка и передача | Структурированная сводка решений перед кодом или `/plan` |

</details>
