import { api } from './client.js'

export const goalsApi = {
  getAll: () =>
    api.get('/goal'),

  create: (data) =>
    api.post('/goal', data),

  update: (id, data) =>
    api.put(`/goal/${id}`, data),

  delete: (id) =>
    api.delete(`/goal/${id}`)
}
