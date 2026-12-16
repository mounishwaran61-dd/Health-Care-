import api from './api';

export const appointmentService = {
  async list(params = {}) {
    const response = await api.get('/appointments', { params });
    return response.data;
  },

  async create(payload) {
    const response = await api.post('/appointments', payload);
    return response.data;
  },

  async updateStatus(id, status, notes = null) {
    const response = await api.patch(`/appointments/${id}/status`, { status, notes });
    return response.data;
  },

  async remove(id) {
    const response = await api.delete(`/appointments/${id}`);
    return response.data;
  },
};
