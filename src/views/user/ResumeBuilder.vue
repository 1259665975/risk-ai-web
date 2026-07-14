<template>
  <div class="resume-app">
    <!-- 顶栏 -->
    <header class="app-header">
      <div class="header-left">
        <div class="logo-badge">🐱</div>
        <span class="logo-text">小林简历</span>
      </div>
      <div class="header-right">
        <span class="save-badge"><el-icon><CircleCheck /></el-icon>已自动保存</span>
        <el-button :icon="Upload" :loading="resumeUploadLoading" @click="triggerResumeUpload">上传简历</el-button>
        <el-button type="primary" :icon="Download" @click="downloadResume">下载简历</el-button>
        <input
          ref="resumeInputRef"
          type="file"
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          hidden
          @change="onResumeFileChange"
        />
        <el-dropdown @command="handleUserCmd">
          <span class="user-trigger">
            <el-avatar :size="32">{{ username.charAt(0).toUpperCase() }}</el-avatar>
            <span>{{ username }}</span>
            <el-icon><ArrowDown /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">个人中心</el-dropdown-item>
              <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </header>

    <div class="app-body">
      <!-- 左侧工具栏 -->
      <aside class="side-rail">
        <button
          v-for="tool in sideTools"
          :key="tool.key"
          type="button"
          class="rail-item"
          :class="{ active: activeSideTool === tool.key }"
          @click="activeSideTool = tool.key"
        >
          <el-icon><component :is="tool.icon" /></el-icon>
          <span>{{ tool.label }}</span>
        </button>
      </aside>

      <main class="main-area">
        <!-- 预览区 -->
        <section class="preview-zone" :class="{ collapsed: previewCollapsed }">
          <div class="preview-inner">
            <article id="resume-paper" ref="paperRef" class="resume-paper" :class="resume.theme">
              <div class="paper-header">
                <div v-if="resume.profile.avatar" class="paper-avatar">
                  <img :src="resume.profile.avatar" alt="avatar" />
                </div>
                <div class="paper-info">
                  <h1>{{ resume.profile.name || '姓名' }}</h1>
                  <p class="paper-intent">{{ resume.profile.intent || '求职意向' }}</p>
                  <div class="paper-meta">
                    <span v-if="resume.profile.phone">{{ resume.profile.phone }}</span>
                    <span v-if="resume.profile.email">{{ resume.profile.email }}</span>
                    <span v-if="resume.profile.workYears">{{ resume.profile.workYears }}</span>
                    <span v-if="resume.profile.gender">{{ resume.profile.gender }}</span>
                    <span v-for="(extra, i) in resume.profile.extras" :key="i">{{ extra.label }}：{{ extra.value }}</span>
                  </div>
                </div>
              </div>

              <template v-for="mod in visibleModules" :key="mod.key">
                <section v-if="mod.key === 'education'" class="paper-section">
                  <h2>教育背景</h2>
                  <div v-for="(edu, i) in resume.education" :key="i" class="paper-entry">
                    <div class="entry-head">
                      <strong>{{ edu.school }}</strong>
                      <span>{{ edu.major }} · {{ edu.degree }}</span>
                      <time>{{ edu.start }} - {{ edu.end }}</time>
                    </div>
                    <div v-if="edu.desc" class="entry-body" v-html="edu.desc"></div>
                  </div>
                </section>

                <section v-else-if="mod.key === 'skills'" class="paper-section">
                  <h2>专业技能</h2>
                  <div class="entry-body" v-html="resume.skillsHtml"></div>
                </section>

                <section v-else-if="mod.key === 'work'" class="paper-section">
                  <h2>工作经历</h2>
                  <div v-for="(job, i) in resume.work" :key="i" class="paper-entry">
                    <div class="entry-head">
                      <strong>{{ job.company }}</strong>
                      <span>{{ job.role }}</span>
                      <time>{{ job.start }} - {{ job.present ? '至今' : job.end }}</time>
                    </div>
                    <div v-if="job.desc" class="entry-body" v-html="job.desc"></div>
                  </div>
                </section>

                <section v-else-if="mod.key === 'intern'" class="paper-section">
                  <h2>实习经历</h2>
                  <div v-for="(item, i) in resume.intern" :key="i" class="paper-entry">
                    <div class="entry-head">
                      <strong>{{ item.company }}</strong>
                      <span>{{ item.role }}</span>
                      <time>{{ item.start }} - {{ item.present ? '至今' : item.end }}</time>
                    </div>
                    <div v-if="item.desc" class="entry-body" v-html="item.desc"></div>
                  </div>
                </section>

                <section v-else-if="mod.key === 'projects'" class="paper-section">
                  <h2>项目经历</h2>
                  <div v-for="(proj, i) in resume.projects" :key="i" class="paper-entry">
                    <div class="entry-head">
                      <strong>{{ proj.name }}</strong>
                      <span>{{ proj.role }}</span>
                      <time>{{ proj.start }} - {{ proj.present ? '至今' : proj.end }}</time>
                    </div>
                    <div v-if="proj.desc" class="entry-body" v-html="proj.desc"></div>
                  </div>
                </section>

                <section v-else-if="mod.key === 'honors'" class="paper-section">
                  <h2>荣誉证书</h2>
                  <div class="entry-body" v-html="resume.honorsHtml"></div>
                </section>

                <section v-else-if="mod.key === 'selfReview'" class="paper-section">
                  <h2>自我评价</h2>
                  <div class="entry-body" v-html="resume.selfReviewHtml"></div>
                </section>

                <section v-else-if="mod.key === 'custom'" class="paper-section">
                  <h2>{{ resume.custom.title || '自定义模块' }}</h2>
                  <div class="entry-body" v-html="resume.custom.content"></div>
                </section>
              </template>
            </article>
          </div>
          <button type="button" class="preview-toggle" @click="previewCollapsed = !previewCollapsed">
            <el-icon><component :is="previewCollapsed ? ArrowDown : ArrowUp" /></el-icon>
          </button>
        </section>

        <!-- 模板/文字面板 -->
        <transition name="slide">
          <div v-if="activeSideTool === 'template'" class="side-panel">
            <div class="side-panel-title">选择模板</div>
            <div class="template-list">
              <button
                v-for="tpl in templates"
                :key="tpl.key"
                type="button"
                class="template-card"
                :class="{ active: resume.theme === tpl.key }"
                @click="resume.theme = tpl.key"
              >
                <span class="tpl-color" :style="{ background: tpl.color }"></span>
                {{ tpl.label }}
              </button>
            </div>
          </div>
          <div v-else-if="activeSideTool === 'text'" class="side-panel">
            <div class="side-panel-title">文字设置</div>
            <el-form label-position="top" size="small">
              <el-form-item label="字号">
                <el-slider v-model="resume.fontSize" :min="12" :max="18" :step="1" show-stops />
              </el-form-item>
              <el-form-item label="行距">
                <el-slider v-model="resume.lineHeight" :min="1.4" :max="2" :step="0.1" />
              </el-form-item>
            </el-form>
          </div>
        </transition>

        <!-- 预览收起按钮 -->
        <div class="preview-actions">
          <button type="button" class="preview-toggle inline" @click="previewCollapsed = !previewCollapsed">
            <el-icon><component :is="previewCollapsed ? ArrowDown : ArrowUp" /></el-icon>
            <span>{{ previewCollapsed ? '展开预览' : '收起预览' }}</span>
          </button>
        </div>

        <!-- 模块导航 -->
        <nav class="module-bar">
          <div
            v-for="mod in modules"
            :key="mod.key"
            class="module-item"
            :class="{ active: activeModule === mod.key }"
            @click="activeModule = mod.key"
          >
            <el-switch
              v-if="mod.key !== 'basic'"
              v-model="mod.visible"
              size="small"
              @click.stop
            />
            <el-icon v-if="activeModule === mod.key" class="edit-icon"><EditPen /></el-icon>
            <span>{{ mod.label }}</span>
          </div>
          <button type="button" class="add-module-btn" @click="addHiddenModule">
            <el-icon><Plus /></el-icon>
            <span>添加模块</span>
          </button>
        </nav>

        <!-- 编辑区 -->
        <section class="editor-zone">
          <div class="editor-notice">
            <el-icon><InfoFilled /></el-icon>
            填写后会自动排版在简历上，不需要的信息可以选择不填或删除内容。
          </div>

          <!-- 基本信息 -->
          <div v-if="activeModule === 'basic'" class="editor-section">
            <div class="section-head">
              <span class="section-bar"></span>
              <h3>基本信息</h3>
            </div>

            <div class="avatar-block">
              <div class="avatar-preview">
                <img v-if="resume.profile.avatar" :src="resume.profile.avatar" alt="avatar" />
                <el-icon v-else :size="48"><User /></el-icon>
              </div>
              <p class="avatar-tip">支持 JPG、PNG、JPEG 格式，大小不超过 1 MB</p>
              <div class="avatar-actions">
                <el-button type="primary" :icon="Upload" @click="triggerAvatarUpload">上传头像</el-button>
                <el-button v-if="resume.profile.avatar" :icon="Delete" @click="resume.profile.avatar = ''">移除头像</el-button>
              </div>
              <input ref="avatarInputRef" type="file" accept="image/jpeg,image/png,image/jpg" hidden @change="onAvatarChange" />
            </div>

            <el-form label-position="top" class="basic-form">
              <div class="form-row">
                <el-form-item label="姓名"><el-input v-model="resume.profile.name" placeholder="请输入姓名" /></el-form-item>
                <el-form-item label="出生日期">
                  <el-date-picker v-model="resume.profile.birthday" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" style="width:100%" />
                </el-form-item>
                <el-form-item label="年龄">
                  <el-checkbox v-model="resume.profile.showAge">年龄</el-checkbox>
                  <el-input v-if="resume.profile.showAge" v-model="resume.profile.age" placeholder="年龄" style="margin-top:8px" />
                </el-form-item>
                <el-form-item label="性别">
                  <el-select v-model="resume.profile.gender" placeholder="请选择" style="width:100%">
                    <el-option label="男" value="男" />
                    <el-option label="女" value="女" />
                    <el-option label="不填" value="" />
                  </el-select>
                </el-form-item>
                <el-form-item label="工作年限">
                  <el-select v-model="resume.profile.workYears" placeholder="请选择" style="width:100%">
                    <el-option v-for="y in workYearOptions" :key="y" :label="y" :value="y" />
                  </el-select>
                </el-form-item>
              </div>
              <div class="form-row">
                <el-form-item label="求职意向"><el-input v-model="resume.profile.intent" placeholder="Java高级后端工程师" /></el-form-item>
                <el-form-item label="电话"><el-input v-model="resume.profile.phone" placeholder="138****8888" /></el-form-item>
                <el-form-item label="邮箱"><el-input v-model="resume.profile.email" placeholder="zhangsan@example.com" /></el-form-item>
                <el-form-item label="政治面貌"><el-input v-model="resume.profile.political" placeholder="请输入政治面貌" /></el-form-item>
              </div>
            </el-form>

            <div class="section-head sub">
              <span class="section-bar"></span>
              <h3>自定义/更多信息</h3>
            </div>
            <div v-for="(extra, i) in resume.profile.extras" :key="i" class="extra-row">
              <el-select v-model="extra.label" placeholder="标签" style="width:120px">
                <el-option v-for="tag in extraTags" :key="tag" :label="tag" :value="tag" />
              </el-select>
              <el-input v-model="extra.value" placeholder="请输入内容" />
              <el-button :icon="Delete" circle text type="danger" @click="resume.profile.extras.splice(i, 1)" />
            </div>
            <el-button :icon="Plus" plain @click="resume.profile.extras.push({ label: '学历', value: '' })">添加信息</el-button>
          </div>

          <!-- 教育背景 -->
          <div v-else-if="activeModule === 'education'" class="editor-section">
            <div class="section-head">
              <span class="section-bar"></span>
              <h3>教育背景</h3>
              <el-button type="primary" :icon="Plus" @click="addEducation">添加教育背景</el-button>
            </div>
            <div v-for="(edu, i) in resume.education" :key="i" class="entry-card">
              <div class="entry-card-head">
                <strong>教育背景 {{ i + 1 }}</strong>
                <el-button :icon="Delete" circle text type="danger" @click="removeAt(resume.education, i)" />
              </div>
              <div class="form-row">
                <el-form-item label="学校名称"><el-input v-model="edu.school" placeholder="某某大学" /></el-form-item>
                <el-form-item label="专业"><el-input v-model="edu.major" placeholder="计算机科学与技术" /></el-form-item>
                <el-form-item label="学历">
                  <el-select v-model="edu.degree" style="width:100%">
                    <el-option label="本科" value="本科" />
                    <el-option label="硕士" value="硕士" />
                    <el-option label="博士" value="博士" />
                    <el-option label="大专" value="大专" />
                  </el-select>
                </el-form-item>
                <el-form-item label="在校时间">
                  <div class="date-range">
                    <el-date-picker v-model="edu.start" type="month" placeholder="开始" value-format="YYYY/MM" style="flex:1" />
                    <span>-</span>
                    <el-date-picker v-model="edu.end" type="month" placeholder="结束" value-format="YYYY/MM" style="flex:1" />
                  </div>
                </el-form-item>
              </div>
              <RichEditor v-model="edu.desc" placeholder="教育经历描述..." />
            </div>
          </div>

          <!-- 专业技能 -->
          <div v-else-if="activeModule === 'skills'" class="editor-section">
            <div class="section-head">
              <span class="section-bar"></span>
              <h3>专业技能</h3>
            </div>
            <RichEditor v-model="resume.skillsHtml" placeholder="请输入专业技能..." />
          </div>

          <!-- 工作经历 -->
          <div v-else-if="activeModule === 'work'" class="editor-section">
            <div class="section-head">
              <span class="section-bar"></span>
              <h3>工作经历</h3>
              <el-button type="primary" :icon="Plus" @click="addWork">添加工作经历</el-button>
            </div>
            <div v-for="(job, i) in resume.work" :key="i" class="entry-card">
              <div class="entry-card-head">
                <strong>工作经历 {{ i + 1 }}</strong>
                <div class="entry-actions">
                  <el-button v-if="i < resume.work.length - 1" text @click="moveDown(resume.work, i)">下移</el-button>
                  <el-button :icon="Delete" circle text type="danger" @click="removeAt(resume.work, i)" />
                </div>
              </div>
              <div class="form-row cols-3">
                <el-form-item label="公司名称"><el-input v-model="job.company" placeholder="公司名称" /></el-form-item>
                <el-form-item label="工作职位"><el-input v-model="job.role" placeholder="工作职位" /></el-form-item>
                <el-form-item label="工作时间">
                  <div class="date-range">
                    <el-date-picker v-model="job.start" type="month" placeholder="开始" value-format="YYYY/MM" style="flex:1" />
                    <span>-</span>
                    <el-date-picker v-model="job.end" type="month" placeholder="结束" value-format="YYYY/MM" style="flex:1" :disabled="job.present" />
                    <el-checkbox v-model="job.present">至今</el-checkbox>
                  </div>
                </el-form-item>
              </div>
              <RichEditor v-model="job.desc" placeholder="工作描述..." />
            </div>
          </div>

          <!-- 实习经历 -->
          <div v-else-if="activeModule === 'intern'" class="editor-section">
            <div class="section-head">
              <span class="section-bar"></span>
              <h3>实习经历</h3>
              <el-button type="primary" :icon="Plus" @click="addIntern">添加实习经历</el-button>
            </div>
            <div v-for="(item, i) in resume.intern" :key="i" class="entry-card">
              <div class="entry-card-head">
                <strong>实习经历 {{ i + 1 }}</strong>
                <el-button :icon="Delete" circle text type="danger" @click="removeAt(resume.intern, i)" />
              </div>
              <div class="form-row cols-3">
                <el-form-item label="公司名称"><el-input v-model="item.company" /></el-form-item>
                <el-form-item label="实习职位"><el-input v-model="item.role" /></el-form-item>
                <el-form-item label="实习时间">
                  <div class="date-range">
                    <el-date-picker v-model="item.start" type="month" value-format="YYYY/MM" style="flex:1" />
                    <span>-</span>
                    <el-date-picker v-model="item.end" type="month" value-format="YYYY/MM" style="flex:1" :disabled="item.present" />
                    <el-checkbox v-model="item.present">至今</el-checkbox>
                  </div>
                </el-form-item>
              </div>
              <RichEditor v-model="item.desc" />
            </div>
          </div>

          <!-- 项目经历 -->
          <div v-else-if="activeModule === 'projects'" class="editor-section">
            <div class="section-head">
              <span class="section-bar"></span>
              <h3>项目经历</h3>
              <el-button type="primary" :icon="Plus" @click="addProject">添加项目经历</el-button>
            </div>
            <div v-for="(proj, i) in resume.projects" :key="i" class="entry-card">
              <div class="entry-card-head">
                <strong>项目经历 {{ i + 1 }}</strong>
                <el-button :icon="Delete" circle text type="danger" @click="removeAt(resume.projects, i)" />
              </div>
              <div class="form-row cols-3">
                <el-form-item label="项目名称"><el-input v-model="proj.name" placeholder="全链路高并发交易营销平台" /></el-form-item>
                <el-form-item label="项目角色"><el-input v-model="proj.role" placeholder="后端负责人" /></el-form-item>
                <el-form-item label="项目时间">
                  <div class="date-range">
                    <el-date-picker v-model="proj.start" type="month" value-format="YYYY/MM" style="flex:1" />
                    <span>-</span>
                    <el-date-picker v-model="proj.end" type="month" value-format="YYYY/MM" style="flex:1" :disabled="proj.present" />
                    <el-checkbox v-model="proj.present">至今</el-checkbox>
                  </div>
                </el-form-item>
              </div>
              <RichEditor v-model="proj.desc" placeholder="项目介绍与个人职责..." />
            </div>
          </div>

          <!-- 荣誉证书 -->
          <div v-else-if="activeModule === 'honors'" class="editor-section">
            <div class="section-head">
              <span class="section-bar"></span>
              <h3>荣誉证书</h3>
            </div>
            <RichEditor v-model="resume.honorsHtml" placeholder="请输入荣誉证书..." />
          </div>

          <!-- 自我评价 -->
          <div v-else-if="activeModule === 'selfReview'" class="editor-section">
            <div class="section-head">
              <span class="section-bar"></span>
              <h3>自我评价</h3>
            </div>
            <RichEditor v-model="resume.selfReviewHtml" placeholder="请输入自我评价..." />
          </div>

          <!-- 自定义模块 -->
          <div v-else-if="activeModule === 'custom'" class="editor-section">
            <div class="section-head">
              <span class="section-bar"></span>
              <h3>自定义模块</h3>
            </div>
            <el-form-item label="模块标题"><el-input v-model="resume.custom.title" placeholder="自定义模块" /></el-form-item>
            <RichEditor v-model="resume.custom.content" />
          </div>
        </section>
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed, defineComponent, h, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  ArrowDown, ArrowUp, CircleCheck, Delete, Download, EditPen,
  Grid, InfoFilled, Plus, Upload, User
} from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'
import { parseResume } from '@/api/resume'

