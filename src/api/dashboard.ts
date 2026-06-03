import { request } from '@/utils/request'
import type { DashboardStats } from '@/types/api'

export function fetchDashboard() {
  return request<DashboardStats>({
    url: '/admin/dashboard',
    method: 'GET',
  })
}
