# E2E Tests with Playwright [![Team: QA](https://img.shields.io/static/v1?label=Team:&message=QA&color=blue)](https://gitlab.sdp.21-school.ru/s21_qa/s21-platform-tests)

---

# Оглавление

1. [Введение](#введение)
2. [Требования](#требования)
3. [Установка и подготовка окружения](#установка-и-подготовка-окружения)
4. [Структура проекта](#структура-проекта)
5. [Запуск тестов](#запуск-тестов)
6. [Работа с окружениями](#работа-с-окружениями)
7. [Настройка ESLint и Prettier](#настройка-eslint-и-prettier)
8. [Полезные ссылки](#полезные-ссылки)

---

# Введение

Перед началом работы с проектом необходимо ознакомиться с [Техническими соглашениями](https://confluence.21-school.ru/pages/viewpage.action?pageId=384120505).

Проект включает автоматизацию **UI** и **API** тестирования с использованием **Playwright**.

---

# Требования

- **Git** - [Скачать](https://git-scm.com/downloads);
- **Yarn** - [Инструкция по установке](https://yarnpkg.com/getting-started/install);
- **NVM (рекомендуется)** - [Репозиторий](https://github.com/nvm-sh/nvm);
- **WebStorm или другая IDE** - [Скачать WebStorm](https://www.jetbrains.com/webstorm/download/);
- **Node.js 18+** - [Скачать](https://nodejs.org/) или [установить через NVM](https://github.com/nvm-sh/nvm).

---

# Установка и подготовка окружения

### 1. Клонирование репозитория

```bash
git clone https://gitlab.sdp.21-school.ru/s21_qa/s21-platform-tests.git
```

### 2. Установка зависимостей

```bash
yarn && yarn generate-schema
```

---

# Структура проекта

    📁 tests-ui            - UI тесты
    📁 tests-api           - API тесты
    📁 scripts             - скрипты для сборки схемы и генерации типов
    📁 utils               - набор утили для организации тестирования
        └── envs           - конфигурации окружений (.env.sd01 и др.)
        └── graphql        - автогенерируемые схемы и типы для работы с GraphQL
        └── helpers        - набор утилит для генерации данных, работы с API, и тд.

Основные стандарты оформления и структуры завязаны на соглашениях QA и правилах общего стиля для школы 21.

---

# Запуск тестов

## На локальном окружение

### Запустить все тесты:

```bash
yarn test-all
```

### Только API:

```bash
yarn test-api
```

### Только UI:

```bash
yarn test-ui
```

## Запуск тестов в CI (GitLab Pipeline)

1.  Откройте страницу **[Pipelines](https://gitlab.sdp.21-school.ru/s21_qa/s21-platform-tests/-/pipelines)**;
2.  Нажмите на кнопку **New pipeline** в верхней части экрана;
3.  Укажите переменные окружения (или оставьте по умолчанию);
4.  Запустите pipeline путем нажатия на кнопку **New pipeline** в нижней части экрана.

---

# Работа с окружениями

На текущий момент поддерживаются следующие окружения: **sd01 - sd07**

## Запуск тестов на необходимом окружение

Для запуска тестов на необходимом окружение используется переменная окружения **ENV**.

### Примеры:

**macOS:**

```bash
ENV=sd01 yarn playwright test --config=tests-ui/playwright.config.ts
```

**Windows:**

```bash
.\\node_modules\.bin\\cross-env ENV=sd01 yarn playwright test --config=tests-ui/playwright.config.ts`
```

## Добавление новых окружений

1. Перейдите в каталог `utils/envs`;
1. Добавить новую конфигурацию в файл `.env.{название окружения}` и заполните по аналогии с существующими
   окружениях;
1. Выполнять запуск тест с использованием переменной окружения `ENV={название окружения}`.

---

# Настройка ESLint и Prettier

## WebStorm

### ESLint

`File → Settings → Languages & Frameworks → JavaScript → Code Quality Tools → ESLint`

- Включить **Automatic ESLint configuration**;
- Указать путь к `.eslintrc.js`.

### Prettier

`File → Settings → Editor → Code Style → Prettier`

- Включить **Enable**;
- Указать путь к `.prettierrc.js`.

### Автоформатирование

`File → Settings → Editor → General → Auto Save`

- Save files on frame deactivation;
- Trigger autosave → 1000ms.

---

# Полезные ссылки

- [Playwright Docs](https://playwright.dev/);
- [Confluence QAA](https://confluence.21-school.ru/pages/viewpage.action?pageId=384120486);
- [Чат QA Community](https://rocketchat-staff.21-school.ru/group/QA-Community).

---