const STORAGE_KEY = 'risk-ai-resume-v2'
const router = useRouter()
const authStore = useAuthStore()
const username = computed(() => authStore.user?.username || '用户')

const activeModule = ref('basic')
const activeSideTool = ref('')
const previewCollapsed = ref(false)
const avatarInputRef = ref(null)
const resumeInputRef = ref(null)
const paperRef = ref(null)
const resumeUploadLoading = ref(false)

const sideTools = [
  { key: 'template', label: '模板', icon: Grid },
  { key: 'text', label: '文字', icon: EditPen }
]

const templates = [
  { key: 'blue', label: '商务蓝', color: '#1890ff' },
  { key: 'green', label: '专业绿', color: '#52c41a' },
  { key: 'dark', label: '简洁黑', color: '#262626' }
]

const workYearOptions = ['1年经验', '2年经验', '3年经验', '4年经验', '5年经验', '6年经验', '7年经验', '8年经验', '10年经验', '10年以上']
const extraTags = ['学历', '籍贯', '现居地', 'GitHub', '博客', '微信']

const defaultResume = {
  theme: 'blue',
  fontSize: 14,
  lineHeight: 1.72,
  profile: {
    avatar: '',
    name: '小林简历',
    birthday: '',
    showAge: false,
    age: '',
    gender: '',
    workYears: '5年经验',
    intent: 'Java高级后端工程师',
    phone: '138****8888',
    email: 'zhangsan@example.com',
    political: '',
    extras: [{ label: '学历', value: '某某大学（本科-2023.6月毕业）' }]
  },
  education: [{
    school: '某某大学',
    major: '计算机科学与技术',
    degree: '本科',
    start: '2016/09',
    end: '2020/06',
    desc: ''
  }],
  skillsHtml: '<ul><li><strong>Java：</strong>深入理解 JVM 内存模型、GC 算法及 OOM 调优。</li><li><strong>MySQL & Redis：</strong>熟悉 InnoDB 存储引擎、MVCC、分库分表、SQL 调优；Redis 高可用、分布式锁。</li><li><strong>微服务：</strong>Spring Boot、Spring Cloud Alibaba、Nacos、Sentinel、Gateway。</li><li><strong>中间件：</strong>Kafka、RocketMQ 消息丢失/堆积处理；Elasticsearch 倒排索引与聚合查询。</li></ul>',
  work: [{
    company: '某某科技有限公司',
    role: '高级后端开发工程师',
    start: '2020/07',
    end: '2023/04',
    present: false,
    desc: '<ul><li>负责交易链路核心模块的设计与开发，支撑日均千万级订单。</li><li>引入 Redis 缓存 + MQ 异步解耦，接口 P99 延迟降低 40%。</li><li>主导微服务拆分，完成 Spring Cloud 架构迁移。</li></ul>'
  }],
  intern: [],
  projects: [{
    name: '全链路高并发交易营销平台',
    role: '后端负责人',
    start: '2024/01',
    end: '2026/01',
    present: false,
    desc: '<p><strong>项目介绍：</strong>支撑上亿级用户的电商核心交易平台，覆盖商品、促销、订单、支付、秒杀等核心流程，日均 PV 超 5000 万。</p><p><strong>个人职责：</strong></p><ul><li>负责秒杀抢购、券核销链路的稳定性改造，设计限流降级方案。</li><li>通过 Redis + MQ 完成高并发场景下的削峰与异步解耦。</li><li>主导分布式库存扣减方案，解决超卖问题，库存准确率 99.99%。</li></ul>'
  }],
  honorsHtml: '',
  selfReviewHtml: '<p>对待工作认真负责，善于沟通协调，有较强的团队合作精神。</p>',
  custom: { title: '自定义模块', content: '' }
}

