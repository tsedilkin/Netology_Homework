import { listFiles, uploadFile, deleteFile } from './api';

const root = document.getElementById('root');

root.innerHTML = `
  <div class="app">
    <div class="dropzone" data-dropzone>
      <div class="dropzone__text">Drag and Drop files here or Click to select</div>
      <input class="dropzone__input" type="file" accept="image/*" multiple />
    </div>
    <div class="status" data-status></div>
    <div class="gallery" data-gallery></div>
  </div>
`;

const dropzone = root.querySelector('[data-dropzone]');
const input = root.querySelector('.dropzone__input');
const gallery = root.querySelector('[data-gallery]');
const statusEl = root.querySelector('[data-status]');

function setStatus(text, isError = false) {
  statusEl.textContent = text || '';
  statusEl.classList.toggle('status--error', Boolean(isError));
}

function renderFiles(files) {
  gallery.innerHTML = '';
  files.forEach((file) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <img class="card__image" src="${file.path}" alt="${file.filename}" />
      <button type="button" class="card__remove" data-id="${file.id}" aria-label="Удалить">×</button>
    `;
    gallery.appendChild(card);
  });
}

async function refresh() {
  try {
    setStatus('Загрузка…');
    const files = await listFiles();
    renderFiles(files);
    setStatus('');
  } catch (error) {
    console.error(error);
    setStatus('Не удалось загрузить список файлов', true);
  }
}

async function handleFiles(fileList) {
  const files = Array.from(fileList || []);
  if (!files.length) {
    return;
  }

  setStatus('Загрузка файлов…');
  try {
    for (const file of files) {
      await uploadFile(file);
    }
    await refresh();
  } catch (error) {
    console.error(error);
    setStatus(error.message || 'Ошибка загрузки', true);
  }
}

dropzone.addEventListener('click', () => input.click());

input.addEventListener('change', () => {
  handleFiles(input.files);
  input.value = '';
});

['dragenter', 'dragover'].forEach((eventName) => {
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.classList.add('dropzone--active');
  });
});

['dragleave', 'drop'].forEach((eventName) => {
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.classList.remove('dropzone--active');
  });
});

dropzone.addEventListener('drop', (event) => {
  handleFiles(event.dataTransfer.files);
});

gallery.addEventListener('click', async (event) => {
  const button = event.target.closest('.card__remove');
  if (!button) {
    return;
  }

  const { id } = button.dataset;
  try {
    setStatus('Удаление…');
    await deleteFile(id);
    await refresh();
  } catch (error) {
    console.error(error);
    setStatus(error.message || 'Ошибка удаления', true);
  }
});

refresh();
