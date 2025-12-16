import { commentApi, type CreateCommentParams, type UpdateCommentParams } from '../Model/comment'

// 创建评论
function CreateComment(data: CreateCommentParams) {
    return commentApi.createComment(data).send()
}

// 获取文章评论
function GetContentComments(contentId: number) {
    return commentApi.listContentComments(contentId).send()
}

// 更新评论
function UpdateComment(id: number, data: UpdateCommentParams) {
    return commentApi.updateComment(id, data).send()
}

// 删除评论
function DeleteComment(id: number) {
    return commentApi.deleteComment(id).send()
}

export {
    CreateComment,
    GetContentComments,
    UpdateComment,
    DeleteComment
}
