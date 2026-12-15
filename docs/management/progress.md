# Project Progress

Обновлено: 2026-12-15

## Текущий этап
MVP, P1: auth hardening и Alembic-миграции сделаны; дальше — проекты и invite code.

## Сделано (P0)
- [x] Корневой `.gitignore` исключает `venv/`, `__pycache__/`, `*.pyc`, `.env`, `node_modules/`, `.next/`, `out/`, `.DS_Store`, `.vscode/`, `.idea/`, `*.log`.
- [x] `src/backend/requirements.txt` с зафиксированными версиями реально используемых пакетов.
- [x] Заполнен `config/.env.example` без секретов.
- [x] README: исправлена структура репозитория, добавлен How to Run (PostgreSQL, venv, backend, frontend).
- [x] CORS в FastAPI для `http://localhost:3000` и `http://127.0.0.1:3000`.
- [x] Вход через `POST /login`: реальный fetch, сохранение `access_token` и роли в localStorage, редирект по роли, вывод ошибки.
- [x] Страница регистрации через `POST /register`.
- [x] Заглушки `/dashboard/builder` и `/dashboard/client` (404 после входа больше нет).
- [x] Layout: `lang="ru"`, нормальный title/description; на главной оставлен один бренд.

## Сделано (P1)
- [x] Auth hardening: обязательный `SECRET_KEY` без fallback, строгий enum роли (`builder`/`client`), валидация пароля, JWT dependency, `GET /me`, безопасный `/check-db`.
- [x] Alembic: `alembic.ini`, `env.py` с `Base.metadata` и `DATABASE_URL` из `.env`, начальная миграция `users`/`projects`.
- [x] `create_all` убран из запуска приложения.
- [x] Существующая локальная БД приведена к целевой схеме (CHECK `user_role` на `users.role`) и помечена `alembic stamp head`; данные сохранены.
- [x] `alembic check` — расхождений нет; `/login` и `/me` проверены.

## Зафиксированная бизнес-логика
Подробно — в [decisions.md](decisions.md).

- Бригадир и заказчик связываются через invite code.
- Бюджет = материалы; неплановые расходы (саморезы и т.п.) идут в тот же бюджет материалов.
- Оплата за работу учитывается отдельно от материалов.
- Прогресс считается алгоритмически по выполненным задачам сметы, вручную не вводится.
- Роли — на уровне проекта; на MVP один проект — один заказчик.
- Поток: «Планировка» → предварительный план → «Смета» → прогресс.

## Следующие шаги (P1, осталось)
- CRUD проектов с полями из FR-03 (название, адрес, площадь, тип работ).
- Присоединение заказчика к проекту по invite code.
- Первые pytest-тесты: auth и расчёт сметы.
- Убрать глобальную `User.role` или согласовать её с решением D-001.

## Backlog к комиссии
- Литературный обзор: минимум 12 источников + analysis table (`docs/literature/literature_review.md` сейчас пуст).
- 3–5 интервью с пользователями: даты, участники, выводы.
- Verification plan: метрики, baseline и точный способ измерения (сейчас план есть, но он не привязан к автотестам).
- Убрать или обосновать Shop Price API в `docs/diagrams/system_context.md`.
- Смягчить или подтвердить источниками утверждения в `docs/comparisons/system_comparison.md`.
