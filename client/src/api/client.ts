import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Lists API
export const listsApi = {
  getAll: () => api.get('/lists').then((r) => r.data),
  getOne: (id: number) => api.get(`/lists/${id}`).then((r) => r.data),
  create: (data: { name: string; color?: string }) =>
    api.post('/lists', data).then((r) => r.data),
  update: (id: number, data: Record<string, unknown>) =>
    api.put(`/lists/${id}`, data).then((r) => r.data),
  delete: (id: number) => api.delete(`/lists/${id}`).then((r) => r.data),
  reorder: (ids: number[]) => api.patch('/lists/reorder', { ids }).then((r) => r.data),
};

// Tasks API
export const tasksApi = {
  getAll: (params?: Record<string, string>) =>
    api.get('/tasks', { params }).then((r) => r.data),
  getOne: (id: number) => api.get(`/tasks/${id}`).then((r) => r.data),
  create: (data: {
    title: string;
    description?: string;
    priority?: number;
    due_date?: string | null;
    due_time?: string | null;
    list_id?: number | null;
  }) => api.post('/tasks', data).then((r) => r.data),
  update: (id: number, data: Record<string, unknown>) =>
    api.put(`/tasks/${id}`, data).then((r) => r.data),
  toggle: (id: number) => api.patch(`/tasks/${id}/toggle`).then((r) => r.data),
  delete: (id: number) => api.delete(`/tasks/${id}`).then((r) => r.data),
  reorder: (ids: number[], list_id?: number | null) =>
    api.patch('/tasks/reorder', { ids, list_id }).then((r) => r.data),
};

export default api;
