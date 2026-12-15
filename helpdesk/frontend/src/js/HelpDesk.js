import TicketForm from './TicketForm';
import TicketView from './TicketView';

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
        <div class="helpdesk__toolbar">
          <button type="button" class="btn btn--add" data-action="add">Добавить тикет</button>
        </div>
        <div class="helpdesk__loader" hidden>Загрузка…</div>
        <div class="helpdesk__list"></div>
      </div>
    `;

    this.listEl = this.container.querySelector('.helpdesk__list');
    this.loaderEl = this.container.querySelector('.helpdesk__loader');

    this.container.querySelector('[data-action="add"]').addEventListener('click', () => {
      this.onAdd();
    });

    this.listEl.addEventListener('click', (event) => this.onListClick(event));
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
        return;
      }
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
        return;
      }
      this.expandedId = id;
      this.expandedDescription = ticket.description || '';
      this.renderList();
    });
  }
}
