<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { fetchBorrowSummary } from '@/api/borrow'
import { ArrowDown, Collection, Reading, Search } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const badgeCount = ref(0)

const navItems = [
  { path: '/reader/books', title: '图书检索', icon: Search },
  { path: '/reader/borrows', title: '我的借阅', icon: Collection },
]

async function loadBadge() {
  if (!auth.isLoggedIn) return
  try {
    const s = await fetchBorrowSummary()
    badgeCount.value = s.dueSoonCount + s.overdueCount
  } catch {
    badgeCount.value = 0
  }
}

onMounted(loadBadge)
</script>

<template>
  <div class="reader-portal">
    <header class="portal-header">
      <div class="header-inner">
        <router-link to="/reader/books" class="brand">
          <el-icon :size="26"><Reading /></el-icon>
          <span>在线图书馆</span>
        </router-link>
        <nav class="nav">
          <router-link v-for="item in navItems" :key="item.path" :to="item.path" class="nav-item"
            :class="{ active: route.path.startsWith(item.path) }">
            <el-icon><component :is="item.icon" /></el-icon>
            {{ item.title }}
            <span v-if="item.path === '/reader/borrows' && badgeCount > 0" class="badge">{{ badgeCount }}</span>
          </router-link>
        </nav>
        <div class="user-area">
          <el-dropdown trigger="click">
            <span class="user-trigger">{{ auth.user?.username }} <el-icon><ArrowDown /></el-icon></span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="router.push('/reader/profile')">修改密码</el-dropdown-item>
                <el-dropdown-item divided @click="auth.logout(); router.push('/reader/login')">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
    </header>
    <main class="portal-main"><router-view /></main>
    <footer class="portal-footer"><span>在线图书查阅 · 搜索、借阅、管理您的阅读</span></footer>
  </div>
</template>

<style scoped>
.reader-portal { min-height: 100vh; display: flex; flex-direction: column; background: #f0f4f8; }
.portal-header { background: #fff; box-shadow: 0 1px 8px rgba(0,0,0,0.06); position: sticky; top: 0; z-index: 100; }
.header-inner { max-width: 1200px; margin: 0 auto; padding: 0 24px; height: 60px; display: flex; align-items: center; gap: 32px; }
.brand { display: flex; align-items: center; gap: 8px; text-decoration: none; color: #1a5f4a; font-size: 18px; font-weight: 700; }
.nav { display: flex; gap: 8px; flex: 1; }
.nav-item { display: inline-flex; align-items: center; gap: 6px; padding: 8px 16px; border-radius: 8px; text-decoration: none; color: #606266; font-size: 15px; position: relative; }
.nav-item.active { color: #1a5f4a; background: #d4ede4; font-weight: 600; }
.badge { background: #f56c6c; color: #fff; font-size: 11px; min-width: 18px; height: 18px; line-height: 18px; text-align: center; border-radius: 9px; padding: 0 5px; margin-left: 2px; }
.user-trigger { cursor: pointer; display: inline-flex; align-items: center; gap: 4px; }
.portal-main { flex: 1; max-width: 1200px; width: 100%; margin: 0 auto; padding: 24px; box-sizing: border-box; }
.portal-footer { text-align: center; padding: 16px; color: #909399; font-size: 13px; background: #fff; border-top: 1px solid #e4e7ed; }
</style>
