<script setup lang="ts">
import { ref } from 'vue'
import { adminBorrow, adminReturn, fetchAdminBorrows } from '@/api/borrow'
import { fetchUsers } from '@/api/user'
import type { BorrowRecord, SysUser } from '@/types/api'
import { borrowStatusMap, formatDateTime, returnConditionMap } from '@/utils/format'
import { ElMessage } from 'element-plus'

const statusFilter = ref('')
const borrowDialog = ref(false)
const returnDialog = ref(false)
const returnRow = ref<BorrowRecord | null>(null)
const returnForm = ref({ returnCondition: 'NORMAL', returnRemark: '' })
const borrowForm = ref({ bookId: undefined as number | undefined, userId: undefined as number | undefined })
const readers = ref<SysUser[]>([])
const loading = ref(false)
const data = ref<BorrowRecord[]>([])
const total = ref(0)
const page = ref(1)
const size = ref(10)

async function load() {
  loading.value = true
  try {
    const res = await fetchAdminBorrows({ page: page.value, size: size.value, status: statusFilter.value || undefined })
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

function openReturn(row: BorrowRecord) {
  returnRow.value = row
  returnForm.value = { returnCondition: 'NORMAL', returnRemark: '' }
  returnDialog.value = true
}

async function submitReturn() {
  if (!returnRow.value) return
  const { returnCondition, returnRemark } = returnForm.value
  if ((returnCondition === 'DAMAGED' || returnCondition === 'LOST') && !returnRemark.trim()) {
    ElMessage.warning('请填写备注')
    return
  }
  await adminReturn(returnRow.value.id, { returnCondition, returnRemark: returnRemark || undefined })
  ElMessage.success('归还成功')
  returnDialog.value = false
  await load()
}

async function openBorrowDialog() {
  const res = await fetchUsers({ page: 1, size: 200 })
  readers.value = res.records.filter((u) => u.enabled !== false)
  borrowForm.value = { bookId: undefined, userId: undefined }
  borrowDialog.value = true
}

async function submitBorrow() {
  const { bookId, userId } = borrowForm.value
  if (!bookId || !userId) { ElMessage.warning('请填写完整信息'); return }
  await adminBorrow(bookId, userId)
  ElMessage.success('借阅成功')
  borrowDialog.value = false
  await load()
}

load()
</script>

<template>
  <el-card>
    <div class="toolbar">
      <el-select v-model="statusFilter" placeholder="状态" clearable style="width: 140px" @change="() => { page = 1; load() }">
        <el-option label="借阅中" value="BORROWED" />
        <el-option label="已归还" value="RETURNED" />
      </el-select>
      <el-button type="success" @click="openBorrowDialog">登记借阅</el-button>
    </div>
    <el-table v-loading="loading" :data="data" :row-class-name="rowClassName" stripe>
      <el-table-column prop="userName" label="读者" width="120" />
      <el-table-column prop="bookTitle" label="书名" min-width="140" />
      <el-table-column label="应还" width="170">
        <template #default="{ row }">{{ formatDateTime(row.dueTime) }}</template>
      </el-table-column>
      <el-table-column label="状态" width="120">
        <template #default="{ row }">
          <el-tag v-if="row.overdue" type="danger">逾期</el-tag>
          <el-tag v-else-if="row.dueSoon" type="warning">即将到期</el-tag>
          <el-tag v-else>{{ borrowStatusMap[row.status] || row.status }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="归还状态" width="100">
        <template #default="{ row }">
          <el-tag v-if="row.returnCondition && row.returnCondition !== 'NORMAL'" type="danger" size="small">
            {{ returnConditionMap[row.returnCondition] }}
          </el-tag>
          <span v-else-if="row.status === 'RETURNED'">正常</span>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="100" fixed="right">
        <template #default="{ row }">
          <el-button v-if="row.status === 'BORROWED'" link type="primary" @click="openReturn(row)">归还</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination class="pager" background layout="total, sizes, prev, pager, next" :total="total"
      :current-page="page" :page-size="size" :page-sizes="[10, 20, 50]"
      @current-change="(p: number) => { page = p; load() }" @size-change="(s: number) => { size = s; page = 1; load() }" />

    <el-dialog v-model="returnDialog" title="归还图书" width="440px">
      <el-form label-width="90px">
        <el-form-item label="归还状态">
          <el-radio-group v-model="returnForm.returnCondition">
            <el-radio value="NORMAL">正常归还</el-radio>
            <el-radio value="DAMAGED">损坏</el-radio>
            <el-radio value="LOST">丢失</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="returnForm.returnRemark" type="textarea" placeholder="损坏/丢失时必填" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="returnDialog = false">取消</el-button>
        <el-button type="primary" @click="submitReturn">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="borrowDialog" title="登记借阅" width="420px">
      <el-form label-width="90px">
        <el-form-item label="读者">
          <el-select v-model="borrowForm.userId" filterable placeholder="选择读者" style="width: 100%">
            <el-option v-for="u in readers" :key="u.id" :label="u.username" :value="u.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="图书 ID">
          <el-input-number v-model="borrowForm.bookId" :min="1" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="borrowDialog = false">取消</el-button>
        <el-button type="primary" @click="submitBorrow">确定</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<style scoped>
.toolbar { display: flex; gap: 8px; margin-bottom: 16px; }
.pager { margin-top: 16px; justify-content: flex-end; }
</style>
