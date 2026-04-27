const BASE = '/app'

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })

  if (res.status === 401) {
    // try refresh
    const refreshed = await tryRefresh()
    if (refreshed) {
      const res2 = await fetch(`${BASE}${path}`, {
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', ...options.headers },
        ...options,
      })
      if (!res2.ok) {
        const err = await res2.json().catch(() => ({}))
        throw new Error(err.message || 'Ошибка запроса')
      }
      return res2.status === 204 ? null : res2.json()
    } else {
      window.dispatchEvent(new CustomEvent('auth:logout'))
      throw new Error('Сессия истекла')
    }
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.message || 'Ошибка запроса')
  }

  return res.status === 204 ? null : res.json()
}

async function tryRefresh() {
  try {
    const res = await fetch(`${BASE}/refresh`, {
      method: 'POST',
      credentials: 'include',
    })
    return res.ok
  } catch {
    return false
  }
}

export const api = {
  // Auth
  register: (email, password) =>
    request('/user/reg', { method: 'POST', body: JSON.stringify({ email, password }) }),
  login: (email, password) =>
    request('/user/auth', { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout: () =>
    request('/user/logout', { method: 'POST' }),

  // Goals
  getGoals: () => request('/goal'),
  createGoal: (data) =>
    request('/goal', { method: 'POST', body: JSON.stringify(data) }),
  updateGoal: (id, data) =>
    request(`/goal/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteGoal: (id) =>
    request(`/goal/${id}`, { method: 'DELETE' }),

  // Steps
  getSteps: (goalId) => request(`/step/${goalId}`),
  createStep: (goalId, data) =>
    request(`/step/${goalId}`, { method: 'POST', body: JSON.stringify(data) }),
  updateStep: (goalId, stepId, data) =>
    request(`/step/${goalId}/${stepId}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteStep: (goalId, stepId) =>
    request(`/step/${goalId}/${stepId}`, { method: 'DELETE' }),
}
