<template>
    <div class="nav-container">
        <router-link 
            to="/backside/articlemanage" 
            class="head-router" 
            active-class="active"
        >
            文章管理
        </router-link>
        <router-link 
            to="/backside/usermanager" 
            class="head-router" 
            active-class="active"
        >
            用户管理
        </router-link>
        <router-link 
            to="/backside/tagmanage" 
            class="head-router" 
            active-class="active"
        >
            标签管理
        </router-link>
        <router-link 
            to="/backside/imgmanage" 
            class="head-router" 
            active-class="active"
        >
            图片与文件管理
        </router-link>
    </div>
</template>

<script setup lang="ts">
// No script needed for router-link
</script>

<style scoped lang="sass">
.nav-container
    display: flex
    gap: 20px
    padding: 0 20px
    height: 50px
    align-items: center
    background: rgba(255, 255, 255, 0.05)
    border-bottom: 1px solid rgba(255, 255, 255, 0.1)

.head-router
    color: rgba(255, 255, 255, 0.6)
    cursor: pointer
    padding: 8px 16px
    border-radius: 4px
    transition: all 0.3s ease
    font-size: 14px
    text-decoration: none

    &:hover
        color: #fff
        background: rgba(255, 255, 255, 0.1)

    &.active
        color: #57AAB4
        background: rgba(87, 170, 180, 0.1)
        font-weight: bold
</style>