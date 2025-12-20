import { alovaInstance } from '@/script/alova'

export interface UploadResponse {
  url: string
  filename: string
}

export const fileApi = {
  // 上传图片
  uploadImg: (file: File, contentId?: number, usage: string = 'content') => {
    const formData = new FormData()
    formData.append('file', file)
    if (contentId) formData.append('content_id', contentId.toString())
    formData.append('usage', usage)
    
    return alovaInstance.Post<UploadResponse>('/file/uploadimg', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },

  // 上传通用文件
  uploadFile: (file: File, contentId?: number, usage: string = 'attachment') => {
    const formData = new FormData()
    formData.append('file', file)
    if (contentId) formData.append('content_id', contentId.toString())
    formData.append('usage', usage)
    
    return alovaInstance.Post<UploadResponse>('/file/uploadfile', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },

  // 获取图片列表
  listImg: () => {
    return alovaInstance.Get<string[]>('/file/listimg')
  },

  // 获取文章关联图片
  getContentFiles: (contentId: number) => {
    return alovaInstance.Get<string[]>(`/file/content/${contentId}`)
  }
}