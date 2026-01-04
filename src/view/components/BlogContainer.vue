<template>
    <div class="blog-container">
        <div class="articles-grid">
            <ArticleCard 
                v-for="article in filteredArticles" 
                :key="article.id"
                :article="article"
            />
        </div>
        
        <!-- 空状态 -->
        <el-empty 
            v-if="filteredArticles.length === 0"
            description="暂无文章"
            class="empty-state"
        />
        
        <!-- 加载更多 / 滚动触发点 --> 
        <div class="load-more" ref="loadMoreTrigger">
            <div v-if="loading" class="loading-state">
                <el-icon class="is-loading"><Loading /></el-icon> 正在加载...
            </div>
            <div v-else-if="!hasMore && filteredArticles.length > 0" class="no-more-state">
                <span>- 到底啦 -</span>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import ArticleCard from './ArticleCard.vue'
import { contentApi } from '@/script/Model/content'
import { ElMessage } from 'element-plus'
import { Loading } from '@element-plus/icons-vue'

interface Tag {
    id: number
    name: string
}

interface Article {
    id: number
    title: string
    excerpt: string
    createdAt: string
    viewCount: number
    commentCount: number
    tags: Tag[]
}

// Props
const props = defineProps<{
    selectedTag?: number | null
}>()

// 响应式数据
const loading = ref(false)
const hasMore = ref(true)
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)
const loadMoreTrigger = ref<HTMLElement | null>(null)
let observer: IntersectionObserver | null = null

const articles = ref<Article[]>([])

// 标签
const tags = ref<Tag[]>([])

// 将后端数据映射到前端 Article 接口
function mapBackendArticle(b: any) {
    return {
        id: b.id,
        title: b.title || b.name || '',
        excerpt: b.brief_introduction ?? (b.content ? String(b.content).slice(0, 120) : ''),
        createdAt: b.created_at ?? b.createdAt ?? b.createdAtString ?? '',
        viewCount: b.views ?? b.viewCount ?? 0,
        commentCount: b.comment_count ?? b.commentCount ?? 0,
        tags: (b.tags || []).map((t: any) => ({ id: t.id ?? t.tag_id, name: t.name ?? t.tag_name }))
    }
}

// 通用获取数据方法
const fetchData = async (page: number, isAppend: boolean) => {
    if (loading.value) return
    loading.value = true
    try {
        const res = await contentApi.listContents({ page, page_size: pageSize.value }).send()
        const payloadAny: any = res ?? {}
        const inner = payloadAny.Data ?? payloadAny.data ?? payloadAny

        let listData: any[] = []
        if (Array.isArray(inner)) {
            listData = inner
        } else if (Array.isArray(inner.list)) {
            listData = inner.list
        }
        
        if (typeof inner.total === 'number') {
            total.value = inner.total
        }

        const newArticles = listData.map(mapBackendArticle)
        
        if (isAppend) {
            articles.value.push(...newArticles)
        } else {
            articles.value = newArticles
        }

        // 判断是否还有更多
        if (total.value > 0) {
            hasMore.value = articles.value.length < total.value
        } else {
            // 如果没有 total，根据返回数量判断
            hasMore.value = newArticles.length >= pageSize.value
        }

        if (!isAppend && inner.tags && Array.isArray(inner.tags)) {
            tags.value = inner.tags.map((t: any) => ({ id: t.id, name: t.name }))
        }
    } catch (err: any) {
        ElMessage.error(err?.message || '获取文章列表失败')
        console.error('fetchData error:', err)
    } finally {
        loading.value = false
    }
}

// 初始化数据
const initData = async () => {
    currentPage.value = 1
    hasMore.value = true
    await fetchData(1, false)
}

// 计算属性
const filteredArticles = computed(() => {
    if (!props.selectedTag) {
        return articles.value
    }
    return articles.value.filter(article => 
        article.tags.some(tag => tag.id === props.selectedTag)
    )
})

// 加载更多
const loadMore = async () => {
    if (!hasMore.value || loading.value) return
    currentPage.value++
    await fetchData(currentPage.value, true)
}

onMounted(() => {
    initData()
    
    // 设置 IntersectionObserver
    const options = {
        root: null,
        rootMargin: '100px',
        threshold: 0.1
    }
    
    observer = new IntersectionObserver((entries) => {
        const entry = entries[0]
        if (entry.isIntersecting && hasMore.value && !loading.value) {
            loadMore()
        }
    }, options)
    
    // 稍微延迟一下观察，确保 DOM 渲染
    setTimeout(() => {
        if (loadMoreTrigger.value) {
            observer?.observe(loadMoreTrigger.value)
        }
    }, 500)
})

onUnmounted(() => {
    if (observer) {
        observer.disconnect()
    }
})
</script>

<style scoped lang="sass">
.blog-container
    width: 100%
    padding: 20px

.articles-grid
    display: grid
    grid-template-columns: repeat(auto-fill, minmax(350px, 1fr))
    gap: 24px
    margin-bottom: 40px

    @media (max-width: 768px)
        grid-template-columns: 1fr
        gap: 16px

.empty-state
    margin: 60px 0

.load-more
    display: flex
    justify-content: center
    margin-top: 40px
    min-height: 50px
    align-items: center

.loading-state, .no-more-state
    display: flex
    align-items: center
    gap: 8px
    color: var(--el-text-color-secondary)
    font-size: 14px

.load-more-btn
    min-width: 120px
</style>
