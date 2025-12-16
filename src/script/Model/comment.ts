import { alovaInstance } from '@/script/alova'

// ==================== 评论接口类型定义 ====================
export interface Comment {
  id: number
  contentId: number
  userId: number
  userName?: string
  userAvatar?: string
  content: string
  createdAt: string
  updatedAt: string
}

export interface CreateCommentParams {
  content_id: number
  comment_text: string
  parent_id?: number
}

export interface UpdateCommentParams {
  comment_text: string
}

// ==================== 评论 API ====================
export const commentApi = {
  // 创建评论（需要认证）
  createComment: (data: CreateCommentParams) => {
    return alovaInstance.Post<Comment>('/comment', data)
  },

  // 获取内容的评论列表（需要认证）
  listContentComments: (contentId: number) => {
    return alovaInstance.Get<Comment[]>(`/comment/content/${contentId}`)
  },

  // 更新评论（需要认证）
  updateComment: (id: number, data: UpdateCommentParams) => {
    return alovaInstance.Put(`/comment/${id}`, data)
  },

  // 删除评论（需要认证）
  deleteComment: (id: number) => {
    return alovaInstance.Delete(`/comment/${id}`)
  }
}