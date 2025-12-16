import { emailApi, type SendVerificationParams, type CheckVerificationParams } from '../Model/email'

// 发送验证邮件
function SendVerificationEmail(data: SendVerificationParams) {
    return emailApi.sendVerification(data).send()
}

// 校验验证码
function CheckVerificationCode(data: CheckVerificationParams) {
    return emailApi.checkVerification(data).send()
}

export {
    SendVerificationEmail,
    CheckVerificationCode
}
