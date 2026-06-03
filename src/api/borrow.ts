import { request } from '@/utils/request'
import type { BorrowRecord, BorrowSummary, PageResult } from '@/types/api'

export function fetchAdminBorrows(params: { page: number; size: number; status?: string }) {
  return request<PageResult<BorrowRecord>>({ url: '/admin/borrows', method: 'GET', params })
}

export function adminBorrow(bookId: number, userId: number) {
  return request<BorrowRecord>({
    url: '/admin/borrows',
    method: 'POST',
    params: { userId },
    data: { bookId },
  })
}

export function adminReturn(id: number, data: { returnCondition: string; returnRemark?: string }) {
  return request<BorrowRecord>({ url: `/admin/borrows/${id}/return`, method: 'PUT', data })
}

export function fetchReaderBorrows(params: { page: number; size: number; status?: string }) {
  return request<PageResult<BorrowRecord>>({ url: '/reader/borrows', method: 'GET', params })
}

export function fetchBorrowSummary() {
  return request<BorrowSummary>({ url: '/reader/borrows/summary', method: 'GET' })
}

export function readerBorrow(bookId: number) {
  return request<BorrowRecord>({ url: '/reader/borrows', method: 'POST', data: { bookId } })
}

export function readerReturn(id: number) {
  return request<BorrowRecord>({ url: `/reader/borrows/${id}/return`, method: 'PUT' })
}

export function readerRenew(id: number) {
  return request<BorrowRecord>({ url: `/reader/borrows/${id}/renew`, method: 'PUT' })
}

export function fetchReaderProfile() {
  return request<BorrowSummary>({ url: '/reader/profile', method: 'GET' })
}
