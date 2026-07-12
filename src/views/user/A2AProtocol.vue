<template>
  <div class="a2a-protocol">
    <section class="hero-card">
      <div>
        <p class="eyebrow">A2A Protocol</p>
        <h1>{{ a2a.title }}</h1>
        <p class="desc">{{ a2a.description }}</p>
      </div>
      <el-tag type="success" effect="plain">{{ a2a.status === 'draft' ? '草稿中' : '已启用' }}</el-tag>
    </section>

    <el-row :gutter="16" class="toolbar-row">
      <el-col :xs="24" :lg="8"><el-card shadow="never" class="stat-card"><div class="stat-label">已注册 Agent</div><div class="stat-value">{{ totalAgents }}</div></el-card></el-col>
      <el-col :xs="24" :lg="8"><el-card shadow="never" class="stat-card"><div class="stat-label">协议状态</div><div class="stat-value">{{ a2a.status === 'draft' ? '草稿' : '启用' }}</div></el-card></el-col>
      <el-col :xs="24" :lg="8"><el-card shadow="never" class="stat-card"><div class="stat-label">当前任务</div><div class="stat-value">{{ task.taskId ? task.status : '无' }}</div></el-card></el-col>
    </el-row>

    <div v-loading="loading" class="content-shell">
      <section class="grid">
        <el-card shadow="never"><template #header>协议简介</template><p>A2A（Agent-to-Agent）用于描述多个智能体之间的标准化协作方式。它通常关注能力发现、任务委派、消息交换、状态回传和结果聚合。</p></el-card>
        <el-card shadow="never"><template #header>典型能力</template><ul><li v-for="item in a2a.principles" :key="item">{{ item }}</li></ul></el-card>
        <el-card shadow="never" class="full"><template #header>接入建议</template><ol><li v-for="item in a2a.suggestions" :key="item">{{ item }}</li></ol></el-card>

        <el-card shadow="never"><template #header>注册 Agent</template>
          <el-form label-position="top">
            <el-form-item label="名称"><el-input v-model="registerForm.name" /></el-form-item>
            <el-form-item label="描述"><el-input v-model="registerForm.description" type="textarea" :rows="2" /></el-form-item>
            <el-form-item label="能力（逗号分隔）"><el-input v-model="registerForm.capabilities" placeholder="检索,问答,审批" /></el-form-item>
            <el-form-item label="Endpoint"><el-input v-model="registerForm.endpoint" placeholder="http://localhost:8081/a2a" /></el-form-item>
            <el-button type="primary" :loading="savingAgent" @click="registerAgent">注册 Agent</el-button>
          </el-form>
        </el-card>

        <el-card shadow="never"><template #header>发送消息</template>
          <el-form label-position="top">
            <el-form-item label="From Agent ID"><el-input v-model="sendForm.fromAgentId" /></el-form-item>
            <el-form-item label="To Agent ID"><el-input v-model="sendForm.toAgentId" /></el-form-item>
            <el-form-item label="Message"><el-input v-model="sendForm.message" type="textarea" :rows="3" /></el-form-item>
            <el-button type="primary" :loading="sendingMessage" @click="sendMessage">发送消息</el-button>
          </el-form>
        </el-card>

        <el-card shadow="never" class="full"><template #header>任务状态</template>
          <div class="status-line" v-if="task.taskId">
            <strong>{{ task.taskId }}</strong>
            <span>{{ task.status }}</span>
            <span>{{ task.message }}</span>
            <time>{{ task.updatedAt }}</time>
          </div>
          <el-button :disabled="!task.taskId" :loading="refreshingTask" @click="refreshTask">刷新状态</el-button>
        </el-card>

        <el-card shadow="never" class="full"><template #header>任务列表</template>
          <div class="list-toolbar">
            <el-input v-model="taskKeyword" placeholder="搜索任务 ID 或消息" clearable style="max-width: 240px" @keyup.enter="loadTasks(1)" />
            <el-select v-model="taskStatusFilter" clearable placeholder="状态筛选" style="width: 160px" @change="loadTasks(1)">
              <el-option label="PENDING" value="PENDING" />
              <el-option label="RUNNING" value="RUNNING" />
              <el-option label="COMPLETED" value="COMPLETED" />
              <el-option label="CANCELLED" value="CANCELLED" />
            </el-select>
            <el-button @click="loadTasks(1)">搜索</el-button>
          </div>
          <el-table :data="tasks" stripe>
            <el-table-column prop="taskId" label="Task ID" min-width="200" />
            <el-table-column prop="fromAgentId" label="From" min-width="150" />
            <el-table-column prop="toAgentId" label="To" min-width="150" />
            <el-table-column prop="status" label="状态" width="120" />
            <el-table-column prop="message" label="消息" min-width="240" />
            <el-table-column label="操作" width="120">
              <template #default="{ row }">
                <el-button size="small" type="danger" plain :disabled="row.status === 'COMPLETED' || row.status === 'CANCELLED'" @click="cancelTask(row.taskId)">取消</el-button>
              </template>
            </el-table-column>
          </el-table>
          <div class="pagination-wrap">
            <el-pagination background layout="prev, pager, next, sizes, total" :total="taskPagination.total" :current-page="taskPagination.pageNum" :page-size="taskPagination.pageSize" :page-sizes="[5,10,20]" @current-change="changeTaskPage" @size-change="changeTaskSize" />
          </div>
        </el-card>

        <el-card shadow="never" class="full"><template #header>Agent 列表</template>
          <div class="list-toolbar">
            <el-input v-model="keyword" placeholder="搜索名称或描述" clearable style="max-width: 280px" @keyup.enter="loadAgents(1)" />
            <el-button @click="loadAgents(1)">搜索</el-button>
          </div>
          <div v-if="agents.length" class="agent-grid">
            <div v-for="agent in agents" :key="agent.agentId" class="agent-card">
              <strong>{{ agent.name }}</strong><p>{{ agent.description }}</p><small>{{ agent.agentId }}</small>
              <div class="card-actions"><el-button size="small" @click="fillEdit(agent)">编辑</el-button><el-button size="small" type="danger" plain @click="removeAgent(agent.agentId)">删除</el-button></div>
            </div>
          </div>
          <el-empty v-else description="暂无已注册 Agent" />
          <div class="pagination-wrap"><el-pagination background layout="prev, pager, next, sizes, total" :total="pagination.total" :current-page="pagination.pageNum" :page-size="pagination.pageSize" :page-sizes="[5,10,20]" @current-change="changePage" @size-change="changeSize" /></div>
        </el-card>
      </section>
    </div>

    <el-dialog v-model="editVisible" title="编辑 Agent" width="560px">
      <el-form label-position="top">
        <el-form-item label="名称"><el-input v-model="editForm.name" /></el-form-item>
        <el-form-item label="描述"><el-input v-model="editForm.description" type="textarea" :rows="2" /></el-form-item>
        <el-form-item label="能力（逗号分隔）"><el-input v-model="editForm.capabilities" /></el-form-item>
        <el-form-item label="Endpoint"><el-input v-model="editForm.endpoint" /></el-form-item>
        <el-form-item label="状态"><el-select v-model="editForm.status" style="width: 100%"><el-option label="ACTIVE" value="ACTIVE" /><el-option label="DISABLED" value="DISABLED" /></el-select></el-form-item>
      </el-form>
      <template #footer><el-button @click="editVisible = false">取消</el-button><el-button type="primary" :loading="savingAgent" @click="updateAgent">保存</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const savingAgent = ref(false)
