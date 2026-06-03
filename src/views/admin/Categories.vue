<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { createCategory, deleteCategory, fetchCategories, updateCategory } from '@/api/category'
import type { BookCategory } from '@/types/api'
import { ElMessage, ElMessageBox } from 'element-plus'

const data = ref<BookCategory[]>([])
const dialogVisible = ref(false)
const editingId = ref<number | null>(null)
const form = ref({ name: '', sortOrder: 0 })

async function load() {
  data.value = await fetchCategories()
}

function openCreate() {
  editingId.value = null
  form.value = { name: '', sortOrder: 0 }
  dialogVisible.value = true
}

function openEdit(row: BookCategory) {
  editingId.value = row.id
  form.value = { name: row.name, sortOrder: row.sortOrder || 0 }
  dialogVisible.value = true
}

async function submit() {
  if (!form.value.name.trim()) { ElMessage.warning('请输入分类名称'); return }
  if (editingId.value) {
    await updateCategory(editingId.value, form.value)
  } else {
    await createCategory(form.value)
  }
  ElMessage.success('保存成功')
  dialogVisible.value = false
  await load()
}

async function remove(row: BookCategory) {
  await ElMessageBox.confirm(`删除分类「${row.name}」？`, '提示', { type: 'warning' })
  await deleteCategory(row.id)
  ElMessage.success('删除成功')
  await load()
}

onMounted(load)
</script>

<template>
  <el-card>
    <div class="toolbar">
      <el-button type="success" @click="openCreate">新增分类</el-button>
    </div>
    <el-table :data="data" stripe>
      <el-table-column prop="name" label="分类名称" />
      <el-table-column prop="sortOrder" label="排序" width="100" />
      <el-table-column label="操作" width="160">
        <template #default="{ row }">
          <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
          <el-button link type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-dialog v-model="dialogVisible" :title="editingId ? '编辑分类' : '新增分类'" width="400px">
      <el-form label-width="80px">
        <el-form-item label="名称"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="排序"><el-input-number v-model="form.sortOrder" :min="0" /></el-form-item>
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
