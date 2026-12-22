# Архитектура приложения

## 1. Обзор

Веб-приложение для статистики поездок на электромобиле. Клиент — SPA на Next.js, сервер — REST API на NestJS, данные — PostgreSQL. Статистика рассчитывается на сервере, клиент отображает готовые агрегаты и сырые поездки.

| Слой           | Технологии                                         |
| -------------- | -------------------------------------------------- |
| Frontend       | TypeScript, Next.js (App Router), TanStack Query   |
| Backend        | Node.js, TypeScript, NestJS                        |
| База данных    | PostgreSQL, Prisma (схема, миграции, клиент)       |
| Аутентификация | JWT access-токен + refresh-токен в httpOnly cookie |
| Общий контракт | `packages/shared` — типы DTO и enum'ы              |

## 2. Структура репозитория

Монорепозиторий на npm workspaces:

```
apps/
  web/                  Next.js
    src/
      app/              маршруты App Router
      features/         доменные модули: auth, cars, trips, stats, settings
      shared/           api-клиент, query-client, UI-примитивы
  api/                  NestJS
    src/
      auth/
      cars/
      trips/
      stats/
      settings/
      prisma/           PrismaModule, PrismaService
    prisma/
      schema.prisma
      migrations/
packages/
  shared/               типы DTO, enum'ы (RangeStandard, Currency)
```

## 3. Frontend

Next.js отвечает за оболочку, маршрутизацию и layouts. Данные загружаются клиентскими компонентами через TanStack Query: SSR/RSC для данных не применяется, приложение персональное и не индексируется.

Маршруты:

| Путь                  | Экран                           |
| --------------------- | ------------------------------- |
| `/login`, `/register` | Вход и регистрация              |
| `/cars`               | Список профилей автомобилей     |
| `/cars/[carId]/trips` | Журнал поездок автомобиля       |
| `/cars/[carId]/stats` | Статистика автомобиля за период |
| `/settings`           | Цена энергии и валюта           |

Ключи кэша TanStack Query: `['cars']`, `['trips', carId]`, `['stats', carId, period]`, `['settings']`. Мутации поездок инвалидируют `['trips', carId]` и `['stats', carId]`; мутации профиля — `['cars']` и зависимые ключи.

API-клиент — обёртка над `fetch`:

- подставляет access-токен из памяти в заголовок `Authorization: Bearer`;
- при ответе 401 выполняет один silent refresh (`POST /auth/refresh`, cookie отправляется автоматически) и повторяет исходный запрос; параллельные 401 ждут один общий промис обновления;
- при неудачном refresh очищает состояние аутентификации и перенаправляет на `/login`.

Access-токен хранится в памяти JS и восстанавливается при перезагрузке страницы через silent refresh. Refresh-токен клиенту недоступен (httpOnly cookie).

## 4. Backend

NestJS, REST, модули по доменам: `AuthModule`, `CarsModule`, `TripsModule`, `StatsModule`, `SettingsModule`, `PrismaModule`.

Слои: controller (HTTP, валидация DTO) → service (бизнес-логика, проверка владения) → Prisma. Глобальный `ValidationPipe` с `whitelist` и `forbidNonWhitelisted`; DTO-классы с декораторами class-validator реализуют типы из `packages/shared`.

Проверка владения: каждый запрос к автомобилям, поездкам и статистике фильтруется по `userId` из JWT. Доступ к поездке проверяется через владение автомобилем. Проверка выполняется в service, а не в controller.

Единый формат ошибки: `{ statusCode, message, error }`.

## 5. Модель данных

Связи: User 1—N Car 1—N Trip; User 1—1 UserSettings; User 1—N RefreshToken. Удаление автомобиля каскадно удаляет его поездки, удаление пользователя — его автомобили и настройки.

### User

| Поле         | Описание                   | Значения / примечания |
| ------------ | -------------------------- | --------------------- |
| id           | Идентификатор пользователя | uuid, первичный ключ  |
| email        | Адрес для входа            | Строка, unique        |
| passwordHash | Хэш пароля                 | argon2id              |
| createdAt    | Дата регистрации           | timestamp             |

### Car

| Поле               | Описание                     | Значения / примечания       |
| ------------------ | ---------------------------- | --------------------------- |
| id                 | Идентификатор профиля        | uuid, первичный ключ        |
| userId             | Владелец                     | FK на User, индекс          |
| name               | Название авто                | Строка                      |
| batteryCapacityKwh | Полезная ёмкость батареи     | Decimal, > 0                |
| passportRangeKm    | Паспортный запас хода        | Decimal, > 0                |
| rangeStandard      | Стандарт расчёта запаса хода | enum: WLTP, EPA, CLTC, NEDC |
| createdAt          | Дата создания                | timestamp                   |

### Trip

| Поле                   | Описание              | Значения / примечания            |
| ---------------------- | --------------------- | -------------------------------- |
| id                     | Идентификатор поездки | uuid, первичный ключ             |
| carId                  | Автомобиль            | FK на Car, каскадное удаление    |
| tripDate               | Дата поездки          | date, индекс `(carId, tripDate)` |
| distanceKm             | Расстояние            | Decimal, > 0                     |
| consumptionKwhPer100Km | Средний расход        | Decimal, > 0, кВт·ч/100 км       |
| createdAt              | Дата записи           | timestamp                        |

### UserSettings

| Поле        | Описание          | Значения / примечания |
| ----------- | ----------------- | --------------------- |
| userId      | Владелец          | FK на User, unique    |
| energyPrice | Цена одного кВт·ч | Decimal, > 0          |
| currency    | Валюта стоимости  | enum Currency         |

