/**
 * OAuth 平台配置接口
 * 对应后端 OAuthPlatform 结构体
 */
export interface OAuthPlatform {
  id: number                    // OAuthID
  platform: string              // github, google, wechat等
  display_name: string          // 显示名称
  client_id: string
  client_secret?: string
  redirect_url: string
  auth_url: string
  token_url: string
  user_info_url: string
  scopes: string                // 逗号分隔
  icon_url: string
  sort_order: number
  is_enabled: boolean
  created_at: string
  updated_at: string
}

/**
 * OAuth 登录请求参数
 */
export interface OAuthLoginRequest {
  platform: string              // oauth平台名称
  code: string                  // 授权码
  state?: string                // 防CSRF状态码
}

/**
 * OAuth 登录响应
 */
export interface OAuthLoginResponse {
  code: number
  auth_url?: string
  error?: string
}

/**
 * OAuth 平台列表响应
 */
export interface OAuthPlatformListResponse {
  platforms: OAuthPlatform[]
}