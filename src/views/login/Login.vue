<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'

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
    if (data.role !== 'ADMIN') {
      ElMessage.warning('该账号为读者，请使用读者端登录')
      auth.logout()
      await router.push('/reader/login')
      return
    }
    ElMessage.success('登录成功')
    await router.push('/admin/dashboard')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <el-card class="login-card" shadow="hover">
      <h2>图书馆管理后台</h2>
      <p class="subtitle">管理员登录</p>
      <el-form ref="formRef" :model="form" :rules="rules" @submit.prevent="onSubmit">
        <el-form-item prop="username">
          <el-input v-model="form.username" placeholder="用户名" prefix-icon="User" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="密码"
            prefix-icon="Lock"
            show-password
            @keyup.enter="onSubmit"
          />
        </el-form-item>
        <el-button type="primary" native-type="submit" :loading="loading" class="w-full">
          登录
        </el-button>
      </el-form>
      <p class="reader-link">
        读者查阅图书？
        <router-link to="/reader/login">前往读者端</router-link>
      </p>
    </el-card>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
.login-card {
  width: 400px;
  padding: 8px;
}
.login-card h2 {
  text-align: center;
  margin: 0 0 4px;
  color: #303133;
}
.subtitle {
  text-align: center;
  margin: 0 0 24px;
  color: #909399;
  font-size: 14px;
}
.reader-link {
  margin: 16px 0 0;
  text-align: center;
  font-size: 13px;
  color: #909399;
}
.reader-link a {
  color: #409eff;
  text-decoration: none;
}
.reader-link a:hover {
  text-decoration: underline;
}
.w-full {
  width: 100%;
}
</style>
