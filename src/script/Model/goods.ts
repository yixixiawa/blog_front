import { alovaInstance } from '@/script/alova'

// ==================== 商品接口类型定义 ====================
export interface GoodsItem {
  id: number
  name: string
  price: number
  description?: string
  imageUrl?: string
  // 根据实际返回字段补充
}

export interface SearchGoodsParams {
  name?: string
  min_price?: number
  max_price?: number
  page?: number
  page_size?: number
  order_by?: string
}

// ==================== 商品 API ====================
export const goodsApi = {
  // 搜索商品
  searchGoods: (params: SearchGoodsParams) => {
    return alovaInstance.Get<{ list: GoodsItem[], total: number }>('/goods/items', {
      params
    })
  }
}
