import { request } from '@/utils/request'
import type { ReaderType } from '@/types/api'

export function fetchReaderTypes() {
  return request<ReaderType[]>({ url: '/admin/reader-types', method: 'GET' })
}

export function createReaderType(data: Partial<ReaderType>) {
  return request<ReaderType>({ url: '/admin/reader-types', method: 'POST', data })
}

export function updateReaderType(id: number, data: Partial<ReaderType>) {
  return request<ReaderType>({ url: `/admin/reader-types/${id}`, method: 'PUT', data })
}

export function deleteReaderType(id: number) {
  return request<void>({ url: `/admin/reader-types/${id}`, method: 'DELETE' })
}
