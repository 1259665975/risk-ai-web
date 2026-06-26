<template>
  <div class="chat-page">
    <aside class="session-sidebar">
      <div class="sidebar-header">
        <el-button type="primary" class="new-chat-btn" @click="createNewSession">
          <el-icon><Plus /></el-icon> 新对话
        </el-button>
      </div>
      <div class="session-list" v-loading="sessionsLoading">
        <div
          v-for="s in sessions"
          :key="s.id"
          class="session-item"
          :class="{ active: currentSessionId === s.id }"
          @click="selectSession(s.id)"
        >
          <el-icon><ChatDotRound /></el-icon>
          <span class="session-title">{{ s.title || '新对话' }}</span>
          <el-icon class="delete-btn" @click.stop="removeSession(s.id)"><Delete /></el-icon>
        </div>
        <div v-if="!sessions.length && !sessionsLoading" class="empty-sessions">暂无会话，点击上方新建</div>
      </div>
    </aside>

    <div class="chat-main">
      <div class="chat-messages" ref="messagesRef">
        <div v-if="!messages.length" class="chat-empty">
          <div class="empty-icon">💬</div>
          <p>向企业知识库提问</p>
          <p class="hint">例如：「信用风险的主要识别指标有哪些？」</p>
        </div>

        <template v-for="(msg, idx) in messages" :key="idx">
          <div class="msg user">
            <div class="avatar">我</div>
            <div class="bubble">{{ msg.question }}</div>
          </div>
          <div class="msg ai">
            <div class="avatar">AI</div>
            <div class="bubble-wrap">
              <div v-if="msg.loading" class="bubble ai-bubble">
                <el-icon class="is-loading"><Loading /></el-icon> 正在思考...
              </div>
              <div v-else-if="msg.error" class="bubble ai-bubble error">{{ msg.error }}</div>
              <template v-else>
                <div class="bubble ai-bubble">{{ msg.answer }}</div>
                <div class="meta-tags" v-if="msg.fromCache || msg.degraded || msg.costMs">
                  <el-tag v-if="msg.fromCache" type="warning" size="small">缓存</el-tag>
                  <el-tag v-if="msg.degraded" type="danger" size="small">降级</el-tag>
                  <el-tag v-if="msg.costMs" type="info" size="small">{{ msg.costMs }}ms</el-tag>
                </div>
                <div v-if="msg.references?.length" class="refs">
                  <div class="refs-title">参考依据</div>
                  <div v-for="(ref, ri) in msg.references" :key="ri" class="ref-item">
                    <span class="ref-src">[{{ ref.source || ref.fileName || '来源' }}]</span>
                    <p>{{ ref.content }}</p>
                  </div>
                </div>
              </template>
            </div>
          </div>
        </template>
      </div>

      <div class="chat-input-area">
        <div class="input-options">
          <el-select v-model="categoryIds" multiple collapse-tags placeholder="知识分类" size="small" style="width: 200px">
            <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
          <el-checkbox v-model="includeReferences" size="small">显示引用</el-checkbox>
        </div>
        <div class="input-row">
          <el-input
            v-model="question"
            type="textarea"
            :rows="2"
            resize="none"
            placeholder="请输入问题，Enter 发送 / Shift+Enter 换行"
            @keydown.enter.exact.prevent="sendMessage"
          />
          <el-button type="primary" class="send-btn" :loading="sending" :disabled="!question.trim()" @click="sendMessage">
            发送
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getSessions, createSession, deleteSession, getSessionMessages, chat } from '@/api/user'
import { getCategories } from '@/api/admin'

const sessions = ref([])
const sessionsLoading = ref(false)
const currentSessionId = ref(null)
const messages = ref([])
const messagesRef = ref(null)
const question = ref('')
const sending = ref(false)
const categoryIds = ref([])
const includeReferences = ref(true)
const categories = ref([])

async function loadCategories() {
  try {
    const data = await getCategories()
    categories.value = Array.isArray(data) ? data : data?.records || data?.list || []
  } catch {
    categories.value = []
  }
}

async function loadSessions() {
  sessionsLoading.value = true
  try {
    const data = await getSessions()
    sessions.value = Array.isArray(data) ? data : data?.records || data?.list || []
    if (sessions.value.length && !currentSessionId.value) {
      selectSession(sessions.value[0].id)
    }
  } catch {
    sessions.value = []
  } finally {
    sessionsLoading.value = false
  }
}

async function selectSession(id) {
  currentSessionId.value = id
  try {
    const data = await getSessionMessages(id)
    const list = Array.isArray(data) ? data : data?.records || data?.list || []
    messages.value = list.map((m) => ({
      question: m.question,
      answer: m.answer,
      references: m.references || [],
      fromCache: m.fromCache,
      degraded: m.degraded,
      costMs: m.costMs,
    }))
    scrollBottom()
  } catch {
    messages.value = []
  }
}

