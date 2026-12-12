<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/hero-en-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="../assets/hero-en.svg" />
  <img alt="dsh-archive-manager" src="../assets/hero-en.svg" width="100%" />
</picture>
<p>
  <a href="../../LICENSE"><img alt="License Apache-2.0" src="https://img.shields.io/badge/license-Apache_2.0-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../package.json"><img alt="Node >=24" src="https://img.shields.io/badge/node-%E2%89%A524-3A7BE0?style=flat-square&labelColor=24292F&logo=node.js&logoColor=white" /></a>
  <a href="../../package.json"><img alt="DSH 0.2.x" src="https://img.shields.io/badge/dsh-0.2.x-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="../../src/client/settings.tsx"><img alt="TypeScript 5.9" src="https://img.shields.io/badge/typescript-5.9-3A7BE0?style=flat-square&labelColor=24292F&logo=typescript&logoColor=white" /></a>
  <a href="../../src/client/archives.ts"><img alt="Native Archives" src="https://img.shields.io/badge/archives-project_grouped-3A7BE0?style=flat-square&labelColor=24292F" /></a>
  <a href="https://www.npmjs.com/package/@ddnoodles/dsh-archive-manager"><img alt="npm" src="https://img.shields.io/npm/v/@ddnoodles/dsh-archive-manager?style=flat-square&labelColor=24292F&color=3A7BE0&logo=npm&logoColor=white" /></a>
  <a href="https://github.com/DDNdles/dsh-archive-manager/releases"><img alt="Release" src="https://img.shields.io/github/v/release/DDNdles/dsh-archive-manager?style=flat-square&labelColor=24292F&color=3A7BE0&label=release" /></a>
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
  <a href="#возможности-и-интерфейс">03 Возможности</a> &nbsp;&nbsp;
  <a href="#интеграция">04 Интеграция</a> &nbsp;&nbsp;
  <a href="#структура">05 Структура</a>
</p>
</div>

**Плагин управления архивами по проектам для DeepSeek Harness (DSH).** Откройте **Настройки → Управление архивами**, чтобы просматривать архивные диалоги с группировкой по проектам, искать по названию, ID или пути, сортировать группы и восстанавливать один диалог, найденные совпадения или всю группу обратно в исходную боковую панель.

<p align="center">
  <img alt="Предпросмотр управления архивами" src="../../docs/preview.svg" width="100%" />
</p>

> **Границы дизайна и благодарности**: Никаких пользовательских событий сессии, дополнительного хранилища и лишних вкладок боковой панели — все элементы встроены в нативный раздел **Настройки → Управление архивами** с прямой подпиской на рабочие пространства DSH и проверкой прав `remoteAccess`. См. [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md) и [LICENSE](../../LICENSE).

<img alt="01" src="../assets/route-01.svg" width="100%" />

## Архитектура

| Слой | Компоненты | Назначение |
| --- | --- | --- |
| **Группировка и поиск** | `src/client/archives.ts` | Группирует архивы по нативным проектам, выполняет многопольный поиск с `NFKC`-нормализацией и отказоустойчивое пакетное восстановление |
| **Нативный UI настроек** | `src/client/settings.tsx` + `styles.ts` | Использует `@deepseek-ai/dsh-client-ui-primitives` и в реальном времени отслеживает проекты, сессии и права `remoteAccess` |
| **Слоты и локализация** | `src/client/index.tsx` + `locale/*.json` | Регистрирует `settings.section` и иконку, включает 8 языков и чисто удаляет ресурсы при выгрузке |
| **Точка входа хоста** | `src/host/index.ts` + `cordis.patch.yml` | Лёгкая точка входа для автоматического обнаружения загрузчиком пакетов DSH |

<img alt="02" src="../assets/route-02.svg" width="100%" />

## Установка и использование

Установите напрямую из npm ([`@ddnoodles/dsh-archive-manager`](https://www.npmjs.com/package/@ddnoodles/dsh-archive-manager)):

```bash
# Профиль CLI / Web
dsh plugin --profile web add @ddnoodles/dsh-archive-manager

# Профиль Desktop (после закрытия Desktop)
dsh plugin --profile desktop add @ddnoodles/dsh-archive-manager
```

```bash
git clone https://github.com/DDNdles/dsh-archive-manager.git
cd dsh-archive-manager
npm install
npm run verify
npm pack --pack-destination ~/.dsh/plugin-cache
dsh plugin --profile web add ~/.dsh/plugin-cache/ddnoodles-dsh-archive-manager-0.1.7.tgz
```

В Desktop-клиенте выберите `.tgz` в **Настройки → Плагины → Установить из файла**, затем перезапустите клиент и откройте **Настройки → Управление архивами**.

<img alt="03" src="../assets/route-03.svg" width="100%" />

## Возможности и интерфейс

- **Группировка по проектам**: Отображает имя проекта, путь и число архивов; диалоги без проекта собираются в «Без группы».
- **Поиск и сортировка**: Фильтрует по названию, ID, проекту или пути и переключает порядок между «Сначала новые» и «Сначала старые».
- **3 режима восстановления**: Восстанавливает один диалог, отфильтрованные совпадения или всю группу с сохранением исходного проекта и порядка.

<img alt="04" src="../assets/route-04.svg" width="100%" />

## Интеграция

Бесшовно работает с нативным архивированием DSH (включая архивы, созданные до установки плагина) и сопутствующими плагинами вроде [`dsh-toolsearch`](https://github.com/DDNdles/dsh-toolsearch).

<img alt="05" src="../assets/route-05.svg" width="100%" />

## Структура

`src/client/` (UI настроек, группировка, поиск, восстановление и стили), `src/host/` (точка входа хоста), `locale/` (8 языков), `docs/`, `scripts/`, `tests/`.
