import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { public: true }
  },
  {
    path: '/admin',
    component: () => import('@/layouts/AdminLayout.vue'),
    meta: { requiresAuth: true, role: 'admin' },
    redirect: '/admin/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: () => import('@/views/admin/Dashboard.vue'),
        meta: { title: '仪表盘' }
      },
      {
        path: 'users',
        name: 'AdminUsers',
        component: () => import('@/views/admin/Users.vue'),
        meta: { title: '用户管理' }
      },
      {
        path: 'categories',
        name: 'AdminCategories',
        component: () => import('@/views/admin/Categories.vue'),
        meta: { title: '分类管理' }
      },
      {
        path: 'documents',
        name: 'AdminDocuments',
        component: () => import('@/views/admin/Documents.vue'),
        meta: { title: '文档管理' }
      },
      {
        path: 'qa-test',
        name: 'AdminQaTest',
        component: () => import('@/views/admin/QaTest.vue'),
        meta: { title: '问答测试' }
      },
      {
        path: 'a2a-management',
        name: 'AdminA2AManagement',
        component: () => import('@/views/admin/A2AManagement.vue'),
        meta: { title: 'A2A管理' }
      },
      {
        path: 'profile',
        name: 'AdminProfile',
        component: () => import('@/views/admin/Profile.vue'),
        meta: { title: '个人中心' }
      }
    ]
  },
  {
    path: '/user',
    component: () => import('@/layouts/UserLayout.vue'),
    meta: { requiresAuth: true, role: 'user' },
    redirect: '/user/chat',
    children: [
      {
        path: 'chat',
        name: 'UserChat',
        component: () => import('@/views/user/Chat.vue'),
        meta: { title: '智能问答' }
      },
      {
        path: 'session-history',
        name: 'UserSessionHistory',
        component: () => import('@/views/user/SessionHistory.vue'),
        meta: { title: '会话历史' }
      },
      {
        path: 'resume',
        name: 'UserResumeBuilder',
        component: () => import('@/views/user/ResumeBuilder.vue'),
        meta: { title: '简历生成', fullscreen: true }
      },
      {
        path: 'a2a-protocol',
        name: 'UserA2AProtocol',
        component: () => import('@/views/user/A2AProtocol.vue'),
        meta: { title: 'A2A协议' }
      },
      {
        path: 'profile',
        name: 'UserProfile',
        component: () => import('@/views/user/Profile.vue'),
        meta: { title: '个人中心' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, _from, next) => {
  const authStore = useAuthStore()

  if (to.meta.public) {
    if (authStore.isLoggedIn) {
      next(authStore.isAdmin ? '/admin/dashboard' : '/user/chat')
    } else {
      next()
    }
    return
  }

  if (to.meta.requiresAuth && !authStore.isLoggedIn) {
    next('/login')
    return
  }

  if (to.meta.role === 'admin' && !authStore.isAdmin) {
    next('/user/chat')
    return
  }

  if (to.meta.role === 'user' && authStore.isAdmin) {
    next('/admin/dashboard')
    return
  }

  next()
})

export default router
