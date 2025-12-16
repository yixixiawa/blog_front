import { alovaInstance } from '@/script/alova'


// ==================== 邮件接口类型定义 ====================
export interface SendVerificationParams {
  email: string
  purpose: 'registration' | 'reset_password' | string
}

export interface CheckVerificationParams {
  email: string
  verify_code: string
  purpose: 'registration' | 'reset_password' | string
}

// ==================== 邮件 API ====================
export const emailApi = {
  // 发送验证邮件（需要认证）
  sendVerification: (data: SendVerificationParams) => {
    return alovaInstance.Post('/email/verify', data)
  },

  // 验证邮件码（需要认证）
  checkVerification: (data: CheckVerificationParams) => {
    return alovaInstance.Post('/email/verify/check', data)
  }
}