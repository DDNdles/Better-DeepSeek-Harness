<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-sidebar-chat" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="DSH 0.2.x" src="https://img.shields.io/badge/dsh-0.2.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../client.js"><img alt="Protocol sidebarchat://" src="https://img.shields.io/badge/protocol-sidebarchat%3A%2F%2F-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Zero Dependencies" src="https://img.shields.io/badge/dependencies-0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-sidebar-chat"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-sidebar-chat?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-sidebar-chat/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-sidebar-chat?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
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
  <a href="#обзор">01 Обзор</a> &nbsp;&nbsp;
  <a href="#установка-и-использование">02 Установка</a> &nbsp;&nbsp;
  <a href="#протокол-и-мост">03 Протокол</a> &nbsp;&nbsp;
  <a href="#интеграция-с-workflow">04 Интеграция</a> &nbsp;&nbsp;
  <a href="#структура-репозитория">05 Репозиторий</a> &nbsp;&nbsp;
</p>
</div>

**Лёгкий нативный чат в боковой панели в правой боковой панели DeepSeek Harness (DSH).** Открывает любую сессию или историю субагента в точном рендерере основного чата — с блоками рассуждений, вызовами инструментов, diff и Markdown — автоматически скрывая поле ввода.

<p align="center">
  <img alt="Предпросмотр интерфейса просмотра чата только для чтения" src="../../docs/preview.svg" width="100%" />
</p>

> **Единственная ответственность**: Лицензия [MIT](../../LICENSE), **ноль внешних зависимостей, ноль состояния на сервере и никакого вмешательства в основной чат**. Работает автономно или в паре с [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow).

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Обзор

| Параметр | Простой транскрипт | Основной чат | `dsh-sidebar-chat` |
| --- | --- | --- | --- |
| **Рендерер** | Упрощённый текст | Нативный чат DSH | **Нативный чат DSH 1:1** |
| **Инструменты / Мысли / Diff** | Частично | Полностью | **Полностью** |
| **Поле ввода** | Нет | Есть | **Скрыто автоматически (только чтение)** |
| **Расположение** | Поверх экрана | Смена вида | **Отдельная вкладка в правой панели** |

- Регистрирует протокол ресурсов `dsh-resource://sidebarchat/session/<sessionId>` и тип вкладки `dshSidebarChat`.
- Удерживает ссылку на сессию (`sessions.retain`) пока вкладка открыта и немедленно освобождает (`reference.release()`) при закрытии.
- По умолчанию передаёт `mode=unknown`, обеспечивая совместимость как с `continuable`, так и с `one-shot` субагентами.

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Установка и использование

### Требования

| Зависимость | Требование | Примечания |
| --- | --- | --- |
| <img alt="DSH" src="../assets/logo-dsh.png" width="16" height="16" align="absmiddle" /> DeepSeek Harness | `>= 0.2.2-rc.1 < 0.3.0` | Работает в Web и Desktop |
| Зависимости рантайма | Нет | Чистый клиентский ESM-модуль |

Установите напрямую из npm ([`@ddnoodles/dsh-sidebar-chat`](https://www.npmjs.com/package/@ddnoodles/dsh-sidebar-chat)):

```bash
# Профиль CLI / Web
dsh plugin --profile web add @ddnoodles/dsh-sidebar-chat

# Профиль Desktop (после закрытия Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-sidebar-chat
```

### Установка плагина

Скачайте `ddnoodles-dsh-sidebar-chat-0.1.4.tgz` из [Releases](https://github.com/DDNdles/dsh-sidebar-chat/releases) или упакуйте локально:

```bash
git clone https://github.com/DDNdles/dsh-sidebar-chat.git
cd dsh-sidebar-chat
npm test
npm pack --pack-destination ~/.dsh/plugin-cache
```

**Вариант 1: Профиль CLI / Web**

```bash
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-sidebar-chat-0.1.4.tgz
```

**Вариант 2: Desktop-клиент**

Установите `.tgz` через **Настройки → Плагины → Установить из файла** или через CLI Desktop и перезапустите клиент:

```powershell
& "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add "$env:USERPROFILE\.dsh\plugin-cache\ddnoodles-dsh-sidebar-chat-0.1.4.tgz"
```

<img alt="03" src="../assets/route-03.svg" width="100%" />

## Протокол и мост

Любой клиентский плагин может открыть вкладку только для чтения без жёсткой связности:

### Вариант 1: Ресурсный URI (`ctx.sidebarRight.openResource`)

```ts
const address =
  `dsh-resource://sidebarchat/session/${encodeURIComponent(sessionId)}` +
  `?parent=${encodeURIComponent(parentSessionId)}&mode=unknown&title=${encodeURIComponent(label)}`;

ctx.sidebarRight.openResource(address, {
  kind: 'dshSidebarChat',
  preferNewPane: false,
});
```

| Параметр | Обязателен | По умолчанию | Описание |
| --- | --- | --- | --- |
| `<sessionId>` | Да | — | ID целевой сессии (или `childSessionId` субагента) |
| `parent` | Нет | — | ID родительской сессии `parentSessionId` для субагента |
| `mode` | Нет | `unknown` | Режим: `unknown` (автоопределение) / `continuable` / `one-shot` |
| `title` | Нет | Заголовок сессии | Пользовательский заголовок вкладки |

### Вариант 2: Глобальный мост (`globalThis.__DSH_SIDEBAR_CHAT__`)

```ts
globalThis.__DSH_SIDEBAR_CHAT__?.openSession({
  sessionId,
  parentSessionId,
  title: label,
  mode: 'unknown',
  preferNewPane: false,
});
```

<img alt="04" src="../assets/route-04.svg" width="100%" />

## Интеграция с workflow

Бесшовно работает в паре с [`dsh-workflow`](https://github.com/DDNdles/dsh-workflow):

1. Включите **Динамические процессы** (`dsh-workflow`) и **Чат в боковой панели** (`dsh-sidebar-chat`).
2. Нажмите на любого субагента в карточке чата, доке или на вкладке деталей запуска.
3. Полная нативная история субагента откроется справа без поля ввода.

<img alt="05" src="../assets/route-05.svg" width="100%" />

## Структура репозитория

```text
dsh-sidebar-chat/
├── client.js                 # Ядро клиента: sidebarchat://, боковая вкладка, нативный чат и глобальный мост
├── index.js                  # Хост-заглушка Cordis для публикации exports["./client"]
├── cordis.patch.yml          # Декларация бандла Cordis
├── icon.svg                  # Чёткая синяя минималистичная иконка 64×64
├── locale/                   # 8 официальных языков DSH (zh / en / ja / de / es / fr / pt / ru)
├── docs/                     # Документация деталей плагина и превью SVG
├── test.mjs                  # Тесты Node без внешних зависимостей
└── package.json              # Метаданные бандла DSH
```

Запуск локальных тестов:

```bash
npm test
```
