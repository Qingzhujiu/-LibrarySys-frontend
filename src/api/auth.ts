import { request } from '@/utils/request'
import type { LoginResponse } from '@/types/api'

export function loginApi(data: { username: string; password: string }) {
  return request<LoginResponse>({
    url: '/auth/login',
    method: 'POST',
    data,
  })
}
