<template>
    <aside class="blog-aside">
        <!-- 个人信息卡片 -->
        <div class="aside-card personal-card">
            <div class="avatar">
                <img src="/src/bgimage/avatar/blogimg.jpg" alt="Avatar" />
            </div>
            <h3 class="name">yixixiawa</h3>
            <p class="bio">一只大学牲</p>
            <div class="stats">
                <div class="stat-item">
                    <span class="stat-value">{{ articleCount }}</span>
                    <span class="stat-label">文章</span>
                </div>
                <div class="stat-item">
                    <span class="stat-value">{{ tagCount }}</span>
                    <span class="stat-label">标签</span>
                </div>
            </div>
        </div>

        <!-- 标签查找卡片 -->
        <div class="aside-card tags-card">
            <h3 class="card-title">标签云</h3>
            <div class="tags-container">
                <el-tag
                    v-for="tag in tags"
                    :key="tag.id"
                    :type="selectedTag === tag.id ? 'primary' : 'info'"
                    :effect="selectedTag === tag.id ? 'dark' : 'plain'"
                    class="tag-item"
                    @click="selectTag(tag.id)"
                    :size="getTagSize(tag.count)"
                    style="cursor: pointer; margin: 4px;"
                >
                    {{ tag.name }} ({{ tag.count }})
                </el-tag>
            </div>
            <el-button 
                v-if="selectedTag" 
                text 
                class="clear-filter-btn"
                @click="clearFilter"
            >
                清除筛选
            </el-button>
        </div>
    </aside>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { tagApi } from '@/script/Model/tag'
import { contentApi } from '@/script/Model/content'
import { ElMessage } from 'element-plus'

interface Tag {
    id: number
    name: string
    count: number
}

interface Article {
    id: number
    title: string
    createdAt: string
}

// Props & Emits
const emit = defineEmits<{
    tagSelected: [tagId: number | null]
}>()

const router = useRouter()

// 响应式数据
const selectedTag = ref<number | null>(null)
const tags = ref<Tag[]>([])
const recentArticles = ref<Article[]>([])

// 计算属性
const articleCount = computed(() => tags.value.reduce((sum, tag) => sum + tag.count, 0))
const tagCount = computed(() => tags.value.length)

// 方法
const selectTag = (tagId: number) => {
    if (selectedTag.value === tagId) {
        selectedTag.value = null
        emit('tagSelected', null)
    } else {
        selectedTag.value = tagId
        emit('tagSelected', tagId)
    }
}

const clearFilter = () => {
    selectedTag.value = null
    emit('tagSelected', null)
}

const getTagSize = (count: number) => {
    if (count > 15) return 'large'
    if (count > 10) return 'default'
    return 'small'
}

const formatDate = (dateStr: string) => {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    
    if (days === 0) return '今天'
    if (days === 1) return '昨天'
    if (days < 7) return `${days}天前`
    return date.toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' })
}

const goToArticle = (id: number) => {
    router.push({ name: 'detail', params: { id } })
}

// 获取标签数据
const fetchTags = async () => {
    try {
        const res = await tagApi.listTags().send()
        // 兼容后端返回格式
        const tagList = Array.isArray(res) ? res : (res as any).list || []
        
        tags.value = tagList.map((t: any) => ({
            id: t.id || t.ID || t.Id || t.tag_id,
            name: t.name || t.tag_name || t.Name || t.TagName,
            count: t.contentCount || t.content_count || t.ContentCount || t.Count || t.article_count || 0
        }))
    } catch (error) {
        console.error('Failed to fetch tags:', error)
    }
}

// 获取最新文章
const fetchRecentArticles = async () => {
    try {
        // 获取第一页，按时间倒序（假设后端默认倒序或支持排序参数）
        const res = await contentApi.listContents({ page: 1, page_size: 5 }).send()
        const data = (res as any).data || (res as any).Data || res
        const list = Array.isArray(data) ? data : data.list || []
        
        recentArticles.value = list.map((item: any) => ({
            id: item.id,
            title: item.title,
            createdAt: item.created_at || item.createdAt
        }))
    } catch (error) {
        console.error('Failed to fetch recent articles:', error)
    }
}

onMounted(() => {
    fetchTags()
    fetchRecentArticles()
})
</script>

<style scoped lang="sass">
@use "@/sass/components/aside.sass"
</style>