import { userApi, type LoginParams, type RegisterParams, type ChangePasswordParams, type UpdateUserParams } from "../Model/user"
import { useTokenStore } from "@/script/status/pinia"
import DOMPurify from 'dompurify'

// 用户登录
const userLogin = async (params: LoginParams) => {
    try {
        const res = await userApi.login(params).send()
        // 保存 token
        if (res.token) {
            const tokenStore = useTokenStore()
            tokenStore.setToken(res.token)
            // 保存管理员状态
            tokenStore.setAdmin(res.user?.is_admin === true)
        }
        return res
    } catch (error) {
        console.error('Login failed:', error)
        throw error
    }
}

// 用户注册
const userRegister = async (params: RegisterParams) => {
    return userApi.register({
        ...params,
        username: DOMPurify.sanitize(params.username, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] }).trim(),
        email: DOMPurify.sanitize(params.email, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] }).trim(),
        verification_code: params.verification_code
            ? DOMPurify.sanitize(params.verification_code, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] }).trim()
            : params.verification_code,
    }).send()
}

// 用户第三方注册
const userOAuth = async (provider: string) => {
    return userApi.oauth(provider).send()
}

// 用户登出
const userLogout = async () => {
    try {
        await userApi.logout().send()
        const tokenStore = useTokenStore()
        tokenStore.clearToken()
    } catch (error) {
        console.error('Logout failed:', error)
        throw error
    }
}
// 修改密码
const changePassword = async (params: ChangePasswordParams) => {
    return userApi.changePassword(params).send()
}

// 获取用户信息
const getUserInfo = async (id: number) => {
    return userApi.getUserInfo(id).send()
}

// 更新用户信息
const updateUserInfo = async (id: number, data: UpdateUserParams) => {
    return userApi.updateProfile(id, data).send()
}

// 删除用户
const deleteUser = async (id: number) => {
    return userApi.deleteUser(id).send()
}

// 获取用户列表
const getUserList = async (params?: { page?: number; page_size?: number }) => {
    return userApi.listUsers(params).send()
}

export {
    userLogin,
    userRegister,
    userLogout,
    changePassword,
    getUserInfo,
    updateUserInfo,
    deleteUser,
    getUserList
}