async function request(path, { method = 'GET', body, token, isForm } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body && !isForm) headers['Content-Type'] = 'application/json';
  let res;
  try {
    res = await fetch(path, { method, headers, body: isForm ? body : body ? JSON.stringify(body) : undefined });
  } catch {
    const err = new Error('Could not reach the server. Check your internet connection and try again.');
    err.network = true;
    throw err;
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.fields = data.fields || {};
    throw err;
  }
  return data;
}

export const api = {
  site: () => request('/api/site'),
  categories: () => request('/api/categories'),
  products: (params = {}) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
    return request(`/api/products${qs ? `?${qs}` : ''}`);
  },
  submitQuote: (formData) => request('/api/quotes', { method: 'POST', body: formData, isForm: true }),

  admin: {
    login: (password) => request('/api/admin/login', { method: 'POST', body: { password } }),
    stats: (token) => request('/api/admin/stats', { token }),
    quotes: (token, params = {}) => {
      const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
      return request(`/api/admin/quotes${qs ? `?${qs}` : ''}`, { token });
    },
    updateQuote: (token, id, patch) => request(`/api/admin/quotes/${id}`, { method: 'PATCH', body: patch, token }),
    deleteQuote: (token, id) => request(`/api/admin/quotes/${id}`, { method: 'DELETE', token }),
    products: (token) => request('/api/admin/products', { token }),
    saveProduct: (token, id, formData) =>
      request(id ? `/api/admin/products/${id}` : '/api/admin/products', {
        method: id ? 'PUT' : 'POST',
        body: formData,
        isForm: true,
        token,
      }),
    deleteProduct: (token, id) => request(`/api/admin/products/${id}`, { method: 'DELETE', token }),
    async downloadFile(token, quoteId, att) {
      const res = await fetch(`/api/admin/quotes/${quoteId}/files/${encodeURIComponent(att.file)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Could not download the file.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = att.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    },
  },
};
