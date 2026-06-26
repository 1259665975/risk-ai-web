<template>
  <div class="profile-page">
    <div class="page-inner">
      <div class="page-header">
        <h2>个人中心</h2>
        <p>管理个人信息与账号安全</p>
      </div>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-card shadow="never">
            <template #header><span>基本信息</span></template>
            <el-form
              ref="profileFormRef"
              :model="profileForm"
              :rules="profileRules"
              label-width="80px"
              v-loading="profileLoading"
            >
              <el-form-item label="用户名">
                <el-input v-model="profileForm.username" disabled />
              </el-form-item>
              <el-form-item label="昵称" prop="nickname">
                <el-input v-model="profileForm.nickname" />
              </el-form-item>
              <el-form-item label="邮箱" prop="email">
                <el-input v-model="profileForm.email" />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" :loading="profileSaving" @click="saveProfile">
                  保存修改
                </el-button>
              </el-form-item>
            </el-form>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card shadow="never">
            <template #header><span>修改密码</span></template>
            <el-form
              ref="pwdFormRef"
              :model="pwdForm"
              :rules="pwdRules"
              label-width="100px"
            >
              <el-form-item label="原密码" prop="oldPassword">
                <el-input v-model="pwdForm.oldPassword" type="password" show-password />
              </el-form-item>
              <el-form-item label="新密码" prop="newPassword">
                <el-input v-model="pwdForm.newPassword" type="password" show-password />
              </el-form-item>
              <el-form-item label="确认新密码" prop="confirmPassword">
                <el-input v-model="pwdForm.confirmPassword" type="password" show-password />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" :loading="pwdSaving" @click="savePassword">
                  修改密码
                </el-button>
              </el-form-item>
            </el-form>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getProfile, updateProfile, changePassword } from '@/api/user'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const profileFormRef = ref()
const pwdFormRef = ref()
const profileLoading = ref(false)
const profileSaving = ref(false)
const pwdSaving = ref(false)

const profileForm = reactive({
  username: '',
  nickname: '',
  email: ''
})

const pwdForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const profileRules = {
  nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }]
}

const validateConfirm = (_rule, value, callback) => {
  if (value !== pwdForm.newPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const pwdRules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码至少6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    { validator: validateConfirm, trigger: 'blur' }
  ]
}

async function loadProfile() {
  profileLoading.value = true
  try {
    const data = await getProfile()
    profileForm.username = data?.username || authStore.user?.username || ''
    profileForm.nickname = data?.nickname || ''
    profileForm.email = data?.email || ''
  } finally {
    profileLoading.value = false
  }
}

async function saveProfile() {
  await profileFormRef.value.validate()
  profileSaving.value = true
  try {
    await updateProfile({
      nickname: profileForm.nickname,
      email: profileForm.email
    })
    ElMessage.success('保存成功')
    if (authStore.user) {
      authStore.setAuth(authStore.token, {
        ...authStore.user,
        nickname: profileForm.nickname
      })
    }
  } finally {
    profileSaving.value = false
  }
}

async function savePassword() {
  await pwdFormRef.value.validate()
  pwdSaving.value = true
  try {
    await changePassword({
      oldPassword: pwdForm.oldPassword,
      newPassword: pwdForm.newPassword
    })
    ElMessage.success('密码修改成功')
    pwdForm.oldPassword = ''
    pwdForm.newPassword = ''
    pwdForm.confirmPassword = ''
  } finally {
    pwdSaving.value = false
  }
}

onMounted(loadProfile)
</script>

<style scoped>
.profile-page {
  height: calc(100vh - 56px);
  overflow: auto;
}

.page-inner {
  max-width: 1000px;
  margin: 0 auto;
  padding: 24px;
}
</style>
