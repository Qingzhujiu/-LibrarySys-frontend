import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { loginApi } from '@/api/auth'
import type { LoginResponse } from '@/types/api'

const TOKEN_KEY = 'token'
const USER_KEY = 'user'

export interface AuthUser {
  userId: number
  username: string
  role: string
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem(TOKEN_KEY) || '')
  const user = ref<AuthUser | null>(loadUser())

  const isLoggedIn = computed(() => !!token.value)
  const isAdmin = computed(() => user.value?.role === 'ADMIN')
  const isReader = computed(() => user.value?.role === 'READER')

  function loadUser(): AuthUser | null {
    const raw = localStorage.getItem(USER_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw) as AuthUser
    } catch {
      return null
    }
  }

  function setSession(data: LoginResponse) {
    token.value = data.token
    user.value = {
      userId: data.userId,
      username: data.username,
      role: data.role,
    }
    localStorage.setItem(TOKEN_KEY, data.token)
    localStorage.setItem(USER_KEY, JSON.stringify(user.value))
  }

  function clearSession() {
    token.value = ''
    user.value = null
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  }

  async function login(username: string, password: string) {
    const data = await loginApi({ username, password })
    setSession(data)
    return data
  }

  function logout() {
    clearSession()
  }

  return {
    token,
    user,
    isLoggedIn,
    isAdmin,
    isReader,
    login,
    logout,
    setSession,
    clearSession,
  }
})
