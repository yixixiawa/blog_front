import { alovaInstance } from '@/script/alova'

export interface UploadResponse {
  url: string
  filename: string
}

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

  // 获取图片列表
  listFiles: () => {
    return alovaInstance.Get<string[]>('/file/list')
  },

  // 获取文章关联图片
  getContentFiles: (contentId: number) => {
    return alovaInstance.Get<string[]>(`/file/content/${contentId}`)
  }
}