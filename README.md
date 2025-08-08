# E2E Playwright [![Team: QA](https://img.shields.io/static/v1?label=Team:&message=QA&color=blue)](https://git.sbereducation.site/sbo/e2e-tests)

## Установка и запуск тестов

1. [Настройте Git и Teleport](https://confluence.pcbltools.ru/confluence/pages/viewpage.action?spaceKey=~a.lazarev&title=Gitlab)
   для возможности работы с кодом.
2. Склонируйте репозиторий на свой локальный компьютер командой `git clone git@git.sbereducation.site:automation/platform-e2e-tests.git`
3. Установите Node.js 18 и yarn, если они еще не установлены. Рекомендуется использовать NVM.
4. Установите зависимости командой `yarn install`.
5. Запустите тесты:
   -  `yarn test-all` для запуска всех тестов;
   -  `yarn test-api` для запуска API тестов;
   -  `yarn test-ui` для запуска UI тестов.

[Дополнительные команды можно посмотреть здесь](https://confluence.pcbltools.ru/confluence/pages/viewpage.action?pageId=62725244)

Прежде чем приступать к работе с кодом необходимо ознакомиться
с [Тех. Соглашениями](https://confluence.pcbltools.ru/confluence/pages/viewpage.action?pageId=62724847)

## Поддерживаемые окружения

В данный момент набор тестов поддерживает следующие окружения:
- DEV;
- QA1 | QA2 | QA3;
- STAGE.

Для переключения используется переменная окружения ENV.
Пример:
- MacOS: `ENV=qa1 npx playwright test --config=tests-ui/playwright.config.ts`;
- Windows: `.\\node_modules\.bin\\cross-env ENV=qa1 npx playwright test --config=tests-ui/playwright.config.ts`.

## Добавление новых окружений

Для добавления новых окружений необходимо выполнить следующие шаги:

1. Добавить новую конфигурацию в файл `.env.{название окружения}`, заполнить его по аналогии ссылками на других
   окружениях.
2. Выполнять запуск тест с использованием переменной окружения `ENV={название окружения}`.

## Запуск тестов на CI/CD системе

Для запуска тестов на CI/CD системе необходимо выполнить следующие шаги:

1. Для прогона тестов в CI используется [оркестратор Moon](https://aerokube.com/moon/latest/).
2. Открыть [страницу Pipeline](https://git.sbereducation.site/sbo/e2e-tests/-/pipelines) репозитория в GitLab.
3. Нажать Run pipeline.
4. Заполнить переменные запуска (переменные окружения) или оставить по умолчанию для полного прогона на QA.
5. Нажать Run pipeline в нижней части страницы.

## Ссылки

- [Playwright](https://playwright.dev/)
- [Confluence QAA](https://confluence.pcbltools.ru/confluence/pages/viewpage.action?pageId=62724839)
- [Чат QAA по всем вопросам](https://mm.pcbltools.ru/slack-export/channels/sbo-qaa)

## Настройка ESlint и Prettier в WebStorm

Для использования ESlint и Prettier в WebStorm необходимо выполнить следующие действия:

1. Установить плагины ESlint и Prettier в WebStorm.
2. Настроить ESlint и Prettier в WebStorm.
3. Включить форматирование по сохранению.
4. Убедиться, что выбранный проект использует Node.js.

### Настройка ESlint и Prettier

Для настройки ESlint и Prettier в WebStorm необходимо выполнить следующие действия:

1. Открыть WebStorm.
2. Перейти в
   раздел `File` -> `Settings` -> `Languages & Frameworks` -> `JavaScript` -> `Code Quality Tools` -> `ESLint`.
3. Включить опцию `Automatic ESLint configuration`.
4. В поле `ESLint package` указать путь к установленному модулю ESlint.
5. В поле `Path to ESLint configuration file` указать путь к конфигурационному файлу `.eslintrc.js`, который находится в
   корневой директории проекта.
6. Перейти в раздел `File` -> `Settings` -> `Editor` -> `Code Style` -> `Prettier`.
7. Включить опцию `Enable`.
8. В поле `Prettier package` указать путь к установленному модулю Prettier.
9. В поле `Configuration file` указать путь к конфигурационному файлу `.prettierrc.js`, который находится в корневой
   директории проекта.

### Включение форматирования по сохранению

Чтобы включить форматирование по сохранению в WebStorm, необходимо выполнить следующие действия:

1. Открыть WebStorm.
2. Перейти в раздел `File` -> `Settings` -> `Editor` -> `General` -> `Auto Save`.
3. Включить опцию `Save files on frame deactivation` и `Trigger autosave in...` и выбрать `1000ms`.
4. Перейти в раздел `File` -> `Settings` -> `Appearance & Behavior` -> `System Settings`.
5. Включить опцию `Synchronize files on frame or editor tab activation`.

### Установка и использование Node.js

Для работы ESlint и Prettier необходимо, чтобы выбранный проект использовал Node.js.

1. Установить Node.js 16.15 на свой компьютер. (рекомендуется NVM)
2. Открыть WebStorm.
3. Перейти в раздел `File` -> `Settings` -> `Languages & Frameworks` -> `Node.js and NPM`.
4. Выбрать установленную версию Node.js в списке `Node interpreter`.

Теперь ESlint и Prettier будут работать в WebStorm, и код будет автоматически форматироваться при сохранении.
