import { alovaInstance } from '@/script/alova'

export interface RegisterParams {
  username: string
  password: string
  email: string
}

export interface LoginParams {
  username: string
  password: string
}

export interface LoginResponse {
  token: string
  user: UserInfo
}

export interface UserInfo {
  id: number
  username: string
  email: string
  avatar?: string
  nickname?: string
  bio?: string
  location?: string
  joinDate?: string
  lastActive?: string
  articleCount?: number
  commentCount?: number
  viewCount?: number
}

export interface UpdateUserParams {
  nickname?: string
  avatar?: string
  bio?: string
  location?: string
  email?: string
}

export interface ChangePasswordParams {
  oldPassword: string
  newPassword: string
}

export const userApi = {
  // 用户注册
  register: (data: RegisterParams) => {
    return alovaInstance.Post('/user/register', data)
  },

  // 用户登录
  login: (data: LoginParams) => {
    return alovaInstance.Post<LoginResponse>('/user/login', data)
  },

  // 用户登出
  logout: () => {
    return alovaInstance.Post('/user/logout')
  },

  // 修改密码
  changePassword: (data: ChangePasswordParams) => {
    return alovaInstance.Put('/user/password', data)
  },

  // 获取用户信息
  getUserInfo: (id: number) => {
    return alovaInstance.Get<UserInfo>(`/user/${id}`)
  },

  // 更新用户资料
  updateProfile: (id: number, data: UpdateUserParams) => {
    return alovaInstance.Put(`/user/${id}`, data)
  },

  // 删除用户
  deleteUser: (id: number) => {
    return alovaInstance.Delete(`/user/${id}`)
  }
}