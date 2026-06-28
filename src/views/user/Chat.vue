<template>
  <div class="chat-page">
    <aside class="session-sidebar">
      <div class="sidebar-header">
        <el-button type="primary" :icon="Plus" class="new-chat-btn" @click="createNewSession">
          新建对话
        </el-button>
      </div>
      <div class="session-list" v-loading="sessionsLoading">
        <div
          v-for="session in sessions"
          :key="session.id"
          class="session-item"
          :class="{ active: currentSessionId === session.id }"
          @click="selectSession(session.id)"
        >
          <el-icon><ChatDotRound /></el-icon>
          <span class="session-title">{{ session.title || '新对话' }}</span>
          <el-icon
            class="delete-btn"
            @click.stop="handleDeleteSession(session.id)"
          >
            <Delete />
          </el-icon>
        </div>
        <el-empty v-if="!sessions.length && !sessionsLoading" description="暂无会话" :image-size="60" />
      </div>
    </aside>

    <div class="chat-main">
      <div class="chat-messages" ref="messagesRef">
        <div v-if="!messages.length" class="welcome">
          <el-icon :size="48" color="#6366f1"><ChatLineRound /></el-icon>
          <h3>企业级 RAG 智能问答</h3>
          <p>基于企业知识库，为您提供精准问答服务</p>
        </div>
        <div
          v-for="(msg, idx) in messages"
          :key="idx"
          class="message-row"
          :class="msg.role === 'user' ? 'user-row' : 'assistant-row'"
        >
          <div class="avatar" :class="msg.role">
            {{ msg.role === 'user' ? '我' : 'AI' }}
          </div>
          <div class="bubble" :class="msg.role">
            <div class="bubble-content">{{ msg.content }}</div>
            <div v-if="msg.references?.length" class="msg-refs">
              <div v-for="(ref, ri) in msg.references" :key="ri" class="ref-tag">
                📄 {{ ref.fileName || ref.docName || ref.source || '引用' }}
              </div>
            </div>
          </div>
        </div>
        <div v-if="sending" class="message-row assistant-row">
          <div class="avatar assistant">AI</div>
          <div class="bubble assistant">
            <div class="typing">正在思考...</div>
          </div>
        </div>
      </div>

      <div class="chat-input-area">
        <div class="input-options">
          <el-select
            v-model="categoryIds"
            multiple
            collapse-tags
            placeholder="选择知识分类（可选）"
            size="small"
            style="width: 260px"
          >
            <el-option
              v-for="cat in categories"
              :key="cat.id"
              :label="cat.name"
              :value="cat.id"
            />
          </el-select>
          <el-switch v-model="includeReferences" size="small" active-text="显示引用" />
        </div>
        <div class="input-row">
          <el-input
            v-model="inputText"
            type="textarea"
            :rows="2"
            placeholder="输入您的问题..."
            resize="none"
            @keyup.ctrl.enter="sendMessage"
          />
          <el-button
            type="primary"
            :icon="Promotion"
            circle
            size="large"
            :loading="sending"
            :disabled="!inputText.trim()"
            @click="sendMessage"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { Plus, Promotion, Delete } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import {
  getSessions,
  createSession,
  deleteSession,
  getSessionMessages,
  chat,
  getCategories
} from '@/api/user'
import { parseMessageList, qaPairsToChatMessages, normalizeSession, dedupeReferences } from '@/utils/chatMessage'

const route = useRoute()
const sessions = ref([])
const messages = ref([])
const categories = ref([])
const currentSessionId = ref(null)
const inputText = ref('')
const categoryIds = ref([])
const includeReferences = ref(true)
const sending = ref(false)
const sessionsLoading = ref(false)
const messagesRef = ref()

async function loadSessions() {
  sessionsLoading.value = true
  try {
    const data = await getSessions()
    const list = Array.isArray(data) ? data : data?.records || data?.list || []
    sessions.value = list.map(normalizeSession)
  } catch {
    sessions.value = []
  } finally {
    sessionsLoading.value = false
  }
}

async function loadCategories() {
  try {
    const data = await getCategories()
    categories.value = Array.isArray(data) ? data : data?.records || data?.list || []
  } catch {
    categories.value = []
  }
}

