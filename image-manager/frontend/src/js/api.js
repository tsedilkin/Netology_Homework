const API_URL = (process.env.API_URL || '').replace(/\/$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, options);

  if (response.status === 204) {
    return null;
  }

  if (!response.ok) {
    let message = `HTTP ${response.status}`;
    try {
      const body = await response.json();
      message = body.message || message;
    } catch (e) {
      // ignore
    }
    throw new Error(message);
  }

  return response.json();
}

export function listFiles() {
  return request('/files').then((data) => data.files || []);
}

export function uploadFile(file) {
  const formData = new FormData();
  formData.append('file', file);
  return request('/files', {
    method: 'POST',
    body: formData,
  }).then((data) => data.file);
}

export function deleteFile(id) {
  return request(`/files/${id}`, {
    method: 'DELETE',
  });
}
