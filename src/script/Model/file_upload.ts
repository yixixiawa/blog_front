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

  // 获取图片URL
  getImageUrl: (filename: string) => {
    return alovaInstance.Get<string>(`/file/image/${filename}`)
  }
}