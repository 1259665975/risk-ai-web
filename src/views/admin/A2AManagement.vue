<template>
  <div class="a2a-management">
    <el-card shadow="never" class="page-card">
      <template #header>
        <div class="header-row">
          <span>A2A 协议管理</span>
          <el-tag type="success" effect="plain">Agent 管理</el-tag>
        </div>
      </template>

      <p class="desc">用于管理员查看、维护和扩展 A2A 协议相关的 Agent 与任务数据。</p>

      <el-row :gutter="16" class="stat-row">
        <el-col :xs="24" :md="8">
          <el-card shadow="never" class="stat-card">
            <div class="stat-label">Agent 数量</div>
            <div class="stat-value">{{ agentPage.total }}</div>
          </el-card>
        </el-col>
        <el-col :xs="24" :md="8">
          <el-card shadow="never" class="stat-card">
            <div class="stat-label">任务数量</div>
            <div class="stat-value">{{ taskPage.total }}</div>
          </el-card>
        </el-col>
        <el-col :xs="24" :md="8">
          <el-card shadow="never" class="stat-card">
            <div class="stat-label">当前任务</div>
            <div class="stat-value">{{ selectedTask.taskId || '无' }}</div>
          </el-card>
        </el-col>
      </el-row>

      <el-tabs v-model="activeTab" class="tabs" @tab-change="handleTabChange">
        <el-tab-pane label="Agent 管理" name="agents">
          <div class="toolbar">
            <el-input v-model="agentKeyword" placeholder="搜索名称或描述" clearable style="max-width: 280px" @keyup.enter="loadAgents(1)" />
            <div class="toolbar-actions">
              <el-button @click="loadAgents(1)">搜索</el-button>
              <el-button type="primary" @click="openCreateDialog">新增 Agent</el-button>
            </div>
          </div>

          <el-table :data="agentPage.records" stripe v-loading="agentLoading">
            <el-table-column prop="name" label="名称" min-width="160" />
            <el-table-column prop="description" label="描述" min-width="220" />
            <el-table-column label="能力" min-width="220">
              <template #default="{ row }">
                <el-space wrap>
                  <el-tag v-for="item in row.capabilities || []" :key="item" size="small">{{ item }}</el-tag>
                </el-space>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="120" />
            <el-table-column prop="endpoint" label="Endpoint" min-width="220" />
            <el-table-column label="操作" width="260" fixed="right">
              <template #default="{ row }">
                <el-button size="small" @click="editAgent(row)">编辑</el-button>
                <el-button size="small" type="primary" plain :loading="connectivityLoading[row.agentId]" @click="testConnectivity(row)">连通性检测</el-button>
                <el-button size="small" type="danger" plain @click="deleteAgent(row.agentId)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination-wrap">
            <el-pagination
              background
              layout="prev, pager, next, sizes, total"
              :total="agentPage.total"
              :current-page="agentPage.pageNum"
              :page-size="agentPage.pageSize"
              :page-sizes="[5, 10, 20]"
              @current-change="changeAgentPage"
              @size-change="changeAgentSize"
            />
          </div>
        </el-tab-pane>

        <el-tab-pane label="任务管理" name="tasks">
          <div class="toolbar">
            <div class="toolbar-actions">
              <el-input v-model="taskKeyword" placeholder="搜索任务 ID 或消息" clearable style="max-width: 260px" @keyup.enter="loadTasks(1)" />
              <el-select v-model="taskStatus" clearable placeholder="状态筛选" style="width: 160px" @change="loadTasks(1)">
                <el-option label="PENDING" value="PENDING" />
                <el-option label="RUNNING" value="RUNNING" />
                <el-option label="COMPLETED" value="COMPLETED" />
                <el-option label="CANCELLED" value="CANCELLED" />
              </el-select>
              <el-button @click="loadTasks(1)">搜索</el-button>
            </div>
          </div>

          <el-table :data="taskPage.records" stripe v-loading="taskLoading">
            <el-table-column prop="taskId" label="任务 ID" min-width="200" />
            <el-table-column prop="fromAgentId" label="From" min-width="160" />
            <el-table-column prop="toAgentId" label="To" min-width="160" />
            <el-table-column prop="status" label="状态" width="120" />
            <el-table-column prop="message" label="消息" min-width="240" />
            <el-table-column label="操作" width="120" fixed="right">
              <template #default="{ row }">
                <el-button size="small" type="danger" plain :disabled="row.status === 'COMPLETED' || row.status === 'CANCELLED'" @click="cancelTask(row.taskId)">取消</el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination-wrap">
            <el-pagination
              background
              layout="prev, pager, next, sizes, total"
              :total="taskPage.total"
              :current-page="taskPage.pageNum"
              :page-size="taskPage.pageSize"
              :page-sizes="[5, 10, 20]"
              @current-change="changeTaskPage"
              @size-change="changeTaskSize"
            />
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="620px">
      <el-form label-position="top">
        <el-form-item label="名称"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="描述"><el-input v-model="form.description" type="textarea" :rows="2" /></el-form-item>
        <el-form-item label="能力（逗号分隔）"><el-input v-model="form.capabilities" placeholder="检索,问答,审批" /></el-form-item>
        <el-form-item label="Endpoint"><el-input v-model="form.endpoint" /></el-form-item>
        <el-form-item label="状态"><el-select v-model="form.status" style="width: 100%"><el-option label="ACTIVE" value="ACTIVE" /><el-option label="DISABLED" value="DISABLED" /></el-select></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitForm">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const activeTab = ref('agents')
