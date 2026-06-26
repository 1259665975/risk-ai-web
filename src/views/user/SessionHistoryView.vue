<template>
  <div class="page-card history-page">
    <div class="page-header">
      <h2>会话历史</h2>
      <el-button type="danger" plain :disabled="!selectedIds.length" @click="batchDelete">
        批量删除
      </el-button>
    </div>

    <el-table
      :data="tableData"
      v-loading="loading"
      stripe
      border
      @selection-change="(rows) => (selectedIds = rows.map((r) => r.id))"
    >
      <el-table-column type="selection" width="50" />
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="title" label="会话标题" min-width="200" show-overflow-tooltip />
      <el-table-column prop="messageCount" label="消息数" width="90" />
      <el-table-column prop="createTime" label="创建时间" min-width="160" />
      <el-table-column prop="updateTime" label="最后更新" min-width="160" />
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="viewSession(row)">查看</el-button>
          <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="detailVisible" :title="currentSession?.title || '会话详情'" width="640px" destroy-on-close>
      <div class="detail-messages" v-loading="detailLoading">
        <div v-for="(msg, i) in detailMessages" :key="i" class="detail-msg">
          <div class="q"><strong>问：</strong>{{ msg.question }}</div>
          <div class="a"><strong>答：</strong>{{ msg.answer }}</div>
        </div>
        <el-empty v-if="!detailMessages.length && !detailLoading" description="暂无消息" />
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getSessions, deleteSession, getSessionMessages } from '@/api/user'
const loading = ref(false)
const tableData = ref([])
const selectedIds = ref([])
const detailVisible = ref(false)
const detailLoading = ref(false)
const detailMessages = ref([])
const currentSession = ref(null)

async function loadData() {
  loading.value = true
  try {
    const data = await getSessions()
    tableData.value = Array.isArray(data) ? data : data?.records || data?.list || []
  } catch {
    tableData.value = []
  } finally {
    loading.value = false
  }
}

async function viewSession(row) {
  currentSession.value = row
  detailVisible.value = true
  detailLoading.value = true
  try {
    const data = await getSessionMessages(row.id)
    detailMessages.value = Array.isArray(data) ? data : data?.records || data?.list || []
  } catch {
    detailMessages.value = []
  } finally {
    detailLoading.value = false
  }
}

async function handleDelete(row) {
  await ElMessageBox.confirm(`确定删除会话「${row.title || row.id}」吗？`, '提示', { type: 'warning' })
  try {
    await deleteSession(row.id)
    ElMessage.success('删除成功')
    loadData()
  } catch {
    /* handled */
  }
}

async function batchDelete() {
  await ElMessageBox.confirm(`确定删除选中的 ${selectedIds.value.length} 个会话吗？`, '提示', { type: 'warning' })
  try {
    await Promise.all(selectedIds.value.map((id) => deleteSession(id)))
    ElMessage.success('批量删除成功')
    selectedIds.value = []
    loadData()
  } catch {
    /* handled */
  }
}

onMounted(loadData)
</script>

<style scoped>
.history-page {
  margin: 20px;
  height: calc(100% - 40px);
  overflow: auto;
}

.detail-messages {
  max-height: 480px;
  overflow-y: auto;
}

.detail-msg {
  border-bottom: 1px solid #e2e8f0;
  padding: 12px 0;
}

.detail-msg:last-child {
  border-bottom: none;
}

.detail-msg .q {
  color: #7c3aed;
  margin-bottom: 8px;
  line-height: 1.6;
}

.detail-msg .a {
  color: #475569;
  line-height: 1.6;
}
</style>
