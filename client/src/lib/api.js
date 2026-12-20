const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error('Cannot reach the API. Check that the server is running and the API URL is correct.');
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const extra = payload.details?.length ? ` ${payload.details.join(' ')}` : '';
    throw new Error((payload.message || `Request failed (${response.status}).`) + extra);
  }
  return payload;
}

export const api = {
  getApplications: (search = '', status = 'All') => {
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (status !== 'All') params.set('status', status);
    const query = params.toString();
    return request(`/applications${query ? `?${query}` : ''}`);
  },
  createApplication: (data) => request('/applications', { method: 'POST', body: JSON.stringify(data) }),
  updateApplication: (id, data) => request(`/applications/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteApplication: (id) => request(`/applications/${id}`, { method: 'DELETE' }),
};
