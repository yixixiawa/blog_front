<template>
    <div 
        class="article-card"
        @mousemove="handleMouseMove"
        @mouseleave="handleMouseLeave"
        @click="navigateToDetail"
        :style="cardStyle"
    >
        <div class="card-content">
            <!-- 文章标题 -->
            <h2 class="article-title">{{ article.title }}</h2>
            
            <!-- 文章摘要 -->
            <p class="article-excerpt">{{ article.excerpt }}</p>
            
            <!-- 文章元信息 -->
            <div class="article-meta">
                <span class="meta-item">
                    <el-icon><Calendar /></el-icon>
                    {{ formatDate(article.createdAt) }}
                </span>
                <span class="meta-item">
                    <el-icon><View /></el-icon>
                    {{ article.viewCount }}
                </span>
                <span class="meta-item">
                    <el-icon><ChatDotRound /></el-icon>
                    {{ article.commentCount }}
                </span>
            </div>
            
            <!-- 文章标签 -->
            <div class="article-tags">
                <el-tag 
                    v-for="tag in article.tags" 
                    :key="tag.id"
                    size="small"
                    effect="plain"
                    class="tag"
                >
                    {{ tag.name }}
                </el-tag>
            </div>
        </div>
        
        <!-- 渐变光效 -->
        <div class="card-glow" :style="glowStyle"></div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Calendar, View, ChatDotRound } from '@element-plus/icons-vue'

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
    article: Article
}>()

const router = useRouter()

// 响应式数据
const mouseX = ref(0)
const mouseY = ref(0)
const isHovering = ref(false)

// 计算样式
const cardStyle = computed(() => {
    if (!isHovering.value) return {}
    
    const rotateX = (mouseY.value - 0.5) * 10  // -5 到 5 度
    const rotateY = (mouseX.value - 0.5) * -10 // -5 到 5 度
    const translateX = (mouseX.value - 0.5) * 10 // -5px 到 5px
    const translateY = (mouseY.value - 0.5) * 10 // -5px 到 5px
    
    return {
        transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translate(${translateX}px, ${translateY}px)`
    }
})

const glowStyle = computed(() => {
    return {
        background: `radial-gradient(circle at ${mouseX.value * 100}% ${mouseY.value * 100}%, rgba(99, 102, 241, 0.4), transparent 50%)`,
        opacity: isHovering.value ? 1 : 0
    }
})

// 方法
const handleMouseMove = (e: MouseEvent) => {
    const card = e.currentTarget as HTMLElement
    const rect = card.getBoundingClientRect()
    
    mouseX.value = (e.clientX - rect.left) / rect.width
    mouseY.value = (e.clientY - rect.top) / rect.height
    isHovering.value = true
}

const handleMouseLeave = () => {
    isHovering.value = false
    mouseX.value = 0.5
    mouseY.value = 0.5
}

const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('zh-CN', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    })
}

const navigateToDetail = () => {
    router.push({ name: 'detail', params: { id: props.article.id } })
}
</script>

<style scoped lang="sass">
@use "@/sass/components/content_card.sass"

.article-card
    cursor: pointer
</style>
