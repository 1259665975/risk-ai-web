import request from './index'

/** 上传简历并解析为结构化数据 */
export function parseResume(file) {
  const formData = new FormData()
  formData.append('file', file)
  return request.post('/user/resume/parse', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 120000
  })
}
