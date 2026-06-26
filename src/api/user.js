import request from './index'

export function getProfile() {
  return request.get('/user/profile')
}

export function updateProfile(data) {
  return request.put('/user/profile', data)
}

export function changePassword(data) {
  return request.put('/user/password', data)
}

export function getSessions() {
  return request.get('/user/sessions')
}

export function createSession(data) {
  return request.post('/user/sessions', data)
}

export function deleteSession(id) {
  return request.delete(`/user/sessions/${id}`)
}

export function getSessionMessages(id) {
  return request.get(`/user/sessions/${id}/messages`)
}

export function chat(data) {
  return request.post('/user/chat', data)
}

export function getCategories() {
  return request.get('/admin/categories')
}
