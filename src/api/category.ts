import { request } from '@/utils/request'
import type { BookCategory } from '@/types/api'

export function fetchCategories() {
  return request<BookCategory[]>({ url: '/admin/categories', method: 'GET' })
}

export function fetchReaderCategories() {
  return request<BookCategory[]>({ url: '/reader/categories', method: 'GET' })
}

export function createCategory(data: { name: string; sortOrder?: number }) {
  return request<BookCategory>({ url: '/admin/categories', method: 'POST', data })
}

export function updateCategory(id: number, data: { name: string; sortOrder?: number }) {
  return request<BookCategory>({ url: `/admin/categories/${id}`, method: 'PUT', data })
}

export function deleteCategory(id: number) {
  return request<void>({ url: `/admin/categories/${id}`, method: 'DELETE' })
}
