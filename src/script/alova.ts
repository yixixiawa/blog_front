import { createAlova } from 'alova'
import adapterFetch from 'alova/fetch'
import VueHook from 'alova/vue'
import { ElMessage } from 'element-plus'

// API 基础地址 - 优先读取环境变量，未配置时回退到后端默认端口
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:18800'
// 创建 alova 实例
export const alovaInstance = createAlova({
  baseURL: BASE_URL,
  statesHook: VueHook,
  requestAdapter: adapterFetch(),
  cacheFor: null, // 关闭全局 GET 请求缓存
  
  // 请求拦截器
  beforeRequest(method) {
    // 添加 JWT Token
    const token = localStorage.getItem('token')
    if (token) {
      method.config.headers.Authorization = `Bearer ${token}`
    }
  },

  responded: {
    // 成功响应
    onSuccess: async (response, method) => {
      const json = await response.json()
      
      // 兼容后端返回的大写字段 Code/Message/Data
      const code = json.code ?? json.Code
      const message = json.message ?? json.Message
      const data = json.data ?? json.Data

      // 统一处理响应格式
      if (code !== 200 && code !== undefined) {
        ElMessage.error(message || '请求失败')
        throw new Error(message)
      }
      
      return data || json
    },
    
    // 错误响应
    onError: (error, method) => {
      ElMessage.error(error.message || '网络请求失败')
      throw error
    }
  }
})

export default alovaInstance