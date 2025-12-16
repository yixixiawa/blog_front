import { tagApi, type CreateTagParams, type UpdateTagParams } from '../Model/tag'

// 获取所有标签
function GetAllTag() {
    return tagApi.listTags().send()
}

// 获取单个标签
function GetTagById(id: number) {
    return tagApi.getTag(id).send()
}

// 创建标签
function CreateTag(data: CreateTagParams) {
    return tagApi.createTag(data).send()
}

// 更新标签
function UpdateTag(id: number, data: UpdateTagParams) {
    return tagApi.updateTag(id, data).send()
}

// 删除标签
function DeleteTag(id: number) {
    return tagApi.deleteTag(id).send()
}

export { 
    GetAllTag,
    GetTagById,
    CreateTag,
    UpdateTag,
    DeleteTag
}