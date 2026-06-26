/** 从接口响应中取出消息列表 */
export function parseMessageList(data) {
  return Array.isArray(data) ? data : data?.messages || data?.records || data?.list || []
}

/** 引用按文档名去重（同一文档多个 chunk 只显示一次） */
export function dedupeReferences(refs) {
  if (!refs?.length) return []
  const seen = new Set()
  return refs.filter((r) => {
    const key = r.source || r.fileName || r.docName || ''
    if (!key) return true
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

/**
 * 后端一条记录 = 一问一答，转为聊天 UI 的 role/content 消息列表
 */
export function qaPairsToChatMessages(list) {
  const result = []
  for (const item of list) {
    if (item.role && item.content != null) {
      result.push({
        role: item.role,
        content: item.content,
        references: dedupeReferences(item.references)
      })
      continue
    }
    if (item.question) {
      result.push({ role: 'user', content: item.question })
    }
    if (item.answer != null) {
      result.push({
        role: 'assistant',
        content: item.answer,
        references: dedupeReferences(item.references)
      })
    }
  }
  return result
}

/** 会话列表字段兼容（createdAt → createTime） */
export function normalizeSession(session) {
  return {
    ...session,
    createTime: session.createTime || formatDateTime(session.createdAt),
    updateTime: session.updateTime || formatDateTime(session.updatedAt)
  }
}

function formatDateTime(value) {
  if (!value) return ''
  if (typeof value === 'string') return value.replace('T', ' ').slice(0, 19)
  if (Array.isArray(value)) {
    const [y, mo, d, h = 0, mi = 0, s = 0] = value
    const pad = (n) => String(n).padStart(2, '0')
    return `${y}-${pad(mo)}-${pad(d)} ${pad(h)}:${pad(mi)}:${pad(s)}`
  }
  return String(value)
}
