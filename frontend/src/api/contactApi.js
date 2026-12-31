import { apiRequest } from './client.js'

export function listContacts({ page = 0, size = 10, search = '' } = {}) {
  const params = new URLSearchParams({ page: String(page), size: String(size) })
  if (search) {
    params.set('search', search)
  }
  return apiRequest(`/api/contacts?${params}`)
}

export function createContact(body) {
  return apiRequest('/api/contacts', { method: 'POST', body })
}

export function updateContact(id, body) {
  return apiRequest(`/api/contacts/${id}`, { method: 'PUT', body })
}

export function deleteContact(id) {
  return apiRequest(`/api/contacts/${id}`, { method: 'DELETE' })
}
