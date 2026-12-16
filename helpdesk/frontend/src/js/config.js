const DEFAULT_API_URL = 'http://localhost:7070';
const STORAGE_KEY = 'helpdeskApiUrl';

function fromQuery(key) {
  try {
    return new URLSearchParams(window.location.search).get(key);
  } catch (e) {
    return null;
  }
}

/**
 * Приоритет: ?host= → localStorage → process.env.API_URL (сборка) → localhost.
 */
export function getApiUrl() {
  return (
    fromQuery('host') ||
    window.localStorage.getItem(STORAGE_KEY) ||
    process.env.API_URL ||
    DEFAULT_API_URL
  ).replace(/\/$/, '');
}

/** Сохраняет URL API в localStorage (перекрывает дефолт localhost). */
export function setApiUrl(url) {
  const value = String(url || '').trim().replace(/\/$/, '');
  if (!value) {
    return;
  }
  window.localStorage.setItem(STORAGE_KEY, value);
}

/**
 * Страница не на localhost, а API всё ещё указывает на localhost —
 * типичный случай GitHub Pages без задеплоенного backend.
 */
export function isLikelyUnreachableLocalBackend() {
  const pageHost = window.location.hostname;
  const isLocalPage =
    pageHost === 'localhost' ||
    pageHost === '127.0.0.1' ||
    pageHost === '[::1]';
  if (isLocalPage) {
    return false;
  }

  try {
    const apiHost = new URL(getApiUrl()).hostname;
    return apiHost === 'localhost' || apiHost === '127.0.0.1';
  } catch (e) {
    return false;
  }
}

export function backendHelpMessage(apiUrl) {
  const host = apiUrl || getApiUrl();
  return [
    `Не удалось связаться с сервером (${host}).`,
    'Нужен запущенный backend (локально или на Render).',
    'Укажите адрес в поле ниже или откройте страницу с параметром:',
    '?host=https://YOUR_HOST',
  ].join(' ');
}

export function pagesLocalhostHint() {
  return [
    'Сейчас страница открыта не с localhost, а сервер по умолчанию — localhost:7070.',
    'Укажите URL задеплоенного backend (например Render) или запустите сервер локально',
    'и пропишите его адрес. Параметр: ?host=https://YOUR_HOST',
  ].join(' ');
}
