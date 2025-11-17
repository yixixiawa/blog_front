<template>
  <el-card class="introduce-card">
    <template #header>
      <div class="introduce_header">
        <div class="avatar-wrapper">
          <img :src="userInfo.avatar" :alt="userInfo.name" class="avatar" />
        </div>
        <div class="user-info">
          <h3 class="username">{{ userInfo.name }}</h3>
          <p class="user-title">{{ userInfo.title }}</p>
        </div>
      </div>
    </template>

    <!-- 统计数据 -->
    <div class="introduce_body">
      <div class="stat-item">
        <el-icon class="stat-icon">
          <Edit />
        </el-icon>
        <div class="stat-value">{{ userInfo.articleCount }}</div>
        <div class="stat-label">文章</div>
      </div>
      <div class="stat-item">
        <el-icon class="stat-icon">
          <ChatDotRound />
        </el-icon>
        <div class="stat-value">{{ userInfo.commentCount }}</div>
        <div class="stat-label">评论</div>
      </div>
      <div class="stat-item">
        <el-icon class="stat-icon">
          <View />
        </el-icon>
        <div class="stat-value">{{ formatNumber(userInfo.viewCount) }}</div>
        <div class="stat-label">访问</div>
      </div>
    </div>

    <!-- 详细信息 -->
    <div class="user-details">
      <div class="detail-item">
        <el-icon class="detail-icon">
          <Location />
        </el-icon>
        <div class="detail-text">
          <span class="detail-label">位置:</span>
          {{ userInfo.location }}
        </div>
      </div>
      <div class="detail-item">
        <el-icon class="detail-icon">
          <Calendar />
        </el-icon>
        <div class="detail-text">
          <span class="detail-label">加入:</span>
          {{ userInfo.joinDate }}
        </div>
      </div>
      <div class="detail-item">
        <el-icon class="detail-icon">
          <Stopwatch />
        </el-icon>
        <div class="detail-text">
          <span class="detail-label">最近活跃:</span>
          {{ userInfo.lastActive }}
        </div>
      </div>
    </div>

    <template #footer>
      <div class="social-section">
        <div class="social-title">联系方式</div>
        <div class="social-links">
          <a href="https://github.com/yixixiawa" target="_blank" class="social-link github" title="GitHub">
            <el-icon>
              <Link />
            </el-icon>
          </a>
          <a href="mailto:unknownpl@example.com" class="social-link email" title="Email">
            <el-icon>
              <Message />
            </el-icon>
          </a>
          <div class="social-link wechat" title="微信">
            <el-icon>
              <ChatDotSquare />
            </el-icon>
          </div>
          <div class="social-link qq" title="QQ">
            <el-icon>
              <ChatLineRound />
            </el-icon>
          </div>
        </div>
      </div>
    </template>
  </el-card>
</template>

<script setup lang="ts">
import { reactive } from 'vue'

interface UserInfo {
  name: string
  title: string
  avatar: string
  articleCount: number
  commentCount: number
  viewCount: number
  location: string
  joinDate: string
  lastActive: string
}

const userInfo = reactive<UserInfo>({
  name: 'yixixiawa',
  title: '全栈开发者 | 技术博主',
  avatar: 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png',
  articleCount: 42,
  commentCount: 156,
  viewCount: 15800,
  location: '中国·北京',
  joinDate: '2023年1月',
  lastActive: '2小时前'
})

// 格式化数字（如 15800 -> 15.8k）
const formatNumber = (num: number): string => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w'
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k'
  }
  return num.toString()
}

// TODO: 从 API 获取真实数据
// onMounted(async () => {
//   const data = await fetchUserInfo()
//   Object.assign(userInfo, data)
// })
</script>

<style scoped lang="sass">
@use "@/sass/components/introduce_card.sass"
</style>