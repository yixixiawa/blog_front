<template>
    <div class="content-list">
        <el-row :gutter="20">
            <el-col 
                v-for="item in contentList" 
                :key="item.id" 
                :xs="24" 
                :sm="12" 
                :md="8" 
                :lg="6"
                class="content-col"
            >
                <!-- 使用 PascalCase 组件名 -->
                <ContentCard :content="item" @click="handleCardClick(item.id)" />
            </el-col>
        </el-row>

        <!-- 加载状态 -->
        <div v-if="loading" class="loading">
            <el-icon class="is-loading"><Loading /></el-icon>
            加载中...
        </div>

        <!-- 空状态 -->
        <el-empty v-if="!loading && contentList.length === 0" description="暂无内容" />
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { contentApi } from '@/script/Model/content'
import ContentCard from '@/view/components/content_card.vue'
import { Loading } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const router = useRouter()
const contentList = ref<any[]>([])
const loading = ref(false)

// 获取内容列表
const loadContentList = async () => {
    loading.value = true
    try {
        const res = await contentApi.listContents()
        const data = res.data || res
        contentList.value = Array.isArray(data) ? data : (data.list || [])
        console.log('内容列表:', contentList.value)
    } catch (err) {
        console.error('加载内容失败:', err)
        ElMessage.error('加载内容失败')
        contentList.value = []
    } finally {
        loading.value = false
    }
}

// 点击卡片跳转到详情页
const handleCardClick = (id: number) => {
    if (!id) {
        ElMessage.warning('内容ID无效')
        return
    }
    router.push({ 
        name: 'detail', 
        params: { id } 
    })
}

// 页面加载时获取数据
onMounted(() => {
    loadContentList()
})
</script>

<style scoped lang="sass">
@use "@/sass/components/index.sass"

.content-list
    padding: 40px 20px
    min-height: 100vh

.content-col
    margin-bottom: 30px
    cursor: pointer

.loading
    display: flex
    align-items: center
    justify-content: center
    gap: 10px
    padding: 40px
    color: #909399
    font-size: 14px
</style>