const agentLoading = ref(false)
const taskLoading = ref(false)
const saving = ref(false)
const dialogVisible = ref(false)
const dialogMode = ref('create')
const editingId = ref('')
const agentKeyword = ref('')
const taskKeyword = ref('')
const taskStatus = ref('')
const connectivityLoading = reactive({})
const agentPage = reactive({ total: 0, pageNum: 1, pageSize: 10, records: [] })
const taskPage = reactive({ total: 0, pageNum: 1, pageSize: 10, records: [] })
const selectedTask = reactive({ taskId: '' })
const form = reactive({ name: '', description: '', capabilities: '', endpoint: '', status: 'ACTIVE' })
const dialogTitle = computed(() => (dialogMode.value === 'create' ? '新增 Agent' : '编辑 Agent'))

async function requestJson(url, options = {}) { const response = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options }); return response.json() }

async function loadAgents(pageNum = 1) {
  agentLoading.value = true
  try {
    const result = await requestJson(`/api/user/a2a/agents/page?pageNum=${pageNum}&pageSize=${agentPage.pageSize}&keyword=${encodeURIComponent(agentKeyword.value || '')}`)
    if (result?.code === 200 && result.data) {
      Object.assign(agentPage, result.data)
      agentPage.records = result.data.records || []
    }
  } finally { agentLoading.value = false }
}

async function loadTasks(pageNum = 1) {
  taskLoading.value = true
  try {
    const result = await requestJson(`/api/user/a2a/tasks?pageNum=${pageNum}&pageSize=${taskPage.pageSize}&keyword=${encodeURIComponent(taskKeyword.value || '')}&status=${encodeURIComponent(taskStatus.value || '')}`)
    if (result?.code === 200 && result.data) {
      Object.assign(taskPage, result.data)
      taskPage.records = result.data.records || []
    }
  } finally { taskLoading.value = false }
}

function handleTabChange(name) {
  if (name === 'agents' && !agentPage.records.length) loadAgents(agentPage.pageNum)
  if (name === 'tasks' && !taskPage.records.length) loadTasks(taskPage.pageNum)
}

function openCreateDialog() {
  dialogMode.value = 'create'
  editingId.value = ''
  Object.assign(form, { name: '', description: '', capabilities: '', endpoint: '', status: 'ACTIVE' })
  dialogVisible.value = true
}

function editAgent(row) {
  dialogMode.value = 'edit'
  editingId.value = row.agentId
  Object.assign(form, { name: row.name, description: row.description, capabilities: (row.capabilities || []).join(','), endpoint: row.endpoint, status: row.status })
  dialogVisible.value = true
}

async function submitForm() {
  saving.value = true
  try {
    const payload = { ...form, capabilities: form.capabilities.split(',').map((item) => item.trim()).filter(Boolean) }
    const url = dialogMode.value === 'create' ? '/api/user/a2a/agents' : `/api/user/a2a/agents/${editingId.value}`
    const method = dialogMode.value === 'create' ? 'POST' : 'PUT'
    const result = await requestJson(url, { method, body: JSON.stringify(payload) })
    if (result?.code === 200) {
      ElMessage.success('保存成功')
      dialogVisible.value = false
      await loadAgents(agentPage.pageNum)
    }
  } finally { saving.value = false }
}

async function deleteAgent(agentId) {
  await ElMessageBox.confirm('确认删除该 Agent 吗？', '提示', { type: 'warning' })
  const result = await requestJson(`/api/user/a2a/agents/${agentId}`, { method: 'DELETE' })
  if (result?.code === 200) {
    ElMessage.success('删除成功')
    await loadAgents(agentPage.pageNum)
  }
}

async function testConnectivity(row) {
  connectivityLoading[row.agentId] = true
  try {
    const result = await requestJson(`/api/user/a2a/agents/${row.agentId}/connectivity`)
    if (result?.code === 200 && result.data) {
      ElMessage[result.data.connected ? 'success' : 'error'](result.data.message)
    }
  } finally {
    connectivityLoading[row.agentId] = false
  }
}

async function cancelTask(taskId) {
  await ElMessageBox.confirm('确认取消该任务吗？', '提示', { type: 'warning' })
  const result = await requestJson(`/api/user/a2a/tasks/${taskId}`, { method: 'DELETE' })
  if (result?.code === 200) {
    ElMessage.success('任务已取消')
    await loadTasks(taskPage.pageNum)
  }
}

function changeAgentPage(pageNum) { loadAgents(pageNum) }
function changeAgentSize(pageSize) { agentPage.pageSize = pageSize; loadAgents(1) }
function changeTaskPage(pageNum) { loadTasks(pageNum) }
function changeTaskSize(pageSize) { taskPage.pageSize = pageSize; loadTasks(1) }

onMounted(() => {
  loadAgents(1)
  loadTasks(1)
})
</script>

<style scoped>
.a2a-management { min-height: 100%; }
.page-card { border-radius: 16px; }
.header-row { display: flex; align-items: center; justify-content: space-between; }
.desc { color: #475569; margin-bottom: 16px; }
.stat-row { margin-bottom: 16px; }
.stat-card { border-radius: 12px; }
.stat-label { font-size: 12px; color: #64748b; }
.stat-value { font-size: 24px; font-weight: 700; color: #0f172a; margin-top: 6px; }
.toolbar { display: flex; justify-content: space-between; gap: 12px; margin-bottom: 16px; flex-wrap: wrap; }
.toolbar-actions { display: flex; gap: 12px; flex-wrap: wrap; }
.pagination-wrap { margin-top: 16px; display: flex; justify-content: flex-end; }
.tabs { margin-top: 8px; }
</style>
