import { fileApi } from '../Model/file_upload'

// 上传图片
function UploadImg(file: File, contentId?: number, usage?: string) {
    return fileApi.uploadImg(file, contentId, usage).send()
}

// 上传文件
function UploadFile(file: File, contentId?: number, usage?: string) {
    return fileApi.uploadFile(file, contentId, usage).send()
}

// 获取图片列表
function GetImgList() {
    return fileApi.listImg().send()
}

// 获取文章关联文件
function GetContentFiles(contentId: number) {
    return fileApi.getContentFiles(contentId).send()
}

export {
    UploadImg,
    UploadFile,
    GetImgList,
    GetContentFiles
}