const modules = reactive([
  { key: 'basic', label: '基本信息', visible: true },
  { key: 'education', label: '教育背景', visible: true },
  { key: 'skills', label: '专业技能', visible: true },
  { key: 'work', label: '工作经历', visible: true },
  { key: 'intern', label: '实习经历', visible: false },
  { key: 'projects', label: '项目经历', visible: true },
  { key: 'honors', label: '荣誉证书', visible: false },
  { key: 'selfReview', label: '自我评价', visible: true },
  { key: 'custom', label: '自定义模块', visible: false }
])

function loadResume() {
  try {
    const cached = localStorage.getItem(STORAGE_KEY)
    if (!cached) return structuredClone(defaultResume)
    const parsed = JSON.parse(cached)
    return { ...structuredClone(defaultResume), ...parsed, profile: { ...defaultResume.profile, ...parsed.profile } }
  } catch {
    return structuredClone(defaultResume)
  }
}

const resume = reactive(loadResume())
const visibleModules = computed(() => modules.filter(m => m.key !== 'basic' && m.visible))

function removeAt(list, index) {
  if (list.length <= 1) { ElMessage.warning('至少保留一条'); return }
  list.splice(index, 1)
}

function moveDown(list, index) {
  if (index >= list.length - 1) return
  ;[list[index], list[index + 1]] = [list[index + 1], list[index]]
}

