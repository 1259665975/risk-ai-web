<template>
  <div class="qa-test">
    <div class="page-card config-panel">
      <h3>问答测试</h3>
      <el-form label-width="100px" style="margin-top: 16px">
        <el-form-item label="知识分类">
          <el-select v-model="categoryIds" multiple placeholder="选择分类（可多选）" style="width: 100%">
            <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="引用来源">
          <el-switch v-model="includeReferences" active-text="显示" inactive-text="隐藏" />
        </el-form-item>
        <el-form-item label="测试问题">
          <el-input
            v-model="question"
            type="textarea"
            :rows="3"
            placeholder="请输入测试问题..."
            @keydown.enter.exact.prevent="handleAsk"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="asking" :disabled="!question.trim()" @click="handleAsk">
            发送测试
          </el-button>
          <el-button @click="clearResult" :disabled="!result">清空结果</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="page-card result-panel" v-if="result || asking">
      <h3>回答结果</h3>
      <div v-if="asking" class="loading-box">
        <el-icon class="is-loading" :size="24"><Loading /></el-icon>
        <span>正在生成回答...</span>
      </div>
      <template v-else-if="result">
        <div class="answer-box">{{ result.answer }}</div>
        <div class="meta-tags">
          <el-tag v-if="result.fromCache" type="warning" size="small">缓存命中</el-tag>
          <el-tag v-if="result.degraded" type="danger" size="small">降级回答</el-tag>
          <el-tag v-if="result.costMs" type="info" size="small">耗时 {{ result.costMs }} ms</el-tag>
          <el-tag v-if="result.traceId" size="small">trace: {{ result.traceId }}</el-tag>
        </div>
        <div v-if="result.references?.length" class="refs-section">
          <h4>参考依据（{{ result.references.length }}）</h4>
          <div v-for="(ref, i) in result.references" :key="i" class="ref-item">
            <span class="ref-source">[{{ ref.source || ref.fileName || '未知来源' }}]</span>
            <span v-if="ref.score != null"> · 相似度 {{ Number(ref.score).toFixed(3) }}</span>
            <p>{{ ref.content }}</p>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { adminAsk, getCategories } from '@/api/admin'

const categories = ref([])
const categoryIds = ref([])
const includeReferences = ref(true)
const question = ref('')
const asking = ref(false)
const result = ref(null)

async function loadCategories() {
  try {
    const data = await getCategories()
    categories.value = Array.isArray(data) ? data : data?.records || data?.list || []
  } catch {
    categories.value = []
  }
}

async function handleAsk() {
  const q = question.value.trim()
  if (!q || asking.value) return

  asking.value = true
  result.value = null
  try {
    result.value = await adminAsk({
      question: q,
      categoryIds: categoryIds.value,
      includeReferences: includeReferences.value,
    })
  } catch {
    /* handled */
  } finally {
    asking.value = false
  }
}

function clearResult() {
  result.value = null
}

onMounted(loadCategories)
</script>

<style scoped>
.qa-test {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.config-panel h3,
.result-panel h3 {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
}

.loading-box {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 40px;
  color: #64748b;
  justify-content: center;
}

.answer-box {
  background: #f8fafc;
  border-radius: 8px;
  padding: 16px;
  line-height: 1.8;
  white-space: pre-wrap;
  margin-top: 12px;
}

.meta-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.refs-section {
  margin-top: 16px;
  border-top: 1px dashed #e2e8f0;
  padding-top: 16px;
}

.refs-section h4 {
  font-size: 14px;
  margin-bottom: 10px;
  color: #475569;
}

.ref-item {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 10px 12px;
  margin-bottom: 8px;
  font-size: 13px;
}

.ref-source {
  color: #6366f1;
  font-weight: 600;
}

.ref-item p {
  margin-top: 6px;
  color: #64748b;
  line-height: 1.6;
}
</style>
