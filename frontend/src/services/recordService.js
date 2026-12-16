import api from './api';

export const recordService = {
  async list(params = {}) {
    const response = await api.get('/records', { params });
    return response.data;
  },

  async create(payload) {
    const response = await api.post('/records', payload);
    return response.data;
  },
};
