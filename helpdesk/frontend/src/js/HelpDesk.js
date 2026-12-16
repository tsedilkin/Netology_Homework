import TicketForm from './TicketForm';
import TicketView from './TicketView';
import {
  getApiUrl,
  setApiUrl,
  isLikelyUnreachableLocalBackend,
  backendHelpMessage,
  pagesLocalhostHint,
} from './config';

/**
 * Основной класс приложения
 */
export default class HelpDesk {
  constructor(container, ticketService) {
    if (!(container instanceof HTMLElement)) {
      throw new Error('This is not HTML element!');
    }
    this.container = container;
    this.ticketService = ticketService;
    this.tickets = [];
    this.expandedId = null;
    this.expandedDescription = '';
    this.loading = false;
  }

  init() {
    this.container.innerHTML = `
      <div class="helpdesk">
        <div class="helpdesk__config">
          <label class="helpdesk__config-label" for="api-url">Адрес backend (API)</label>
          <div class="helpdesk__config-row">
            <input
              id="api-url"
              class="helpdesk__config-input"
              type="url"
              placeholder="http://localhost:7070 или https://….onrender.com"
              autocomplete="off"
            />
            <button type="button" class="btn" data-action="save-api">Сохранить</button>
          </div>
          <p class="helpdesk__config-help">
            Можно также открыть страницу с <code>?host=https://YOUR_HOST</code>
            — адрес сохранится в localStorage.
          </p>
          <p class="helpdesk__hint" data-id="api-hint" hidden></p>
        </div>
        <div class="helpdesk__toolbar">
          <button type="button" class="btn btn--add" data-action="add">Добавить тикет</button>
        </div>
        <div class="helpdesk__loader" hidden>Загрузка…</div>
        <div class="helpdesk__list"></div>
      </div>
    `;

    this.listEl = this.container.querySelector('.helpdesk__list');
    this.loaderEl = this.container.querySelector('.helpdesk__loader');
    this.apiInput = this.container.querySelector('#api-url');
    this.hintEl = this.container.querySelector('[data-id="api-hint"]');

    this.apiInput.value = getApiUrl();

    if (isLikelyUnreachableLocalBackend()) {
      this.showHint(pagesLocalhostHint());
    }

    this.container.querySelector('[data-action="save-api"]').addEventListener('click', () => {
      this.applyApiFromInput();
    });

    this.apiInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        this.applyApiFromInput();
      }
    });

    this.container.querySelector('[data-action="add"]').addEventListener('click', () => {
      this.onAdd();
    });

    this.listEl.addEventListener('click', (event) => this.onListClick(event));
    this.loadTickets();
  }

  showHint(text) {
    this.hintEl.hidden = false;
    this.hintEl.textContent = text;
  }

  hideHint() {
    this.hintEl.hidden = true;
    this.hintEl.textContent = '';
  }

  applyApiFromInput() {
    const url = this.apiInput.value.trim().replace(/\/$/, '');
    if (!url) {
      this.showHint('Укажите адрес сервера (например http://localhost:7070)');
      return;
    }

    try {
      const parsed = new URL(url);
      if (!/^https?:$/i.test(parsed.protocol)) {
        throw new Error('bad protocol');
      }
    } catch (e) {
      this.showHint('Некорректный URL. Пример: https://your-service.onrender.com');
      return;
    }

    setApiUrl(url);
    this.ticketService.setBaseUrl(url);
    this.apiInput.value = url;
    this.hideHint();
    this.loadTickets();
  }

  setLoading(isLoading) {
    this.loading = isLoading;
    this.loaderEl.hidden = !isLoading;
  }

  loadTickets() {
    this.setLoading(true);
    this.ticketService.list((error, data) => {
      this.setLoading(false);
      if (error) {
        console.error(error);
        this.listEl.innerHTML = `<p class="helpdesk__error">Не удалось загрузить тикеты</p>`;
        this.showHint(backendHelpMessage(this.ticketService.baseUrl));
        return;
      }
      this.hideHint();
      this.tickets = data || [];
      this.renderList();
    });
  }

  renderList() {
    this.listEl.innerHTML = '';
    this.tickets.forEach((ticket) => {
      const node = TicketView.renderTicket(ticket, {
        expanded: this.expandedId === ticket.id,
        description: this.expandedDescription,
      });
      this.listEl.appendChild(node);
    });
  }

  onListClick(event) {
    const actionEl = event.target.closest('[data-action]');
    const ticketEl = event.target.closest('.ticket');
    if (!ticketEl) {
      return;
    }

    const { id } = ticketEl.dataset;
    const action = actionEl ? actionEl.dataset.action : 'expand';

    if (action === 'toggle') {
      this.onToggle(id);
      return;
    }
    if (action === 'edit') {
      this.onEdit(id);
      return;
    }
    if (action === 'delete') {
      this.onDelete(id);
      return;
    }
    if (action === 'expand') {
      this.onExpand(id);
    }
  }

  onAdd() {
    TicketForm.open({ title: 'Добавить тикет' }).then((result) => {
      if (!result) {
        return;
      }
      this.setLoading(true);
      this.ticketService.create(
        {
          id: null,
          name: result.name,
          description: result.description,
          status: false,
        },
        (error) => {
          this.setLoading(false);
          if (error) {
            console.error(error);
            this.showHint(backendHelpMessage(this.ticketService.baseUrl));
            return;
          }
          this.loadTickets();
        },
      );
    });
  }

  onEdit(id) {
    this.setLoading(true);
    this.ticketService.get(id, async (error, ticket) => {
      this.setLoading(false);
      if (error || !ticket) {
        console.error(error);
        this.showHint(backendHelpMessage(this.ticketService.baseUrl));
        return;
      }

      const result = await TicketForm.open({
        title: 'Изменить тикет',
        name: ticket.name,
        description: ticket.description || '',
      });

      if (!result) {
        return;
      }

      this.setLoading(true);
      this.ticketService.update(
        id,
        {
          name: result.name,
          description: result.description,
        },
        (updateError) => {
          this.setLoading(false);
          if (updateError) {
            console.error(updateError);
            this.showHint(backendHelpMessage(this.ticketService.baseUrl));
            return;
          }
          if (this.expandedId === id) {
            this.expandedDescription = result.description;
          }
          this.loadTickets();
        },
      );
    });
  }

  onDelete(id) {
    TicketForm.confirmDelete().then((confirmed) => {
      if (!confirmed) {
        return;
      }
      this.setLoading(true);
      this.ticketService.delete(id, (error) => {
        this.setLoading(false);
        if (error) {
          console.error(error);
          this.showHint(backendHelpMessage(this.ticketService.baseUrl));
          return;
        }
        if (this.expandedId === id) {
          this.expandedId = null;
          this.expandedDescription = '';
        }
        this.loadTickets();
      });
    });
  }

  onToggle(id) {
    const ticket = this.tickets.find((item) => item.id === id);
    if (!ticket) {
      return;
    }
    this.setLoading(true);
    this.ticketService.update(id, { status: !ticket.status }, (error) => {
      this.setLoading(false);
      if (error) {
        console.error(error);
        this.showHint(backendHelpMessage(this.ticketService.baseUrl));
        return;
      }
      this.loadTickets();
    });
  }

  onExpand(id) {
    if (this.expandedId === id) {
      this.expandedId = null;
      this.expandedDescription = '';
      this.renderList();
      return;
    }

    this.setLoading(true);
    this.ticketService.get(id, (error, ticket) => {
      this.setLoading(false);
      if (error || !ticket) {
        console.error(error);
        this.showHint(backendHelpMessage(this.ticketService.baseUrl));
        return;
      }
      this.expandedId = id;
      this.expandedDescription = ticket.description || '';
      this.renderList();
    });
  }
}
