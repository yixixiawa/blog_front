import { fileApi } from '../Model/file_upload'

// 上传文件
function UploadFile(file: File) {
    return fileApi.uploadFile(file).send()
}

// 获取文件列表
function GetFileList() {
    return fileApi.listFiles().send()
}

// 获取文章关联文件
function GetContentFiles(contentId: number) {
    return fileApi.getContentFiles(contentId).send()
}

export {
    UploadFile,
    GetFileList,
    GetContentFiles
}
