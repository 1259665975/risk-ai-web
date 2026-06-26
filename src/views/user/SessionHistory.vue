<template>
  <div class="session-history-page">
    <div class="page-inner">
      <div class="page-header">
        <h2>会话历史</h2>
        <p>查看和管理历史对话记录</p>
      </div>

      <el-card shadow="never">
        <el-table :data="sessions" v-loading="loading" stripe>
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="title" label="会话标题" show-overflow-tooltip />
          <el-table-column prop="messageCount" label="消息数" width="100" />
          <el-table-column prop="createTime" label="创建时间" width="180" />
          <el-table-column prop="updateTime" label="最后活跃" width="180" />
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="viewSession(row)">查看</el-button>
              <el-button link type="primary" @click="continueChat(row)">继续对话</el-button>
              <el-popconfirm title="确定删除该会话？" @confirm="handleDelete(row.id)">
                <template #reference>
                  <el-button link type="danger">删除</el-button>
                </template>
              </el-popconfirm>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <el-drawer v-model="drawerVisible" title="会话详情" size="480px">
      <div v-loading="messagesLoading" class="drawer-messages">
        <div
          v-for="(msg, idx) in detailMessages"
          :key="idx"
          class="msg-item"
          :class="msg.role"
        >
          <div class="msg-role">{{ msg.role === 'user' ? '用户' : 'AI' }}</div>
          <div class="msg-content">{{ msg.content }}</div>
        </div>
        <el-empty v-if="!detailMessages.length && !messagesLoading" description="暂无消息" />
      </div>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getSessions, deleteSession, getSessionMessages } from '@/api/user'
import { parseMessageList, qaPairsToChatMessages, normalizeSession } from '@/utils/chatMessage'

const router = useRouter()
const loading = ref(false)
const sessions = ref([])
const drawerVisible = ref(false)
const messagesLoading = ref(false)
const detailMessages = ref([])

async function loadSessions() {
  loading.value = true
  try {
    const data = await getSessions()
    const list = Array.isArray(data) ? data : data?.records || data?.list || []
    sessions.value = list.map(normalizeSession)
  } catch {
    sessions.value = []
  } finally {
    loading.value = false
  }
}

async function viewSession(row) {
  drawerVisible.value = true
  messagesLoading.value = true
  detailMessages.value = []
  try {
    const data = await getSessionMessages(row.id)
    detailMessages.value = qaPairsToChatMessages(parseMessageList(data))
  } finally {
    messagesLoading.value = false
  }
}

function continueChat(row) {
  router.push({ path: '/user/chat', query: { sessionId: row.id } })
}

async function handleDelete(id) {
  await deleteSession(id)
  ElMessage.success('删除成功')
  loadSessions()
}

onMounted(loadSessions)
</script>

<style scoped>
.session-history-page {
  height: calc(100vh - 56px);
  overflow: auto;
}

.page-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

.drawer-messages {
  min-height: 200px;
}

.msg-item {
  margin-bottom: 16px;
  padding: 12px;
  border-radius: 8px;
}

.msg-item.user {
  background: #ede9fe;
}

.msg-item.assistant {
  background: #f1f5f9;
}

.msg-role {
  font-size: 12px;
  color: #64748b;
  margin-bottom: 6px;
  font-weight: 500;
}

.msg-content {
  font-size: 14px;
  line-height: 1.7;
  color: #334155;
  white-space: pre-wrap;
}
</style>
