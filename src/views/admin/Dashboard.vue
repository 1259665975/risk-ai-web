<template>
  <div class="dashboard">
    <div class="page-header">
      <h2>仪表盘</h2>
      <p>系统运行概览与数据统计</p>
    </div>

    <el-row :gutter="20" v-loading="statsLoading">
      <el-col :span="6" v-for="item in statCards" :key="item.key">
        <div class="stat-card" :style="{ background: item.color }">
          <div class="label">{{ item.label }}</div>
          <div class="value">{{ stats[item.key] ?? '-' }}</div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px" v-loading="chartsLoading">
      <el-col :span="12">
        <el-card shadow="never">
          <template #header>
            <span>问答趋势</span>
          </template>
          <div ref="trendChartRef" class="chart-box"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="never">
          <template #header>
            <span>文档分类分布</span>
          </template>
          <div ref="pieChartRef" class="chart-box"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import { getDashboardStats, getDashboardCharts } from '@/api/admin'

const statsLoading = ref(false)
const chartsLoading = ref(false)
const stats = ref({})
const trendChartRef = ref()
const pieChartRef = ref()
let trendChart = null
let pieChart = null

const statCards = [
  { key: 'userCount', label: '用户总数', color: 'linear-gradient(135deg, #667eea, #764ba2)' },
  { key: 'documentCount', label: '文档总数', color: 'linear-gradient(135deg, #f093fb, #f5576c)' },
  { key: 'categoryCount', label: '分类总数', color: 'linear-gradient(135deg, #4facfe, #00f2fe)' },
  { key: 'qaCount', label: '问答总数', color: 'linear-gradient(135deg, #43e97b, #38f9d7)' }
]

async function loadStats() {
  statsLoading.value = true
  try {
    stats.value = (await getDashboardStats()) || {}
  } catch {
    stats.value = { userCount: 0, documentCount: 0, categoryCount: 0, qaCount: 0 }
  } finally {
    statsLoading.value = false
  }
}

function initTrendChart(data) {
  if (!trendChartRef.value) return
  trendChart = echarts.init(trendChartRef.value)
  trendChart.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 40, right: 20, top: 30, bottom: 30 },
    xAxis: {
      type: 'category',
      data: data?.dates || []
    },
    yAxis: { type: 'value' },
    series: [
      {
        name: '问答次数',
        type: 'line',
        smooth: true,
        data: data?.counts || [],
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(102, 126, 234, 0.4)' },
            { offset: 1, color: 'rgba(102, 126, 234, 0.05)' }
          ])
        },
        lineStyle: { color: '#667eea' },
        itemStyle: { color: '#667eea' }
      }
    ]
  })
}

function initPieChart(data) {
  if (!pieChartRef.value) return
  pieChart = echarts.init(pieChartRef.value)
  pieChart.setOption({
    tooltip: { trigger: 'item' },
    legend: { bottom: 0 },
    series: [
      {
        type: 'pie',
        radius: ['40%', '65%'],
        data: data?.categories || [],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.2)'
          }
        }
      }
    ]
  })
}

async function loadCharts() {
  chartsLoading.value = true
  try {
    const data = (await getDashboardCharts()) || {}
    initTrendChart(data.trend || data.qaTrend)
    initPieChart(data.distribution || data.categoryDistribution)
  } catch {
    initTrendChart({ dates: [], counts: [] })
    initPieChart({ categories: [] })
  } finally {
    chartsLoading.value = false
  }
}

function handleResize() {
  trendChart?.resize()
  pieChart?.resize()
}

onMounted(() => {
  loadStats()
  loadCharts()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  trendChart?.dispose()
  pieChart?.dispose()
})
</script>

<style scoped>
.dashboard .stat-card {
  margin-bottom: 0;
}

.chart-box {
  height: 320px;
}
</style>
