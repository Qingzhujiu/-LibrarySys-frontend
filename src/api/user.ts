import { request } from '@/utils/request'
import instance from '@/utils/request'
import type { PageResult, SysUser, ImportResult } from '@/types/api'

export function fetchUsers(params: { page: number; size: number; keyword?: string }) {
  return request<PageResult<SysUser>>({ url: '/admin/users', method: 'GET', params })
}

export function createUser(data: {
  username: string
  password: string
  readerTypeId: number
  enabled?: boolean
}) {
  return request<SysUser>({ url: '/admin/users', method: 'POST', data })
}

export function updateUser(
  id: number,
  data: { username?: string; password?: string; readerTypeId?: number; enabled?: boolean },
) {
  return request<SysUser>({ url: `/admin/users/${id}`, method: 'PUT', data })
}

export function deleteUser(id: number) {
  return request<void>({ url: `/admin/users/${id}`, method: 'DELETE' })
}

export function changePassword(data: { oldPassword: string; newPassword: string }) {
  return request<void>({ url: '/reader/profile/password', method: 'PUT', data })
}

export async function downloadUserTemplate() {
  const res = await instance.get('/admin/import/users/template', { responseType: 'blob' })
  return res.data as Blob
}

export async function importUsers(file: File) {
  const form = new FormData()
  form.append('file', file)
  return request<ImportResult>({
    url: '/admin/import/users',
    method: 'POST',
    data: form,
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}
