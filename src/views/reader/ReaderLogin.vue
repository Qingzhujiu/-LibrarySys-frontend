<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'
import { Reading } from '@element-plus/icons-vue'

const router = useRouter()
const auth = useAuthStore()
const formRef = ref<FormInstance>()
const loading = ref(false)
const form = reactive({ username: '', password: '' })
const rules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

async function onSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  loading.value = true
  try {
    const data = await auth.login(form.username, form.password)
    if (data.role !== 'READER') {
      ElMessage.warning('该账号为管理员，请使用管理后台登录')
      auth.logout()
      await router.push('/login')
      return
    }
    ElMessage.success('欢迎回来')
    await router.push('/reader/books')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="reader-login-page">
    <div class="login-panel">
      <div class="intro">
        <el-icon :size="48" color="#1a5f4a"><Reading /></el-icon>
        <h1>在线图书馆</h1>
        <p>检索馆藏图书，在线借阅与归还</p>
      </div>
      <el-card class="login-card" shadow="never">
        <h2>读者登录</h2>
        <el-form ref="formRef" :model="form" :rules="rules" @submit.prevent="onSubmit">
          <el-form-item prop="username">
            <el-input v-model="form.username" placeholder="用户名" size="large" />
          </el-form-item>
          <el-form-item prop="password">
            <el-input
              v-model="form.password"
              type="password"
              placeholder="密码"
              size="large"
              show-password
              @keyup.enter="onSubmit"
            />
          </el-form-item>
          <el-button type="primary" native-type="submit" :loading="loading" size="large" class="w-full">
            进入图书馆
          </el-button>
        </el-form>
        <p class="admin-link">
          管理员？
          <router-link to="/login">前往管理后台</router-link>
        </p>
      </el-card>
    </div>
  </div>
</template>

<style scoped>
.reader-login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(160deg, #e8f5f0 0%, #f0f4f8 45%, #dce9f5 100%);
  padding: 24px;
}

.login-panel {
  display: flex;
  gap: 48px;
  align-items: center;
  max-width: 820px;
  width: 100%;
}

.intro {
  flex: 1;
  color: #1a3d32;
}

.intro h1 {
  margin: 16px 0 8px;
  font-size: 32px;
}

.intro p {
  margin: 0;
  color: #5a7a6e;
  font-size: 16px;
  line-height: 1.6;
}

.login-card {
  width: 360px;
  border-radius: 12px;
  border: none;
}

.login-card h2 {
  margin: 0 0 20px;
  font-size: 20px;
  color: #303133;
  text-align: center;
}

.w-full {
  width: 100%;
}

.admin-link {
  margin: 16px 0 0;
  text-align: center;
  font-size: 13px;
  color: #909399;
}

.admin-link a {
  color: #1a5f4a;
  text-decoration: none;
}

.admin-link a:hover {
  text-decoration: underline;
}

@media (max-width: 768px) {
  .login-panel {
    flex-direction: column;
    text-align: center;
  }
  .login-card {
    width: 100%;
    max-width: 360px;
  }
}
</style>
