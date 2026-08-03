import { fileApi } from '../Model/file_upload'

type NormalizedImageItem = {
    url: string
    filename: string
}

function normalizeImageItem(item: any): NormalizedImageItem {
    const url = item?.file_url || item?.fileUrl || item?.url || ''
    const filename = item?.original_name || item?.originalName || item?.filename || item?.storage_name || item?.storageName || url.split('/').pop() || ''

    return {
        url,
        filename,
    }
}

// 上传图片
function UploadImg(file: File, contentId?: number, usage?: string) {
    return fileApi.uploadImg(file, contentId, usage).send()
}

// 上传文件
function UploadFile(file: File, contentId?: number, usage?: string) {
    return fileApi.uploadFile(file, contentId, usage).send()
}

// 获取图片列表
async function GetImgList(): Promise<NormalizedImageItem[]> {
    const res = await fileApi.listImg().send()
    const payload: any = res ?? {}
    const images = Array.isArray(payload.images) ? payload.images : Array.isArray(payload) ? payload : []
    return images.map(normalizeImageItem)
}

// 获取文章关联文件
async function GetContentFiles(contentId: number): Promise<NormalizedImageItem[]> {
    const res = await fileApi.getContentFiles(contentId).send()
    const payload: any = res ?? {}
    const images = Array.isArray(payload.images) ? payload.images : Array.isArray(payload) ? payload : []
    return images.map(normalizeImageItem)
}

export {
    UploadImg,
    UploadFile,
    GetImgList,
    GetContentFiles
}
