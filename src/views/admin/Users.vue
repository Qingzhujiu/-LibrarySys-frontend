<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { createUser, deleteUser, downloadUserTemplate, fetchUsers, importUsers, updateUser } from '@/api/user'
import { saveBlob } from '@/api/book'
import { fetchReaderTypes } from '@/api/readerType'
import type { ImportResult, ReaderType, SysUser } from '@/types/api'
import { formatDateTime } from '@/utils/format'
import { ElMessage, ElMessageBox } from 'element-plus'

const keyword = ref('')
const readerTypes = ref<ReaderType[]>([])
const dialogVisible = ref(false)
const importVisible = ref(false)
const importResult = ref<ImportResult | null>(null)
const editingId = ref<number | null>(null)
const form = reactive({ username: '', password: '', readerTypeId: undefined as number | undefined, enabled: true })
const loading = ref(false)
const data = ref<SysUser[]>([])
const total = ref(0)
const page = ref(1)
const size = ref(10)

async function load() {
  loading.value = true
  try {
    const res = await fetchUsers({ page: page.value, size: size.value, keyword: keyword.value || undefined })
    data.value = res.records
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editingId.value = null
  Object.assign(form, { username: '', password: '', readerTypeId: readerTypes.value[0]?.id, enabled: true })
  dialogVisible.value = true
}

function openEdit(row: SysUser) {
  editingId.value = row.id
  Object.assign(form, { username: row.username, password: '', readerTypeId: row.readerTypeId, enabled: row.enabled !== false })
  dialogVisible.value = true
}

async function submitForm() {
  if (!form.readerTypeId) { ElMessage.warning('请选择读者类型'); return }
  if (editingId.value) {
    await updateUser(editingId.value, { username: form.username, password: form.password || undefined, readerTypeId: form.readerTypeId, enabled: form.enabled })
    ElMessage.success('更新成功')
  } else {
    if (!form.password) { ElMessage.warning('请输入密码'); return }
    await createUser({ username: form.username, password: form.password, readerTypeId: form.readerTypeId, enabled: form.enabled })
    ElMessage.success('创建成功')
  }
  dialogVisible.value = false
  await load()
}

async function removeUser(row: SysUser) {
  await ElMessageBox.confirm(`确定删除读者 ${row.username}？`, '提示', { type: 'warning' })
  await deleteUser(row.id)
  ElMessage.success('删除成功')
  await load()
}

async function onDownloadTemplate() {
  saveBlob(await downloadUserTemplate(), 'user_import_template.xlsx')
}

async function onImport(file: File) {
  importResult.value = await importUsers(file)
  importVisible.value = true
  await load()
}

async function onImportUpload(options: { file: File }) {
  await onImport(options.file)
}

onMounted(async () => {
  readerTypes.value = await fetchReaderTypes()
  await load()
})
</script>

<template>
  <el-card>
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索用户名" clearable style="width: 220px" @keyup.enter="load" />
      <el-button type="primary" @click="load">搜索</el-button>
      <el-button type="success" @click="openCreate">新增读者</el-button>
      <el-button @click="onDownloadTemplate">下载模板</el-button>
      <el-upload :show-file-list="false" accept=".xlsx" :http-request="onImportUpload">
        <el-button type="warning">导入 Excel</el-button>
      </el-upload>
    </div>
    <el-table v-loading="loading" :data="data" stripe>
      <el-table-column prop="username" label="用户名" />
      <el-table-column prop="readerTypeName" label="类型" width="100" />
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.enabled !== false ? 'success' : 'info'">{{ row.enabled !== false ? '启用' : '禁用' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="注册时间" min-width="160">
        <template #default="{ row }">{{ formatDateTime(row.createTime) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
          <el-button link type="danger" @click="removeUser(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination class="pager" background layout="total, sizes, prev, pager, next" :total="total"
      :current-page="page" :page-size="size" :page-sizes="[10, 20, 50]"
      @current-change="(p: number) => { page = p; load() }" @size-change="(s: number) => { size = s; page = 1; load() }" />

    <el-dialog v-model="dialogVisible" :title="editingId ? '编辑读者' : '新增读者'" width="420px">
      <el-form label-width="90px">
        <el-form-item label="用户名"><el-input v-model="form.username" /></el-form-item>
        <el-form-item :label="editingId ? '新密码' : '密码'">
          <el-input v-model="form.password" type="password" show-password :placeholder="editingId ? '留空不修改' : ''" />
        </el-form-item>
        <el-form-item label="读者类型">
          <el-select v-model="form.readerTypeId" style="width: 100%">
            <el-option v-for="t in readerTypes" :key="t.id" :label="t.name" :value="t.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="启用"><el-switch v-model="form.enabled" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="importVisible" title="导入结果" width="480px">
      <p v-if="importResult">成功 {{ importResult.successCount }} 条，失败 {{ importResult.failCount }} 条</p>
      <el-table v-if="importResult?.errors.length" :data="importResult.errors" max-height="240">
        <el-table-column prop="row" label="行号" width="80" />
        <el-table-column prop="message" label="原因" />
      </el-table>
    </el-dialog>
  </el-card>
</template>

<style scoped>
.toolbar { display: flex; gap: 8px; margin-bottom: 16px; flex-wrap: wrap; }
.pager { margin-top: 16px; justify-content: flex-end; }
</style>
