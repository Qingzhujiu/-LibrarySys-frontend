<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { fetchDashboard } from '@/api/dashboard'
import type { DashboardStats } from '@/types/api'
import { Collection, Reading, User, Warning } from '@element-plus/icons-vue'

const loading = ref(false)
const stats = ref<DashboardStats | null>(null)

const cards = [
  { key: 'totalBooks' as const, label: '图书种类', icon: 'Reading' },
  { key: 'totalReaders' as const, label: '注册读者', icon: 'User' },
  { key: 'activeBorrows' as const, label: '在借数量', icon: 'Collection' },
  { key: 'overdueCount' as const, label: '逾期数量', icon: 'Warning' },
]

const iconMap = { Reading, User, Collection, Warning }

async function load() {
  loading.value = true
  try {
    stats.value = await fetchDashboard()
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <div v-loading="loading" class="dashboard">
    <el-row :gutter="16">
      <el-col v-for="c in cards" :key="c.key" :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-inner">
            <el-icon class="stat-icon" :size="40">
              <component :is="iconMap[c.icon as keyof typeof iconMap]" />
            </el-icon>
            <div>
              <div class="stat-value">{{ stats?.[c.key] ?? '-' }}</div>
              <div class="stat-label">{{ c.label }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.dashboard {
  padding: 8px;
}
.stat-card {
  margin-bottom: 16px;
}
.stat-inner {
  display: flex;
  align-items: center;
  gap: 16px;
}
.stat-icon {
  color: #409eff;
}
.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: #303133;
}
.stat-label {
  color: #909399;
  margin-top: 4px;
}
</style>
