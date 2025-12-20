import { alovaInstance } from '@/script/alova'
import type { Tag } from './tag'

// ==================== 内容接口类型定义 ====================
export interface Content {
  id: number
  title: string
  content: string
  authorId: number
  authorName?: string
  tags?: Tag[]
  createdAt: string
  updatedAt: string
  viewCount?: number
  commentCount?: number
}

export interface CreateContentParams {
  title: string
  content: string
  brief_introduction?: string
  cover_image?: string
  status?: 'draft' | 'published' | 'archived'
}

export interface UpdateContentParams {
  title?: string
  content?: string
  brief_introduction?: string
  cover_image?: string
  status?: 'draft' | 'published' | 'archived'
}

export interface ListContentsParams {
  page?: number
  page_size?: number
  tagId?: number
  keyword?: string
}

// ==================== 内容 API ====================
export const contentApi = {
  // 获取内容列表（公开）
  listContents: (params?: ListContentsParams) => {
    return alovaInstance.Get<{ list: Content[], total: number }>('/content', {
      params
    })
  },

  // 获取单个内容（公开）
  getContent: (id: number) => {
    return alovaInstance.Get<Content>(`/content/${id}`)
  },

  // 创建内容（需要认证）
  createContent: (data: CreateContentParams) => {
    return alovaInstance.Post<Content>('/content/content_auth', data)
  },

  // 更新内容（需要认证）
  updateContent: (id: number, data: UpdateContentParams) => {
    return alovaInstance.Put(`/content/content_auth/${id}`, data)
  },

  // 删除内容（需要认证）
  deleteContent: (id: number) => {
    return alovaInstance.Delete(`/content/content_auth/${id}`)
  },

  // 为内容添加标签（需要认证）
  addContentTags: (id: number, tagIds: number[]) => {
    return alovaInstance.Post(`/content/content_auth/${id}/tags`, { tag_ids: tagIds })
  },

  // 移除内容标签（需要认证）
  removeContentTag: (id: number, tagId: number) => {
    return alovaInstance.Delete(`/content/content_auth/${id}/tags/${tagId}`)
  }
}