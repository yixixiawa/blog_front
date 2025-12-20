import { alovaInstance } from '@/script/alova'

// 获取所有图片 URL
function getImgUrl(): Promise<unknown> {
  return alovaInstance.Get("/file/listimg").send()
}

function getImgById(fileId: string): Promise<unknown> {
  return alovaInstance.Get(`/file/img/${fileId}`).send()
}

export { getImgUrl, getImgById }