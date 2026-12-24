# Что приготовить

[![CI](https://github.com/romakezik/recipe-app/actions/workflows/ci.yml/badge.svg)](https://github.com/romakezik/recipe-app/actions/workflows/ci.yml)

Веб-приложение для поиска рецептов через API TheMealDB и ведения личной кулинарной книги.

**[Открыть демо](https://recipe-app-rk.netlify.app/)**

## Возможности

- Поиск блюд по названию и фильтрация по категориям
- Личный кабинет: сохранение рецептов в избранное
- Создание, редактирование и удаление собственных рецептов с загрузкой фото
- Локальная история просмотренных блюд

## Стек

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS 4
- **Состояние и роутинг:** TanStack Query, Zustand, React Router
- **Формы и валидация:** React Hook Form, Zod
- **Backend и БД:** Supabase (PostgreSQL, Auth, Storage)
- **Тесты:** Vitest

## Запуск локально

1. Установите зависимости и запустите проект:
   ```bash
   npm install
   npm run dev
   ```

2. Для работы авторизации, избранного и своих рецептов создайте файл `.env` на основе `.env.example` и укажите ключи вашего проекта Supabase *(без ключей работает только поиск по каталогу)*.

## Скрипты

- `npm run build` — сборка проекта
- `npm run check` — проверка типов и линтер
- `npm test` — запуск тестов