async function createNewSession() {
  try {
    const data = await createSession({ title: '新对话' })
    const session = data || { id: Date.now(), title: '新对话' }
    sessions.value.unshift(session)
    currentSessionId.value = session.id
    messages.value = []
  } catch {
    /* handled */
  }
}

async function removeSession(id) {
  await ElMessageBox.confirm('确定删除该会话吗？', '提示', { type: 'warning' })
  try {
    await deleteSession(id)
    sessions.value = sessions.value.filter((s) => s.id !== id)
    if (currentSessionId.value === id) {
      currentSessionId.value = sessions.value[0]?.id || null
      messages.value = []
      if (currentSessionId.value) selectSession(currentSessionId.value)
    }
    ElMessage.success('已删除')
  } catch {
    /* handled */
  }
}

function scrollBottom() {
  nextTick(() => {
    if (messagesRef.value) messagesRef.value.scrollTop = messagesRef.value.scrollHeight
  })
}

async function sendMessage() {
  const q = question.value.trim()
  if (!q || sending.value) return

  if (!currentSessionId.value) {
    await createNewSession()
  }

  const msg = { question: q, answer: '', loading: true, references: [] }
  messages.value.push(msg)
  question.value = ''
  sending.value = true
  scrollBottom()

  try {
    const data = await chat({
      sessionId: currentSessionId.value,
      question: q,
      categoryIds: categoryIds.value,
      includeReferences: includeReferences.value,
    })
    msg.loading = false
    msg.answer = data.answer
    msg.references = data.references || []
    msg.fromCache = data.fromCache
    msg.degraded = data.degraded
    msg.costMs = data.costMs
  } catch (e) {
    msg.loading = false
    msg.error = e.message || '请求失败'
  } finally {
    sending.value = false
    scrollBottom()
  }
}

onMounted(async () => {
  await loadCategories()
  loadSessions()
})
</script>

<style scoped>
.chat-page {
  display: flex;
  height: 100%;
  overflow: hidden;
}

.session-sidebar {
  width: 260px;
  background: #fff;
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

.sidebar-header {
  padding: 16px;
  border-bottom: 1px solid #e2e8f0;
}

.new-chat-btn {
  width: 100%;
  background: linear-gradient(135deg, #7c3aed, #6366f1);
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

.session-item:hover,
.session-item.active {
  background: #f5f3ff;
  color: #7c3aed;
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
}

.session-item:hover .delete-btn {
  opacity: 1;
}

.empty-sessions {
  text-align: center;
  color: #94a3b8;
  font-size: 13px;
  padding: 40px 16px;
}

.chat-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.chat-empty {
  margin: auto;
  text-align: center;
  color: #94a3b8;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.chat-empty .hint {
  font-size: 13px;
  margin-top: 8px;
}

.msg {
  display: flex;
  gap: 12px;
  max-width: 75%;
}

.msg.user {
  align-self: flex-end;
  flex-direction: row-reverse;
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 14px;
  flex-shrink: 0;
}

.msg.user .avatar {
  background: linear-gradient(135deg, #7c3aed, #6366f1);
}

.msg.ai .avatar {
  background: #10b981;
}

.bubble {
  padding: 12px 16px;
  border-radius: 12px;
  line-height: 1.7;
  font-size: 14px;
  white-space: pre-wrap;
  word-break: break-word;
}

.msg.user .bubble {
  background: linear-gradient(135deg, #7c3aed, #6366f1);
  color: #fff;
  border-bottom-right-radius: 4px;
}

.ai-bubble {
  background: #f1f5f9;
  color: #1e293b;
  border-bottom-left-radius: 4px;
}

.ai-bubble.error {
  background: #fef2f2;
  color: #b91c1c;
}

.meta-tags {
  display: flex;
  gap: 6px;
  margin-top: 8px;
}

.refs {
  margin-top: 10px;
}

.refs-title {
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  margin-bottom: 6px;
}

.ref-item {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 8px 10px;
  margin-bottom: 6px;
  font-size: 12px;
}

.ref-src {
  color: #7c3aed;
  font-weight: 600;
}

.ref-item p {
  margin-top: 4px;
  color: #64748b;
}

.chat-input-area {
  border-top: 1px solid #e2e8f0;
  padding: 12px 20px 16px;
  background: #fff;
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

.input-row :deep(.el-textarea) {
  flex: 1;
}

.send-btn {
  height: 52px;
  background: linear-gradient(135deg, #7c3aed, #6366f1);
  border: none;
}
</style>
