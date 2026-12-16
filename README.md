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

По умолчанию frontend ходит на `http://localhost:7070` — этого достаточно для локальной разработки.

### Важно про GitHub Pages

Frontend на Pages — это только статика. Backend (Express) на Pages **не работает**.

Без запущенного/задеплоенного сервера запросы уйдут на недоступный адрес (по умолчанию `localhost:7070`) и тикеты не загрузятся. На Pages клиент сразу подскажет, что нужен backend, и даст поле для URL сервера.

**Что сделать для демо на Pages:**

1. Задеплойте `helpdesk/backend` (например на [Render](https://render.com)).
2. Укажите URL backend одним из способов:
   - поле «Адрес backend» на странице (сохраняется в `localStorage`);
   - query-параметр: `?host=https://YOUR-SERVICE.onrender.com`;
   - переменная репозитория GitHub Actions `API_URL` (подхватывается при сборке).

Пример для Pages с Render:

`https://tsedilkin.github.io/Netology_Homework/?host=https://YOUR-SERVICE.onrender.com`

Пример для Pages с локальным сервером (браузер на том же компьютере):

`https://tsedilkin.github.io/Netology_Homework/?host=http://localhost:7070`

### Деплой frontend

Сборка и публикация на GitHub Pages — через `.github/workflows/web.yml` (npm + Webpack).  
Опционально задайте `vars.API_URL` в настройках репозитория — URL попадёт в production-сборку.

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
