import { request } from '@/utils/request'
import instance from '@/utils/request'
import type { Book, PageResult } from '@/types/api'

export function fetchAdminBooks(params: {
  page: number
  size: number
  keyword?: string
  categoryId?: number
}) {
  return request<PageResult<Book>>({ url: '/admin/books', method: 'GET', params })
}

export function fetchReaderBooks(params: {
  page: number
  size: number
  keyword?: string
  categoryId?: number
}) {
  return request<PageResult<Book>>({ url: '/reader/books', method: 'GET', params })
}

export function fetchBook(id: number) {
  return request<Book>({ url: `/reader/books/${id}`, method: 'GET' })
}

export function createBook(data: Record<string, unknown>) {
  return request<Book>({ url: '/admin/books', method: 'POST', data })
}

export function updateBook(id: number, data: Record<string, unknown>) {
  return request<Book>({ url: `/admin/books/${id}`, method: 'PUT', data })
}

export function deleteBook(id: number) {
  return request<void>({ url: `/admin/books/${id}`, method: 'DELETE' })
}

export async function downloadBookTemplate() {
  const res = await instance.get('/admin/import/books/template', { responseType: 'blob' })
  return res.data as Blob
}

export async function downloadUserTemplate() {
  const res = await instance.get('/admin/import/users/template', { responseType: 'blob' })
  return res.data as Blob
}

export async function importBooks(file: File) {
  const form = new FormData()
  form.append('file', file)
  return request<{ successCount: number; failCount: number; errors: { row: number; message: string }[] }>({
    url: '/admin/import/books',
    method: 'POST',
    data: form,
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export async function importUsers(file: File) {
  const form = new FormData()
  form.append('file', file)
  return request<{ successCount: number; failCount: number; errors: { row: number; message: string }[] }>({
    url: '/admin/import/users',
    method: 'POST',
    data: form,
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
