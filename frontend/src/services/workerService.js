import api from './api';

export const workerService={
  dashboard:()=>api.get('/worker/dashboard'),
  assignments:()=>api.get('/worker/complaints'),
  detail:(id)=>api.get(`/worker/complaints/${id}`),
  accept:(id,payload={})=>api.post(`/worker/complaints/${id}/accept`,payload),
  progress:(id,payload)=>api.put(`/worker/complaints/${id}/progress`,payload),
  complete:(id,payload)=>api.post(`/worker/complaints/${id}/complete`,payload),
  profile:()=>api.get('/users/me'),
  updateProfile:(payload)=>api.put('/worker/profile',payload),
  updatePassword:(payload)=>api.put('/worker/password',payload),
  notifications:()=>api.get('/worker/notifications'),
  unreadCount:()=>api.get('/worker/notifications/unread-count'),
  markRead:(id)=>api.patch(`/worker/notifications/${id}/read`)
};
