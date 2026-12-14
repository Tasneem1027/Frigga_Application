import api from './api';

export const complaintService = {
  getMyComplaints: (params = {}) =>
    api.get('/complaints/my', { params: { size: 100, sort: 'createdAt,desc', ...params } }),
  getComplaint: (id) => api.get(`/complaints/${id}`),
  createComplaint: (payload) => api.post('/complaints', payload),
  updateComplaint: (id, payload) => api.put(`/complaints/${id}`, payload),
  deleteComplaint: (id) => api.delete(`/complaints/${id}`)
};