function addEducation() {
  resume.education.push({ school: '', major: '', degree: '本科', start: '', end: '', desc: '' })
}

function addWork() {
  resume.work.push({ company: '', role: '', start: '', end: '', present: false, desc: '' })
}

function addIntern() {
  resume.intern.push({ company: '', role: '', start: '', end: '', present: false, desc: '' })
  modules.find(m => m.key === 'intern').visible = true
}

function addProject() {
  resume.projects.push({ name: '', role: '', start: '', end: '', present: false, desc: '' })
}

function triggerAvatarUpload() {
  avatarInputRef.value?.click()
}

function onAvatarChange(e) {
  const file = e.target.files?.[0]
  if (!file) return
  if (file.size > 1024 * 1024) { ElMessage.error('图片不能超过 1 MB'); return }
  const reader = new FileReader()
  reader.onload = () => { resume.profile.avatar = reader.result }
  reader.readAsDataURL(file)
  e.target.value = ''
}

function triggerResumeUpload() {
  resumeInputRef.value?.click()
}

async function onResumeFileChange(e) {
  const file = e.target.files?.[0]
  if (!file) return
  e.target.value = ''

  const validTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
  const validExt = /\.(pdf|doc|docx)$/i.test(file.name)
  if (!validExt && !validTypes.includes(file.type)) {
    ElMessage.error('请上传 PDF、DOC 或 DOCX 格式的简历')
    return
  }
  if (file.size > 20 * 1024 * 1024) {
    ElMessage.error('简历文件不能超过 20 MB')
    return
  }

  resumeUploadLoading.value = true
  try {
    const parsed = await parseResume(file)
    const updated = applyParsedResume(parsed)
    if (!updated) {
      ElMessage.warning('已上传，但没有识别到可回填的简历信息')
      return
    }
    activeModule.value = 'basic'
    ElMessage.success('简历已解析并回填')
  } finally {
    resumeUploadLoading.value = false
  }
}

