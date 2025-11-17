import { createAlova } from 'alova'
import adapterFetch from 'alova/fetch'
import VueHook from 'alova/vue'
import { ElMessage } from 'element-plus'

// API 基础地址
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:18800'

// 创建 alova 实例
export const alovaInstance = createAlova({
  baseURL: BASE_URL,
  statesHook: VueHook,
  requestAdapter: adapterFetch(),
  
  // 请求拦截器
  beforeRequest(method) {
    // 添加 JWT Token
    const token = localStorage.getItem('token')
    if (token) {
      method.config.headers.Authorization = `Bearer ${token}`
    }
  },

  // 响应拦截器
  responded: {
    // 成功响应
    onSuccess: async (response, method) => {
      const json = await response.json()
      
      // 统一处理响应格式
      if (json.code !== 200 && json.code !== undefined) {
        ElMessage.error(json.message || '请求失败')
        throw new Error(json.message)
      }
      
      return json.data || json
    },
    
    // 错误响应
    onError: (error, method) => {
      ElMessage.error(error.message || '网络请求失败')
      throw error
    }
  }
})

export default alovaInstance