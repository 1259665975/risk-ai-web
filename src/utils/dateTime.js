/** 将后端 LocalDateTime（ISO 字符串或数组）格式化为 yyyy-MM-dd HH:mm:ss */
export function formatDateTime(value) {
  if (!value) return ''
  if (typeof value === 'string') return value.replace('T', ' ').slice(0, 19)
  if (Array.isArray(value)) {
    const [y, mo, d, h = 0, mi = 0, s = 0] = value
    const pad = (n) => String(n).padStart(2, '0')
    return `${y}-${pad(mo)}-${pad(d)} ${pad(h)}:${pad(mi)}:${pad(s)}`
  }
  return String(value)
}

/** 兼容 createdAt / createTime 字段 */
export function withCreateTime(item) {
  if (!item) return item
  return {
    ...item,
    createTime: item.createTime || formatDateTime(item.createdAt)
  }
}

export function mapListWithCreateTime(list) {
  return Array.isArray(list) ? list.map(withCreateTime) : []
}

export function mapPageWithCreateTime(data) {
  if (!data) return data
  if (Array.isArray(data)) return mapListWithCreateTime(data)
  const records = data.records || data.list
  if (!records) return data
  return {
    ...data,
    records: mapListWithCreateTime(records),
    list: data.list ? mapListWithCreateTime(data.list) : undefined
  }
}
