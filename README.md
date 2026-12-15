# HelpDesk / Image Manager — AHJ «Работа с HTTP»

![CI](https://github.com/tsedilkin/Netology_Homework/actions/workflows/web.yml/badge.svg)

**GitHub Pages (HelpDesk frontend):** https://tsedilkin.github.io/Netology_Homework/

---

## HelpDesk

Мини-проект управления заявками.

### Структура

- `helpdesk/frontend` — Webpack-приложение (список тикетов, модалки, API)
- `helpdesk/backend` — Express API из шаблона Netology

### Локальный запуск

```bash
# backend
cd helpdesk/backend
npm install
npm start
# http://localhost:7070

# frontend (в другом терминале)
cd helpdesk/frontend
npm install
npm start
# http://localhost:8080
```

Для GitHub Pages укажите URL бэкенда (например, Render) в переменной репозитория `API_URL`.

### Деплой frontend

Сборка и публикация на GitHub Pages — через `.github/workflows/web.yml` (npm + Webpack).

---

## Image Manager (задача со ★)

Frontend собирается Webpack’ом **в `image-manager/backend/public`**, а backend раздаёт его через `express.static` так же, как загруженные картинки (`/download`).

### Структура

- `image-manager/frontend` — DnD-загрузка, превью, удаление
- `image-manager/backend` — API `/files` + статика frontend + `uploads`

### Запуск

```bash
cd image-manager
npm run install:all
npm run build
npm start
# открыть http://localhost:3000
```

Разработка frontend с proxy на backend:

```bash
# терминал 1
cd image-manager/backend && npm start

# терминал 2
cd image-manager/frontend && npm start
# http://localhost:8081
```
