<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import {
  fetchBorrowSummary, fetchReaderBorrows, readerRenew, readerReturn,
} from '@/api/borrow'
import type { BorrowRecord, BorrowSummary } from '@/types/api'
import { borrowStatusMap, formatDateTime, returnConditionMap } from '@/utils/format'
import { ElMessage, ElMessageBox } from 'element-plus'

const statusFilter = ref('')
const summary = ref<BorrowSummary | null>(null)
const loading = ref(false)
const data = ref<BorrowRecord[]>([])
const total = ref(0)
const page = ref(1)
const size = ref(10)

const alertText = computed(() => {
  if (!summary.value) return ''
  const parts: string[] = []
  if (summary.value.overdueCount > 0) parts.push(`${summary.value.overdueCount} 本已逾期`)
  if (summary.value.dueSoonCount > 0) parts.push(`${summary.value.dueSoonCount} 本即将到期`)
  return parts.length ? `您有 ${parts.join('，')}，请及时归还或续约。` : ''
})

async function loadSummary() {
  summary.value = await fetchBorrowSummary()
}

async function load() {
  loading.value = true
  try {
    const res = await fetchReaderBorrows({ page: page.value, size: size.value, status: statusFilter.value || undefined })
    data.value = res.records
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function rowClassName({ row }: { row: BorrowRecord }) {
  if (row.overdue) return 'row-overdue'
  if (row.dueSoon) return 'row-due-soon'
  return ''
}

function dueLabel(row: BorrowRecord) {
  if (row.overdue) return '已逾期'
  if (row.daysUntilDue === 0) return '今天到期'
  if (row.dueSoon) return `还剩 ${row.daysUntilDue} 天`
  return ''
}

function canRenew(row: BorrowRecord) {
  const max = row.maxRenewCount ?? 0
  return row.status === 'BORROWED' && (row.renewCount ?? 0) < max
}

async function doReturn(row: BorrowRecord) {
  await ElMessageBox.confirm('确认归还该图书？', '归还', { type: 'info' })
  await readerReturn(row.id)
  ElMessage.success('归还成功')
  await loadSummary()
  await load()
}

async function doRenew(row: BorrowRecord) {
  const days = row.renewDays ?? 15
  const left = (row.maxRenewCount ?? 0) - (row.renewCount ?? 0)
  await ElMessageBox.confirm(`续约将延长 ${days} 天，剩余 ${left} 次续借机会`, '续约', { type: 'info' })
  await readerRenew(row.id)
  ElMessage.success('续约成功')
  await loadSummary()
  await load()
}

onMounted(async () => {
  await loadSummary()
  await load()
})
</script>

<template>
  <div class="borrows-page">
    <div class="page-head">
      <h1>我的借阅</h1>
      <p v-if="summary">
        {{ summary.readerTypeName }} · 在借 {{ summary.activeCount }} / {{ summary.maxBorrowCount }} 册
      </p>
    </div>

    <el-alert v-if="alertText" :title="alertText" :type="summary!.overdueCount > 0 ? 'error' : 'warning'" show-icon :closable="false" class="alert" />

    <el-card class="borrows-card" shadow="never">
      <div class="toolbar">
        <el-select v-model="statusFilter" placeholder="借阅状态" clearable style="width: 160px"
          @change="() => { page = 1; load() }">
          <el-option label="借阅中" value="BORROWED" />
          <el-option label="已归还" value="RETURNED" />
        </el-select>
      </div>

      <el-table v-loading="loading" :data="data" :row-class-name="rowClassName" stripe>
        <el-table-column prop="bookTitle" label="书名" min-width="160" />
        <el-table-column prop="bookAuthor" label="作者" width="120" />
        <el-table-column label="应还时间" width="170">
          <template #default="{ row }">{{ formatDateTime(row.dueTime) }}</template>
        </el-table-column>
        <el-table-column label="状态" width="140">
          <template #default="{ row }">
            <el-tag v-if="row.overdue" type="danger">逾期</el-tag>
            <el-tag v-else-if="row.dueSoon" type="warning">{{ dueLabel(row) }}</el-tag>
            <el-tag v-else>{{ borrowStatusMap[row.status] || row.status }}</el-tag>
            <el-tag v-if="row.returnCondition && row.returnCondition !== 'NORMAL'" type="danger" size="small" style="margin-left: 4px">
              {{ returnConditionMap[row.returnCondition] }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <template v-if="row.status === 'BORROWED'">
              <el-button link type="primary" @click="doReturn(row)">归还</el-button>
              <el-button v-if="canRenew(row)" link type="warning" @click="doRenew(row)">续约</el-button>
              <el-tooltip v-else-if="(row.renewCount ?? 0) >= (row.maxRenewCount ?? 0)" content="已达续借上限">
                <el-button link disabled>续约</el-button>
              </el-tooltip>
            </template>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination v-if="total > 0" class="pager" background layout="total, prev, pager, next"
        :total="total" :current-page="page" :page-size="size"
        @current-change="(p: number) => { page = p; load() }" />
    </el-card>
  </div>
</template>

<style scoped>
.page-head { margin-bottom: 16px; }
.page-head h1 { margin: 0 0 6px; font-size: 22px; color: #1a3d32; }
.page-head p { margin: 0; color: #909399; font-size: 14px; }
.alert { margin-bottom: 16px; }
.borrows-card { border-radius: 12px; border: none; }
.toolbar { margin-bottom: 16px; }
.pager { margin-top: 16px; justify-content: flex-end; }
</style>
