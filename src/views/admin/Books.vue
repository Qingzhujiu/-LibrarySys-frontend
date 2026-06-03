<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import {
  createBook, deleteBook, downloadBookTemplate, fetchAdminBooks,
  importBooks, saveBlob, updateBook,
} from '@/api/book'
import { fetchCategories } from '@/api/category'
import type { Book, BookCategory, ImportResult } from '@/types/api'
import { formatDateTime } from '@/utils/format'
import { ElMessage, ElMessageBox } from 'element-plus'

const keyword = ref('')
const categories = ref<BookCategory[]>([])
const dialogVisible = ref(false)
const importVisible = ref(false)
const importResult = ref<ImportResult | null>(null)
const editingId = ref<number | null>(null)
const form = reactive({
  title: '', author: '', isbn: '', categoryId: undefined as number | undefined,
  publisher: '', description: '', coverUrl: '', totalStock: 1,
})
const loading = ref(false)
const data = ref<Book[]>([])
const total = ref(0)
const page = ref(1)
const size = ref(10)

async function loadCategories() {
  categories.value = await fetchCategories()
}

async function load() {
  loading.value = true
  try {
    const res = await fetchAdminBooks({ page: page.value, size: size.value, keyword: keyword.value || undefined })
    data.value = res.records
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editingId.value = null
  Object.assign(form, { title: '', author: '', isbn: '', categoryId: undefined, publisher: '', description: '', coverUrl: '', totalStock: 1 })
  dialogVisible.value = true
}

function openEdit(row: Book) {
  editingId.value = row.id
  Object.assign(form, {
    title: row.title, author: row.author, isbn: row.isbn || '', categoryId: row.categoryId,
    publisher: row.publisher || '', description: row.description || '', coverUrl: row.coverUrl || '',
    totalStock: row.totalStock,
  })
  dialogVisible.value = true
}

async function submitForm() {
  const payload = { ...form, isbn: form.isbn || undefined, coverUrl: form.coverUrl || undefined }
  if (editingId.value) {
    await updateBook(editingId.value, payload)
    ElMessage.success('更新成功')
  } else {
    await createBook(payload)
    ElMessage.success('创建成功')
  }
  dialogVisible.value = false
  await load()
}

async function removeBook(row: Book) {
  await ElMessageBox.confirm(`确定删除《${row.title}》？`, '提示', { type: 'warning' })
  await deleteBook(row.id)
  ElMessage.success('删除成功')
  await load()
}

async function onImportUpload(options: { file: File }) {
  await onImport(options.file)
}

async function onDownloadTemplate() {
  saveBlob(await downloadBookTemplate(), 'book_import_template.xlsx')
}

async function onImport(file: File) {
  importResult.value = await importBooks(file)
  importVisible.value = true
  await load()
}

onMounted(async () => {
  await loadCategories()
  await load()
})
</script>

<template>
  <el-card>
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="书名/作者/ISBN" clearable style="width: 240px" @keyup.enter="load" />
      <el-button type="primary" @click="load">搜索</el-button>
      <el-button type="success" @click="openCreate">新增图书</el-button>
      <el-button @click="onDownloadTemplate">下载模板</el-button>
      <el-upload :show-file-list="false" accept=".xlsx" :http-request="onImportUpload">
        <el-button type="warning">导入 Excel</el-button>
      </el-upload>
    </div>
    <el-table v-loading="loading" :data="data" stripe>
      <el-table-column prop="title" label="书名" min-width="140" />
      <el-table-column prop="author" label="作者" width="120" />
      <el-table-column prop="categoryName" label="分类" width="100" />
      <el-table-column label="库存" width="100">
        <template #default="{ row }">{{ row.availableStock }} / {{ row.totalStock }}</template>
      </el-table-column>
      <el-table-column label="入库时间" width="170">
        <template #default="{ row }">{{ formatDateTime(row.createTime) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="140" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
          <el-button link type="danger" @click="removeBook(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination class="pager" background layout="total, sizes, prev, pager, next" :total="total"
      :current-page="page" :page-size="size" :page-sizes="[10, 20, 50]"
      @current-change="(p: number) => { page = p; load() }" @size-change="(s: number) => { size = s; page = 1; load() }" />

    <el-dialog v-model="dialogVisible" :title="editingId ? '编辑图书' : '新增图书'" width="520px">
      <el-form label-width="80px">
        <el-form-item label="书名"><el-input v-model="form.title" /></el-form-item>
        <el-form-item label="作者"><el-input v-model="form.author" /></el-form-item>
        <el-form-item label="ISBN"><el-input v-model="form.isbn" /></el-form-item>
        <el-form-item label="分类">
          <el-select v-model="form.categoryId" clearable placeholder="选择分类" style="width: 100%">
            <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="出版社"><el-input v-model="form.publisher" /></el-form-item>
        <el-form-item label="封面URL"><el-input v-model="form.coverUrl" /></el-form-item>
        <el-form-item label="简介"><el-input v-model="form.description" type="textarea" :rows="3" /></el-form-item>
        <el-form-item label="总库存"><el-input-number v-model="form.totalStock" :min="0" /></el-form-item>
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
