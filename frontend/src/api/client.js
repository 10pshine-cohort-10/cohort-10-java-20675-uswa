const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'
const TOKEN_KEY = 'cm_token'

/** An error returned by the backend (or a network failure, status 0). */
export class ApiError extends Error {
  constructor(message, status, data) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    // For validation errors the backend puts a { field: message } map here.
    this.data = data
  }
}

function readStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

// The current token lives in memory; localStorage only persists it across reloads.
// If storage is unavailable (private mode), the session still works until the tab closes.
let currentToken = readStoredToken()

export const tokenStorage = {
  get() {
    return currentToken
  },
  set(token) {
    currentToken = token
    try {
      localStorage.setItem(TOKEN_KEY, token)
    } catch {
      // Not persisted; the token stays in memory.
    }
  },
  clear() {
    currentToken = null
    try {
      localStorage.removeItem(TOKEN_KEY)
    } catch {
      // Nothing to remove.
    }
  },
}

let onUnauthorized = () => {}

/** Called when the backend rejects a logged-in request with 401 (expired or invalid token). */
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

/**
 * Calls the backend and returns the `data` part of the ApiResponse.
 * Throws ApiError on any failure. Pass `auth: false` for login and register.
 */
export async function apiRequest(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }
  const token = tokenStorage.get()
  if (auth && token) {
    headers.Authorization = `Bearer ${token}`
  }

  let response
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError('Cannot reach the server. Please try again.', 0, null)
  }

  let payload = null
  try {
    payload = await response.json()
  } catch {
    // The response had no JSON body.
  }

  if (!response.ok) {
    // Only end the session if it is still the one that made this request. A late 401 from an
    // old session must not log out a newer login.
    if (response.status === 401 && auth && token === tokenStorage.get()) {
      onUnauthorized()
    }
    throw new ApiError(payload?.message ?? 'Something went wrong', response.status, payload?.data ?? null)
  }
  return payload?.data ?? null
}
