import { userApi, type LoginParams, type RegisterParams, type ChangePasswordParams, type UpdateUserParams } from "../Model/user"

// 用户登录
const userLogin = async (params: LoginParams) => {
    try {
        const res = await userApi.login(params).send()
        // 保存 token
        if (res.token) {
            localStorage.setItem('token', res.token)
        }
        return res
    } catch (error) {
        console.error('Login failed:', error)
        throw error
    }
}

// 用户注册
const userRegister = async (params: RegisterParams) => {
    return userApi.register(params).send()
}

// 用户登出
const userLogout = async () => {
    try {
        await userApi.logout().send()
        localStorage.removeItem('token')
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

export { 
    userLogin, 
    userRegister, 
    userLogout, 
    changePassword, 
    getUserInfo, 
    updateUserInfo 
}