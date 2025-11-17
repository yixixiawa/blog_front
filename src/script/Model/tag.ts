import { alovaInstance } from '@/script/alova'

// ==================== 标签接口类型定义 ====================
export interface Tag {
  id: number
  name: string
  color?: string
  description?: string
  contentCount?: number
}

export interface CreateTagParams {
  name: string
  color?: string
  description?: string
}

export interface UpdateTagParams {
  name?: string
  color?: string
  description?: string
}

// ==================== 标签 API ====================
export const tagApi = {
  // 获取标签列表（公开）
  listTags: () => {
    return alovaInstance.Get<Tag[]>('/tag')
  },

  // 获取单个标签（公开）
  getTag: (id: number) => {
    return alovaInstance.Get<Tag>(`/tag/${id}`)
  },

  // 创建标签（需要认证）
  createTag: (data: CreateTagParams) => {
    return alovaInstance.Post<Tag>('/tag', data)
  },

  // 更新标签（需要认证）
  updateTag: (id: number, data: UpdateTagParams) => {
    return alovaInstance.Put(`/tag/${id}`, data)
  },

  // 删除标签（需要认证）
  deleteTag: (id: number) => {
    return alovaInstance.Delete(`/tag/${id}`)
  }
}