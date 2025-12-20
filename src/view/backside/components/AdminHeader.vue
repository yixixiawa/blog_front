<template>
  <el-container class="backside-container">
    <!-- 头部部分 -->
    <el-header class="header">
      <div class="header-left">
        <h1 class="title">{{ isMobile ? '后台管理' : '后台管理系统' }}</h1>
        
        <!-- 移动端汉堡菜单 -->
        <el-button 
          v-if="isMobile" 
          class="mobile-menu-toggle"
          type="text"
          @click="showMobileMenu = !showMobileMenu"
        >
          <el-icon><Menu /></el-icon>
        </el-button>
        
        <!-- 桌面端导航按钮 -->
        <div v-if="!isMobile" class="nav-buttons">
          <el-button type="text" @click="router.push('/backside/articlemanage')" class="nav-button"
            :class="{ active: isActive('articlemanage') }">
            文章管理
          </el-button>
          <el-button type="text" @click="router.push('/backside/tagmanage')" class="nav-button"
            :class="{ active: isActive('tagmanage') }">
            标签管理
          </el-button>
          <el-button type="text" @click="router.push('/backside/imgmanage')" class="nav-button"
            :class="{ active: isActive('imgmanage') }">
            图片管理
          </el-button>
          <el-button type="text" @click="router.push('/backside/usermanager')" class="nav-button"
            :class="{ active: isActive('usermanager') }">
            用户管理
          </el-button>
        </div>
      </div>
      
      <div class="header-right">
        <el-dropdown>
          <span class="user-info-dropdown">
            <el-avatar :size="isMobile ? 28 : 32" :src="avatar || 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'" />
            <span v-if="!isMobile" class="username">{{ username || 'Admin' }}</span>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-header>

    <!-- 移动端导航抽屉 -->
    <el-drawer
      v-model="showMobileMenu"
      title="导航菜单"
      direction="ltr"
      size="280px"
      class="mobile-nav-drawer"
    >
      <div class="mobile-nav-content">
        <el-menu
          :default-active="currentRoutePath"
          class="mobile-nav-menu"
          @select="handleMobileMenuSelect"
        >
          <el-menu-item index="/backside/articlemanage">
            <el-icon><Document /></el-icon>
            <span>文章管理</span>
          </el-menu-item>
          <el-menu-item index="/backside/tagmanage">
            <el-icon><Collection /></el-icon>
            <span>标签管理</span>
          </el-menu-item>
          <el-menu-item index="/backside/imgmanage">
            <el-icon><Picture /></el-icon>
            <span>图片管理</span>
          </el-menu-item>
          <el-menu-item index="/backside/usermanager">
            <el-icon><User /></el-icon>
            <span>用户管理</span>
          </el-menu-item>
        </el-menu>
      </div>
    </el-drawer>

    <el-main class="main-content">
      <router-view />
    </el-main>
  </el-container>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { userLogout, getUserInfo } from '@/script/function/user_function'
import { ElMessage } from 'element-plus'
import { Menu, Document, Collection, Picture, User } from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()

const isMobile = ref(false)
const showMobileMenu = ref(false)
const username = ref('')
const avatar = ref('')
const currentUserId = ref(1) // TODO: Get from store/token

const currentRoutePath = computed(() => route.path)

const checkMobile = () => {
  isMobile.value = window.innerWidth < 768
}

const isActive = (path: string) => {
  return route.path.includes(path)
}

const handleMobileMenuSelect = (index: string) => {
  router.push(index)
  showMobileMenu.value = false
}

const fetchUserInfo = async () => {
  try {
    const res = await getUserInfo(currentUserId.value)
    username.value = res.username
    avatar.value = res.avatar || ''
  } catch (error) {
    console.error('Fetch user info failed:', error)
  }
}

const handleLogout = async () => {
  try {
    await userLogout()
    ElMessage.success('已退出登录')
    router.push('/backside/login')
  } catch (error) {
    console.error('Logout failed:', error)
    ElMessage.error('退出失败')
  }
}

onMounted(() => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
  fetchUserInfo()
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
})
</script>

<style scoped lang="sass">
.backside-container
  min-height: 100vh
  background: #1a1a1a

.header
  display: flex
  justify-content: space-between
  align-items: center
  height: 60px
  background: rgba(255, 255, 255, 0.05)
  backdrop-filter: blur(10px)
  border-bottom: 1px solid rgba(255, 255, 255, 0.1)
  padding: 0 20px
  color: #fff

.header-left
  display: flex
  align-items: center
  gap: 20px

.title
  font-size: 1.2rem
  font-weight: bold
  color: #57AAB4
  margin: 0

.nav-buttons
  display: flex
  gap: 10px

.nav-button
  color: rgba(255, 255, 255, 0.7)
  font-size: 14px
  
  &:hover, &.active
    color: #57AAB4

.header-right
  display: flex
  align-items: center

.user-info-dropdown
  display: flex
  align-items: center
  gap: 8px
  cursor: pointer
  color: #fff

.username
  font-size: 14px

.main-content
  padding: 20px
  overflow-y: auto

.mobile-menu-toggle
  color: #fff
  font-size: 20px
</style>