function applyParsedResume(payload) {
  const data = payload?.resume || payload?.data || payload
  if (!data || typeof data !== 'object') return false
  let changed = false

  const profile = data.profile || data.basicInfo || data.basic || data.personalInfo || data
  changed = mergeProfile(profile) || changed

  changed = replaceList('education', pickList(data, ['education', 'educations', 'educationList']), normalizeEducation) || changed
  changed = replaceList('work', pickList(data, ['work', 'works', 'workExperience', 'workExperiences', 'workList', 'jobs']), normalizeExperience) || changed
  changed = replaceList('intern', pickList(data, ['intern', 'interns', 'internship', 'internships', 'internExperience', 'internExperiences']), normalizeExperience) || changed
  changed = replaceList('projects', pickList(data, ['projects', 'projectList', 'projectExperience', 'projectExperiences']), normalizeProject) || changed

  changed = setHtml('skillsHtml', firstValue(data, ['skillsHtml', 'skills', 'skillList', 'professionalSkills'])) || changed
  changed = setHtml('honorsHtml', firstValue(data, ['honorsHtml', 'honors', 'certificates', 'awards'])) || changed
  changed = setHtml('selfReviewHtml', firstValue(data, ['selfReviewHtml', 'selfReview', 'selfEvaluation', 'summary', 'advantage'])) || changed

  const custom = data.custom || data.customModule
  if (custom && typeof custom === 'object') {
    assignIfValue(resume.custom, 'title', firstValue(custom, ['title', 'name']))
    if (assignIfValue(resume.custom, 'content', toHtml(firstValue(custom, ['content', 'desc', 'description'])))) {
      setModuleVisible('custom')
      changed = true
    }
  }

  return changed
}

function mergeProfile(profile) {
  let changed = false
  const mappings = {
    name: ['name', 'realName', '姓名'],
    birthday: ['birthday', 'birthDate', '出生日期'],
    age: ['age', '年龄'],
    gender: ['gender', 'sex', '性别'],
    workYears: ['workYears', 'experience', '工作年限', '工作经验'],
    intent: ['intent', 'jobIntent', 'position', 'targetPosition', '求职意向'],
    phone: ['phone', 'mobile', 'telephone', '手机号', '电话'],
    email: ['email', 'mail', '邮箱'],
    political: ['political', 'politicalStatus', '政治面貌']
  }
  Object.entries(mappings).forEach(([key, keys]) => {
    changed = assignIfValue(resume.profile, key, firstValue(profile, keys)) || changed
  })
  if (resume.profile.age) resume.profile.showAge = true

  const extraValues = [
    ['学历', firstValue(profile, ['degree', 'education', 'highestDegree', '学历'])],
    ['现居地', firstValue(profile, ['address', 'location', 'city', '现居地'])],
    ['GitHub', firstValue(profile, ['github', 'GitHub'])],
    ['博客', firstValue(profile, ['blog', 'website', '博客'])]
  ].filter(([, value]) => hasValue(value))

  if (Array.isArray(profile.extras)) {
    profile.extras.forEach(item => {
      const label = item.label || item.name || item.key
      const value = item.value || item.content
      if (hasValue(label) && hasValue(value)) extraValues.push([label, value])
    })
  }
  if (extraValues.length) {
    resume.profile.extras = dedupeExtras(extraValues)
    changed = true
  }
  return changed
}

function replaceList(key, rawList, normalize) {
  if (!Array.isArray(rawList) || !rawList.length) return false
  const list = rawList.map(normalize).filter(item => Object.values(item).some(hasValue))
  if (!list.length) return false
  resume[key] = list
  setModuleVisible(key)
  return true
}

