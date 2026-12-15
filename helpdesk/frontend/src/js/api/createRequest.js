const createRequest = async (options = {}) => {
  const {
    url = '',
    method = 'GET',
    data = null,
    headers = {},
    responseType = 'json',
  } = options;

  const fetchOptions = {
    method,
    headers: { ...headers },
  };

  if (data !== null && data !== undefined) {
    fetchOptions.headers['Content-Type'] = 'application/json';
    fetchOptions.body = JSON.stringify(data);
  }

  const response = await fetch(url, fetchOptions);

  if (response.status === 204) {
    return null;
  }

  if (!response.ok) {
    let message = `HTTP ${response.status}`;
    try {
      const errorBody = await response.json();
      message = errorBody.message || errorBody.error || message;
    } catch (e) {
      // ignore parse errors
    }
    throw new Error(message);
  }

  if (responseType === 'json') {
    const text = await response.text();
    if (!text) {
      return null;
    }
    return JSON.parse(text);
  }

  return response.text();
};

export default createRequest;
