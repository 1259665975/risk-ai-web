<template>
  <div class="dashboard">
    <el-row :gutter="20" class="stat-row">
      <el-col :span="6" v-for="item in statCards" :key="item.key">
        <div class="stat-card" :style="{ borderTopColor: item.color }">
          <div class="stat-icon" :style="{ background: item.color + '20', color: item.color }">
            <el-icon :size="28"><component :is="item.icon" /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ item.value }}</div>
            <div class="stat-label">{{ item.label }}</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <div class="page-card">
          <h3 class="chart-title">问答趋势</h3>
          <div ref="trendChartRef" class="chart-box"></div>
        </div>
      </el-col>
      <el-col :span="12">
        <div class="page-card">
          <h3 class="chart-title">文档分类分布</h3>
          <div ref="pieChartRef" class="chart-box"></div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, markRaw } from 'vue'
import * as echarts from 'echarts'
import { Document, User, ChatDotRound, FolderOpened } from '@element-plus/icons-vue'
import { getDashboardStats, getDashboardCharts } from '@/api/admin'

const statCards = ref([
  { key: 'documents', label: '文档总数', value: '-', icon: markRaw(Document), color: '#6366f1' },
  { key: 'users', label: '用户总数', value: '-', icon: markRaw(User), color: '#10b981' },
  { key: 'qaCount', label: '问答次数', value: '-', icon: markRaw(ChatDotRound), color: '#f59e0b' },
  { key: 'categories', label: '分类数量', value: '-', icon: markRaw(FolderOpened), color: '#ef4444' },
])

const trendChartRef = ref(null)
const pieChartRef = ref(null)
let trendChart = null
let pieChart = null

async function loadStats() {
  try {
    const data = await getDashboardStats()
    statCards.value.forEach((card) => {
      if (data && data[card.key] != null) {
        card.value = data[card.key]
      }
    })
  } catch {
    statCards.value.forEach((card) => {
      card.value = '0'
    })
  }
}

async function loadCharts() {
  let chartData = {}
  try {
    chartData = (await getDashboardCharts()) || {}
  } catch {
    chartData = {}
  }

  const trend = chartData.trend || chartData.qaTrend || {
    dates: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    counts: [12, 19, 15, 28, 22, 18, 25],
  }
  const category = chartData.categoryDistribution || chartData.categories || [
    { name: '风控政策', value: 35 },
    { name: '合规制度', value: 28 },
    { name: '操作手册', value: 20 },
    { name: '其他', value: 17 },
  ]

  if (trendChartRef.value) {
    trendChart = echarts.init(trendChartRef.value)
    trendChart.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: 40, right: 20, top: 30, bottom: 30 },
      xAxis: { type: 'category', data: trend.dates || trend.labels || [] },
      yAxis: { type: 'value' },
      series: [{
        name: '问答量',
        type: 'line',
        smooth: true,
        data: trend.counts || trend.values || [],
        areaStyle: { color: 'rgba(99, 102, 241, 0.15)' },
        lineStyle: { color: '#6366f1' },
        itemStyle: { color: '#6366f1' },
      }],
    })
  }

  if (pieChartRef.value) {
    pieChart = echarts.init(pieChartRef.value)
    pieChart.setOption({
      tooltip: { trigger: 'item' },
      legend: { bottom: 0 },
      series: [{
        type: 'pie',
        radius: ['40%', '65%'],
        center: ['50%', '45%'],
        data: Array.isArray(category) ? category : [],
        emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0,0,0,0.2)' } },
      }],
    })
  }
}

function handleResize() {
  trendChart?.resize()
  pieChart?.resize()
}

onMounted(async () => {
  await loadStats()
  await loadCharts()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  trendChart?.dispose()
  pieChart?.dispose()
})
</script>

<style scoped>
.stat-row {
  margin-bottom: 0;
}

.stat-card {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
  border-top: 3px solid;
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #1e293b;
}

.stat-label {
  font-size: 14px;
  color: #64748b;
  margin-top: 4px;
}

.chart-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 12px;
  color: #1e293b;
}

.chart-box {
  height: 320px;
}
</style>