function normalizeEducation(item) {
  return {
    school: firstValue(item, ['school', 'university', 'college', '学校']),
    major: firstValue(item, ['major', '专业']),
    degree: firstValue(item, ['degree', 'education', '学历']) || '本科',
    start: normalizeMonth(firstValue(item, ['start', 'startDate', 'begin', '开始时间'])),
    end: normalizeMonth(firstValue(item, ['end', 'endDate', 'finish', '毕业时间', '结束时间'])),
    desc: toHtml(firstValue(item, ['desc', 'description', 'detail', 'content', '经历描述']))
  }
}

function normalizeExperience(item) {
  return {
    company: firstValue(item, ['company', 'name', 'organization', '公司']),
    role: firstValue(item, ['role', 'position', 'title', '职位']),
    start: normalizeMonth(firstValue(item, ['start', 'startDate', 'begin', '开始时间'])),
    end: normalizeMonth(firstValue(item, ['end', 'endDate', 'finish', '结束时间'])),
    present: isPresent(firstValue(item, ['present', 'current', 'isCurrent'])),
    desc: toHtml(firstValue(item, ['desc', 'description', 'detail', 'content', 'responsibilities', 'achievements']))
  }
}

function normalizeProject(item) {
  return {
    name: firstValue(item, ['name', 'projectName', '项目名称']),
    role: firstValue(item, ['role', 'position', 'title', '职责']),
    start: normalizeMonth(firstValue(item, ['start', 'startDate', 'begin', '开始时间'])),
    end: normalizeMonth(firstValue(item, ['end', 'endDate', 'finish', '结束时间'])),
    present: isPresent(firstValue(item, ['present', 'current', 'isCurrent'])),
    desc: toHtml(firstValue(item, ['desc', 'description', 'detail', 'content', '项目描述']))
  }
}

function setHtml(key, value) {
  if (!hasValue(value)) return false
  resume[key] = toHtml(value)
  const moduleKeyMap = { skillsHtml: 'skills', honorsHtml: 'honors', selfReviewHtml: 'selfReview' }
  setModuleVisible(moduleKeyMap[key])
  return true
}

function setModuleVisible(key) {
  if (!key) return
  const mod = modules.find(item => item.key === key)
  if (mod) mod.visible = true
}

function assignIfValue(target, key, value) {
  if (!hasValue(value)) return false
  target[key] = String(value).trim()
  return true
}

function pickList(data, keys) {
  const value = firstValue(data, keys)
  return Array.isArray(value) ? value : []
}

function firstValue(source, keys) {
  if (!source || typeof source !== 'object') return ''
  for (const key of keys) {
    const value = source[key]
    if (hasValue(value)) return value
  }
  return ''
}

function hasValue(value) {
  return Array.isArray(value) ? value.length > 0 : value !== undefined && value !== null && String(value).trim() !== ''
}

