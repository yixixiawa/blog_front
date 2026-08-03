import { commentApi, type CreateCommentParams, type UpdateCommentParams } from '../Model/comment'
import { useTokenStore } from '@/script/status/pinia'
import { ElMessage } from 'element-plus'
import DOMPurify from 'dompurify'

function requireLoginForComment() {
    const tokenStore = useTokenStore()

    if (!tokenStore.token) {
        ElMessage.warning('请先登录后再发表评论')
        throw new Error('LOGIN_REQUIRED')
    }
}

function sanitizeCommentText(text: string) {
    return DOMPurify.sanitize(text, {
        ALLOWED_TAGS: [],
        ALLOWED_ATTR: [],
    }).trim()
}

// 创建评论
function CreateComment(data: CreateCommentParams) {
    requireLoginForComment()
    return commentApi.createComment({
        ...data,
        comment_text: sanitizeCommentText(data.comment_text),
    }).send()
}

// 获取文章评论
function GetContentComments(contentId: number) {
    return commentApi.listContentComments(contentId).send()
}

// 更新评论
function UpdateComment(id: number, data: UpdateCommentParams) {
    requireLoginForComment()
    return commentApi.updateComment(id, {
        content: sanitizeCommentText(data.content),
    }).send()
}

// 删除评论
function DeleteComment(id: number) {
    requireLoginForComment()
    return commentApi.deleteComment(id).send()
}

export {
    CreateComment,
    GetContentComments,
    UpdateComment,
    DeleteComment
}
