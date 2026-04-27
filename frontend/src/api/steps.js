import { api } from './client.js'

export const stepsApi = {
  getByGoal: (goalId) =>
    api.get(`/step/${goalId}`),

  create: (goalId, data) =>
    api.post(`/step/${goalId}`, data),

  update: (goalId, stepId, data) =>
    api.patch(`/step/${goalId}/${stepId}`, data),

  delete: (goalId, stepId) =>
    api.delete(`/step/${goalId}/${stepId}`)
}
