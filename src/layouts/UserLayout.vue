<template>
  <div class="user-layout">
    <header class="top-bar">
      <div class="brand">
        <el-icon :size="24" color="#6366f1"><ChatLineRound /></el-icon>
        <span>企业级 RAG 知识库</span>
      </div>
      <nav class="nav-links">
        <router-link to="/user/chat" :class="{ active: route.path === '/user/chat' }">
          智能问答
        </router-link>
        <router-link
          to="/user/session-history"
          :class="{ active: route.path === '/user/session-history' }"
        >
          会话历史
        </router-link>
        <router-link to="/user/profile" :class="{ active: route.path === '/user/profile' }">
          个人中心
        </router-link>
      </nav>
      <div class="user-area">
        <el-dropdown @command="handleCommand">
          <span class="user-info">
            <el-avatar :size="32" style="background: #8b5cf6">
              {{ authStore.user?.username?.charAt(0)?.toUpperCase() || 'U' }}
            </el-avatar>
            <span>{{ authStore.user?.username || '用户' }}</span>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">个人中心</el-dropdown-item>
              <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </header>
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

function handleCommand(cmd) {
  if (cmd === 'logout') {
    authStore.logout()
    router.push('/login')
  } else if (cmd === 'profile') {
    router.push('/user/profile')
  }
}
</script>

<style scoped>
.user-layout {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f8fafc;
}

.top-bar {
  height: 56px;
  background: #fff;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  padding: 0 24px;
  gap: 32px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #1e293b;
  white-space: nowrap;
}

.nav-links {
  display: flex;
  gap: 24px;
  flex: 1;
}

.nav-links a {
  text-decoration: none;
  color: #64748b;
  font-size: 14px;
  padding: 4px 0;
  border-bottom: 2px solid transparent;
  transition: all 0.2s;
}

.nav-links a:hover,
.nav-links a.active {
  color: #6366f1;
  border-bottom-color: #6366f1;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  color: #475569;
  font-size: 14px;
}

.main-content {
  flex: 1;
  overflow: hidden;
}
</style>
