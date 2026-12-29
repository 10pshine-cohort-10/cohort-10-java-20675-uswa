import { apiRequest } from './client.js'

export function getProfile() {
  return apiRequest('/api/users/me')
}

export function changePassword(currentPassword, newPassword) {
  return apiRequest('/api/users/me/password', { method: 'PUT', body: { currentPassword, newPassword } })
}
