import { userApi, type OAuthPlatform, type OAuthLoginResponse } from "@/script/Model/user"
import { useTokenStore } from "@/script/status/pinia"
import { alovaInstance } from "@/script/alova"
import { ElMessage } from "element-plus"

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:18800'

/**
 * 获取所有可用的 OAuth 平台列表
 */
export const getOAuthPlatforms = async (): Promise<OAuthPlatform[]> => {
    try {
        const res = await userApi.getOAuthPlatforms().send()
        return res.platforms || []
    } catch (error) {
        console.error('Failed to fetch OAuth platforms:', error)
        return []
    }
}

/**
 * 发起 OAuth 登录流程
 * 1. 调用后端获取授权 URL
 * 2. 重定向到授权 URL
 */
export const startOAuthLogin = async (platform: string) => {
    try {
        const res = await userApi.getOAuthLoginUrl(platform).send()
        
        if (res.code === 200 && res.auth_url) {
            // 保存当前平台到 sessionStorage，便于回调处理
            sessionStorage.setItem('oauth_platform', platform)
            // 重定向到授权 URL
            window.location.href = res.auth_url
        } else {
            ElMessage.error(res.error || '获取授权 URL 失败')
        }
    } catch (error: any) {
        console.error('OAuth login failed:', error)
        ElMessage.error(error.message || '发起 OAuth 登录失败')
    }
}

/**
 * 处理 OAuth 回调
 * 后端会在回调时返回 token 和 user 信息
 */
export const handleOAuthCallback = async (platform: string, code: string, state: string) => {
    try {
        // 调用后端回调接口（由前端发起）
        const res = await fetch(
            `${API_BASE_URL}/oauth/callback/${platform}?code=${code}&state=${state}`,
            { method: 'GET', credentials: 'include' }
        )
        
        if (!res.ok) {
            const error = await res.json()
            ElMessage.error(error.error || 'OAuth 登录失败')
            return false
        }
        
        const data = await res.json()
        
        if (data.token && data.user) {
            const tokenStore = useTokenStore()
            tokenStore.setToken(data.token)
            tokenStore.setAdmin(data.user?.is_admin === true)
            ElMessage.success('OAuth 登录成功')
            return true
        } else {
            ElMessage.error('未能获取登录信息')
            return false
        }
    } catch (error: any) {
        console.error('OAuth callback handling failed:', error)
        ElMessage.error(error.message || 'OAuth 登录处理失败')
        return false
    }
}

/**
 * 获取 URL 中的查询参数
 */
export const getUrlParams = (): Record<string, string> => {
    const params: Record<string, string> = {}
    const searchParams = new URLSearchParams(window.location.search)
    searchParams.forEach((value, key) => {
        params[key] = value
    })
    return params
}

/**
 * OAuth 平台管理 API
 */
export const oauthApi = {
    /**
     * 获取所有 OAuth 平台（管理员）
     */
    listPlatforms: async (): Promise<OAuthPlatform[]> => {
        try {
            const res = await alovaInstance.Get<{ platforms: OAuthPlatform[] }>('/oauth/platforms/admin').send()
            return res.platforms || []
        } catch (error: any) {
            throw new Error(error.message || '获取平台列表失败')
        }
    },

    /**
     * 创建 OAuth 平台（管理员）
     */
    createPlatform: async (data: Partial<OAuthPlatform>): Promise<OAuthPlatform> => {
        try {
            const res = await alovaInstance.Post<OAuthPlatform>('/oauth/platforms', data).send()
            return res
        } catch (error: any) {
            throw new Error(error.message || '创建平台失败')
        }
    },

    /**
     * 更新 OAuth 平台（管理员）
     */
    updatePlatform: async (id: number, data: Partial<OAuthPlatform>): Promise<OAuthPlatform> => {
        try {
            const res = await alovaInstance.Put<OAuthPlatform>(`/oauth/platforms/${id}`, data).send()
            return res
        } catch (error: any) {
            throw new Error(error.message || '更新平台失败')
        }
    },

    /**
     * 删除 OAuth 平台（管理员）
     */
    deletePlatform: async (id: number): Promise<void> => {
        try {
            await alovaInstance.Delete(`/oauth/platforms/${id}`).send()
        } catch (error: any) {
            throw new Error(error.message || '删除平台失败')
        }
    },

    /**
     * 测试 OAuth 平台连接（管理员）
     */
    testPlatform: async (id: number): Promise<{ success: boolean; message: string }> => {
        try {
            const res = await alovaInstance.Post<{ success: boolean; message: string }>(
                `/oauth/platforms/${id}/test`,
                {}
            ).send()
            return res
        } catch (error: any) {
            throw new Error(error.message || '测试平台连接失败')
        }
    },
}