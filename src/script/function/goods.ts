import { goodsApi, type SearchGoodsParams } from '../Model/goods'

// 搜索商品
function SearchGoods(params: SearchGoodsParams) {
    return goodsApi.searchGoods(params).send()
}

export {
    SearchGoods
}
