<template>
  <div class="user-layout" :class="{ fullscreen: isFullscreen }">
    <header v-if="!isFullscreen" class="top-bar">
      <div class="brand">
        <div class="brand-logo">
          <el-icon><ChatLineRound /></el-icon>
        </div>
        <div>
          <div class="brand-title">企业级 RAG 知识库</div>
          <div class="brand-subtitle">智能问答 · 简历生成 · 协议协作</div>
        </div>
      </div>

      <nav class="nav-links">
        <router-link to="/user/chat" :class="{ active: route.path === '/user/chat' }">
          智能问答
        </router-link>
        <router-link to="/user/session-history" :class="{ active: route.path === '/user/session-history' }">
          会话历史
        </router-link>
        <router-link to="/user/resume" :class="{ active: route.path === '/user/resume' }">
          简历生成
        </router-link>
        <router-link to="/user/a2a-protocol" :class="{ active: route.path === '/user/a2a-protocol' }">
          A2A 协议
        </router-link>
        <router-link to="/user/profile" :class="{ active: route.path === '/user/profile' }">
          个人中心
        </router-link>
      </nav>

      <div class="user-area">
        <el-dropdown @command="handleCommand">
          <span class="user-info">
            <el-avatar :size="32" style="background: linear-gradient(135deg, #8b5cf6, #ec4899)">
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
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const isFullscreen = computed(() => route.meta.fullscreen === true)
const router = useRouter()
const authStore = useAuthStore()

function handleCommand(cmd) {
  if (cmd === 'logout') {
    authStore.logout()
    router.push('/login')
    return
  }

  if (cmd === 'profile') {
    router.push('/user/profile')
  }
}
</script>

<style scoped>
.user-layout {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%);
}

.top-bar {
  height: 72px;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  padding: 0 24px;
  gap: 28px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
  color: #0f172a;
  white-space: nowrap;
}

.brand-logo {
  width: 42px;
  height: 42px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  color: #fff;
  background: linear-gradient(135deg, #4f46e5, #06b6d4);
  box-shadow: 0 10px 24px rgba(79, 70, 229, 0.25);
}

.brand-title {
  font-size: 16px;
  font-weight: 700;
}

.brand-subtitle {
  font-size: 12px;
  color: #64748b;
  margin-top: 2px;
}

.nav-links {
  display: flex;
  gap: 14px;
  flex: 1;
  min-width: 0;
  overflow: auto;
}

.nav-links a {
  text-decoration: none;
  color: #64748b;
  font-size: 14px;
  padding: 8px 14px;
  border-radius: 999px;
  background: transparent;
  transition: all 0.2s;
  white-space: nowrap;
}

.nav-links a:hover,
.nav-links a.active {
  color: #2563eb;
  background: #eff6ff;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  color: #334155;
  font-size: 14px;
}

.main-content {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.user-layout.fullscreen {
  background: #f0f2f5;
}
</style>