async function selectSession(id) {
  currentSessionId.value = id
  try {
    const data = await getSessionMessages(id)
    messages.value = qaPairsToChatMessages(parseMessageList(data))
    scrollToBottom()
  } catch {
    messages.value = []
  }
}

async function createNewSession() {
  try {
    const data = await createSession({ title: '新对话' })
    const session = data?.id ? data : { id: data, title: '新对话' }
    sessions.value.unshift(session)
    currentSessionId.value = session.id
    messages.value = []
  } catch {
    currentSessionId.value = null
    messages.value = []
  }
}

async function handleDeleteSession(id) {
  await deleteSession(id)
  ElMessage.success('已删除')
  if (currentSessionId.value === id) {
    currentSessionId.value = null
    messages.value = []
  }
  loadSessions()
}

function scrollToBottom() {
  nextTick(() => {
    if (messagesRef.value) {
      messagesRef.value.scrollTop = messagesRef.value.scrollHeight
    }
  })
}

async function sendMessage() {
  const text = inputText.value.trim()
  if (!text || sending.value) return

  if (!currentSessionId.value) {
    await createNewSession()
  }

  messages.value.push({ role: 'user', content: text })
  inputText.value = ''
  sending.value = true
  scrollToBottom()

  try {
    const data = await chat({
      sessionId: currentSessionId.value,
      question: text,
      categoryIds: categoryIds.value,
      includeReferences: includeReferences.value
    })
    messages.value.push({
      role: 'assistant',
      content: data?.answer || data?.content || '',
      references: dedupeReferences(data?.references)
    })
    loadSessions()
  } catch {
    messages.value.push({
      role: 'assistant',
      content: '抱歉，请求失败，请稍后重试。'
    })
  } finally {
    sending.value = false
    scrollToBottom()
  }
}

onMounted(async () => {
  await loadSessions()
  loadCategories()
  const sessionId = route.query.sessionId
  if (sessionId) {
    selectSession(Number(sessionId) || sessionId)
  } else if (sessions.value.length) {
    selectSession(sessions.value[0].id)
  }
})
</script>

<style scoped>
.chat-page {
  display: flex;
  height: calc(100vh - 56px);
}

.session-sidebar {
  width: 260px;
  background: #fff;
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  padding: 16px;
  border-bottom: 1px solid #e2e8f0;
}

.new-chat-btn {
  width: 100%;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border: none;
}

.session-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.session-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 8px;
  cursor: pointer;
  color: #475569;
  font-size: 14px;
  transition: background 0.2s;
}

.session-item:hover {
  background: #f1f5f9;
}

.session-item.active {
  background: #ede9fe;
  color: #6366f1;
}

.session-title {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.delete-btn {
  opacity: 0;
  color: #ef4444;
  font-size: 14px;
}

.session-item:hover .delete-btn {
  opacity: 1;
}

.chat-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #f8fafc;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

.welcome {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #64748b;
}

.welcome h3 {
  margin: 16px 0 8px;
  color: #1e293b;
}

.message-row {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.user-row {
  flex-direction: row-reverse;
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  flex-shrink: 0;
}

.avatar.user {
  background: linear-gradient(135deg, #8b5cf6, #6366f1);
  color: #fff;
}

.avatar.assistant {
  background: #e2e8f0;
  color: #475569;
}

.bubble {
  max-width: 70%;
  padding: 12px 16px;
  border-radius: 12px;
  line-height: 1.7;
  font-size: 14px;
}

.bubble.user {
  background: linear-gradient(135deg, #8b5cf6, #6366f1);
  color: #fff;
  border-bottom-right-radius: 4px;
}

.bubble.assistant {
  background: #fff;
  color: #334155;
  border: 1px solid #e2e8f0;
  border-bottom-left-radius: 4px;
}

.msg-refs {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}

.bubble.assistant .msg-refs {
  border-top-color: #e2e8f0;
}

.ref-tag {
  font-size: 12px;
  opacity: 0.85;
  margin-top: 4px;
}

.typing {
  color: #94a3b8;
}

.chat-input-area {
  padding: 16px 24px;
  background: #fff;
  border-top: 1px solid #e2e8f0;
}

.input-options {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 10px;
}

.input-row {
  display: flex;
  gap: 12px;
  align-items: flex-end;
}

.input-row .el-textarea {
  flex: 1;
}
</style>
