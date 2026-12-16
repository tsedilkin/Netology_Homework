import createRequest from './api/createRequest';
import { getApiUrl } from './config';

/**
 * Класс для связи с сервером.
 */
export default class TicketService {
  constructor(baseUrl = getApiUrl()) {
    this.baseUrl = String(baseUrl || '').replace(/\/$/, '');
  }

  setBaseUrl(baseUrl) {
    this.baseUrl = String(baseUrl || '').replace(/\/$/, '');
  }

  buildUrl(method, id) {
    const params = new URLSearchParams({ method });
    if (id) {
      params.set('id', id);
    }
    return `${this.baseUrl}/?${params.toString()}`;
  }

  list(callback) {
    createRequest({
      url: this.buildUrl('allTickets'),
      method: 'GET',
    })
      .then((data) => callback(null, data))
      .catch((error) => callback(error));
  }

  get(id, callback) {
    createRequest({
      url: this.buildUrl('ticketById', id),
      method: 'GET',
    })
      .then((data) => callback(null, data))
      .catch((error) => callback(error));
  }

  create(data, callback) {
    createRequest({
      url: this.buildUrl('createTicket'),
      method: 'POST',
      data,
    })
      .then((result) => callback(null, result))
      .catch((error) => callback(error));
  }

  update(id, data, callback) {
    createRequest({
      url: this.buildUrl('updateById', id),
      method: 'POST',
      data,
    })
      .then((result) => callback(null, result))
      .catch((error) => callback(error));
  }

  delete(id, callback) {
    createRequest({
      url: this.buildUrl('deleteById', id),
      method: 'GET',
    })
      .then((result) => callback(null, result))
      .catch((error) => callback(error));
  }
}
