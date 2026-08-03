<template>
    <div class="oauth-callback-container">
        <div class="loading">
            <el-icon class="is-loading">
                <Loading />
            </el-icon>
            <p>正在处理 OAuth 登录，请稍候...</p>
        </div>
    </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useTokenStore } from '@/script/status/pinia'
import { ElMessage } from 'element-plus'
import { Loading } from '@element-plus/icons-vue'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:18800'

const router = useRouter()
const route = useRoute()
const tokenStore = useTokenStore()

onMounted(async () => {
    try {
        // 从 URL 获取 OAuth 回调参数
        const code = route.query.code as string
        const state = route.query.state as string
        const error = route.query.error as string
        const platform = sessionStorage.getItem('oauth_platform') || (route.query.platform as string)

        // 如果用户拒绝授权
        if (error) {
            ElMessage.error(`OAuth 授权被拒绝: ${error}`)
            router.push('/login')
            return
        }

        // 验证必要参数
        if (!code || !state || !platform) {
            ElMessage.error('OAuth 回调参数不完整')
            router.push('/login')
            return
        }

        // 调用后端回调接口进行 token 交换
        const response = await fetch(
            `${API_BASE_URL}/oauth/callback/${platform}?code=${code}&state=${state}`,
            { 
                method: 'GET',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        )

        if (!response.ok) {
            const errorData = await response.json()
            ElMessage.error(errorData.error || 'OAuth 登录失败')
            router.push('/login')
            return
        }

        const data = await response.json()

        // 保存 token 和用户信息
        if (data.token && data.user) {
            tokenStore.setToken(data.token)
            tokenStore.setAdmin(data.user?.is_admin === true)
            ElMessage.success('OAuth 登录成功')
            
            // 重定向到相应页面
            if (data.user.is_admin) {
                router.push('/backside')
            } else {
                router.push('/')
            }
        } else {
            ElMessage.error('无法获取用户信息')
            router.push('/login')
        }
    } catch (error: any) {
        console.error('OAuth callback error:', error)
        ElMessage.error(error.message || '处理 OAuth 回调失败')
        router.push('/login')
    } finally {
        // 清空 sessionStorage 中的平台信息
        sessionStorage.removeItem('oauth_platform')
    }
})
</script>

<style scoped lang="sass">
.oauth-callback-container
    display: flex
    align-items: center
    justify-content: center
    min-height: 100vh
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%)

.loading
    text-align: center
    color: white

    .el-icon
        font-size: 48px
        margin-bottom: 20px
        animation: spin 1s linear infinite

    p
        font-size: 16px
        margin: 0

@keyframes spin
    from
        transform: rotate(0deg)
    to
        transform: rotate(360deg)
</style>
