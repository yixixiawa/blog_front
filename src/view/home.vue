<template>
    <div class="home-page" :class="{ 'dark-mode': isDark }">
        <Dotbgb class="home-bg" style="background: transparent !important;" />
        <!-- Header -->
        <BlogHeader @tag-selected="handleTagSelected" />
        
        <!-- Main Layout -->
        <div class="main-layout">
            <!-- Aside - 220px -->
            <BlogAside 
                v-show="!isMobile"
                class="home-aside"
                @tag-selected="handleTagSelected"
            />
            
            <!-- Container -->
            <BlogContainer 
                class="home-container"
                :selected-tag="selectedTag"
            />
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import BlogHeader from '@/view/components/BlogHeader.vue'
import BlogAside from '@/view/components/BlogAside.vue'
import BlogContainer from '@/view/components/BlogContainer.vue'

// 响应式数据
const isMobile = ref(false)
const selectedTag = ref<number | null>(null)
const isDark = ref(false)

// 更新主题状态
const updateTheme = () => {
    isDark.value = document.documentElement.getAttribute('data-theme') === 'dark'
}

// 检测屏幕宽度
const checkScreenSize = () => {
    isMobile.value = window.innerWidth < 768
}

// 处理标签选择
const handleTagSelected = (tagId: number | null) => {
    selectedTag.value = tagId
}

// 生命周期
let themeObserver: MutationObserver | null = null

onMounted(() => {
    checkScreenSize()
    window.addEventListener('resize', checkScreenSize)
    
    // 初始化并监听主题变化
    updateTheme()
    themeObserver = new MutationObserver(updateTheme)
    themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme']
    })
})

onUnmounted(() => {
    window.removeEventListener('resize', checkScreenSize)
    if (themeObserver) {
        themeObserver.disconnect()
    }
})
</script>

<style scoped lang="sass">
@use "@/sass/components/home.sass"
</style>