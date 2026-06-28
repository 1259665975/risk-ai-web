import request from './index'
import { mapListWithCreateTime, mapPageWithCreateTime } from '@/utils/dateTime'

export async function getDashboardStats() {
  const data = (await request.get('/admin/dashboard/stats')) || {}
  return {
    userCount: data.userCount ?? data.users ?? 0,
    documentCount: data.documentCount ?? data.documents ?? 0,
    categoryCount: data.categoryCount ?? data.categories ?? 0,
    ragentCount: data.ragentCount ?? data.qaCount ?? 0
  }
}

export function getDashboardCharts() {
  return request.get('/admin/dashboard/charts')
}

export function getUsers(params) {
  return request.get('/admin/users', { params })
}

export function createUser(data) {
  return request.post('/admin/users', data)
}

export function updateUser(id, data) {
  return request.put(`/admin/users/${id}`, data)
}

export function deleteUser(id) {
  return request.delete(`/admin/users/${id}`)
}

export async function getCategories() {
  const data = await request.get('/admin/categories')
  return mapListWithCreateTime(data)
}

export function createCategory(data) {
  return request.post('/admin/categories', data)
}

export function updateCategory(id, data) {
  return request.put(`/admin/categories/${id}`, data)
}

export function deleteCategory(id) {
  return request.delete(`/admin/categories/${id}`)
}

export async function getDocuments(params) {
  const data = await request.get('/admin/documents', { params })
  return mapPageWithCreateTime(data)
}

export function uploadDocument(formData) {
  return request.post('/admin/documents/upload', formData)
}

export function deleteDocument(id) {
  return request.delete(`/admin/documents/${id}`)
}

export function adminAsk(data) {
  return request.post('/admin/ragent/ask', data)
}

export function getAdminProfile() {
  return request.get('/user/profile')
}

export function updateAdminProfile(data) {
  return request.put('/user/profile', data)
}

export function updatePassword(data) {
  return request.put('/user/password', data)
}
