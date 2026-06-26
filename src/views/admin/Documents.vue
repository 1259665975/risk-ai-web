<template>
  <div class="documents-page">
    <div class="page-header">
      <h2>文档管理</h2>
      <p>上传与管理知识库文档</p>
    </div>

    <el-card shadow="never">
      <div class="toolbar">
        <el-select
          v-model="query.categoryId"
          placeholder="选择分类"
          clearable
          style="width: 180px"
          @change="handleSearch"
        >
          <el-option
            v-for="cat in categories"
            :key="cat.id"
            :label="cat.name"
            :value="cat.id"
          />
        </el-select>
        <el-input
          v-model="query.keyword"
          placeholder="搜索文档名称"
          clearable
          style="width: 240px"
          @keyup.enter="handleSearch"
        />
        <el-button type="primary" @click="handleSearch">搜索</el-button>
        <el-button type="primary" :icon="Upload" @click="uploadVisible = true">上传文档</el-button>
      </div>

      <el-table :data="documents" v-loading="loading" stripe style="width: 100%; margin-top: 16px">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="fileName" label="文件名" show-overflow-tooltip />
        <el-table-column prop="categoryName" label="分类" width="120" />
        <el-table-column prop="fileSize" label="大小" width="100">
          <template #default="{ row }">
            {{ formatSize(row.fileSize) }}
          </template>
        </el-table-column>
        <el-table-column prop="chunkCount" label="切片数" width="90" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'SUCCESS' || row.status === 1 ? 'success' : 'warning'">
              {{ row.status === 'SUCCESS' || row.status === 1 ? '已入库' : row.status || '处理中' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="上传时间" width="180" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-popconfirm title="确定删除该文档？" @confirm="handleDelete(row.id)">
              <template #reference>
                <el-button link type="danger">删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.size"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          background
          @size-change="loadDocuments"
          @current-change="loadDocuments"
        />
      </div>
    </el-card>

    <el-dialog v-model="uploadVisible" title="上传文档" width="520px" destroy-on-close>
      <el-form label-width="80px">
        <el-form-item label="分类" required>
          <el-select v-model="uploadForm.categoryId" placeholder="选择分类" style="width: 100%">
            <el-option
              v-for="cat in categories"
              :key="cat.id"
              :label="cat.name"
              :value="cat.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="文件" required>
          <el-upload
            ref="uploadRef"
            drag
            :auto-upload="false"
            :limit="1"
            accept=".txt,.pdf,.doc,.docx"
            :on-change="handleFileChange"
            :on-remove="() => (uploadForm.file = null)"
          >
            <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
            <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
            <template #tip>
              <div class="el-upload__tip">支持 TXT、PDF、Word 格式</div>
            </template>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="uploadVisible = false">取消</el-button>
        <el-button type="primary" :loading="uploading" @click="handleUpload">开始上传</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Upload, UploadFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { getDocuments, uploadDocument, deleteDocument, getCategories } from '@/api/admin'

const loading = ref(false)
const uploading = ref(false)
const documents = ref([])
const categories = ref([])
const total = ref(0)
const uploadVisible = ref(false)
const uploadRef = ref()

const query = reactive({
  page: 1,
  size: 10,
  categoryId: null,
  keyword: ''
})

const uploadForm = reactive({
  categoryId: null,
  file: null
})

function formatSize(bytes) {
  if (!bytes) return '-'
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / 1024 / 1024).toFixed(1) + ' MB'
}

async function loadCategories() {
  try {
    const data = await getCategories()
    categories.value = Array.isArray(data) ? data : data?.records || data?.list || []
  } catch {
    categories.value = []
  }
}

async function loadDocuments() {
  loading.value = true
  try {
    const data = await getDocuments({
      page: query.page,
      size: query.size,
      categoryId: query.categoryId,
      keyword: query.keyword
    })
    if (Array.isArray(data)) {
      documents.value = data
      total.value = data.length
    } else {
      documents.value = data?.records || data?.list || []
      total.value = data?.total || documents.value.length
    }
  } catch {
    documents.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  query.page = 1
  loadDocuments()
}

function handleFileChange(file) {
  uploadForm.file = file.raw
}

async function handleUpload() {
  if (!uploadForm.categoryId) {
    ElMessage.warning('请选择分类')
    return
  }
  if (!uploadForm.file) {
    ElMessage.warning('请选择文件')
    return
  }
  uploading.value = true
  try {
    const formData = new FormData()
    formData.append('file', uploadForm.file)
    formData.append('categoryId', uploadForm.categoryId)
    await uploadDocument(formData)
    ElMessage.success('上传成功')
    uploadVisible.value = false
    uploadForm.file = null
    uploadForm.categoryId = null
    loadDocuments()
  } finally {
    uploading.value = false
  }
}

async function handleDelete(id) {
  await deleteDocument(id)
  ElMessage.success('删除成功')
  loadDocuments()
}

onMounted(() => {
  loadCategories()
  loadDocuments()
})
</script>

<style scoped>
.toolbar {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
}

.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