const sendingMessage = ref(false)
const refreshingTask = ref(false)
const agents = ref([])
const tasks = ref([])
const pagination = reactive({ total: 0, pageNum: 1, pageSize: 10 })
const taskPagination = reactive({ total: 0, pageNum: 1, pageSize: 10 })
const keyword = ref('')
const taskKeyword = ref('')
const taskStatusFilter = ref('')
const editVisible = ref(false)
const editAgentId = ref('')
const task = reactive({ taskId: '', status: '', message: '', updatedAt: '' })
const a2a = reactive({ title: 'A2A 协议中心', description: '用于统一展示 Agent-to-Agent 协议概念、消息结构、交互流程与接入建议，方便后续扩展多 Agent 协同能力。', principles: [], suggestions: [], status: 'draft' })
const registerForm = reactive({ name: '', description: '', capabilities: '', endpoint: '' })
const editForm = reactive({ name: '', description: '', capabilities: '', endpoint: '', status: 'ACTIVE' })
const sendForm = reactive({ fromAgentId: '', toAgentId: '', message: '' })
const totalAgents = computed(() => pagination.total || agents.value.length)

async function requestJson(url, options = {}) { const response = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options }); return response.json() }
async function loadA2A() { loading.value = true; try { const result = await requestJson('/api/user/a2a'); if (result?.code === 200 && result.data) Object.assign(a2a, result.data); await Promise.all([loadAgents(1, false), loadTasks(1, false)]) } catch { ElMessage.warning('A2A 协议数据加载失败，已使用本地默认文案') } finally { loading.value = false } }
async function loadAgents(pageNum = pagination.pageNum, showMsg = true) { const result = await requestJson(`/api/user/a2a/agents/page?pageNum=${pageNum}&pageSize=${pagination.pageSize}&keyword=${encodeURIComponent(keyword.value || '')}`); if (result?.code === 200 && result.data) { agents.value = result.data.records || []; pagination.total = result.data.total || 0; pagination.pageNum = result.data.pageNum || pageNum; pagination.pageSize = result.data.pageSize || pagination.pageSize; if (showMsg) ElMessage.success('已刷新 Agent 列表') } }
async function loadTasks(pageNum = taskPagination.pageNum, showMsg = true) { const result = await requestJson(`/api/user/a2a/tasks?pageNum=${pageNum}&pageSize=${taskPagination.pageSize}&keyword=${encodeURIComponent(taskKeyword.value || '')}&status=${encodeURIComponent(taskStatusFilter.value || '')}`); if (result?.code === 200 && result.data) { tasks.value = result.data.records || []; taskPagination.total = result.data.total || 0; taskPagination.pageNum = result.data.pageNum || pageNum; taskPagination.pageSize = result.data.pageSize || taskPagination.pageSize; if (showMsg) ElMessage.success('已刷新任务列表') } }
async function registerAgent() { savingAgent.value = true; try { const payload = { ...registerForm, capabilities: registerForm.capabilities.split(',').map((item) => item.trim()).filter(Boolean) }; const result = await requestJson('/api/user/a2a/agents', { method: 'POST', body: JSON.stringify(payload) }); if (result?.code === 200) { ElMessage.success('Agent 注册成功'); Object.assign(registerForm, { name: '', description: '', capabilities: '', endpoint: '' }); await loadAgents(1, false) } } finally { savingAgent.value = false } }
function fillEdit(agent) { editAgentId.value = agent.agentId; editForm.name = agent.name; editForm.description = agent.description; editForm.capabilities = (agent.capabilities || []).join(','); editForm.endpoint = agent.endpoint; editForm.status = agent.status; editVisible.value = true }
async function updateAgent() { savingAgent.value = true; try { const payload = { ...editForm, capabilities: editForm.capabilities.split(',').map((item) => item.trim()).filter(Boolean) }; const result = await requestJson(`/api/user/a2a/agents/${editAgentId.value}`, { method: 'PUT', body: JSON.stringify(payload) }); if (result?.code === 200) { ElMessage.success('Agent 已更新'); editVisible.value = false; await loadAgents(pagination.pageNum, false) } } finally { savingAgent.value = false } }
async function removeAgent(agentId) { await ElMessageBox.confirm('确认删除该 Agent 吗？', '提示', { type: 'warning' }); const result = await requestJson(`/api/user/a2a/agents/${agentId}`, { method: 'DELETE' }); if (result?.code === 200) { ElMessage.success('Agent 已删除'); await loadAgents(pagination.pageNum, false) } }
async function sendMessage() { sendingMessage.value = true; try { const result = await requestJson('/api/user/a2a/messages', { method: 'POST', body: JSON.stringify(sendForm) }); if (result?.code === 200) { task.taskId = result.data.taskId; task.status = result.data.status; task.message = '消息已发送'; task.updatedAt = new Date().toLocaleString(); ElMessage.success('消息发送成功'); setTimeout(refreshTask, 1500); setTimeout(refreshTask, 3000); await loadTasks(1, false) } } finally { sendingMessage.value = false } }
async function refreshTask() { if (!task.taskId) return; refreshingTask.value = true; try { const result = await requestJson(`/api/user/a2a/tasks/${task.taskId}`); if (result?.code === 200 && result.data) Object.assign(task, result.data); await loadTasks(taskPagination.pageNum, false) } finally { refreshingTask.value = false } }
async function cancelTask(taskId) { await ElMessageBox.confirm('确认取消该任务吗？', '提示', { type: 'warning' }); const result = await requestJson(`/api/user/a2a/tasks/${taskId}`, { method: 'DELETE' }); if (result?.code === 200) { ElMessage.success('任务已取消'); await loadTasks(taskPagination.pageNum, false); if (task.taskId === taskId) await refreshTask() } }
function changePage(pageNum) { loadAgents(pageNum, false) }
function changeSize(pageSize) { pagination.pageSize = pageSize; loadAgents(1, false) }
function changeTaskPage(pageNum) { loadTasks(pageNum, false) }
function changeTaskSize(pageSize) { taskPagination.pageSize = pageSize; loadTasks(1, false) }
onMounted(loadA2A)
</script>

