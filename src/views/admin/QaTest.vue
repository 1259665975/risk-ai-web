<template>
  <div class="qa-test-page">
    <div class="page-header">
      <h2>问答测试</h2>
      <p>测试知识库检索与问答效果</p>
    </div>

    <el-row :gutter="20">
      <el-col :span="10">
        <el-card shadow="never">
          <template #header><span>提问</span></template>
          <el-form label-width="80px">
            <el-form-item label="问题">
              <el-input
                v-model="question"
                type="textarea"
                :rows="5"
                placeholder="请输入测试问题..."
              />
            </el-form-item>
            <el-form-item label="分类">
              <el-select
                v-model="categoryIds"
                multiple
                collapse-tags
                placeholder="选择检索分类（可选）"
                style="width: 100%"
              >
                <el-option
                  v-for="cat in categories"
                  :key="cat.id"
                  :label="cat.name"
                  :value="cat.id"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="引用">
              <el-switch v-model="includeReferences" active-text="显示引用来源" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="asking" @click="handleAsk">
                开始测试
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
      <el-col :span="14">
        <el-card shadow="never" v-loading="asking">
          <template #header><span>回答结果</span></template>
          <div v-if="answer" class="answer-box">
            <div class="answer-content">{{ answer }}</div>
            <div v-if="references.length" class="references">
              <h4>引用来源</h4>
              <div v-for="(ref, idx) in references" :key="idx" class="ref-item">
                <el-tag size="small" type="info">{{ ref.fileName || ref.docName || '文档' }}</el-tag>
                <p>{{ ref.content || ref.text }}</p>
              </div>
            </div>
          </div>
          <el-empty v-else description="输入问题后点击开始测试" />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { adminAsk, getCategories } from '@/api/admin'

const question = ref('')
const categoryIds = ref([])
const includeReferences = ref(true)
const asking = ref(false)
const answer = ref('')
const references = ref([])
const categories = ref([])

async function loadCategories() {
  try {
    const data = await getCategories()
    categories.value = Array.isArray(data) ? data : data?.records || data?.list || []
  } catch {
    categories.value = []
  }
}

async function handleAsk() {
  if (!question.value.trim()) return
  asking.value = true
  answer.value = ''
  references.value = []
  try {
    const data = await adminAsk({
      question: question.value,
      categoryIds: categoryIds.value,
      includeReferences: includeReferences.value
    })
    answer.value = data?.answer || data?.content || ''
    references.value = data?.references || []
  } finally {
    asking.value = false
  }
}

onMounted(loadCategories)
</script>

<style scoped>
.answer-box {
  min-height: 200px;
}

.answer-content {
  line-height: 1.8;
  color: #334155;
  white-space: pre-wrap;
}

.references {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #e2e8f0;
}

.references h4 {
  font-size: 14px;
  color: #64748b;
  margin-bottom: 12px;
}

.ref-item {
  background: #f8fafc;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 8px;
}

.ref-item p {
  margin-top: 8px;
  font-size: 13px;
  color: #475569;
  line-height: 1.6;
}
</style>
