// Thin wrapper around fetch for the Django API.

export class ApiError extends Error {
  constructor(status, body) {
    super(body?.error ?? 'Something went wrong. Please try again.')
    this.status = status
    this.fieldErrors = body?.errors ?? {}
  }
}

let handleLoggedOut = () => {}

export function onLoggedOut(handler) {
  handleLoggedOut = handler
}

function csrfToken() {
  return document.cookie.match(/(?:^|; )csrftoken=([^;]*)/)?.[1] ?? ''
}

export async function api(path, { method = 'GET', body, signal } = {}) {
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  if (method !== 'GET') headers['X-CSRFToken'] = csrfToken()

  let response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      signal,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError(0, {
      error: "We couldn't reach Campus Pool. Check your connection and try again.",
    })
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    if (response.status === 401 && path !== '/login') handleLoggedOut()
    // Django's CSRF page isn't JSON. It appears when cookies were cleared, and only a refresh fixes that.
    if (response.status === 403 && !data) {
      throw new ApiError(403, { error: 'Your session expired. Refresh the page and try again.' })
    }
    throw new ApiError(response.status, data)
  }
  return data
}