function toHtml(value) {
  if (Array.isArray(value)) return `<ul>${value.map(normalizeTextItem).filter(hasValue).map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
  const text = String(value || '').trim()
  if (!text) return ''
  if (/<[a-z][\s\S]*>/i.test(text)) return text
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
  if (lines.length > 1) return `<ul>${lines.map(line => `<li>${escapeHtml(line.replace(/^[-•]\s*/, ''))}</li>`).join('')}</ul>`
  return `<p>${escapeHtml(text)}</p>`
}

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]))
}

function normalizeMonth(value) {
  if (!hasValue(value)) return ''
  return String(value).trim().replace(/[.-]/g, '/').replace(/^(\d{4})\/(\d{1,2}).*$/, (_, y, m) => `${y}/${m.padStart(2, '0')}`)
}

function normalizeTextItem(item) {
  if (!item || typeof item !== 'object') return String(item || '').trim()
  return String(item.content || item.desc || item.description || item.name || item.title || '').trim()
}

function isPresent(value) {
  if (typeof value === 'boolean') return value
  return ['true', '1', 'yes', '至今', '当前', '在职'].includes(String(value || '').trim().toLowerCase())
}

function dedupeExtras(items) {
  const map = new Map()
  items.forEach(([label, value]) => {
    const key = String(label).trim()
    if (key && hasValue(value)) map.set(key, { label: key, value: String(value).trim() })
  })
  return [...map.values()]
}

function addHiddenModule() {
  const hidden = modules.find(m => !m.visible && m.key !== 'basic')
  if (hidden) {
    hidden.visible = true
    activeModule.value = hidden.key
    ElMessage.success(`已添加「${hidden.label}」模块`)
    return
  }
  ElMessage.info('所有模块均已启用')
}

function downloadResume() {
  const name = resume.profile.name?.trim() || '个人简历'
  const oldTitle = document.title
  document.title = `${name}_个人简历`
  window.print()
  setTimeout(() => {
    document.title = oldTitle
  }, 500)
}

function handleUserCmd(cmd) {
  if (cmd === 'logout') { authStore.logout(); router.push('/login') }
  else if (cmd === 'profile') router.push('/user/profile')
}

watch(resume, v => localStorage.setItem(STORAGE_KEY, JSON.stringify(v)), { deep: true })
watch(modules, v => localStorage.setItem(STORAGE_KEY + '-modules', JSON.stringify(v)), { deep: true })

onMounted(() => {
  try {
    const cached = localStorage.getItem(STORAGE_KEY + '-modules')
    if (cached) {
      const parsed = JSON.parse(cached)
      parsed.forEach((m, i) => { if (modules[i]) Object.assign(modules[i], m) })
    }
  } catch { /* ignore */ }
})

/* ---- 简易富文本编辑器 ---- */
const RichEditor = defineComponent({
  name: 'RichEditor',
  props: { modelValue: { type: String, default: '' }, placeholder: { type: String, default: '' } },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    const editorRef = ref(null)

    onMounted(() => {
      if (editorRef.value) editorRef.value.innerHTML = props.modelValue || ''
    })

    watch(() => props.modelValue, (val) => {
      if (editorRef.value && editorRef.value.innerHTML !== val) {
        editorRef.value.innerHTML = val || ''
      }
    })

    function exec(cmd, val) {
      document.execCommand(cmd, false, val ?? null)
      emit('update:modelValue', editorRef.value?.innerHTML || '')
    }

    function onInput() {
      emit('update:modelValue', editorRef.value?.innerHTML || '')
    }

    return () => h('div', { class: 'rich-editor' }, [
      h('div', { class: 'rich-toolbar' }, [
        h('button', { type: 'button', onMousedown: e => e.preventDefault(), onClick: () => exec('bold') }, 'B'),
        h('button', { type: 'button', onMousedown: e => e.preventDefault(), onClick: () => exec('justifyLeft') }, '≡'),
        h('button', { type: 'button', onMousedown: e => e.preventDefault(), onClick: () => exec('insertUnorderedList') }, '•'),
        h('button', { type: 'button', onMousedown: e => e.preventDefault(), onClick: () => exec('outdent') }, '←'),
        h('button', { type: 'button', onMousedown: e => e.preventDefault(), onClick: () => exec('indent') }, '→')
      ]),
      h('div', {
        ref: editorRef,
        class: 'rich-body',
        contenteditable: true,
        'data-placeholder': props.placeholder,
        onInput,
        onBlur: onInput
      })
    ])
  }
})
</script>

<style scoped>
.resume-app {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #f0f2f5;
  font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
}

/* ---- 顶栏 ---- */
.app-header {
  height: 56px;
  background: #fff;
  border-bottom: 1px solid #e8e8e8;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  flex-shrink: 0;
}
.header-left { display: flex; align-items: center; gap: 10px; }
.logo-badge { font-size: 28px; line-height: 1; }
.logo-text { font-size: 18px; font-weight: 700; color: #262626; }
.header-right { display: flex; align-items: center; gap: 16px; }
.save-badge { display: flex; align-items: center; gap: 4px; color: #52c41a; font-size: 13px; }
.user-trigger { display: flex; align-items: center; gap: 8px; cursor: pointer; color: #595959; font-size: 14px; }

/* ---- 主体 ---- */
.app-body { flex: 1; min-height: 0; display: flex; }

.side-rail {
  width: 64px;
  background: #fff;
  border-right: 1px solid #e8e8e8;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 16px;
  gap: 8px;
  flex-shrink: 0;
}
.rail-item {
  width: 52px;
  border: 0;
  background: transparent;
  border-radius: 8px;
  padding: 10px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  color: #8c8c8c;
  font-size: 12px;
}
.rail-item:hover, .rail-item.active { background: #e6f7ff; color: #1890ff; }
.rail-item .el-icon { font-size: 20px; }

.main-area { flex: 1; min-width: 0; display: flex; flex-direction: column; overflow: hidden; }

/* ---- 预览区 ---- */
.preview-zone {
  background: #3d4f5f;
  position: relative;
  flex-shrink: 0;
  height: 480px;
  transition: height 0.3s;
  overflow: auto;
}
.preview-zone.collapsed { height: 48px; overflow: hidden; }
.preview-inner {
  padding: 24px;
  min-width: 100%;
  box-sizing: border-box;
}
.preview-actions {
  display: flex;
  justify-content: center;
  margin-top: -10px;
  margin-bottom: 8px;
  position: relative;
  z-index: 2;
}
.preview-toggle {
  border: 0;
  background: #fff;
  color: #2563eb;
  border-radius: 999px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  box-shadow: 0 8px 20px rgba(37,99,235,.16);
  border: 1px solid #dbeafe;
  max-width: 120px;
  white-space: normal;
  text-align: center;
  line-height: 1.2;
}
.preview-toggle span {
  white-space: normal;
  word-break: break-word;
}
.preview-toggle:hover { background: #eff6ff; }

.resume-paper {
  max-width: 820px;
  margin: 0 auto;
  background: #fff;
  padding: 32px 40px;
  border-radius: 4px;
  box-shadow: 0 4px 24px rgba(0,0,0,.18);
  font-size: v-bind('resume.fontSize + "px"');
  line-height: v-bind('resume.lineHeight');
  color: #262626;
}
.paper-header { display: flex; gap: 20px; margin-bottom: 20px; padding-bottom: 16px; border-bottom: 1px solid #f0f0f0; justify-content: center; text-align: center; }
.paper-avatar img { width: 80px; height: 80px; border-radius: 50%; object-fit: cover; }
.paper-info { flex: 1 1 auto; }
.paper-info h1 { margin: 0; font-size: 24px; }
.paper-intent { color: #595959; margin: 4px 0 8px; }
.paper-meta { display: flex; flex-wrap: wrap; gap: 12px; color: #8c8c8c; font-size: 13px; justify-content: center; }
.paper-section { margin-top: 16px; }
.paper-section h2 {
  font-size: 15px;
  color: #fff !important;
  background-color: var(--accent, #1890ff) !important;
  background: var(--accent, #1890ff) !important;
  display: inline-block;
  padding: 4px 14px;
  border-radius: 2px;
  margin: 0 0 10px;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.resume-paper.blue { --accent: #1890ff; }
.resume-paper.green { --accent: #52c41a; }
.resume-paper.dark { --accent: #262626; }
.entry-head { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) auto; gap: 12px; margin-bottom: 4px; align-items: baseline; }
.entry-head strong,
.entry-head span,
.entry-head time {
  min-width: 0;
  overflow-wrap: anywhere;
  word-break: break-word;
}
.entry-head time { color: #8c8c8c; font-size: 13px; text-align: right; white-space: nowrap; }
.entry-body { overflow-wrap: anywhere; word-break: break-word; }
.entry-body :deep(ul) { padding-left: 18px; margin: 4px 0; }
.entry-body :deep(p) { margin: 4px 0; overflow-wrap: anywhere; word-break: break-word; }

/* ---- 侧边面板 ---- */
.side-panel {
  background: #fff;
  border-bottom: 1px solid #e8e8e8;
  padding: 16px 24px;
}
.side-panel-title { font-weight: 600; margin-bottom: 12px; color: #262626; }
.template-list { display: flex; gap: 12px; }
.template-card {
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  padding: 12px 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  background: #fff;
}
.template-card.active { border-color: #1890ff; background: #e6f7ff; color: #1890ff; }
.tpl-color { width: 16px; height: 16px; border-radius: 50%; }

/* ---- 模块导航 ---- */
.module-bar {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 0 16px;
  height: 72px;
  background: #fff;
  border-bottom: 1px solid #e8e8e8;
  overflow-x: auto;
  flex-shrink: 0;
}
.module-item {
  position: relative;
  min-width: 88px;
  height: 56px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  cursor: pointer;
  border-radius: 8px;
  color: #595959;
  font-size: 13px;
  padding: 0 8px;
  flex-shrink: 0;
}
.module-item.active {
  background: #e6f7ff;
  color: #1890ff;
  font-weight: 600;
}
.module-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  width: 24px;
  height: 3px;
  background: #1890ff;
  border-radius: 2px;
}
.edit-icon { font-size: 12px; color: #1890ff; }
.add-module-btn {
  min-width: 72px;
  height: 56px;
  border: 1px dashed #d9d9d9;
  border-radius: 8px;
  background: transparent;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  cursor: pointer;
  color: #8c8c8c;
  font-size: 12px;
  flex-shrink: 0;
}
.add-module-btn:hover { border-color: #1890ff; color: #1890ff; }

/* ---- 编辑区 ---- */
.editor-zone {
  flex: 1;
  overflow: auto;
  padding: 20px 32px 40px;
  background: #fafafa;
}
.editor-notice {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: #fff7e6;
  border: 1px solid #ffe58f;
  border-radius: 6px;
  color: #ad6800;
  font-size: 13px;
  margin-bottom: 20px;
}
.section-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
}
.section-head.sub { margin-top: 28px; }
.section-bar { width: 4px; height: 18px; background: #1890ff; border-radius: 2px; }
.section-head h3 { margin: 0; font-size: 16px; flex: 1; }

.avatar-block { text-align: center; margin-bottom: 24px; }
.avatar-preview {
  width: 96px; height: 96px; border-radius: 50%;
  background: #f5f5f5; margin: 0 auto 8px;
  display: grid; place-items: center; overflow: hidden;
  border: 2px solid #e8e8e8;
}
.avatar-preview img { width: 100%; height: 100%; object-fit: cover; }
.avatar-tip { color: #8c8c8c; font-size: 12px; margin-bottom: 12px; }
.avatar-actions { display: flex; justify-content: center; gap: 12px; }

.form-row {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 0 16px;
}
.form-row.cols-3 { grid-template-columns: repeat(3, 1fr); }

.extra-row { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
.extra-row .el-input { flex: 1; }

.entry-card {
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 16px;
}
.entry-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}
.entry-actions { display: flex; align-items: center; gap: 4px; }

.date-range { display: flex; align-items: center; gap: 8px; width: 100%; }

/* ---- 富文本编辑器 ---- */
:deep(.rich-editor) {
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  overflow: hidden;
  background: #fff;
}
:deep(.rich-toolbar) {
  display: flex;
  gap: 2px;
  padding: 6px 8px;
  background: #fafafa;
  border-bottom: 1px solid #e8e8e8;
}
:deep(.rich-toolbar button) {
  width: 32px; height: 28px;
  border: 0; background: transparent;
  border-radius: 4px; cursor: pointer;
  font-weight: 700; color: #595959;
}
:deep(.rich-toolbar button:hover) { background: #e6f7ff; color: #1890ff; }
:deep(.rich-body) {
  min-height: 120px;
  padding: 12px 16px;
  outline: none;
  line-height: 1.72;
  overflow-wrap: anywhere;
  word-break: break-word;
}
:deep(.rich-body:empty::before) {
  content: attr(data-placeholder);
  color: #bfbfbf;
}

/* ---- 打印 ---- */
@page { margin: 12mm; size: A4; }
@media print {
  :global(html), :global(body) {
    background: #fff !important;
    color-scheme: light !important;
    height: auto !important;
    overflow: visible !important;
  }
  :global(#app) {
    height: auto !important;
    overflow: visible !important;
  }
  :global(.user-layout) {
    height: auto !important;
    overflow: visible !important;
    background: #fff !important;
  }
  :global(.user-layout .top-bar) { display: none !important; }
  :global(.main-content) {
    height: auto !important;
    min-height: 0 !important;
    overflow: visible !important;
  }
  .app-header, .side-rail, .module-bar, .editor-zone, .preview-toggle, .side-panel { display: none !important; }
  .resume-app, .app-body, .main-area, .preview-zone { display: block !important; height: auto !important; overflow: visible !important; background: #fff !important; }
  .preview-zone { max-height: none !important; }
  .preview-inner { padding: 0 !important; max-height: none !important; }
  .resume-paper {
    box-shadow: none !important;
    width: 100% !important;
    max-width: 820px !important;
    margin: 0 auto !important;
    padding: 0 !important;
    box-sizing: border-box !important;
    overflow: visible !important;
  }
  .paper-header { padding-bottom: 10px; margin-bottom: 10px; }
  .paper-section { margin-top: 10px; }
  .paper-section + .paper-section { margin-top: 8px; }
  .paper-entry { margin: 0 0 4px; padding: 0; }
  .entry-head { gap: 12px; margin-bottom: 2px; grid-template-columns: 1.4fr 1fr auto; }
  .entry-head strong, .entry-head span { min-width: 0 !important; word-break: break-word !important; overflow: visible !important; }
  .entry-body { margin: 0 !important; padding: 0 !important; overflow: visible !important; }
  .entry-body :deep(*) { margin: 0 !important; padding: 0 !important; }
  .entry-body :deep(p) { margin: 0 !important; padding: 0 !important; line-height: 1.4; }
  .entry-body :deep(ul) { margin: 0 !important; padding-left: 18px !important; }
  .entry-body :deep(li) { margin: 0 !important; padding: 0 !important; line-height: 1.4; }
  .entry-body :deep(ul) li + li { margin-top: 1px !important; }
  .paper-section h2 {
    color: #fff !important;
    background-color: var(--accent, #1890ff) !important;
    background: var(--accent, #1890ff) !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
    page-break-after: avoid;
  }
  .entry-body :deep(*) {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
    word-wrap: break-word;
    overflow-wrap: break-word;
  }
  .paper-avatar img {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
}
</style>
