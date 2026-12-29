import { apiRequest } from './client.js'

export function login(identifier, password) {
  return apiRequest('/api/auth/login', { method: 'POST', body: { identifier, password }, auth: false })
}

export function register({ email, phone, password }) {
  return apiRequest('/api/auth/register', { method: 'POST', body: { email, phone, password }, auth: false })
}
