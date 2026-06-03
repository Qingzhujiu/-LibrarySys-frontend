<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { createReaderType, deleteReaderType, fetchReaderTypes, updateReaderType } from '@/api/readerType'
import type { ReaderType } from '@/types/api'
import { ElMessage, ElMessageBox } from 'element-plus'

const data = ref<ReaderType[]>([])
const dialogVisible = ref(false)
const editingId = ref<number | null>(null)
const form = ref({
  name: '', code: '', maxBorrowCount: 5, maxRenewCount: 1, renewDays: 15, borrowDays: 30, sortOrder: 0,
})

async function load() {
  data.value = await fetchReaderTypes()
}

function openCreate() {
  editingId.value = null
  form.value = { name: '', code: '', maxBorrowCount: 5, maxRenewCount: 1, renewDays: 15, borrowDays: 30, sortOrder: 0 }
  dialogVisible.value = true
}

function openEdit(row: ReaderType) {
  editingId.value = row.id
  form.value = {
    name: row.name, code: row.code,
    maxBorrowCount: row.maxBorrowCount, maxRenewCount: row.maxRenewCount,
    renewDays: row.renewDays, borrowDays: row.borrowDays, sortOrder: row.sortOrder ?? 0,
  }
  dialogVisible.value = true
}

async function submit() {
  if (editingId.value) {
    await updateReaderType(editingId.value, form.value)
  } else {
    await createReaderType(form.value)
  }
  ElMessage.success('保存成功')
  dialogVisible.value = false
  await load()
}

async function remove(row: ReaderType) {
  await ElMessageBox.confirm(`删除类型「${row.name}」？`, '提示', { type: 'warning' })
  await deleteReaderType(row.id)
  ElMessage.success('删除成功')
  await load()
}

onMounted(load)
</script>

<template>
  <el-card>
    <div class="toolbar">
      <el-button type="success" @click="openCreate">新增类型</el-button>
    </div>
    <el-table :data="data" stripe>
      <el-table-column prop="name" label="名称" width="100" />
      <el-table-column prop="code" label="编码" width="100" />
      <el-table-column prop="maxBorrowCount" label="借书上限" width="100" />
      <el-table-column prop="maxRenewCount" label="续借次数" width="100" />
      <el-table-column prop="renewDays" label="续借天数" width="100" />
      <el-table-column prop="borrowDays" label="借书天数" width="100" />
      <el-table-column label="操作" width="160">
        <template #default="{ row }">
          <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
          <el-button link type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-dialog v-model="dialogVisible" :title="editingId ? '编辑类型' : '新增类型'" width="480px">
      <el-form label-width="100px">
        <el-form-item label="名称"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="编码"><el-input v-model="form.code" /></el-form-item>
        <el-form-item label="借书上限"><el-input-number v-model="form.maxBorrowCount" :min="1" /></el-form-item>
        <el-form-item label="续借次数"><el-input-number v-model="form.maxRenewCount" :min="0" /></el-form-item>
        <el-form-item label="续借天数"><el-input-number v-model="form.renewDays" :min="1" /></el-form-item>
        <el-form-item label="借书天数"><el-input-number v-model="form.borrowDays" :min="1" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submit">确定</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<style scoped>
.toolbar { margin-bottom: 16px; }
</style>
