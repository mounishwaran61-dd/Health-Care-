import api from './api';

export const userService = {
  async getDoctors(params = {}) {
    const response = await api.get('/users/doctors', { params });
    return response.data;
  },

  async getPatients(params = {}) {
    const response = await api.get('/users/patients', { params });
    return response.data;
  },

  async getAllUsers(params = {}) {
    const response = await api.get('/users', { params });
    return response.data;
  },

  async updateProfile(payload) {
    const response = await api.put('/users/profile', payload);
    return response.data;
  },

  async toggleUserStatus(userId) {
    const response = await api.patch(`/users/${userId}/toggle-active`);
    return response.data;
  },
};
