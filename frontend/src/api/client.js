const BASE_URL = '/app'

let isRefreshing = false

async function request(url, options = {}) {
  const config = {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  }

  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body)
  }

  const response = await fetch(`${BASE_URL}${url}`, config)

  // Попытка обновить токен если 401
  if (response.status === 401 && !isRefreshing && !url.includes('/refresh') && !url.includes('/auth') && !url.includes('/reg')) {
    isRefreshing = true
    try {
      const refreshRes = await fetch(`${BASE_URL}/refresh`, {
        method: 'POST',
        credentials: 'include'
      })
      if (refreshRes.ok) {
        isRefreshing = false
        return request(url, options)
      }
    } catch {
      // ignore
    }
    isRefreshing = false
    window.location.hash = '#auth'
    return null
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Ошибка запроса' }))
    throw new Error(error.message || 'Ошибка запроса')
  }

  const text = await response.text()
  return text ? JSON.parse(text) : null
}

export const api = {
  get: (url) => request(url, { method: 'GET' }),
  post: (url, body) => request(url, { method: 'POST', body }),
  put: (url, body) => request(url, { method: 'PUT', body }),
  patch: (url, body) => request(url, { method: 'PATCH', body }),
  delete: (url) => request(url, { method: 'DELETE' })
}