<style scoped>
.a2a-protocol { height: 100%; padding: 24px; overflow: auto; background: linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%); }
.hero-card { display: flex; justify-content: space-between; gap: 16px; align-items: flex-start; padding: 24px; border-radius: 18px; background: rgba(255,255,255,.92); border: 1px solid #e5e7eb; box-shadow: 0 16px 40px rgba(15,23,42,.08); margin-bottom: 20px; }
.eyebrow { font-size: 12px; text-transform: uppercase; letter-spacing: .12em; color: #6366f1; margin-bottom: 8px; }
h1 { font-size: 28px; color: #0f172a; margin: 0 0 12px; }
.desc { color: #475569; line-height: 1.7; max-width: 760px; }
.toolbar-row { margin-bottom: 16px; }
.stat-card { height: 100%; border-radius: 16px; }
.stat-label { color: #64748b; font-size: 12px; margin-bottom: 6px; }
.stat-value { color: #0f172a; font-size: 24px; font-weight: 700; }
.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.full { grid-column: 1 / -1; }
ul, ol { margin: 0; padding-left: 20px; color: #334155; line-height: 1.8; }
.list-toolbar { display: flex; justify-content: space-between; gap: 12px; margin-bottom: 12px; flex-wrap: wrap; }
.agent-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.agent-card { padding: 12px; border: 1px solid #e2e8f0; border-radius: 14px; background: #f8fafc; }
.card-actions { display: flex; gap: 8px; margin-top: 10px; }
.status-line { display: grid; gap: 8px; margin-bottom: 12px; color: #334155; }
.pagination-wrap { margin-top: 16px; display: flex; justify-content: flex-end; }
@media (max-width: 900px) { .grid, .agent-grid { grid-template-columns: 1fr; } .hero-card, .list-toolbar { flex-direction: column; } }
</style>