### RefreshToken

| Поле      | Описание              | Значения / примечания                               |
| --------- | --------------------- | --------------------------------------------------- |
| id        | Идентификатор записи  | uuid, первичный ключ                                |
| userId    | Владелец              | FK на User                                          |
| tokenHash | Хэш refresh-токена    | Сам токен в БД не хранится                          |
| familyId  | Семейство ротации     | uuid; общий для цепочки обновлений одного входа     |
| isUsed    | Токен уже использован | boolean; повторное использование отзывает семейство |
| expiresAt | Срок действия         | timestamp                                           |

## 6. API

Все эндпоинты, кроме `register`, `login`, `refresh`, требуют access-токен.

| Метод  | Путь                      | Назначение                                      |
| ------ | ------------------------- | ----------------------------------------------- |
| POST   | `/auth/register`          | Создание учётной записи, выдача пары токенов    |
| POST   | `/auth/login`             | Вход, выдача пары токенов                       |
| POST   | `/auth/refresh`           | Ротация refresh-токена, новый access-токен      |
| POST   | `/auth/logout`            | Отзыв семейства refresh-токенов, очистка cookie |
| GET    | `/auth/me`                | Текущий пользователь                            |
| GET    | `/cars`                   | Список профилей пользователя                    |
| POST   | `/cars`                   | Создание профиля                                |
| GET    | `/cars/:id`               | Профиль автомобиля                              |
| PATCH  | `/cars/:id`               | Редактирование профиля                          |
| DELETE | `/cars/:id`               | Удаление профиля и его поездок                  |
| GET    | `/cars/:id/trips`         | Журнал поездок, пагинация и фильтр по датам     |
| POST   | `/cars/:id/trips`         | Добавление поездки                              |
| PATCH  | `/trips/:id`              | Редактирование поездки                          |
| DELETE | `/trips/:id`              | Удаление поездки                                |
| GET    | `/cars/:id/stats?from&to` | Агрегаты статистики за период                   |
| GET    | `/settings`               | Цена энергии и валюта                           |
| PATCH  | `/settings`               | Обновление настроек                             |

Ответ `GET /cars/:id/stats` (тип `CarStatsDto` в `packages/shared`):

- `realRange` — средний реальный запас хода, отклонение от паспорта в км и процентах, паспортное значение и стандарт;
- `consumption` — ряд `{ date, consumption }` для графика, средний, минимальный и максимальный расход;
- `cost` — суммарная энергия и стоимость за период;
- `summary` — количество поездок, общий пробег, суммарная энергия, средний расход, суммарная стоимость.

## 7. Аутентификация

Регистрация открытая: email + пароль, хэш argon2id.

Пара токенов при входе и регистрации:

- **access** — JWT, TTL 15 минут, payload `sub = userId`; клиент хранит в памяти, отправляет в `Authorization: Bearer`;
- **refresh** — случайный opaque-токен, в БД хранится хэш; TTL 30 дней; cookie `httpOnly`, `Secure`, `SameSite=Strict`, `Path=/auth`.

Ротация: при `POST /auth/refresh` найденный токен помечается использованным, создаётся новый в том же семействе (`familyId`). Использование уже использованного токена (reuse detection) отзывает всё семейство — признак кражи. Logout отзывает семейство и очищает cookie; access-токен доживает до своего TTL.

CSRF: refresh-cookie имеет `SameSite=Strict` и `Path=/auth`, поэтому cross-site запросы её не отправляют; остальные эндпоинты требуют заголовок `Authorization`, который браузер не подставляет автоматически.

Защита эндпоинтов: глобальный `JwtAuthGuard`, публичные маршруты помечаются декоратором `@Public`. Rate limiting на `/auth/*` (`@nestjs/throttler`) — открытая регистрация требует ограничения перебора и спама.

## 8. Расчёт статистики

Агрегации выполняются SQL-запросами через `$queryRaw` с фильтром по автомобилю и периоду. Формулы:

- энергия поездки = `distance × consumption / 100`;
- взвешенный средний расход = `SUM(distance × consumption) / SUM(distance)`;
- реальный запас хода = `batteryCapacity / средний расход × 100`;
- отклонение от паспорта = `реальный запас хода − passportRange`, в км и процентах;
- стоимость = `энергия × energyPrice` из настроек пользователя.

Средний расход — взвешенный по расстоянию, не среднее арифметическое по поездкам. Пустой период возвращает нулевые агрегаты и пустой ряд; клиент отображает пустое состояние.

## 9. Контракт между приложениями

`packages/shared` содержит типы DTO (`CreateCarDto`, `UpdateTripDto`, `CarStatsDto` и остальные), enum'ы `RangeStandard` и `Currency`. Backend DTO-классы реализуют эти типы, frontend использует их напрямую — имена и формы полей имеют один источник.

## 10. Разработка и развёртывание

- Локально: `npm install`, PostgreSQL в Docker, `prisma migrate dev`, `npm run dev` для обоих приложений.
- Переменные окружения API: `DATABASE_URL`, `JWT_SECRET`, TTL токенов, порт, origin клиента для CORS.
- CORS: точный origin фронтенда, `credentials: true`.
- Продакшен: docker-compose (postgres, api, web), HTTPS обязателен для `Secure` cookie; миграции — `prisma migrate deploy`.

## 11. Безопасность

- Изоляция данных: фильтрация по `userId` в service на каждом запросе.
- Валидация входных данных на границе API, отклонение неизвестных полей.
- Пароли — argon2id; refresh-токены в БД только хэшами.
- Rate limiting на аутентификации.
- Access-токен недоступен из localStorage; refresh — только httpOnly cookie.
