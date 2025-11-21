<template>
    <nav class="nav">
        <!-- 推荐使用命名路由，路由配置中已定义 name: 'index' / 'img' / 'shipin' -->
        <router-link :to="{ name: 'index' }" class="nav-item">首页</router-link>
        <router-link :to="{ name: 'img' }" class="nav-item">图库</router-link>
        <router-link :to="{ name: 'shipin' }" class="nav-item">饰品2</router-link>
    </nav>  
</template>

<script setup lang="ts">
const navItems = [
    { name: 'home', label: '首页' },
    { name: 'img', label: '图库' },
    { name: 'shipin', label: '饰品' },
]
</script>

<style scoped lang="sass">
@use "@/sass/components/header.sass"
</style>