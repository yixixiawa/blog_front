<template>
    <header class="blog-header">
        <div class="header-container">
            <!-- Logo/标题 -->
            <div class="header-title">
                <h1>yixixiawa's blog</h1>
            </div>

            <div class="header-actions">
                <!-- 主题切换按钮 -->
                <el-button 
                    circle 
                    class="theme-toggle-btn"
                    @click="toggleTheme"
                >
                    <el-icon v-if="isDark"><Moon /></el-icon>
                    <el-icon v-else><Sunny /></el-icon>
                </el-button>

                <!-- 移动端标签折叠按钮 -->
                <div class="mobile-tag-toggle">
                    <el-button 
                        :icon="Fold" 
                        circle 
                        @click="toggleMobileTags"
                        class="toggle-btn"
                    />
                </div>
            </div>
        </div>

        <!-- 移动端标签折叠面板 -->
        <el-collapse 
            v-model="activeCollapse" 
            class="mobile-tags-collapse"
            v-show="isMobile"
        >
            <el-collapse-item name="tags">

                <div class="mobile-tags-content">
                    <el-tag
                        v-for="tag in tags"
                        :key="tag.id"
                        :type="selectedTag === tag.id ? 'primary' : 'info'"
                        class="tag-item"
                        @click="selectTag(tag.id)"
                        effect="plain"
                    >
                        {{ tag.name }}
                    </el-tag>
                </div>
            </el-collapse-item>
        </el-collapse>
    </header>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { Fold, Moon, Sunny } from '@element-plus/icons-vue'
import { GetAllTag } from '@/script/function/tag'

interface Tag {
    id: number
    name: string
}

// Props & Emits
const emit = defineEmits<{
    tagSelected: [tagId: number | null]
}>()

// 响应式数据
const isMobile = ref(false)
const isDark = ref(false)
const activeCollapse = ref<string[]>([])
const selectedTag = ref<number | null>(null)
const tags = ref<Tag[]>([])

// 获取所有标签
const fetchTags = async () => {
    try {
        const res = await GetAllTag()
        if (Array.isArray(res)) {
            tags.value = res.map((t: any) => ({
                id: t.tag_id,
                name: t.tag_name
            }))
        }
    } catch (error) {
        console.error('Failed to fetch tags:', error)
    }
}

// 检测屏幕宽度
const checkScreenSize = () => {
    isMobile.value = window.innerWidth < 768
    if (!isMobile.value) {
        activeCollapse.value = []
    }
}

// 切换主题
const toggleTheme = () => {
    isDark.value = !isDark.value
    const theme = isDark.value ? 'dark' : 'light'
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
    console.log('Theme toggled:', theme, 'isDark:', isDark.value)
}

// 初始化主题
const initTheme = () => {
    const savedTheme = localStorage.getItem('theme')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    
    console.log('Initializing theme. Saved:', savedTheme, 'Prefers dark:', prefersDark)

    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
        isDark.value = true
        document.documentElement.setAttribute('data-theme', 'dark')
    } else {
        isDark.value = false
        document.documentElement.setAttribute('data-theme', 'light')
    }
    console.log('Theme initialized. isDark:', isDark.value)
}

// 切换移动端标签面板
const toggleMobileTags = () => {
    if (activeCollapse.value.includes('tags')) {
        activeCollapse.value = []
    } else {
        activeCollapse.value = ['tags']
    }
}

// 选择标签
const selectTag = (tagId: number) => {
    if (selectedTag.value === tagId) {
        selectedTag.value = null
        emit('tagSelected', null)
    } else {
        selectedTag.value = tagId
        emit('tagSelected', tagId)
    }
}

// 生命周期
onMounted(() => {
    checkScreenSize()
    initTheme()
    fetchTags() // Add this
    window.addEventListener('resize', checkScreenSize)
})

onUnmounted(() => {
    window.removeEventListener('resize', checkScreenSize)
})
</script>

<style scoped lang="sass">
@use "@/sass/components/header.sass"

.header-actions
    display: flex
    align-items: center
    gap: 12px

.theme-toggle-btn
    background: transparent
    border: 1px solid var(--lucent-border-light)
    color: var(--lucent-text-primary)
    
    &:hover
        background: var(--lucent-glass-medium)
        color: var(--lucent-primary)
</style>