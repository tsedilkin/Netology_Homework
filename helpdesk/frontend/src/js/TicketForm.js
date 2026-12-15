/**
 * Класс для создания формы создания/редактирования тикета.
 */
export default class TicketForm {
  constructor({ title = 'Добавить тикет', name = '', description = '' } = {}) {
    this.title = title;
    this.name = name;
    this.description = description;
  }

  render() {
    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';
    modal.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true">
        <h2 class="modal__title">${this.title}</h2>
        <label class="modal__label">
          Краткое описание
          <input class="modal__input" type="text" name="name" value="${this.escape(
            this.name,
          )}" />
        </label>
        <label class="modal__label">
          Подробное описание
          <textarea class="modal__textarea" name="description">${this.escape(
            this.description,
          )}</textarea>
        </label>
        <div class="modal__actions">
          <button type="button" class="btn" data-action="cancel">Отмена</button>
          <button type="button" class="btn" data-action="ok">Ok</button>
        </div>
      </div>
    `;
    return modal;
  }

  escape(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  static open(options = {}) {
    return new Promise((resolve) => {
      const form = new TicketForm(options);
      const modal = form.render();
      const nameInput = modal.querySelector('[name="name"]');
      const descriptionInput = modal.querySelector('[name="description"]');

      const close = (result) => {
        modal.remove();
        resolve(result);
      };

      modal.addEventListener('click', (event) => {
        if (event.target === modal) {
          close(null);
        }
      });

      modal.querySelector('[data-action="cancel"]').addEventListener('click', () => {
        close(null);
      });

      modal.querySelector('[data-action="ok"]').addEventListener('click', () => {
        const name = nameInput.value.trim();
        if (!name) {
          nameInput.focus();
          return;
        }
        close({
          name,
          description: descriptionInput.value.trim(),
        });
      });

      document.body.appendChild(modal);
      nameInput.focus();
    });
  }

  static confirmDelete() {
    return new Promise((resolve) => {
      const modal = document.createElement('div');
      modal.className = 'modal-backdrop';
      modal.innerHTML = `
        <div class="modal modal--confirm" role="dialog" aria-modal="true">
          <h2 class="modal__title">Удалить тикет</h2>
          <p class="modal__text">
            Вы уверены, что хотите удалить тикет? Это действие необратимо.
          </p>
          <div class="modal__actions">
            <button type="button" class="btn" data-action="cancel">Отмена</button>
            <button type="button" class="btn" data-action="ok">Ok</button>
          </div>
        </div>
      `;

      const close = (result) => {
        modal.remove();
        resolve(result);
      };

      modal.addEventListener('click', (event) => {
        if (event.target === modal) {
          close(false);
        }
      });

      modal.querySelector('[data-action="cancel"]').addEventListener('click', () => {
        close(false);
      });

      modal.querySelector('[data-action="ok"]').addEventListener('click', () => {
        close(true);
      });

      document.body.appendChild(modal);
    });
  }
}
