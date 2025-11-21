import { alovaInstance } from '@/script/alova'

// ==================== 文件接口类型定义 ====================
export interface UploadResponse {
  url: string
  filename: string
}

// ==================== 文件 API ====================
export const fileApi = {
  // 上传文件
  uploadFile: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    
    return alovaInstance.Post<UploadResponse>('/file/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },

  // 获取所有图片URL
  getImageUrl: () => {
    return alovaInstance.Get<string>(`/file/image`)
  },

  // 获取单个图片URL，用于自建文案
  getImageUrlDirect: (file: File) => {
    return alovaInstance.Get<string>(`/file/image/${file.name}`)
  }
}