# eco-calc-ev

Веб-приложение для статистики поездок на электромобиле: профиль авто, журнал поездок, реальный запас хода, динамика расхода, стоимость и сводные итоги.

- Требования продукта — [PRD.md](PRD.md)
- Техническая архитектура — [ARCHITECTURE.md](ARCHITECTURE.md)
- Правила участия и соглашение о коммитах — [CONTRIBUTING.md](CONTRIBUTING.md)

## Структура

Монорепозиторий на npm workspaces:

```
apps/
  web/                  Next.js (App Router) + TanStack Query
  api/                  NestJS (REST API)
packages/
  shared/               общий контракт: типы DTO и enum'ы
docker-compose.yml      PostgreSQL для локальной разработки
```

## Статус скелета

Каркас развёрнут: конфиги, маршруты, модули и обвязка готовы; места реализации помечены `TODO`-комментариями. Реализация выполняется разработчиком проекта; порядок работы — от модели данных к API и экранам.

## Требования

- Node.js >= 20 (npm >= 10 поставляется вместе с Node)
- Docker (для PostgreSQL)

## Запуск

1. Установить зависимости: `npm install`
2. Поднять PostgreSQL: `docker compose up -d`
3. Создать env-файлы:
   - `cp apps/api/.env.example apps/api/.env` — заполнить `JWT_SECRET`
   - `cp apps/web/.env.local.example apps/web/.env.local`
4. Собрать общий пакет: `npm run build -w @eco-calc-ev/shared`
5. После заполнения `apps/api/prisma/schema.prisma` (модели помечены TODO) применить миграции: `npm run prisma:migrate -w @eco-calc-ev/api`
6. Запустить оба приложения и watch общего пакета: `npm run dev`

Frontend — http://localhost:3000, API — http://localhost:3001.

## Скрипты

| Команда                                      | Действие                                                                                   |
| -------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `npm run dev`                                | Параллельно (concurrently): shared (tsc --watch), api (nest start --watch), web (next dev) |
| `npm run build`                              | Сборка: shared, затем api и web                                                            |
| `npm run dev:shared`                         | Только watch общего пакета                                                                 |
| `npm run dev:web`                            | Только frontend                                                                            |
| `npm run dev:api`                            | Только API                                                                                 |
| `npm run prisma:migrate -w @eco-calc-ev/api` | Миграции БД (dev)                                                                          |
| `npm run prisma:deploy -w @eco-calc-ev/api`  | Миграции БД (prod)                                                                         |
| `npm run format`                             | Prettier: форматирование репозитория                                                       |
| `npm run format:check`                       | Prettier: проверка стиля (для CI)                                                          |
| `npm run lint`                               | ESLint: проверка качества кода обоих приложений                                            |
| `npm run lint:fix`                           | ESLint: автоматические исправления                                                         |

## Переменные окружения API

| Переменная               | Назначение                         |
| ------------------------ | ---------------------------------- |
| `DATABASE_URL`           | Строка подключения PostgreSQL      |
| `JWT_SECRET`             | Секрет подписи access-токенов      |
| `ACCESS_TOKEN_TTL`       | TTL access-токена (например `15m`) |
| `REFRESH_TOKEN_TTL_DAYS` | TTL refresh-токена в днях          |
| `PORT`                   | Порт API (по умолчанию 3001)       |
| `WEB_ORIGIN`             | Origin фронтенда для CORS          |

## Проверка каркаса

1. `npm install` — зависимости установлены, создан `package-lock.json`, ошибок нет.
2. `docker compose up -d` — контейнер postgres запущен, `docker compose ps` показывает статус running.
3. `npm run build -w @eco-calc-ev/shared` — появился `packages/shared/dist/index.js`.
4. `npm run dev:api` — в логе NestJS строки `Mapped {/auth/register, POST}`, `Mapped {/cars, GET}` и другие маршруты из контроллеров; приложение слушает порт 3001.
5. `curl http://localhost:3001/cars` — ответ 500 `{"statusCode":500,"message":"Internal server error"}`; в логе сервера строка `Error: TODO: GET /cars` (контроллеры — заглушки, это ожидаемо до реализации).
6. `npm run dev:web` — http://localhost:3000 открывает страницу-заглушку, маршруты `/login`, `/cars`, `/settings` отвечают 200.
7. `npm run lint` — завершается без ошибок и предупреждений; `npm run format:check` — «All matched files use Prettier code style!».
