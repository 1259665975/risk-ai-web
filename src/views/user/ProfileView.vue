<template>
  <div class="page-card profile-page">
    <h2>个人中心</h2>
    <el-tabs v-model="activeTab" style="margin-top: 20px">
      <el-tab-pane label="基本信息" name="info">
        <el-form ref="profileRef" :model="profileForm" :rules="profileRules" label-width="100px" style="max-width: 480px; margin-top: 16px">
          <el-form-item label="用户名">
            <el-input v-model="profileForm.username" disabled />
          </el-form-item>
          <el-form-item label="昵称" prop="nickname">
            <el-input v-model="profileForm.nickname" placeholder="请输入昵称" />
          </el-form-item>
          <el-form-item label="邮箱" prop="email">
            <el-input v-model="profileForm.email" placeholder="请输入邮箱" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :loading="savingProfile" @click="saveProfile">保存修改</el-button>
          </el-form-item>
        </el-form>
      </el-tab-pane>
      <el-tab-pane label="修改密码" name="password">
        <el-form ref="pwdRef" :model="pwdForm" :rules="pwdRules" label-width="100px" style="max-width: 480px; margin-top: 16px">
          <el-form-item label="原密码" prop="oldPassword">
            <el-input v-model="pwdForm.oldPassword" type="password" show-password />
          </el-form-item>
          <el-form-item label="新密码" prop="newPassword">
            <el-input v-model="pwdForm.newPassword" type="password" show-password />
          </el-form-item>
          <el-form-item label="确认密码" prop="confirmPassword">
            <el-input v-model="pwdForm.confirmPassword" type="password" show-password />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :loading="savingPwd" @click="savePassword">修改密码</el-button>
          </el-form-item>
        </el-form>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getProfile, updateProfile, updatePassword } from '@/api/user'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const activeTab = ref('info')
const savingProfile = ref(false)
const savingPwd = ref(false)
const profileRef = ref(null)
const pwdRef = ref(null)

const profileForm = reactive({
  username: '',
  nickname: '',
  email: '',
})

const pwdForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
})

const profileRules = {
  nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
}

const pwdRules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码至少6位', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (_rule, value, callback) => {
        if (value !== pwdForm.newPassword) callback(new Error('两次密码不一致'))
        else callback()
      },
      trigger: 'blur',
    },
  ],
}

async function loadProfile() {
  try {
    const data = await getProfile()
    Object.assign(profileForm, {
      username: data?.username || auth.user?.username || '',
      nickname: data?.nickname || auth.user?.nickname || '',
      email: data?.email || '',
    })
  } catch {
    Object.assign(profileForm, {
      username: auth.user?.username || '',
      nickname: auth.user?.nickname || '',
      email: '',
    })
  }
}

async function saveProfile() {
  const valid = await profileRef.value?.validate().catch(() => false)
  if (!valid) return

  savingProfile.value = true
  try {
    await updateProfile({ nickname: profileForm.nickname, email: profileForm.email })
    auth.updateUser({ nickname: profileForm.nickname, email: profileForm.email })
    ElMessage.success('保存成功')
  } catch {
    /* handled */
  } finally {
    savingProfile.value = false
  }
}

async function savePassword() {
  const valid = await pwdRef.value?.validate().catch(() => false)
  if (!valid) return

  savingPwd.value = true
  try {
    await updatePassword({ oldPassword: pwdForm.oldPassword, newPassword: pwdForm.newPassword })
    ElMessage.success('密码修改成功')
    pwdForm.oldPassword = ''
    pwdForm.newPassword = ''
    pwdForm.confirmPassword = ''
  } catch {
    /* handled */
  } finally {
    savingPwd.value = false
  }
}

onMounted(loadProfile)
</script>

<style scoped>
.profile-page {
  margin: 20px;
}

.profile-page h2 {
  font-size: 20px;
  font-weight: 600;
}
</style>
