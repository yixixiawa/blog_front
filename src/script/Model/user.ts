import { alovaInstance } from '@/script/alova'

export interface RegisterParams {
  username: string
  password: string
  email: string
  verification_code?: string
  avatar?: string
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
  is_admin?: boolean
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
  old_password: string
  new_password: string
}

// OAuth 相关接口
export interface OAuthPlatform {
  oauth_id: number
  platform: string
  display_name: string
  icon_url?: string
  sort_order?: number
}

export interface OAuthLoginResponse {
  code: number
  message: string
  auth_url?: string
  error?: string
}

export interface OAuthCallbackResponse {
  token: string
  user: UserInfo
}

export const userApi = {
  // 用户注册
  register: (data: RegisterParams) => {
    return alovaInstance.Post('/user/register', data)
  },

  // 用户第三方登录
  oauth: (provider: string) => {
    return alovaInstance.Get(`/user/oauth/${provider}`)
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
  },

  // 获取用户列表（需要认证）
  listUsers: (params?: { page?: number; page_size?: number }) => {
    return alovaInstance.Get<{ list: UserInfo[]; total: number }>('/user/list', {
      params
    })
  },

  // OAuth 获取可用平台列表
  getOAuthPlatforms: () => {
    return alovaInstance.Get<{ platforms: OAuthPlatform[] }>('/oauth/platforms')
  },

  // OAuth 获取授权 URL
  getOAuthLoginUrl: (platform: string) => {
    return alovaInstance.Get<OAuthLoginResponse>(`/oauth/login/${platform}`)
  }
}