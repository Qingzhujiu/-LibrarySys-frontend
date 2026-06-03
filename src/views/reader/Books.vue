<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { fetchReaderBooks } from '@/api/book'
import { fetchReaderCategories } from '@/api/category'
import { readerBorrow } from '@/api/borrow'
import type { Book, BookCategory } from '@/types/api'
import { Search } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const keyword = ref('')
const activeCategoryId = ref<number | undefined>()
const categories = ref<BookCategory[]>([])
const loading = ref(false)
const data = ref<Book[]>([])
const total = ref(0)
const page = ref(1)
const size = ref(10)

async function load() {
  loading.value = true
  try {
    const res = await fetchReaderBooks({
      page: page.value, size: size.value,
      keyword: keyword.value || undefined,
      categoryId: activeCategoryId.value,
    })
    data.value = res.records
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function searchByCategory(id: number) {
  activeCategoryId.value = activeCategoryId.value === id ? undefined : id
  keyword.value = ''
  page.value = 1
  load()
}

async function borrowBook(row: Book) {
  await ElMessageBox.confirm(`借阅《${row.title}》？`, '借阅', { type: 'info' })
  await readerBorrow(row.id)
  ElMessage.success('借阅成功')
  await load()
}

onMounted(async () => {
  categories.value = await fetchReaderCategories()
  await load()
})
</script>

<template>
  <div class="book-search-page">
    <section class="search-hero">
      <h1>检索馆藏图书</h1>
      <p>按书名、作者或 ISBN 搜索，找到心仪好书即可一键借阅</p>
      <div class="search-bar">
        <el-input v-model="keyword" placeholder="输入书名、作者或 ISBN…" size="large" clearable
          :prefix-icon="Search" @keyup.enter="() => { page = 1; load() }" @clear="() => { page = 1; load() }" />
        <el-button type="primary" size="large" @click="() => { page = 1; load() }">搜索</el-button>
      </div>
      <div class="category-tags">
        <span class="tag-label">分类：</span>
        <el-tag v-for="cat in categories" :key="cat.id"
          :type="activeCategoryId === cat.id ? 'success' : 'info'"
          :effect="activeCategoryId === cat.id ? 'dark' : 'plain'"
          class="cat-tag" @click="searchByCategory(cat.id)">{{ cat.name }}</el-tag>
      </div>
    </section>

    <section v-loading="loading" class="results">
      <el-empty v-if="!loading && data.length === 0" description="暂无匹配的图书" />
      <el-row v-else :gutter="20">
        <el-col v-for="book in data" :key="book.id" :xs="24" :sm="12" :md="8" :lg="6">
          <el-card class="book-card" shadow="hover">
            <div class="book-cover">
              <img v-if="book.coverUrl" :src="book.coverUrl" alt="" class="cover-img" />
              <span v-else class="cover-letter">{{ book.title.charAt(0) }}</span>
            </div>
            <h3 class="book-title" :title="book.title">{{ book.title }}</h3>
            <p class="book-meta">{{ book.author }}</p>
            <div class="book-tags">
              <el-tag v-if="book.categoryName" size="small" type="info">{{ book.categoryName }}</el-tag>
              <el-tag size="small" :type="book.availableStock ? 'success' : 'danger'">
                {{ book.availableStock ? `可借 ${book.availableStock}` : '暂无库存' }}
              </el-tag>
            </div>
            <div class="actions">
              <el-button size="small" @click="router.push(`/reader/books/${book.id}`)">详情</el-button>
              <el-button type="primary" size="small" :disabled="!book.availableStock" @click="borrowBook(book)">借阅</el-button>
            </div>
          </el-card>
        </el-col>
      </el-row>
      <el-pagination v-if="total > 0" class="pager" background layout="total, prev, pager, next"
        :total="total" :current-page="page" :page-size="size" @current-change="(p: number) => { page = p; load() }" />
    </section>
  </div>
</template>

<style scoped>
.book-search-page { width: 100%; }
.search-hero { background: linear-gradient(135deg, #1a5f4a, #2d8a6e); color: #fff; border-radius: 16px; padding: 32px 28px; margin-bottom: 28px; }
.search-hero h1 { margin: 0 0 8px; font-size: 26px; }
.search-hero > p { margin: 0 0 20px; opacity: 0.9; font-size: 14px; }
.search-bar { display: flex; gap: 12px; max-width: 560px; }
.search-bar .el-input { flex: 1; }
.category-tags { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 16px; }
.tag-label { font-size: 13px; opacity: 0.85; }
.cat-tag { cursor: pointer; }
.book-card { margin-bottom: 20px; border-radius: 12px; border: none; }
.book-cover { height: 100px; border-radius: 8px; background: #d4ede4; display: flex; align-items: center; justify-content: center; margin-bottom: 12px; overflow: hidden; }
.cover-img { width: 100%; height: 100%; object-fit: cover; }
.cover-letter { font-size: 36px; font-weight: 700; color: #1a5f4a; opacity: 0.7; }
.book-title { margin: 0 0 4px; font-size: 16px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.book-meta { margin: 0 0 10px; color: #606266; font-size: 13px; }
.book-tags { display: flex; gap: 6px; margin-bottom: 12px; flex-wrap: wrap; }
.actions { display: flex; gap: 8px; }
.pager { margin-top: 16px; justify-content: center; }
</style>
