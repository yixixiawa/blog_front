<template>
    <el-container class="main-layout">
        <el-header height="auto">
            <BlogHeader/>
        </el-header>
        <el-container>
            <el-aside width="200px">
                <introduce_card />
            </el-aside>
            <el-main>
                <!-- 使用新的 slot props 语法 -->
                <router-view v-slot="{ Component }">
                    <keep-alive>
                        <component :is="Component" />
                    </keep-alive>
                </router-view>
            </el-main>
        </el-container>
        <el-footer height="60px">footer</el-footer>
    </el-container>
</template>

<script setup lang="ts">
import BlogHeader from '@/view/components/BlogHeader.vue'
import introduce_card from '@/view/components/introduce_card.vue'
</script>

<style scoped lang="sass">
@use "@/sass/components/index.sass"
</style>