import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/reader/login' },
    {
      path: '/login',
      name: 'AdminLogin',
      component: () => import('@/views/login/Login.vue'),
      meta: { public: true, portal: 'admin' },
    },
    {
      path: '/reader/login',
      name: 'ReaderLogin',
      component: () => import('@/views/reader/ReaderLogin.vue'),
      meta: { public: true, portal: 'reader' },
    },
    {
      path: '/admin',
      component: () => import('@/layout/AdminLayout.vue'),
      meta: { role: 'ADMIN' },
      children: [
        { path: '', redirect: '/admin/dashboard' },
        {
          path: 'dashboard',
          name: 'AdminDashboard',
          component: () => import('@/views/admin/Dashboard.vue'),
          meta: { title: '仪表盘' },
        },
        {
          path: 'users',
          name: 'AdminUsers',
          component: () => import('@/views/admin/Users.vue'),
          meta: { title: '读者管理' },
        },
        {
          path: 'books',
          name: 'AdminBooks',
          component: () => import('@/views/admin/Books.vue'),
          meta: { title: '图书管理' },
        },
        {
          path: 'categories',
          name: 'AdminCategories',
          component: () => import('@/views/admin/Categories.vue'),
          meta: { title: '分类管理' },
        },
        {
          path: 'reader-types',
          name: 'AdminReaderTypes',
          component: () => import('@/views/admin/ReaderTypes.vue'),
          meta: { title: '读者类型' },
        },
        {
          path: 'borrow',
          name: 'AdminBorrow',
          component: () => import('@/views/admin/Borrow.vue'),
          meta: { title: '借阅管理' },
        },
      ],
    },
    {
      path: '/reader',
      component: () => import('@/layout/ReaderLayout.vue'),
      meta: { role: 'READER' },
      children: [
        { path: '', redirect: '/reader/books' },
        {
          path: 'books',
          name: 'ReaderBooks',
          component: () => import('@/views/reader/Books.vue'),
          meta: { title: '图书检索' },
        },
        {
          path: 'books/:id',
          name: 'ReaderBookDetail',
          component: () => import('@/views/reader/BookDetail.vue'),
          meta: { title: '图书详情' },
        },
        {
          path: 'borrows',
          name: 'ReaderBorrows',
          component: () => import('@/views/reader/Borrows.vue'),
          meta: { title: '我的借阅' },
        },
        {
          path: 'profile',
          name: 'ReaderProfile',
          component: () => import('@/views/reader/Profile.vue'),
          meta: { title: '账户设置' },
        },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/reader/login' },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  if (to.meta.public) {
    if (!auth.isLoggedIn) return true
    return auth.isAdmin ? '/admin/dashboard' : '/reader/books'
  }

  if (!auth.isLoggedIn) {
    const portal = to.matched.find((r) => r.meta.role)?.meta.role
    return portal === 'ADMIN' ? '/login' : '/reader/login'
  }

  const needRole = to.matched.find((r) => r.meta.role)?.meta.role as string | undefined
  if (needRole && auth.user?.role !== needRole) {
    return auth.isAdmin ? '/admin/dashboard' : '/reader/books'
  }

  return true
})

export default router
