import { api } from './client.js'

export const authApi = {
  register: (email, password) =>
    api.post('/user/reg', { email, password }),

  login: (email, password) =>
    api.post('/user/auth', { email, password }),

  logout: () =>
    api.post('/user/logout'),

  refresh: () =>
    api.post('/refresh')
}
