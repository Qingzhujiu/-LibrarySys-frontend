<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { Collection, DataLine, FolderOpened, Reading, SwitchButton, User, UserFilled } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const menus = [
  { path: '/admin/dashboard', title: '数据中心', icon: DataLine },
  { path: '/admin/users', title: '读者管理', icon: User },
  { path: '/admin/reader-types', title: '读者类型', icon: UserFilled },
  { path: '/admin/books', title: '图书管理', icon: Reading },
  { path: '/admin/categories', title: '分类管理', icon: FolderOpened },
  { path: '/admin/borrow', title: '借阅管理', icon: Collection },
]
</script>

<template>
  <el-container class="layout">
    <el-aside width="220px" class="aside">
      <div class="logo">图书馆管理后台</div>
      <el-menu :default-active="route.path" router>
        <el-menu-item v-for="m in menus" :key="m.path" :index="m.path">
          <el-icon><component :is="m.icon" /></el-icon>
          <span>{{ m.title }}</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="header">
        <span>{{ route.meta.title }}</span>
        <div class="header-right">
          <span>{{ auth.user?.username }}</span>
          <el-button type="danger" link :icon="SwitchButton" @click="auth.logout(); router.push('/login')">退出</el-button>
        </div>
      </el-header>
      <el-main class="main"><router-view /></el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.layout { min-height: 100vh; }
.aside { background: #304156; }
.logo { height: 56px; line-height: 56px; text-align: center; font-weight: 600; color: #fff; border-bottom: 1px solid rgba(255,255,255,0.1); }
.aside :deep(.el-menu) { border-right: none; background: #304156; }
.aside :deep(.el-menu-item) { color: #bfcbd9; }
.aside :deep(.el-menu-item.is-active) { color: #409eff; background: #263445; }
.header { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #ebeef5; background: #fff; }
.header-right { display: flex; align-items: center; gap: 12px; }
.main { background: #f5f7fa; }
</style>
