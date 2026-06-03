import axios, { type AxiosRequestConfig } from 'axios'
import { ElMessage } from 'element-plus'
import type { Result } from '@/types/api'

const TOKEN_KEY = 'token'

const instance = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

instance.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

instance.interceptors.response.use((response) => {
  if (response.config.responseType === 'blob') {
    return response
  }
  const body = response.data as Result<unknown>
  if (body.code !== 200) {
    ElMessage.error(body.message || '请求失败')
    return Promise.reject(new Error(body.message || '请求失败'))
  }
  response.data = body.data
  return response
},
  (error) => {
    const status = error.response?.status
    if (status === 401) {
      localStorage.removeItem(TOKEN_KEY)
      const path = window.location.pathname
      if (!path.endsWith('/login')) {
        window.location.href = path.startsWith('/reader') ? '/reader/login' : '/login'
      }
      return Promise.reject(error)
    }
    const msg =
      error.response?.data?.message || error.message || '网络错误'
    ElMessage.error(msg)
    return Promise.reject(error)
  },
)

export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  const res = await instance.request<T>(config)
  return res.data
}

export default instance
