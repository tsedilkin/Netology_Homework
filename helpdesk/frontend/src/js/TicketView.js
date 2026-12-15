/**
 * Класс для отображения тикетов на странице.
 */
export default class TicketView {
  static formatDate(timestamp) {
    const date = new Date(timestamp);
    const pad = (value) => String(value).padStart(2, '0');
    return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${String(
      date.getFullYear(),
    ).slice(-2)} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  static renderTicket(ticket, { expanded = false, description = '' } = {}) {
    const item = document.createElement('article');
    item.className = 'ticket';
    item.dataset.id = ticket.id;
    item.innerHTML = `
      <div class="ticket__row">
        <button
          type="button"
          class="ticket__status ${ticket.status ? 'ticket__status--done' : ''}"
          data-action="toggle"
          aria-label="Статус"
        >${ticket.status ? '✓' : ''}</button>
        <div class="ticket__body" data-action="expand">
          <div class="ticket__name">${this.escape(ticket.name)}</div>
          ${
            expanded
              ? `<div class="ticket__description">${this.escape(
                  description || 'Нет подробного описания',
                )}</div>`
              : ''
          }
        </div>
        <time class="ticket__created">${this.formatDate(ticket.created)}</time>
        <button type="button" class="ticket__btn" data-action="edit" aria-label="Редактировать">✎</button>
        <button type="button" class="ticket__btn" data-action="delete" aria-label="Удалить">×</button>
      </div>
    `;
    return item;
  }

  static escape(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/\n/g, '<br>');
  }
}
