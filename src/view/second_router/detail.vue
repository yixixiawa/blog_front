<template>
    <div class="detail-page" :class="{ 'dark-mode': isDark }">
        <BlogHeader />
        
        <!-- 返回按钮 -->
        <div class="back-btn" @click="goBack">
            <el-icon :size="24"><ArrowLeft /></el-icon>
        </div>
        
        <div class="detail-container">
            <div v-if="loading" class="loading-state">
                <el-skeleton :rows="10" animated />
            </div>
            
            <div v-else-if="article" class="article-card">
                <div class="article-header">
                    <h1 class="article-title">{{ article.title }}</h1>
                    <div class="article-meta">
                        <span v-if="article.authorName">
                            <el-icon><User /></el-icon>
                            {{ article.authorName }}
                        </span>
                        <span>
                            <el-icon><Calendar /></el-icon>
                            {{ formatDate(article.createdAt) }}
                        </span>
                        <span>
                            <el-icon><View /></el-icon>
                            {{ article.viewCount || 0 }} 阅读
                        </span>
                    </div>
                </div>
                
                <div class="article-content" v-html="renderedContent"></div>
                
                <div class="article-tags" v-if="article.tags && article.tags.length">
                    <el-tag 
                        v-for="tag in article.tags" 
                        :key="tag.id"
                        effect="plain"
                        round
                    >
                        {{ tag.name }}
                    </el-tag>
                </div>
            </div>
            
            <div v-else class="error-state">
                <el-empty description="文章不存在或已被删除" />
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js'
import DOMPurify from 'dompurify'
import 'highlight.js/styles/atom-one-dark.css'
import { User, Calendar, View, ArrowLeft } from '@element-plus/icons-vue'
import BlogHeader from '@/view/components/BlogHeader.vue'
import { GetContentById } from '@/script/function/content'
import type { Content } from '@/script/Model/content'

const route = useRoute()
const router = useRouter()
const article = ref<Content | null>(null)
const loading = ref(true)
const isDark = ref(false)

// 配置 markdown-it
const md = new MarkdownIt({
    breaks: true,
    html: true
})

md.options.highlight = (str, lang) => {
    if (lang && hljs.getLanguage(lang)) {
        try {
            return '<pre class="hljs"><code>' +
                   hljs.highlight(str, { language: lang, ignoreIllegals: true }).value +
                   '</code></pre>';
        } catch (__) {}
    }
    return '<pre class="hljs"><code>' + md.utils.escapeHtml(str) + '</code></pre>';
}

// 返回上一页
const goBack = () => {
    router.back()
}

// Markdown 渲染
const renderedContent = computed(() => {
    if (!article.value?.content) return ''
    // 处理可能存在的转义换行符
    const content = article.value.content.replace(/\\n/g, '\n')
    return DOMPurify.sanitize(md.render(content), {
        USE_PROFILES: { html: true },
    })
})

// 格式化日期
const formatDate = (dateStr: string) => {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    })
}

// 映射后端数据
const mapContentDetail = (data: any): Content => {
    return {
        id: data.id,
        title: data.title,
        content: data.content,
        authorId: data.user_id || data.authorId || 0,
        authorName: data.user?.username || data.authorName || 'Unknown',
        tags: (data.tags || []).map((t: any) => ({ id: t.id, name: t.name })),
        createdAt: data.created_at || data.createdAt,
        updatedAt: data.updated_at || data.updatedAt,
        viewCount: data.views || data.viewCount || 0,
        commentCount: data.comment_count || data.commentCount || 0
    }
}

// 获取文章详情
const fetchArticle = async () => {
    const id = Number(route.params.id)
    if (!id) return
    
    try {
        loading.value = true
        const res = await GetContentById(id)
        console.log('Detail response:', res)
        article.value = mapContentDetail(res)
    } catch (error) {
        console.error('Failed to fetch article:', error)
    } finally {
        loading.value = false
    }
}

const updateTheme = () => {
    isDark.value = document.documentElement.getAttribute('data-theme') === 'dark'
}

let themeObserver: MutationObserver | null = null

onMounted(() => {
    fetchArticle()
    
    // 初始化并监听主题变化
    updateTheme()
    themeObserver = new MutationObserver(updateTheme)
    themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme']
    })
})

onUnmounted(() => {
    if (themeObserver) {
        themeObserver.disconnect()
    }
})
</script>

<style lang="sass">
@use "@/sass/components/detail.sass"
</style>