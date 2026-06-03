<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fetchBook } from '@/api/book'
import { readerBorrow } from '@/api/borrow'
import type { Book } from '@/types/api'
import { ElMessage, ElMessageBox } from 'element-plus'

const route = useRoute()
const router = useRouter()
const book = ref<Book | null>(null)
const loading = ref(false)

async function load() {
  loading.value = true
  try {
    book.value = await fetchBook(Number(route.params.id))
  } finally {
    loading.value = false
  }
}

async function borrow() {
  if (!book.value) return
  await ElMessageBox.confirm(`借阅《${book.value.title}》？`, '借阅', { type: 'info' })
  await readerBorrow(book.value.id)
  ElMessage.success('借阅成功')
  await load()
}

onMounted(load)
</script>

<template>
  <div v-loading="loading" class="detail-page">
    <el-button link @click="router.back()">← 返回</el-button>
    <el-card v-if="book" class="detail-card">
      <div class="layout">
        <div class="cover">
          <img v-if="book.coverUrl" :src="book.coverUrl" alt="" />
          <span v-else>{{ book.title.charAt(0) }}</span>
        </div>
        <div class="info">
          <h1>{{ book.title }}</h1>
          <p><strong>作者：</strong>{{ book.author }}</p>
          <p v-if="book.publisher"><strong>出版社：</strong>{{ book.publisher }}</p>
          <p v-if="book.categoryName"><strong>分类：</strong>{{ book.categoryName }}</p>
          <p v-if="book.isbn"><strong>ISBN：</strong>{{ book.isbn }}</p>
          <p><strong>库存：</strong>{{ book.availableStock }} / {{ book.totalStock }}</p>
          <p v-if="book.description" class="desc">{{ book.description }}</p>
          <el-button type="primary" :disabled="!book.availableStock" @click="borrow">借阅</el-button>
        </div>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.detail-page { max-width: 800px; margin: 0 auto; }
.detail-card { margin-top: 16px; border-radius: 12px; }
.layout { display: flex; gap: 24px; }
.cover { width: 160px; height: 220px; flex-shrink: 0; background: #d4ede4; border-radius: 8px; display: flex; align-items: center; justify-content: center; overflow: hidden; font-size: 48px; color: #1a5f4a; }
.cover img { width: 100%; height: 100%; object-fit: cover; }
.info h1 { margin: 0 0 12px; font-size: 22px; }
.info p { margin: 0 0 8px; color: #606266; }
.desc { margin-top: 12px; line-height: 1.6; white-space: pre-wrap; }
</style>
