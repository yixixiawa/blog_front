<template>
    <div class="hero"
        :style="{ backgroundImage: `url(${bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }">
        <div class="theme-switch" @click="toggleTheme">
            <el-icon :size="24" :color="isDark ? '#fff' : '#333'">
                <component :is="isDark ? 'Moon' : 'Sunny'" />
            </el-icon>
        </div>
        <div class="main-box" :class="{ 'light-theme': !isDark }">
            <div class="form-box">
                <div id="after" :style="{ left: isLogin ? '50%' : '0', top: '0' }"></div>
                <div class="button-box">
                    <div id="btn" :style="{ left: isLogin ? '0px' : '110px' }"></div>
                    <button id="log" type="button" class="toggle-btn"
                        :style="{ color: isLogin ? '#252525' : 'rgb(234, 234, 235)' }"
                        @click="toggle('login')">登录</button>
                    <button id="reg" type="button" class="toggle-btn"
                        :style="{ color: !isLogin ? '#252525' : 'rgb(234, 234, 235)' }"
                        @click="toggle('register')">注册</button>
                </div>

                <div class="forms-container" :style="{ transform: isLogin ? 'translateX(0)' : 'translateX(-50%)' }">
                    <!-- Login Form -->
                    <form class="input-group login-form" @submit.prevent="handleLogin">
                        <input type="text" class="input-field" placeholder="账号" required v-model="loginForm.username">
                        <input type="password" class="input-field" placeholder="密码" required
                            v-model="loginForm.password">
                        
                        <!-- OAuth 平台按钮组 -->
                        <div class="oauth-buttons">
                            <button 
                                v-for="platform in oauthPlatforms" 
                                :key="platform.oauth_id"
                                type="button"
                                class="oauth-btn"
                                :title="`使用 ${platform.display_name} 登录`"
                                @click="startOAuthLogin(platform.platform)"
                            >
                                <img 
                                    v-if="platform.icon_url"
                                    :src="platform.icon_url"
                                    :alt="platform.display_name"
                                    class="oauth-icon"
                                >
                                <span v-else>{{ platform.display_name }}</span>
                            </button>
                        </div>

                        <input type="submit" class="submit-btn" value="登录">
                    </form>

                    <!-- Register Form -->
                    <form class="input-group register-form" @submit.prevent="handleRegister">
                        <input type="text" class="input-field" placeholder="账号" required
                            v-model="registerForm.username">
                        <input type="email" class="input-field" placeholder="邮箱" required v-model="registerForm.email">
                        <div class="verify-box">
                            <input type="text" class="input-field" placeholder="验证码" required
                                v-model="registerForm.verification_code">
                            <button type="button" class="send-btn" @click="handleSendCode" :disabled="countdown > 0">
                                {{ countdown > 0 ? `${countdown}s` : '发送' }}
                            </button>
                        </div>

                        <input type="password" class="input-field" placeholder="密码" required
                            v-model="registerForm.password">
                        <input type="password" class="input-field" placeholder="确认密码" required
                            v-model="registerForm.confirmPassword">
                        <input type="submit" class="submit-btn" value="注册">
                    </form>

                </div>
            </div>
            <span class="sp sp-t"></span>
            <span class="sp sp-r"></span>
            <span class="sp sp-b"></span>
            <span class="sp sp-l"></span>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { userLogin, userRegister } from '@/script/function/user_function'
import { SendVerificationEmail } from '@/script/function/email'
import { getOAuthPlatforms, startOAuthLogin as oauthStartLogin } from '@/script/function/oauth'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import { Moon, Sunny } from '@element-plus/icons-vue'
import darkBg from '@/bgimage/dark/darkimg2.jpg'
import lightBg from '@/bgimage/light/lightimg2.jpg'
import type { OAuthPlatform } from '@/script/Model/user'

const router = useRouter()
const isLogin = ref(true)
const isDark = ref(true)
const countdown = ref(0)
const oauthPlatforms = ref<OAuthPlatform[]>([])
let timer: any = null

const bgImage = computed(() => isDark.value ? darkBg : lightBg)

// 页面加载时获取 OAuth 平台列表
onMounted(async () => {
    oauthPlatforms.value = await getOAuthPlatforms()
})

const startOAuthLogin = (platform: string) => {
    oauthStartLogin(platform)
}

const toggleTheme = () => {
    isDark.value = !isDark.value
}

const loginForm = reactive({
    username: '',
    password: ''
})

const registerForm = reactive({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    verification_code: ''
})

const toggle = (mode: 'login' | 'register') => {
    isLogin.value = mode === 'login'
}

const handleSendCode = async () => {
    if (!registerForm.email) {
        ElMessage.warning('请输入邮箱')
        return
    }
    if (countdown.value > 0) return

    try {
        await SendVerificationEmail({
            email: registerForm.email,
            purpose: 'registration'
        })
        ElMessage.success('验证码已发送')
        countdown.value = 60
        timer = setInterval(() => {
            countdown.value--
            if (countdown.value <= 0) {
                clearInterval(timer)
            }
        }, 1000)
    } catch (error: any) {
        ElMessage.error(error.message || '发送失败')
    }
}

const handleLogin = async () => {
    try {
        const res = await userLogin(loginForm)
        ElMessage.success('登录成功')
        // 管理员跳后台，普通用户跳首页
        if (res.user?.is_admin) {
            router.push('/backside')
        } else {
            router.push('/')
        }
    } catch (error: any) {
        ElMessage.error(error.message || '登录失败')
    }
}

const handleRegister = async () => {
    if (registerForm.password !== registerForm.confirmPassword) {
        ElMessage.warning('两次输入的密码不一致')
        return
    }
    try {
        await userRegister({
            username: registerForm.username,
            password: registerForm.password,
            email: registerForm.email,
            verification_code: registerForm.verification_code
        })
        ElMessage.success('注册成功，请登录')
        toggle('login')
    } catch (error: any) {
        ElMessage.error(error.message || '注册失败')
    }
}
</script>

<style scoped lang="sass">
@use "@/sass/backside/login.sass"
</style>