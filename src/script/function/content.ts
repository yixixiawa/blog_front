import { contentApi, type CreateContentParams, type UpdateContentParams, type ListContentsParams } from '../Model/content'

// 获取内容列表
async function GetContentData(params?: ListContentsParams): Promise<any> {
    try {
        const res = await contentApi.listContents(params).send()
        console.log('GetContentData response:', res)
        return res
    } catch (err) {
        console.error('GetContentData error:', err)
        throw err
    }
}

// 根据 id 获取单篇内容
async function GetContentById(id: number): Promise<any> {
    try {
        const res = await contentApi.getContent(id).send()
        console.log(`GetContentById(${id}) response:`, res)
        return res
    } catch (err) {
        console.error(`GetContentById(${id}) error:`, err)
        throw err
    }
}

// 创建内容
async function CreateContent(data: CreateContentParams) {
    return contentApi.createContent(data).send()
}

// 更新内容
async function UpdateContent(id: number, data: UpdateContentParams) {
    return contentApi.updateContent(id, data).send()
}

// 删除内容
async function DeleteContent(id: number) {
    return contentApi.deleteContent(id).send()
}

// 添加标签
async function AddContentTags(id: number, tagIds: number[]) {
    return contentApi.addContentTags(id, tagIds).send()
}

// 移除标签
async function RemoveContentTag(id: number, tagId: number) {
    return contentApi.removeContentTag(id, tagId).send()
}

export { 
    GetContentData, 
    GetContentById,
    CreateContent,
    UpdateContent,
    DeleteContent,
    AddContentTags,
    RemoveContentTag
}