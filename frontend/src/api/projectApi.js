import api from './axios.js';

export const projectApi = {
  getProjects: (params = {}) => api.get('/projects', { params }).then((res) => res.data),
  getProject: (id) => api.get(`/projects/${id}`).then((res) => res.data),
  createProject: (payload) => api.post('/projects', payload).then((res) => res.data),
  updateProject: (id, payload) => api.put(`/projects/${id}`, payload).then((res) => res.data),
  deleteProject: (id) => api.delete(`/projects/${id}`).then((res) => res.data),
};
