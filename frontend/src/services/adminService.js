import api from './api';

export const adminService = {
  dashboard: () => api.get('/admin/dashboard'),
  complaints: (params = {}) => api.get('/complaints', { params: { size: 100, sort: 'createdAt,desc', ...params } }),
  verifyComplaint: (id, remarks) => api.post(`/complaints/${id}/verify`, { remarks }),
  rejectComplaint: (id, rejectionReason) => api.post(`/complaints/${id}/reject`, { rejectionReason }),
  assignComplaint: (id, payload) => api.post(`/complaints/${id}/assign`, payload),
  changePriority: (id, priority) => api.patch(`/complaints/${id}/priority`, { priority }),
  workers: (params = {}) => api.get('/admin/workers', { params }),
  createWorker: (payload) => api.post('/admin/workers', payload),
  updateWorker: (id, payload) => api.put(`/admin/workers/${id}`, payload),
  setWorkerActive: (id, active) => api.patch(`/admin/workers/${id}/active`, null, { params: { active } }),
  departments: () => api.get('/admin/departments'),
  createDepartment: (payload) => api.post('/admin/departments', payload),
  updateDepartment: (id, payload) => api.put(`/admin/departments/${id}`, payload),
  setDepartmentActive: (id, active) => api.patch(`/admin/departments/${id}/active`, null, { params: { active } })
};
